package models

import (
	"context"
	"strconv"
	"strings"
	"time"

	"go.laravel.com/auth"
	"go.laravel.com/model"
)

const (
	RoleAdmin    = "admin"
	RoleManager  = "manager"
	RoleDesigner = "designer"
	RoleStaff    = "staff"
)

var ValidRoles = []string{RoleAdmin, RoleManager, RoleDesigner, RoleStaff}

type User struct {
	model.Model

	ID              int64      `json:"id"`
	Name            string     `json:"name"`
	Username        string     `json:"username"`
	Email           string     `json:"email"`
	Role            string     `json:"role"`
	Title           *string    `json:"title"`
	Phone           *string    `json:"phone"`
	IsActive        bool       `json:"is_active" db:",default"`
	EmailVerifiedAt *time.Time `json:"email_verified_at"`
	Password        string     `json:"-"`
	RememberToken   *string    `json:"-"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

var _ auth.Authenticatable = User{}

func (u User) AuthIdentifier() string {
	return strconv.FormatInt(u.ID, 10)
}

func (u User) AuthPassword() string {
	return u.Password
}

func (u User) AuthRememberToken() string {
	if u.RememberToken == nil {
		return ""
	}

	return *u.RememberToken
}

func (u User) IsAdmin() bool {
	return u.Role == RoleAdmin
}

func (u User) IsManagerOrAbove() bool {
	return u.Role == RoleAdmin || u.Role == RoleManager
}

func (u User) CanManageCRM() bool {
	return u.Role == RoleAdmin || u.Role == RoleManager || u.Role == RoleDesigner
}

func CurrentUser(ctx context.Context) *User {
	return auth.User[User](ctx)
}

func RoleLabel(role string) string {
	switch role {
	case RoleAdmin:
		return "Studio Director"
	case RoleManager:
		return "Project Manager"
	case RoleDesigner:
		return "Interior Designer"
	case RoleStaff:
		return "Workshop & Site Staff"
	default:
		return "Team Member"
	}
}

type Users struct {
	auth.ModelUsers[User]
}

func (Users) Find(ctx context.Context, id string) (*User, error) {
	user, err := model.Query[User]().WhereEq("is_active", true).Find(ctx, id)

	return auth.Found(&user, err)
}

// FindForLogin accepts either username or email while rejecting deactivated accounts.
func (Users) FindForLogin(ctx context.Context, login string) (*User, error) {
	normalized := strings.ToLower(strings.TrimSpace(login))
	if normalized == "" {
		return nil, nil
	}

	user, err := model.Query[User]().
		WhereEq("is_active", true).
		WhereEq("username", normalized).
		First(ctx)
	if found, ferr := auth.Found(&user, err); ferr != nil || found != nil {
		return found, ferr
	}

	user, err = model.Query[User]().
		WhereEq("is_active", true).
		WhereEq("email", normalized).
		First(ctx)

	return auth.Found(&user, err)
}

func (u Users) FindByEmail(ctx context.Context, email string) (*User, error) {
	normalized := strings.ToLower(strings.TrimSpace(email))
	user, err := model.Query[User]().
		WhereEq("is_active", true).
		WhereEq("email", normalized).
		First(ctx)

	return auth.Found(&user, err)
}

func ManageTeam() auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		if !user.IsAdmin() {
			return auth.Deny("Only Studio Directors can manage team members and roles.")
		}

		return nil
	}
}

func ManageLeads() auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		if !user.CanManageCRM() {
			return auth.Deny("Your role has read-only access to enquiries and leads.")
		}

		return nil
	}
}

func UpdateLead(lead *Lead) auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		if user.IsManagerOrAbove() {
			return nil
		}
		if user.Role == RoleDesigner && (lead.AssignedID == nil || *lead.AssignedID == user.ID) {
			return nil
		}

		return auth.Deny("You can only update leads assigned to you.")
	}
}

func DeleteLead() auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		if !user.IsManagerOrAbove() {
			return auth.Deny("Only Studio Directors or Project Managers can delete leads.")
		}

		return nil
	}
}

func ManageClients() auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		if !user.CanManageCRM() {
			return auth.Deny("Your role has read-only access to clients.")
		}

		return nil
	}
}

func DeleteClient() auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		if !user.IsAdmin() {
			return auth.Deny("Only Studio Directors can delete client records.")
		}

		return nil
	}
}

func ManageProjects() auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		if !user.CanManageCRM() {
			return auth.Deny("Only designers, managers, or directors can create or edit project details.")
		}

		return nil
	}
}

func UpdateProjectSiteOps() auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		return auth.Allow(user.IsActive)
	}
}

func DeleteProject() auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		if !user.IsAdmin() {
			return auth.Deny("Only Studio Directors can delete projects.")
		}

		return nil
	}
}

func ManageQuotations() auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		if !user.CanManageCRM() {
			return auth.Deny("Your role has read-only access to quotations.")
		}

		return nil
	}
}

func ApproveQuotation() auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		if !user.IsManagerOrAbove() {
			return auth.Deny("Only Project Managers or Studio Directors can approve quotations.")
		}

		return nil
	}
}

func DeleteQuotation() auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		if !user.IsAdmin() {
			return auth.Deny("Only Studio Directors can delete quotations.")
		}

		return nil
	}
}
