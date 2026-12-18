package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createQuotationsTable(ctx context.Context) error {
	return schema.Create(ctx, "quotations", func(table *schema.Blueprint) {
		table.ID()
		table.String("quote_number").Unique()
		table.String("title")
		table.ForeignID("client_id").References("clients").CascadeOnDelete()
		table.ForeignID("project_id").Nullable().References("projects").NullOnDelete()
		table.ForeignID("created_by_id").Nullable().References("users").NullOnDelete()
		table.String("status").Default("Draft")
		table.BigInteger("subtotal_cents").Default(0)
		table.Integer("gst_rate_bps").Default(900)
		table.BigInteger("gst_cents").Default(0)
		table.BigInteger("total_cents").Default(0)
		table.String("valid_until").Nullable()
		table.Integer("casetrust_deposit_pct").Default(20)
		table.Text("notes").Nullable()
		table.Timestamps()

		table.Index("status", "client_id")
		table.Index("project_id")
	})
}
