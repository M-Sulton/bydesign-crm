package quotations

import (
	"context"
	"strings"

	"go.laravel.com/auth"
	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type QuoteFilters struct {
	Search string `json:"search"`
	Status string `json:"status"`
}

type LineItemInput struct {
	Category     string  `json:"category"`
	Description  string  `json:"description"`
	Quantity     int64   `json:"quantity"`
	Unit         string  `json:"unit"`
	UnitPriceSGD float64 `json:"unit_price_sgd"`
}

type QuotationForm struct {
	Title               string          `json:"title"`
	ClientID            int64           `json:"client_id"`
	ProjectID           *int64          `json:"project_id"`
	Status              string          `json:"status"`
	ValidUntil          *string         `json:"valid_until"`
	CaseTrustDepositPct int64           `json:"casetrust_deposit_pct"`
	Notes               *string         `json:"notes"`
	Items               []LineItemInput `json:"items"`
}

func (f *QuotationForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Title, rule.Required, rule.Max(160)),
		rule.Field(&f.ClientID, rule.Required),
		rule.Field(&f.Status, rule.Required),
		rule.Field(&f.CaseTrustDepositPct, rule.Min(0), rule.Max(100)),
		rule.Field(&f.Notes, rule.Max(2000)),
	)
}

func Index(r *web.Request) *web.Response {
	var filters QuoteFilters
	_ = r.QueryInto(&filters)

	quotes, err := model.Query[models.Quotation]().With("client", "project", "created_by").OrderByDesc("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	q := strings.ToLower(strings.TrimSpace(filters.Search))
	filtered := make([]models.Quotation, 0, len(quotes))
	var approvedTotalCents, openTotalCents int64

	for _, qt := range quotes {
		if qt.Status == "Approved" {
			approvedTotalCents += qt.TotalCents
		} else if qt.Status == "Sent" || qt.Status == "Draft" {
			openTotalCents += qt.TotalCents
		}
		if filters.Status != "" && filters.Status != "all" && qt.Status != filters.Status {
			continue
		}
		if q != "" {
			clientName := ""
			if qt.Client != nil {
				clientName = qt.Client.Name
			}
			if !strings.Contains(strings.ToLower(qt.QuoteNumber+" "+qt.Title+" "+clientName), q) {
				continue
			}
		}
		filtered = append(filtered, qt)
	}

	clients, err := model.Query[models.Client]().OrderBy("name").Get(r)
	if err != nil {
		return web.Fail(err)
	}
	projects, err := model.Query[models.Project]().OrderByDesc("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Quotations/Index", inertia.Props{
		"quotations":         filtered,
		"allCount":           len(quotes),
		"approvedTotalCents": approvedTotalCents,
		"openTotalCents":     openTotalCents,
		"filters":            filters,
		"clients":            clients,
		"projects":           projects,
		"statuses":           models.QuotationStatuses,
		"categories":         models.QuotationCategories,
	})
}

func Show(r *web.Request) *web.Response {
	qt, err := model.FromRoute[models.Quotation](r)
	if err != nil {
		return web.Fail(err)
	}

	client, _ := model.Find[models.Client](r, qt.ClientID)
	var project *models.Project
	if qt.ProjectID != nil {
		if p, err := model.Find[models.Project](r, *qt.ProjectID); err == nil {
			project = &p
		}
	}

	items, err := model.Query[models.QuotationItem]().
		WhereEq("quotation_id", qt.ID).
		OrderBy("sort_order").
		OrderBy("id").
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	clients, err := model.Query[models.Client]().OrderBy("name").Get(r)
	if err != nil {
		return web.Fail(err)
	}
	projects, err := model.Query[models.Project]().OrderByDesc("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Quotations/Show", inertia.Props{
		"quotation":  qt,
		"client":     client,
		"project":    project,
		"items":      items,
		"clients":    clients,
		"projects":   projects,
		"statuses":   models.QuotationStatuses,
		"categories": models.QuotationCategories,
	})
}

func Store(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageQuotations()); err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[QuotationForm]()
	if err != nil {
		return web.Fail(err)
	}

	if len(form.Items) == 0 {
		return web.Invalid("items", "Add at least one quotation line item.")
	}
	if !models.ContainsString(models.QuotationStatuses, form.Status) {
		return web.Invalid("status", "Select a valid quotation status.")
	}
	if form.Status == "Approved" {
		if err := auth.Authorize(r, models.ApproveQuotation()); err != nil {
			return web.Fail(err)
		}
	}

	user := models.CurrentUser(r)
	now := date.Now(r)

	created, err := db.TransactionValue(r, func(ctx context.Context) (models.Quotation, error) {
		count, err := model.Query[models.Quotation]().Count(ctx)
		if err != nil {
			return models.Quotation{}, err
		}

		items, subCents := buildItems(form.Items)
		gstCents := (subCents * 900) / 10000

		qt := models.Quotation{
			QuoteNumber:         models.FormatCode("QT", count+1, now.Year()),
			Title:               form.Title,
			ClientID:            form.ClientID,
			ProjectID:           form.ProjectID,
			CreatedByID:         &user.ID,
			Status:              form.Status,
			SubtotalCents:       subCents,
			GSTRateBps:          900,
			GSTCents:            gstCents,
			TotalCents:          subCents + gstCents,
			ValidUntil:          form.ValidUntil,
			CaseTrustDepositPct: form.CaseTrustDepositPct,
			Notes:               form.Notes,
		}
		if err := model.Create(ctx, &qt); err != nil {
			return models.Quotation{}, err
		}

		for i := range items {
			items[i].QuotationID = qt.ID
			if err := model.Create(ctx, &items[i]); err != nil {
				return models.Quotation{}, err
			}
		}

		return qt, nil
	})
	if err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Quotation "+created.QuoteNumber+" created.")

	return web.RedirectRoute("quotations.show", &created)
}

func Update(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageQuotations()); err != nil {
		return web.Fail(err)
	}

	qt, err := model.FromRoute[models.Quotation](r)
	if err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[QuotationForm]()
	if err != nil {
		return web.Fail(err)
	}

	if !models.ContainsString(models.QuotationStatuses, form.Status) {
		return web.Invalid("status", "Select a valid quotation status.")
	}
	if form.Status == "Approved" && qt.Status != "Approved" {
		if err := auth.Authorize(r, models.ApproveQuotation()); err != nil {
			return web.Fail(err)
		}
	}

	err = db.Transaction(r, func(ctx context.Context) error {
		qt.Title = form.Title
		qt.ClientID = form.ClientID
		qt.ProjectID = form.ProjectID
		qt.Status = form.Status
		qt.ValidUntil = form.ValidUntil
		qt.CaseTrustDepositPct = form.CaseTrustDepositPct
		qt.Notes = form.Notes

		if len(form.Items) > 0 {
			if _, err := db.Exec(ctx, "delete from quotation_items where quotation_id = ?", qt.ID); err != nil {
				return err
			}
			items, subCents := buildItems(form.Items)
			qt.SubtotalCents = subCents
			qt.GSTCents = (subCents * qt.GSTRateBps) / 10000
			qt.TotalCents = subCents + qt.GSTCents

			for i := range items {
				items[i].QuotationID = qt.ID
				if err := model.Create(ctx, &items[i]); err != nil {
					return err
				}
			}
		}

		return model.Save(ctx, &qt)
	})
	if err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Quotation "+qt.QuoteNumber+" updated.")

	return web.Back()
}

func Destroy(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.DeleteQuotation()); err != nil {
		return web.Fail(err)
	}

	qt, err := model.FromRoute[models.Quotation](r)
	if err != nil {
		return web.Fail(err)
	}

	if err := model.Delete(r, &qt); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Quotation deleted.")

	return web.RedirectRoute("quotations.index")
}

func buildItems(raw []LineItemInput) ([]models.QuotationItem, int64) {
	items := make([]models.QuotationItem, 0, len(raw))
	var sub int64
	for i, it := range raw {
		qty := it.Quantity
		if qty < 1 {
			qty = 1
		}
		unitCents := int64(it.UnitPriceSGD*100 + 0.5)
		if unitCents < 0 {
			unitCents = 0
		}
		total := qty * unitCents
		sub += total

		unit := strings.TrimSpace(it.Unit)
		if unit == "" {
			unit = "lot"
		}
		items = append(items, models.QuotationItem{
			Category:       it.Category,
			Description:    it.Description,
			Quantity:       qty,
			Unit:           unit,
			UnitPriceCents: unitCents,
			LineTotalCents: total,
			SortOrder:      int64(i + 1),
		})
	}

	return items, sub
}
