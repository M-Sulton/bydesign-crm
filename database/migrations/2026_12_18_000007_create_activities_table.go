package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createActivitiesTable(ctx context.Context) error {
	return schema.Create(ctx, "activities", func(table *schema.Blueprint) {
		table.ID()
		table.String("type")
		table.String("title")
		table.Text("description").Nullable()
		table.ForeignID("lead_id").Nullable().References("leads").CascadeOnDelete()
		table.ForeignID("client_id").Nullable().References("clients").CascadeOnDelete()
		table.ForeignID("project_id").Nullable().References("projects").CascadeOnDelete()
		table.ForeignID("assigned_id").Nullable().References("users").NullOnDelete()
		table.ForeignID("created_by_id").Nullable().References("users").NullOnDelete()
		table.String("scheduled_date").Nullable()
		table.String("scheduled_time").Nullable()
		table.Timestamp("completed_at").Nullable()
		table.Timestamps()

		table.Index("assigned_id", "scheduled_date")
		table.Index("project_id")
		table.Index("lead_id")
	})
}
