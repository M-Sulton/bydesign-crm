package activities

import (
	"go.laravel.com/auth"
	"go.laravel.com/date"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type ActivityFilters struct {
	Filter string `json:"filter"`
	Type   string `json:"type"`
}

type ActivityForm struct {
	Type          string  `json:"type"`
	Title         string  `json:"title"`
	Description   *string `json:"description"`
	LeadID        *int64  `json:"lead_id"`
	ClientID      *int64  `json:"client_id"`
	ProjectID     *int64  `json:"project_id"`
	AssignedID    *int64  `json:"assigned_id"`
	ScheduledDate *string `json:"scheduled_date"`
	ScheduledTime *string `json:"scheduled_time"`
}

func (f *ActivityForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Type, rule.Required),
		rule.Field(&f.Title, rule.Required, rule.Max(180)),
		rule.Field(&f.Description, rule.Max(2000)),
	)
}

type ToggleActivity struct {
	Completed bool `json:"completed"`
}

func (f *ToggleActivity) Rules() validation.Rules {
	return validation.For(f)
}

func Index(r *web.Request) *web.Response {
	var filters ActivityFilters
	_ = r.QueryInto(&filters)
	if filters.Filter == "" {
		filters.Filter = "open"
	}

	today := date.Now(r).Format("2006-01-02")

	all, err := model.Query[models.Activity]().
		With("lead", "client", "project", "assigned").
		OrderBy("scheduled_date").
		OrderByDesc("id").
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	filtered := make([]models.Activity, 0, len(all))
	counts := map[string]int{
		"open":      0,
		"overdue":   0,
		"today":     0,
		"upcoming":  0,
		"completed": 0,
	}

	for _, a := range all {
		done := a.CompletedAt != nil
		if done {
			counts["completed"]++
		} else {
			counts["open"]++
			if a.ScheduledDate != nil && *a.ScheduledDate < today {
				counts["overdue"]++
			} else if a.ScheduledDate != nil && *a.ScheduledDate == today {
				counts["today"]++
			} else {
				counts["upcoming"]++
			}
		}

		if filters.Type != "" && filters.Type != "all" && a.Type != filters.Type {
			continue
		}
		switch filters.Filter {
		case "open":
			if done {
				continue
			}
		case "overdue":
			if done || a.ScheduledDate == nil || *a.ScheduledDate >= today {
				continue
			}
		case "today":
			if done || a.ScheduledDate == nil || *a.ScheduledDate != today {
				continue
			}
		case "upcoming":
			if done || (a.ScheduledDate != nil && *a.ScheduledDate <= today) {
				continue
			}
		case "completed":
			if !done {
				continue
			}
		}
		filtered = append(filtered, a)
	}

	leads, _ := model.Query[models.Lead]().OrderByDesc("id").Get(r)
	clients, _ := model.Query[models.Client]().OrderBy("name").Get(r)
	projects, _ := model.Query[models.Project]().OrderByDesc("id").Get(r)
	users, _ := model.Query[models.User]().WhereEq("is_active", true).OrderBy("name").Get(r)

	return inertia.Render("Activities/Index", inertia.Props{
		"activities": filtered,
		"counts":     counts,
		"today":      today,
		"filters":    filters,
		"types":      models.ActivityTypes,
		"leads":      leads,
		"clients":    clients,
		"projects":   projects,
		"team":       users,
	})
}

func Store(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.UpdateProjectSiteOps()); err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[ActivityForm]()
	if err != nil {
		return web.Fail(err)
	}

	if !models.ContainsString(models.ActivityTypes, form.Type) {
		return web.Invalid("type", "Select a valid activity type.")
	}

	user := models.CurrentUser(r)
	assignedID := form.AssignedID
	if assignedID == nil {
		assignedID = &user.ID
	}

	act := models.Activity{
		Type:          form.Type,
		Title:         form.Title,
		Description:   form.Description,
		LeadID:        form.LeadID,
		ClientID:      form.ClientID,
		ProjectID:     form.ProjectID,
		AssignedID:    assignedID,
		CreatedByID:   &user.ID,
		ScheduledDate: form.ScheduledDate,
		ScheduledTime: form.ScheduledTime,
	}
	if err := model.Create(r, &act); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Activity scheduled.")

	return web.Back()
}

func Update(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.UpdateProjectSiteOps()); err != nil {
		return web.Fail(err)
	}

	act, err := model.FromRoute[models.Activity](r)
	if err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[ToggleActivity]()
	if err != nil {
		return web.Fail(err)
	}

	if form.Completed {
		now := date.Now(r)
		act.CompletedAt = &now
	} else {
		act.CompletedAt = nil
	}

	if err := model.Save(r, &act); err != nil {
		return web.Fail(err)
	}

	return web.Back()
}

func Destroy(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageLeads()); err != nil {
		return web.Fail(err)
	}

	act, err := model.FromRoute[models.Activity](r)
	if err != nil {
		return web.Fail(err)
	}

	if err := model.Delete(r, &act); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Activity deleted.")

	return web.Back()
}
