package leads

import (
	"strings"

	"go.laravel.com/auth"
	"go.laravel.com/date"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type LeadFilters struct {
	Search       string `json:"search"`
	Stage        string `json:"stage"`
	PropertyType string `json:"property_type"`
	View         string `json:"view"`
}

type LeadForm struct {
	Name             string  `json:"name"`
	Phone            string  `json:"phone"`
	Email            string  `json:"email" transform:"lowercase"`
	PropertyType     string  `json:"property_type"`
	UnitType         *string `json:"unit_type"`
	DesignTheme      *string `json:"design_theme"`
	BudgetSGD        int64   `json:"budget_sgd"`
	Source           string  `json:"source"`
	Stage            string  `json:"stage"`
	Priority         string  `json:"priority"`
	AssignedID       *int64  `json:"assigned_id"`
	NextFollowUpDate *string `json:"next_follow_up_date"`
	Notes            *string `json:"notes"`
}

func (f *LeadForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(120)),
		rule.Field(&f.Phone, rule.Required, rule.Max(40)),
		rule.Field(&f.Email, rule.Required, rule.Email, rule.Max(255)),
		rule.Field(&f.PropertyType, rule.Required),
		rule.Field(&f.UnitType, rule.Max(80)),
		rule.Field(&f.DesignTheme, rule.Max(80)),
		rule.Field(&f.BudgetSGD, rule.Min(0), rule.Max(10000000)),
		rule.Field(&f.Source, rule.Required),
		rule.Field(&f.Stage, rule.Required),
		rule.Field(&f.Priority, rule.Required),
		rule.Field(&f.Notes, rule.Max(2000)),
	)
}

func Index(r *web.Request) *web.Response {
	var filters LeadFilters
	_ = r.QueryInto(&filters)
	if filters.View != "board" {
		filters.View = "table"
	}

	allLeads, err := model.Query[models.Lead]().With("assigned", "client").OrderByDesc("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	q := strings.ToLower(strings.TrimSpace(filters.Search))
	filtered := make([]models.Lead, 0, len(allLeads))
	stageCounts := make(map[string]int, len(models.LeadStages))
	var totalPipelineCents int64

	for _, lead := range allLeads {
		stageCounts[lead.Stage]++
		if lead.Stage != "Lost" && lead.Stage != "Won" {
			totalPipelineCents += lead.EstimatedBudgetCents
		}
		if filters.Stage != "" && filters.Stage != "all" && lead.Stage != filters.Stage {
			continue
		}
		if filters.PropertyType != "" && filters.PropertyType != "all" && lead.PropertyType != filters.PropertyType {
			continue
		}
		if q != "" {
			haystack := strings.ToLower(lead.Name + " " + lead.Code + " " + lead.Email + " " + lead.Phone)
			if lead.UnitType != nil {
				haystack += " " + strings.ToLower(*lead.UnitType)
			}
			if !strings.Contains(haystack, q) {
				continue
			}
		}
		filtered = append(filtered, lead)
	}

	users, err := model.Query[models.User]().WhereEq("is_active", true).OrderBy("name").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Leads/Index", inertia.Props{
		"leads":              filtered,
		"allCount":           len(allLeads),
		"totalPipelineCents": totalPipelineCents,
		"stageCounts":        stageCounts,
		"filters":            filters,
		"team":               users,
		"propertyTypes":      models.PropertyTypes,
		"designThemes":       models.DesignThemes,
		"sources":            models.LeadSources,
		"stages":             models.LeadStages,
		"priorities":         models.LeadPriorities,
	})
}

func Store(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageLeads()); err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[LeadForm]()
	if err != nil {
		return web.Fail(err)
	}

	if err := validateEnums(&form); err != nil {
		return err
	}

	count, err := model.Query[models.Lead]().Count(r)
	if err != nil {
		return web.Fail(err)
	}

	now := date.Now(r)
	assignedID := form.AssignedID
	if assignedID == nil {
		id := models.CurrentUser(r).ID
		assignedID = &id
	}

	lead := models.Lead{
		Code:                 models.FormatCode("LD", count+1, now.Year()),
		Name:                 form.Name,
		Phone:                form.Phone,
		Email:                form.Email,
		PropertyType:         form.PropertyType,
		UnitType:             form.UnitType,
		DesignTheme:          form.DesignTheme,
		EstimatedBudgetCents: form.BudgetSGD * 100,
		Source:               form.Source,
		Stage:                form.Stage,
		Priority:             form.Priority,
		AssignedID:           assignedID,
		NextFollowUpDate:     form.NextFollowUpDate,
		Notes:                form.Notes,
	}
	if err := model.Create(r, &lead); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Lead "+lead.Code+" added to pipeline.")

	return web.Back()
}

func Update(r *web.Request) *web.Response {
	lead, err := model.FromRoute[models.Lead](r)
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, models.UpdateLead(&lead)); err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[LeadForm]()
	if err != nil {
		return web.Fail(err)
	}

	if err := validateEnums(&form); err != nil {
		return err
	}

	lead.Name = form.Name
	lead.Phone = form.Phone
	lead.Email = form.Email
	lead.PropertyType = form.PropertyType
	lead.UnitType = form.UnitType
	lead.DesignTheme = form.DesignTheme
	lead.EstimatedBudgetCents = form.BudgetSGD * 100
	lead.Source = form.Source
	lead.Stage = form.Stage
	lead.Priority = form.Priority
	lead.AssignedID = form.AssignedID
	lead.NextFollowUpDate = form.NextFollowUpDate
	lead.Notes = form.Notes

	if err := model.Save(r, &lead); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Lead "+lead.Code+" updated.")

	return web.Back()
}

func Destroy(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.DeleteLead()); err != nil {
		return web.Fail(err)
	}

	lead, err := model.FromRoute[models.Lead](r)
	if err != nil {
		return web.Fail(err)
	}

	if err := model.Delete(r, &lead); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Lead removed.")

	return web.Back()
}

func validateEnums(form *LeadForm) *web.Response {
	if !models.ContainsString(models.PropertyTypes, form.PropertyType) {
		return web.Invalid("property_type", "Select a valid property type.")
	}
	if !models.ContainsString(models.LeadSources, form.Source) {
		return web.Invalid("source", "Select a valid lead source.")
	}
	if !models.ContainsString(models.LeadStages, form.Stage) {
		return web.Invalid("stage", "Select a valid pipeline stage.")
	}
	if !models.ContainsString(models.LeadPriorities, form.Priority) {
		return web.Invalid("priority", "Select a valid priority.")
	}

	return nil
}
