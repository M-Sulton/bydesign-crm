package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createProjectMilestonesTable(ctx context.Context) error {
	return schema.Create(ctx, "project_milestones", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("project_id").References("projects").CascadeOnDelete()
		table.String("title")
		table.String("phase").Default("Design")
		table.String("due_date").Nullable()
		table.Boolean("is_completed").Default(false)
		table.Integer("sort_order").Default(0)
		table.Timestamp("completed_at").Nullable()
		table.Timestamps()

		table.Index("project_id", "sort_order")
	})
}
