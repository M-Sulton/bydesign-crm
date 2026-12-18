package bootstrap

import (
	laravel "go.laravel.com"
	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/db"
	"go.laravel.com/db/sqlite"
	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/commands"
	"app/database/migrations"
	"app/database/schema"
	"app/database/seeders"
	"app/jobs"
	"app/listeners"
	"app/models"
	"app/resources"
	"app/routes"
	"app/services"
)

func Options() laravel.Options {
	return laravel.Options{
		Routes: laravel.Routes{
			Web:      routes.Web,
			API:      routes.API,
			Channels: routes.Channels,
			Health:   "/up",
		},
		Middleware: func(m *laravel.Middleware, cfg *config.Config) {
			m.Web.Append(auth.Session[models.User]{Username: "username"})

			m.Web.Append(inertia.Middleware{
				Share:          share,
				ErrorPage:      "Error",
				EncryptHistory: true,
			})
		},
		Users: []laravel.UserProvider{
			laravel.Users[models.User](models.Users{}),
		},
		Views: resources.Views,

		Drivers:    []db.Driver{sqlite.Driver},
		Migrations: migrations.All,
		Schema:     schema.Dumps,
		Seeders:    seeders.All,

		Commands:  commands.All,
		Schedule:  commands.Schedule,
		Listeners: listeners.All,
		Jobs:      jobs.All,

		Services: laravel.BuildServices(services.New),
	}
}

func share(r *web.Request) (inertia.Props, error) {
	props := inertia.Props{
		"name":   config.From(r).App.Name,
		"status": r.Session().Get("status"),
		"brand": map[string]string{
			"name":     "By Design Works",
			"legal":    "BY DESIGN WORKS PTE. LTD.",
			"address":  "VERTEX Tower B, 33 Ubi Ave 3, #08-32, Singapore 408868",
			"phone":    "+65 8789 8250",
			"email":    "contact@bydesignworks.com",
			"license":  "HDB HB-08-6397C",
			"website":  "https://bydesignworks.com",
			"logoUrl":  "/images/brand/logo-bydesign-50.png",
			"iconUrl":  "/images/brand/site-icon.png",
			"badgeUrl": "/images/brand/casetrust-hdb.png",
		},
	}

	if user := models.CurrentUser(r); user != nil {
		props["auth"] = map[string]any{
			"user": map[string]any{
				"id":         user.ID,
				"name":       user.Name,
				"username":   user.Username,
				"email":      user.Email,
				"role":       user.Role,
				"role_label": models.RoleLabel(user.Role),
				"title":      user.Title,
				"phone":      user.Phone,
			},
			"can": map[string]bool{
				"manageTeam":      user.IsAdmin(),
				"manageLeads":     user.CanManageCRM(),
				"deleteLeads":     user.IsManagerOrAbove(),
				"manageClients":   user.CanManageCRM(),
				"deleteClients":   user.IsAdmin(),
				"manageProjects":  user.CanManageCRM(),
				"deleteProjects":  user.IsAdmin(),
				"manageSiteOps":   user.IsActive,
				"manageQuotes":    user.CanManageCRM(),
				"approveQuotes":   user.IsManagerOrAbove(),
				"deleteQuotes":    user.IsAdmin(),
			},
		}
	} else {
		props["auth"] = map[string]any{
			"user": nil,
			"can":  map[string]bool{},
		}
	}

	return props, nil
}
