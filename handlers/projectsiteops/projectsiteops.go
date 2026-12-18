package projectsiteops

import (
	"go.laravel.com/auth"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type UpdateSiteOps struct {
	SiteCCTVActive      bool    `json:"site_cctv_active"`
	SiteCCTVRef         *string `json:"site_cctv_ref"`
	SiteCCTVStatus      string  `json:"site_cctv_status"`
	CCTVPrivacyVerified bool    `json:"cctv_privacy_verified"`
	E0Plywood           bool    `json:"e0_plywood"`
	E0CertRef           *string `json:"e0_cert_ref"`
	CarpentryStatus     string  `json:"carpentry_status"`
	SmartHomeEnabled    bool    `json:"smart_home_enabled"`
	SmartHomeScope      *string `json:"smart_home_scope"`
}

func (f *UpdateSiteOps) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.SiteCCTVStatus, rule.Required),
		rule.Field(&f.CarpentryStatus, rule.Required),
		rule.Field(&f.SiteCCTVRef, rule.Max(80)),
		rule.Field(&f.E0CertRef, rule.Max(80)),
		rule.Field(&f.SmartHomeScope, rule.Max(255)),
	)
}

func Index(r *web.Request) *web.Response {
	projects, err := model.Query[models.Project]().
		With("client", "designer", "manager").
		OrderByDesc("id").
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	var cctvOnline, workshopActive, e0Verified, smartHomeCount int
	for _, p := range projects {
		if p.SiteCCTVStatus == "Online" {
			cctvOnline++
		}
		if p.CarpentryStatus != "Pending" && p.CarpentryStatus != "Installed" {
			workshopActive++
		}
		if p.E0Plywood && p.E0CertRef != nil && *p.E0CertRef != "" {
			e0Verified++
		}
		if p.SmartHomeEnabled {
			smartHomeCount++
		}
	}

	return inertia.Render("SiteOps/Index", inertia.Props{
		"projects":          projects,
		"cctvStatuses":      models.CCTVStatuses,
		"carpentryStatuses": models.CarpentryStatuses,
		"summary": map[string]int{
			"cctvOnline":     cctvOnline,
			"workshopActive": workshopActive,
			"e0Verified":     e0Verified,
			"smartHomeCount": smartHomeCount,
		},
	})
}

func Update(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.UpdateProjectSiteOps()); err != nil {
		return web.Fail(err)
	}

	project, err := model.FromRoute[models.Project](r)
	if err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[UpdateSiteOps]()
	if err != nil {
		return web.Fail(err)
	}

	if !models.ContainsString(models.CCTVStatuses, form.SiteCCTVStatus) {
		return web.Invalid("site_cctv_status", "Select a valid CCTV status.")
	}
	if !models.ContainsString(models.CarpentryStatuses, form.CarpentryStatus) {
		return web.Invalid("carpentry_status", "Select a valid workshop status.")
	}

	project.SiteCCTVActive = form.SiteCCTVActive || form.SiteCCTVStatus == "Online"
	project.SiteCCTVRef = form.SiteCCTVRef
	project.SiteCCTVStatus = form.SiteCCTVStatus
	project.CCTVPrivacyVerified = form.CCTVPrivacyVerified
	project.E0Plywood = form.E0Plywood
	project.E0CertRef = form.E0CertRef
	project.CarpentryStatus = form.CarpentryStatus
	project.SmartHomeEnabled = form.SmartHomeEnabled
	project.SmartHomeScope = form.SmartHomeScope

	if err := model.Save(r, &project); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Site ops updated for "+project.Code+".")

	return web.Back()
}
