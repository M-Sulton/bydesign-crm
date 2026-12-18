package factories

import (
	"strings"

	"go.laravel.com/factory"

	"app/models"
)

var User = factory.New(func(fake *factory.Faker) models.User {
	email := strings.ToLower(fake.Unique().Email())
	username := strings.Split(email, "@")[0]

	return models.User{
		Name:            fake.Name(),
		Username:        username,
		Email:           email,
		Role:            models.RoleDesigner,
		IsActive:        true,
		EmailVerifiedAt: new(fake.Now()),
		Password:        fake.Password(),
	}
})
