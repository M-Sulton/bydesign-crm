package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createQuotationItemsTable(ctx context.Context) error {
	return schema.Create(ctx, "quotation_items", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("quotation_id").References("quotations").CascadeOnDelete()
		table.String("category")
		table.String("description")
		table.Integer("quantity").Default(1)
		table.String("unit").Default("lot")
		table.BigInteger("unit_price_cents").Default(0)
		table.BigInteger("line_total_cents").Default(0)
		table.Integer("sort_order").Default(0)
		table.Timestamps()

		table.Index("quotation_id", "sort_order")
	})
}
