package leadconversions

import (
	"context"
	"fmt"

	"go.laravel.com/auth"
	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

func Store(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageLeads()); err != nil {
		return web.Fail(err)
	}

	lead, err := model.FromRoute[models.Lead](r)
	if err != nil {
		return web.Fail(err)
	}

	if lead.ClientID != nil {
		inertia.Flash(r, "toast", "This lead is already converted to a client.")

		return web.RedirectRoute("clients.show", *lead.ClientID)
	}

	now := date.Now(r)
	currentUser := models.CurrentUser(r)

	project, err := db.TransactionValue(r, func(ctx context.Context) (models.Project, error) {
		clientCount, err := model.Query[models.Client]().Count(ctx)
		if err != nil {
			return models.Project{}, err
		}

		client := models.Client{
			Code:           models.FormatCode("CL", clientCount+1, now.Year()),
			Name:           lead.Name,
			Email:          lead.Email,
			Phone:          lead.Phone,
			Whatsapp:       &lead.Phone,
			PropertyType:   lead.PropertyType,
			Address:        lead.UnitType,
			PreferredTheme: lead.DesignTheme,
			Source:         lead.Source,
			Status:         "Active",
			Notes:          lead.Notes,
			OwnerID:        lead.AssignedID,
		}
		if err := model.Create(ctx, &client); err != nil {
			return models.Project{}, err
		}

		projectCount, err := model.Query[models.Project]().Count(ctx)
		if err != nil {
			return models.Project{}, err
		}

		theme := "Modern Minimalist"
		if lead.DesignTheme != nil && *lead.DesignTheme != "" {
			theme = *lead.DesignTheme
		}
		address := lead.PropertyType
		if lead.UnitType != nil && *lead.UnitType != "" {
			address = *lead.UnitType
		}
		cover := "/images/brand/hero-minimalist.jpg"

		proj := models.Project{
			Code:               models.FormatCode("BDW", projectCount+1, now.Year()),
			Title:              fmt.Sprintf("%s %s", lead.Name, lead.PropertyType),
			ClientID:           client.ID,
			DesignerID:         lead.AssignedID,
			ManagerID:          &currentUser.ID,
			PropertyType:       lead.PropertyType,
			DesignTheme:        theme,
			Address:            address,
			Stage:              "Consultation",
			ContractValueCents: lead.EstimatedBudgetCents,
			Progress:           10,
			StartDate:          new(now.Format("2006-01-02")),
			CoverImage:         &cover,
			E0Plywood:          true,
			SiteCCTVStatus:     "Scheduled",
			CarpentryStatus:    "Pending",
			Notes:              lead.Notes,
		}
		if err := model.Create(ctx, &proj); err != nil {
			return models.Project{}, err
		}

		lead.ClientID = &client.ID
		lead.Stage = "Won"
		if err := model.Save(ctx, &lead); err != nil {
			return models.Project{}, err
		}

		desc := fmt.Sprintf("Converted from lead %s into client %s and project %s.", lead.Code, client.Code, proj.Code)
		act := models.Activity{
			Type:          "Note",
			Title:         "Lead converted to active project",
			Description:   &desc,
			LeadID:        &lead.ID,
			ClientID:      &client.ID,
			ProjectID:     &proj.ID,
			AssignedID:    lead.AssignedID,
			CreatedByID:   &currentUser.ID,
			ScheduledDate: new(now.Format("2006-01-02")),
			CompletedAt:   &now,
		}
		if err := model.Create(ctx, &act); err != nil {
			return models.Project{}, err
		}

		return proj, nil
	})
	if err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", fmt.Sprintf("Converted %s to project %s.", lead.Name, project.Code))

	return web.RedirectRoute("projects.show", &project)
}
