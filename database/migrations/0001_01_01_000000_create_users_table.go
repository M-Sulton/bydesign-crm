package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createUsersTable(ctx context.Context) error {
	return schema.Create(ctx, "users", func(table *schema.Blueprint) {
		table.ID()
		table.String("name")
		table.String("username").Unique()
		table.String("email").Unique()
		table.String("role").Default("designer")
		table.String("title").Nullable()
		table.String("phone").Nullable()
		table.Boolean("is_active").Default(true)
		table.Timestamp("email_verified_at").Nullable()
		table.String("password")
		table.RememberToken()
		table.Timestamps()

		table.Index("role", "is_active")
	})
}
