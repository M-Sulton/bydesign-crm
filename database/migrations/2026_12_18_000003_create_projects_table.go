package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createProjectsTable(ctx context.Context) error {
	return schema.Create(ctx, "projects", func(table *schema.Blueprint) {
		table.ID()
		table.String("code").Unique()
		table.String("title")
		table.ForeignID("client_id").References("clients").CascadeOnDelete()
		table.ForeignID("designer_id").Nullable().References("users").NullOnDelete()
		table.ForeignID("manager_id").Nullable().References("users").NullOnDelete()
		table.String("property_type")
		table.String("design_theme")
		table.String("address")
		table.String("stage").Default("Consultation")
		table.BigInteger("contract_value_cents").Default(0)
		table.Integer("progress").Default(0)
		table.String("start_date").Nullable()
		table.String("target_handover_date").Nullable()
		table.String("cover_image").Nullable()
		table.String("hdb_permit_ref").Nullable()
		table.Boolean("e0_plywood").Default(true)
		table.String("e0_cert_ref").Nullable()
		table.Boolean("site_cctv_active").Default(false)
		table.String("site_cctv_ref").Nullable()
		table.String("site_cctv_status").Default("Not Installed")
		table.Boolean("cctv_privacy_verified").Default(false)
		table.Boolean("smart_home_enabled").Default(false)
		table.String("smart_home_scope").Nullable()
		table.String("carpentry_status").Default("Pending")
		table.Text("notes").Nullable()
		table.Timestamps()

		table.Index("stage", "designer_id")
		table.Index("client_id")
	})
}
