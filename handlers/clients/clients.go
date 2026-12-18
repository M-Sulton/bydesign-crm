package clients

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

type ClientFilters struct {
	Search string `json:"search"`
	Status string `json:"status"`
}

type ClientForm struct {
	Name           string  `json:"name"`
	Company        *string `json:"company"`
	Email          string  `json:"email" transform:"lowercase"`
	Phone          string  `json:"phone"`
	Whatsapp       *string `json:"whatsapp"`
	PropertyType   string  `json:"property_type"`
	Address        *string `json:"address"`
	PreferredTheme *string `json:"preferred_theme"`
	Source         string  `json:"source"`
	Status         string  `json:"status"`
	Notes          *string `json:"notes"`
	OwnerID        *int64  `json:"owner_id"`
}

func (f *ClientForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(120)),
		rule.Field(&f.Company, rule.Max(120)),
		rule.Field(&f.Email, rule.Required, rule.Email, rule.Max(255)),
		rule.Field(&f.Phone, rule.Required, rule.Max(40)),
		rule.Field(&f.Whatsapp, rule.Max(40)),
		rule.Field(&f.PropertyType, rule.Required),
		rule.Field(&f.Address, rule.Max(255)),
		rule.Field(&f.PreferredTheme, rule.Max(80)),
		rule.Field(&f.Source, rule.Required),
		rule.Field(&f.Status, rule.Required),
		rule.Field(&f.Notes, rule.Max(2000)),
	)
}

func Index(r *web.Request) *web.Response {
	var filters ClientFilters
	_ = r.QueryInto(&filters)

	clients, err := model.Query[models.Client]().With("owner", "projects").OrderByDesc("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	q := strings.ToLower(strings.TrimSpace(filters.Search))
	filtered := make([]models.Client, 0, len(clients))
	contractTotals := make(map[int64]int64, len(clients))

	for _, c := range clients {
		var sum int64
		for _, p := range c.Projects {
			sum += p.ContractValueCents
		}
		contractTotals[c.ID] = sum

		if filters.Status != "" && filters.Status != "all" && c.Status != filters.Status {
			continue
		}
		if q != "" {
			hay := strings.ToLower(c.Name + " " + c.Code + " " + c.Email + " " + c.Phone)
			if c.Address != nil {
				hay += " " + strings.ToLower(*c.Address)
			}
			if !strings.Contains(hay, q) {
				continue
			}
		}
		filtered = append(filtered, c)
	}

	users, err := model.Query[models.User]().WhereEq("is_active", true).OrderBy("name").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Clients/Index", inertia.Props{
		"clients":        filtered,
		"allCount":       len(clients),
		"contractTotals": contractTotals,
		"filters":        filters,
		"team":           users,
		"propertyTypes":  models.PropertyTypes,
		"designThemes":   models.DesignThemes,
		"sources":        models.LeadSources,
		"statuses":       models.ClientStatuses,
	})
}

func Show(r *web.Request) *web.Response {
	client, err := model.FromRoute[models.Client](r)
	if err != nil {
		return web.Fail(err)
	}

	projects, err := model.Query[models.Project]().WhereEq("client_id", client.ID).With("designer", "manager").OrderByDesc("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	quotations, err := model.Query[models.Quotation]().WhereEq("client_id", client.ID).OrderByDesc("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	activities, err := model.Query[models.Activity]().WhereEq("client_id", client.ID).With("assigned").OrderByDesc("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	users, err := model.Query[models.User]().WhereEq("is_active", true).OrderBy("name").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	var totalContractCents int64
	for _, p := range projects {
		totalContractCents += p.ContractValueCents
	}

	return inertia.Render("Clients/Show", inertia.Props{
		"client":             client,
		"projects":           projects,
		"quotations":         quotations,
		"activities":         activities,
		"totalContractCents": totalContractCents,
		"team":               users,
		"propertyTypes":      models.PropertyTypes,
		"designThemes":       models.DesignThemes,
		"sources":            models.LeadSources,
		"statuses":           models.ClientStatuses,
	})
}

func Store(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageClients()); err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[ClientForm]()
	if err != nil {
		return web.Fail(err)
	}

	if !models.ContainsString(models.PropertyTypes, form.PropertyType) {
		return web.Invalid("property_type", "Select a valid property type.")
	}
	if !models.ContainsString(models.ClientStatuses, form.Status) {
		return web.Invalid("status", "Select a valid status.")
	}

	count, err := model.Query[models.Client]().Count(r)
	if err != nil {
		return web.Fail(err)
	}

	ownerID := form.OwnerID
	if ownerID == nil {
		id := models.CurrentUser(r).ID
		ownerID = &id
	}

	client := models.Client{
		Code:           models.FormatCode("CL", count+1, date.Now(r).Year()),
		Name:           form.Name,
		Company:        form.Company,
		Email:          form.Email,
		Phone:          form.Phone,
		Whatsapp:       form.Whatsapp,
		PropertyType:   form.PropertyType,
		Address:        form.Address,
		PreferredTheme: form.PreferredTheme,
		Source:         form.Source,
		Status:         form.Status,
		Notes:          form.Notes,
		OwnerID:        ownerID,
	}
	if err := model.Create(r, &client); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Client "+client.Code+" added.")

	return web.RedirectRoute("clients.show", &client)
}

func Update(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageClients()); err != nil {
		return web.Fail(err)
	}

	client, err := model.FromRoute[models.Client](r)
	if err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[ClientForm]()
	if err != nil {
		return web.Fail(err)
	}

	client.Name = form.Name
	client.Company = form.Company
	client.Email = form.Email
	client.Phone = form.Phone
	client.Whatsapp = form.Whatsapp
	client.PropertyType = form.PropertyType
	client.Address = form.Address
	client.PreferredTheme = form.PreferredTheme
	client.Source = form.Source
	client.Status = form.Status
	client.Notes = form.Notes
	client.OwnerID = form.OwnerID

	if err := model.Save(r, &client); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Client profile updated.")

	return web.Back()
}

func Destroy(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.DeleteClient()); err != nil {
		return web.Fail(err)
	}

	client, err := model.FromRoute[models.Client](r)
	if err != nil {
		return web.Fail(err)
	}

	if err := model.Delete(r, &client); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Client removed.")

	return web.RedirectRoute("clients.index")
}
