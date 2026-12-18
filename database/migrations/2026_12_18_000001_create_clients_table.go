package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createClientsTable(ctx context.Context) error {
	return schema.Create(ctx, "clients", func(table *schema.Blueprint) {
		table.ID()
		table.String("code").Unique()
		table.String("name")
		table.String("company").Nullable()
		table.String("email")
		table.String("phone")
		table.String("whatsapp").Nullable()
		table.String("property_type")
		table.String("address").Nullable()
		table.String("preferred_theme").Nullable()
		table.String("source").Default("Website Enquire")
		table.String("status").Default("Active")
		table.Text("notes").Nullable()
		table.ForeignID("owner_id").Nullable().References("users").NullOnDelete()
		table.Timestamps()

		table.Index("status", "property_type")
		table.Index("owner_id")
	})
}
