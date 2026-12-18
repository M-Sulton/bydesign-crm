package projects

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

type ProjectFilters struct {
	Search string `json:"search"`
	Stage  string `json:"stage"`
	Scope  string `json:"scope"`
}

type ProjectForm struct {
	Title              string  `json:"title"`
	ClientID           int64   `json:"client_id"`
	DesignerID         *int64  `json:"designer_id"`
	ManagerID          *int64  `json:"manager_id"`
	PropertyType       string  `json:"property_type"`
	DesignTheme        string  `json:"design_theme"`
	Address            string  `json:"address"`
	Stage              string  `json:"stage"`
	ContractValueSGD   int64   `json:"contract_value_sgd"`
	Progress           int64   `json:"progress"`
	StartDate          *string `json:"start_date"`
	TargetHandoverDate *string `json:"target_handover_date"`
	CoverImage         *string `json:"cover_image"`
	HDBPermitRef       *string `json:"hdb_permit_ref"`
	E0Plywood          bool    `json:"e0_plywood"`
	E0CertRef          *string `json:"e0_cert_ref"`
	SiteCCTVActive     bool    `json:"site_cctv_active"`
	SiteCCTVRef        *string `json:"site_cctv_ref"`
	SiteCCTVStatus     string  `json:"site_cctv_status"`
	SmartHomeEnabled   bool    `json:"smart_home_enabled"`
	SmartHomeScope     *string `json:"smart_home_scope"`
	CarpentryStatus    string  `json:"carpentry_status"`
	Notes              *string `json:"notes"`
}

func (f *ProjectForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Title, rule.Required, rule.Max(160)),
		rule.Field(&f.ClientID, rule.Required),
		rule.Field(&f.PropertyType, rule.Required),
		rule.Field(&f.DesignTheme, rule.Required),
		rule.Field(&f.Address, rule.Required, rule.Max(255)),
		rule.Field(&f.Stage, rule.Required),
		rule.Field(&f.ContractValueSGD, rule.Min(0), rule.Max(20000000)),
		rule.Field(&f.Progress, rule.Min(0), rule.Max(100)),
		rule.Field(&f.Notes, rule.Max(3000)),
	)
}

func Index(r *web.Request) *web.Response {
	var filters ProjectFilters
	_ = r.QueryInto(&filters)

	allProjects, err := model.Query[models.Project]().
		With("client", "designer", "manager", "milestones").
		OrderByDesc("id").
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	q := strings.ToLower(strings.TrimSpace(filters.Search))
	filtered := make([]models.Project, 0, len(allProjects))
	var totalContractCents int64
	stageCounts := make(map[string]int, len(models.ProjectStages))

	for _, p := range allProjects {
		stageCounts[p.Stage]++
		totalContractCents += p.ContractValueCents
		if filters.Stage != "" && filters.Stage != "all" && p.Stage != filters.Stage {
			continue
		}
		if filters.Scope == "cctv" && !p.SiteCCTVActive && p.SiteCCTVStatus != "Online" {
			continue
		}
		if filters.Scope == "smart_home" && !p.SmartHomeEnabled {
			continue
		}
		if filters.Scope == "e0" && !p.E0Plywood {
			continue
		}
		if q != "" {
			clientName := ""
			if p.Client != nil {
				clientName = p.Client.Name
			}
			hay := strings.ToLower(p.Title + " " + p.Code + " " + p.Address + " " + p.DesignTheme + " " + clientName)
			if !strings.Contains(hay, q) {
				continue
			}
		}
		filtered = append(filtered, p)
	}

	clients, err := model.Query[models.Client]().OrderBy("name").Get(r)
	if err != nil {
		return web.Fail(err)
	}
	users, err := model.Query[models.User]().WhereEq("is_active", true).OrderBy("name").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Projects/Index", inertia.Props{
		"projects":           filtered,
		"allCount":           len(allProjects),
		"totalContractCents": totalContractCents,
		"stageCounts":        stageCounts,
		"filters":            filters,
		"clients":            clients,
		"team":               users,
		"propertyTypes":      models.PropertyTypes,
		"designThemes":       models.DesignThemes,
		"stages":             models.ProjectStages,
		"cctvStatuses":       models.CCTVStatuses,
		"carpentryStatuses":  models.CarpentryStatuses,
		"coverImages":        models.StudioCoverImages,
	})
}

func Show(r *web.Request) *web.Response {
	project, err := model.FromRoute[models.Project](r)
	if err != nil {
		return web.Fail(err)
	}

	client, _ := model.Find[models.Client](r, project.ClientID)
	var designer, manager *models.User
	if project.DesignerID != nil {
		if u, err := model.Find[models.User](r, *project.DesignerID); err == nil {
			designer = &u
		}
	}
	if project.ManagerID != nil {
		if u, err := model.Find[models.User](r, *project.ManagerID); err == nil {
			manager = &u
		}
	}

	milestones, err := model.Query[models.ProjectMilestone]().
		WhereEq("project_id", project.ID).
		OrderBy("sort_order").
		OrderBy("id").
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	quotations, err := model.Query[models.Quotation]().
		WhereEq("project_id", project.ID).
		OrderByDesc("id").
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	activities, err := model.Query[models.Activity]().
		WhereEq("project_id", project.ID).
		With("assigned").
		OrderBy("scheduled_date").
		OrderByDesc("id").
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	clients, err := model.Query[models.Client]().OrderBy("name").Get(r)
	if err != nil {
		return web.Fail(err)
	}
	users, err := model.Query[models.User]().WhereEq("is_active", true).OrderBy("name").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Projects/Show", inertia.Props{
		"project":           project,
		"client":            client,
		"designer":          designer,
		"manager":           manager,
		"milestones":        milestones,
		"quotations":        quotations,
		"activities":        activities,
		"clients":           clients,
		"team":              users,
		"propertyTypes":     models.PropertyTypes,
		"designThemes":      models.DesignThemes,
		"stages":            models.ProjectStages,
		"cctvStatuses":      models.CCTVStatuses,
		"carpentryStatuses": models.CarpentryStatuses,
		"coverImages":       models.StudioCoverImages,
		"activityTypes":     models.ActivityTypes,
	})
}

func Store(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageProjects()); err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[ProjectForm]()
	if err != nil {
		return web.Fail(err)
	}

	if !models.ContainsString(models.PropertyTypes, form.PropertyType) {
		return web.Invalid("property_type", "Select a valid property type.")
	}
	if !models.ContainsString(models.ProjectStages, form.Stage) {
		return web.Invalid("stage", "Select a valid project stage.")
	}

	if _, err := model.Find[models.Client](r, form.ClientID); err != nil {
		return web.Invalid("client_id", "Selected client does not exist.")
	}

	count, err := model.Query[models.Project]().Count(r)
	if err != nil {
		return web.Fail(err)
	}

	cover := "/images/brand/hero-minimalist.jpg"
	if form.CoverImage != nil && models.ContainsString(models.StudioCoverImages, *form.CoverImage) {
		cover = *form.CoverImage
	}

	cctvStatus := form.SiteCCTVStatus
	if !models.ContainsString(models.CCTVStatuses, cctvStatus) {
		cctvStatus = "Not Installed"
	}
	carpStatus := form.CarpentryStatus
	if !models.ContainsString(models.CarpentryStatuses, carpStatus) {
		carpStatus = "Pending"
	}

	project := models.Project{
		Code:               models.FormatCode("BDW", count+1, date.Now(r).Year()),
		Title:              form.Title,
		ClientID:           form.ClientID,
		DesignerID:         form.DesignerID,
		ManagerID:          form.ManagerID,
		PropertyType:       form.PropertyType,
		DesignTheme:        form.DesignTheme,
		Address:            form.Address,
		Stage:              form.Stage,
		ContractValueCents: form.ContractValueSGD * 100,
		Progress:           form.Progress,
		StartDate:          form.StartDate,
		TargetHandoverDate: form.TargetHandoverDate,
		CoverImage:         &cover,
		HDBPermitRef:       form.HDBPermitRef,
		E0Plywood:          form.E0Plywood,
		E0CertRef:          form.E0CertRef,
		SiteCCTVActive:     form.SiteCCTVActive,
		SiteCCTVRef:        form.SiteCCTVRef,
		SiteCCTVStatus:     cctvStatus,
		SmartHomeEnabled:   form.SmartHomeEnabled,
		SmartHomeScope:     form.SmartHomeScope,
		CarpentryStatus:    carpStatus,
		Notes:              form.Notes,
	}
	if err := model.Create(r, &project); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Project "+project.Code+" created.")

	return web.RedirectRoute("projects.show", &project)
}

func Update(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageProjects()); err != nil {
		return web.Fail(err)
	}

	project, err := model.FromRoute[models.Project](r)
	if err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[ProjectForm]()
	if err != nil {
		return web.Fail(err)
	}

	if !models.ContainsString(models.ProjectStages, form.Stage) {
		return web.Invalid("stage", "Select a valid project stage.")
	}

	project.Title = form.Title
	project.ClientID = form.ClientID
	project.DesignerID = form.DesignerID
	project.ManagerID = form.ManagerID
	project.PropertyType = form.PropertyType
	project.DesignTheme = form.DesignTheme
	project.Address = form.Address
	project.Stage = form.Stage
	project.ContractValueCents = form.ContractValueSGD * 100
	project.Progress = form.Progress
	project.StartDate = form.StartDate
	project.TargetHandoverDate = form.TargetHandoverDate
	if form.CoverImage != nil && models.ContainsString(models.StudioCoverImages, *form.CoverImage) {
		project.CoverImage = form.CoverImage
	}
	project.HDBPermitRef = form.HDBPermitRef
	project.E0Plywood = form.E0Plywood
	project.E0CertRef = form.E0CertRef
	project.SiteCCTVActive = form.SiteCCTVActive
	project.SiteCCTVRef = form.SiteCCTVRef
	if models.ContainsString(models.CCTVStatuses, form.SiteCCTVStatus) {
		project.SiteCCTVStatus = form.SiteCCTVStatus
	}
	project.SmartHomeEnabled = form.SmartHomeEnabled
	project.SmartHomeScope = form.SmartHomeScope
	if models.ContainsString(models.CarpentryStatuses, form.CarpentryStatus) {
		project.CarpentryStatus = form.CarpentryStatus
	}
	project.Notes = form.Notes

	if err := model.Save(r, &project); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Project "+project.Code+" updated.")

	return web.Back()
}

func Destroy(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.DeleteProject()); err != nil {
		return web.Fail(err)
	}

	project, err := model.FromRoute[models.Project](r)
	if err != nil {
		return web.Fail(err)
	}

	if err := model.Delete(r, &project); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Project deleted.")

	return web.RedirectRoute("projects.index")
}
