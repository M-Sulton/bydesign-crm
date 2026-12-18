package team

import (
	"go.laravel.com/auth"
	"go.laravel.com/hash"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type StoreMember struct {
	Name     string  `json:"name"`
	Username string  `json:"username" transform:"lowercase"`
	Email    string  `json:"email" transform:"lowercase"`
	Role     string  `json:"role"`
	Title    *string `json:"title"`
	Phone    *string `json:"phone"`
	Password string  `json:"password"`
}

func (f *StoreMember) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(120)),
		rule.Field(&f.Username, rule.Required, rule.Min(3), rule.Max(40), model.Unique[models.User]()),
		rule.Field(&f.Email, rule.Required, rule.Email, rule.Max(255), model.Unique[models.User]()),
		rule.Field(&f.Role, rule.Required),
		rule.Field(&f.Title, rule.Max(100)),
		rule.Field(&f.Phone, rule.Max(40)),
		rule.Field(&f.Password, rule.Required, rule.Min(8), hash.Password),
	)
}

type UpdateMember struct {
	Name     string  `json:"name"`
	Role     string  `json:"role"`
	Title    *string `json:"title"`
	Phone    *string `json:"phone"`
	IsActive bool    `json:"is_active"`
	Password *string `json:"password"`
}

func (f *UpdateMember) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(120)),
		rule.Field(&f.Role, rule.Required),
		rule.Field(&f.Title, rule.Max(100)),
		rule.Field(&f.Phone, rule.Max(40)),
		rule.Field(&f.Password, rule.Min(8), hash.Password),
	)
}

func Index(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageTeam()); err != nil {
		return web.Fail(err)
	}

	users, err := model.Query[models.User]().OrderBy("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	roles := []map[string]string{
		{"value": models.RoleAdmin, "label": models.RoleLabel(models.RoleAdmin), "summary": "Full access across studio modules, team roles, deletions, and approvals."},
		{"value": models.RoleManager, "label": models.RoleLabel(models.RoleManager), "summary": "Manage leads, projects, site ops, activities, and quotation approvals."},
		{"value": models.RoleDesigner, "label": models.RoleLabel(models.RoleDesigner), "summary": "Handle assigned enquiries, clients, proposals, and design projects."},
		{"value": models.RoleStaff, "label": models.RoleLabel(models.RoleStaff), "summary": "Update site CCTV, carpentry workshop status, and scheduled tasks."},
	}

	return inertia.Render("Team/Index", inertia.Props{
		"members": users,
		"roles":   roles,
	})
}

func Store(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageTeam()); err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[StoreMember]()
	if err != nil {
		return web.Fail(err)
	}

	if !models.ContainsString(models.ValidRoles, form.Role) {
		return web.Invalid("role", "Select a valid studio role.")
	}

	hashed, err := hash.Make(r, form.Password)
	if err != nil {
		return web.Fail(err)
	}

	member := models.User{
		Name:     form.Name,
		Username: form.Username,
		Email:    form.Email,
		Role:     form.Role,
		Title:    form.Title,
		Phone:    form.Phone,
		IsActive: true,
		Password: hashed,
	}
	if err := model.Create(r, &member); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Team member added.")

	return web.RedirectRoute("team.index")
}

func Update(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageTeam()); err != nil {
		return web.Fail(err)
	}

	member, err := model.FromRoute[models.User](r, "member")
	if err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[UpdateMember]()
	if err != nil {
		return web.Fail(err)
	}

	if !models.ContainsString(models.ValidRoles, form.Role) {
		return web.Invalid("role", "Select a valid studio role.")
	}

	current := models.CurrentUser(r)
	if current != nil && current.ID == member.ID {
		if !form.IsActive {
			return web.Invalid("is_active", "You cannot deactivate your own active director account.")
		}
		if form.Role != models.RoleAdmin {
			return web.Invalid("role", "You cannot remove your own Studio Director role.")
		}
	}

	member.Name = form.Name
	member.Role = form.Role
	member.Title = form.Title
	member.Phone = form.Phone
	member.IsActive = form.IsActive
	if form.Password != nil && *form.Password != "" {
		hashed, err := hash.Make(r, *form.Password)
		if err != nil {
			return web.Fail(err)
		}
		member.Password = hashed
	}

	if err := model.Save(r, &member); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Team member updated.")

	return web.RedirectRoute("team.index")
}

func Destroy(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageTeam()); err != nil {
		return web.Fail(err)
	}

	member, err := model.FromRoute[models.User](r, "member")
	if err != nil {
		return web.Fail(err)
	}

	current := models.CurrentUser(r)
	if current != nil && current.ID == member.ID {
		return web.Invalid("member", "You cannot delete your own account while signed in.")
	}

	if err := model.Delete(r, &member); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Team member removed.")

	return web.RedirectRoute("team.index")
}
