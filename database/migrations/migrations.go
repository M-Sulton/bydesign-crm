package migrations

import "go.laravel.com/db"

var All = []db.Migration{
	{Name: "0001_01_01_000000_create_users_table", Run: createUsersTable},
	{Name: "0001_01_01_000001_create_sessions_table", Run: createSessionsTable},
	{Name: "0001_01_01_000002_create_cache_table", Run: createCacheTable},
	{Name: "0001_01_01_000003_create_jobs_table", Run: createJobsTable},
	{Name: "2026_12_18_000001_create_clients_table", Run: createClientsTable},
	{Name: "2026_12_18_000002_create_leads_table", Run: createLeadsTable},
	{Name: "2026_12_18_000003_create_projects_table", Run: createProjectsTable},
	{Name: "2026_12_18_000004_create_project_milestones_table", Run: createProjectMilestonesTable},
	{Name: "2026_12_18_000005_create_quotations_table", Run: createQuotationsTable},
	{Name: "2026_12_18_000006_create_quotation_items_table", Run: createQuotationItemsTable},
	{Name: "2026_12_18_000007_create_activities_table", Run: createActivitiesTable},
}
