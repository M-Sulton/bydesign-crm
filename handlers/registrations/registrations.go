package registrations

import (
	"go.laravel.com/auth"
	"go.laravel.com/event"
	"go.laravel.com/hash"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type RegisterForm struct {
	Name                 string  `json:"name"`
	Username             string  `json:"username" transform:"lowercase"`
	Email                string  `json:"email" transform:"lowercase"`
	Phone                *string `json:"phone"`
	Role                 string  `json:"role"`
	Password             string  `json:"password"`
	PasswordConfirmation string  `json:"password_confirmation"`
}

func (f *RegisterForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(120)),
		rule.Field(&f.Username, rule.Required, rule.Min(3), rule.Max(40), model.Unique[models.User]()),
		rule.Field(&f.Email, rule.Required, rule.Email, rule.Max(255), model.Unique[models.User]()),
		rule.Field(&f.Phone, rule.Max(40)),
		rule.Field(&f.Role, rule.Required),
		rule.Field(&f.Password, rule.Required, rule.Min(8), hash.Password, rule.Confirmed),
	)
}

func Create(r *web.Request) *web.Response {
	return inertia.Render("Auth/Register")
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[RegisterForm]()
	if err != nil {
		return web.Fail(err)
	}

	// Self-registration only grants non-privileged studio roles.
	if form.Role != models.RoleDesigner && form.Role != models.RoleStaff {
		return web.Invalid("role", "Select Interior Designer or Workshop & Site Staff.")
	}

	hashed, err := hash.Make(r, form.Password)
	if err != nil {
		return web.Fail(err)
	}

	// Self-registration only grants non-privileged studio roles.
	if form.Role != models.RoleDesigner && form.Role != models.RoleStaff {
		return web.Invalid("role", "Select Interior Designer or Workshop & Site Staff.")
	}

	title := "Interior Designer"
	if form.Role == models.RoleStaff {
		title = "Workshop & Site Staff"
	}

	user := models.User{
		Name:     form.Name,
		Username: form.Username,
		Email:    form.Email,
		Phone:    form.Phone,
		Role:     form.Role,
		Title:    &title,
		IsActive: true,
		Password: hashed,
	}
	if err := model.Create(r, &user); err != nil {
		return web.Fail(err)
	}

	if err := event.Dispatch(r, auth.Registered[models.User]{User: user}); err != nil {
		return web.Fail(err)
	}

	if err := auth.Login(r, &user, false); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Account created. Welcome to By Design Works CRM.")

	return web.RedirectRoute("dashboard")
}
