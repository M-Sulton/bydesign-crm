package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createLeadsTable(ctx context.Context) error {
	return schema.Create(ctx, "leads", func(table *schema.Blueprint) {
		table.ID()
		table.String("code").Unique()
		table.String("name")
		table.String("phone")
		table.String("email")
		table.String("property_type")
		table.String("unit_type").Nullable()
		table.String("design_theme").Nullable()
		table.BigInteger("estimated_budget_cents").Default(0)
		table.String("source").Default("Website Enquire")
		table.String("stage").Default("New")
		table.String("priority").Default("Medium")
		table.ForeignID("assigned_id").Nullable().References("users").NullOnDelete()
		table.ForeignID("client_id").Nullable().References("clients").NullOnDelete()
		table.String("floorplan_path").Nullable()
		table.String("floorplan_name").Nullable()
		table.String("next_follow_up_date").Nullable()
		table.Text("notes").Nullable()
		table.Timestamps()

		table.Index("stage", "assigned_id")
		table.Index("property_type")
	})
}
