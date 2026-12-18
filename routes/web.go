package routes

import (
	"net/http"

	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers/activities"
	"app/handlers/clients"
	"app/handlers/dashboard"
	"app/handlers/enquiries"
	"app/handlers/leadconversions"
	"app/handlers/leadexports"
	"app/handlers/leadfloorplans"
	"app/handlers/leads"
	"app/handlers/projectmilestones"
	"app/handlers/projects"
	"app/handlers/projectsiteops"
	"app/handlers/quotations"
	"app/handlers/registrations"
	"app/handlers/sessions"
	"app/handlers/team"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/", func(r *web.Request) *web.Response {
		if auth.Check(r) {
			return web.RedirectRoute("dashboard")
		}

		return web.RedirectRoute("login")
	}).Name("home")

	route.Get("/enquire", enquiries.Create).Name("enquire.create")
	route.Post("/enquire", enquiries.Store).Name("enquire.store")

	route.Middleware(auth.RedirectIfAuthenticated{}).Group(func(route *routing.Router) {
		route.Get("/login", sessions.Create).Name("login")
		route.Post("/login", sessions.Store)
		route.Get("/register", registrations.Create).Name("register")
		route.Post("/register", registrations.Store)
	})

	route.Middleware(auth.Authenticate{}).Group(func(route *routing.Router) {
		route.Post("/logout", sessions.Destroy).Name("logout")
		route.Get("/dashboard", dashboard.Show).Name("dashboard")

		route.Get("/leads", leads.Index).Name("leads.index")
		route.Post("/leads", leads.Store).Name("leads.store")
		route.Put("/leads/{lead}", leads.Update).Name("leads.update")
		route.Delete("/leads/{lead}", leads.Destroy).Name("leads.destroy")
		route.Post("/leads/{lead}/convert", leadconversions.Store).Name("leads.convert")
		route.Get("/leads/export", leadexports.Show).Name("leads.export")
		route.Get("/leads/{lead}/floorplan", leadfloorplans.Show).Name("leads.floorplan")

		route.Get("/clients", clients.Index).Name("clients.index")
		route.Post("/clients", clients.Store).Name("clients.store")
		route.Get("/clients/{client}", clients.Show).Name("clients.show")
		route.Put("/clients/{client}", clients.Update).Name("clients.update")
		route.Delete("/clients/{client}", clients.Destroy).Name("clients.destroy")

		route.Get("/projects", projects.Index).Name("projects.index")
		route.Post("/projects", projects.Store).Name("projects.store")
		route.Get("/projects/{project}", projects.Show).Name("projects.show")
		route.Put("/projects/{project}", projects.Update).Name("projects.update")
		route.Delete("/projects/{project}", projects.Destroy).Name("projects.destroy")
		route.Post("/projects/{project}/milestones", projectmilestones.Store).Name("projects.milestones.store")
		route.Put("/projects/{project}/milestones/{milestone}", projectmilestones.Update).Name("projects.milestones.update")
		route.Delete("/projects/{project}/milestones/{milestone}", projectmilestones.Destroy).Name("projects.milestones.destroy")

		route.Get("/site-ops", projectsiteops.Index).Name("siteops.index")
		route.Put("/site-ops/{project}", projectsiteops.Update).Name("siteops.update")

		route.Get("/quotations", quotations.Index).Name("quotations.index")
		route.Post("/quotations", quotations.Store).Name("quotations.store")
		route.Get("/quotations/{quotation}", quotations.Show).Name("quotations.show")
		route.Put("/quotations/{quotation}", quotations.Update).Name("quotations.update")
		route.Delete("/quotations/{quotation}", quotations.Destroy).Name("quotations.destroy")

		route.Get("/activities", activities.Index).Name("activities.index")
		route.Post("/activities", activities.Store).Name("activities.store")
		route.Put("/activities/{activity}", activities.Update).Name("activities.update")
		route.Delete("/activities/{activity}", activities.Destroy).Name("activities.destroy")

		route.Get("/team", team.Index).Name("team.index")
		route.Post("/team", team.Store).Name("team.store")
		route.Put("/team/{member}", team.Update).Name("team.update")
		route.Delete("/team/{member}", team.Destroy).Name("team.destroy")
	})

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
