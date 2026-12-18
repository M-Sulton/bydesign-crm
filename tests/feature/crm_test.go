package feature_test

import (
	"fmt"
	"strings"
	"testing"

	"go.laravel.com/model"

	"app/models"
	"app/tests"
)

func TestGuestsAreRedirectedToLogin(t *testing.T) {
	client := tests.New(t)

	client.Get("/").AssertRedirect("/login")
	client.Get("/dashboard").AssertRedirect("/login")
	client.Get("/leads").AssertRedirect("/login")
	client.Get("/login").AssertOK().AssertInertia("Auth/Login")
	client.Get("/register").AssertOK().AssertInertia("Auth/Register")
	client.Get("/enquire").AssertOK().AssertInertia("Public/Enquire")
}

func TestByDesignAdminCanSignInAndViewDashboard(t *testing.T) {
	client := tests.New(t).Seed("database")

	client.PostJSON("/login", map[string]any{
		"username": "bydesign",
		"password": "wrong-password",
	}).AssertUnprocessable()

	client.PostJSON("/login", map[string]any{
		"username": "bydesign",
		"password": "TestAdminPassword123!",
	}).AssertRedirect("/dashboard")

	client.Get("/dashboard").AssertOK().AssertInertia("Dashboard")
	client.Get("/team").AssertOK().AssertInertia("Team/Index")
}

func TestMultiroleAuthorizationBlocksUnauthorizedActions(t *testing.T) {
	client := tests.New(t).Seed("database")
	ctx := client.Context()

	designer, err := model.Query[models.User]().WhereEq("username", "shermaine").First(ctx)
	if err != nil {
		t.Fatalf("load designer: %v", err)
	}
	staff, err := model.Query[models.User]().WhereEq("username", "kenny").First(ctx)
	if err != nil {
		t.Fatalf("load staff: %v", err)
	}
	proj, err := model.Query[models.Project]().First(ctx)
	if err != nil {
		t.Fatalf("load project: %v", err)
	}

	designerClient := client.ActingAs(&designer)
	designerClient.Get("/team").AssertForbidden()
	designerClient.Delete(fmt.Sprintf("/projects/%d", proj.ID)).AssertForbidden()

	staffClient := client.ActingAs(&staff)
	staffClient.PostJSON("/leads", map[string]any{
		"name":          "Blocked Lead",
		"phone":         "+65 9000 0000",
		"email":         "blocked@example.sg",
		"property_type": "HDB BTO",
		"budget_sgd":    50000,
		"source":        "Website Enquire",
		"stage":         "New",
		"priority":      "Medium",
	}).AssertForbidden()
}

func TestSelfRegistrationRejectsAdminRole(t *testing.T) {
	client := tests.New(t)

	client.PostJSON("/register", map[string]any{
		"name":                  "Sneaky User",
		"username":              "sneaky",
		"email":                 "sneaky@example.sg",
		"role":                  "admin",
		"password":              "SecurePass123",
		"password_confirmation": "SecurePass123",
	}).AssertUnprocessable()

	client.PostJSON("/register", map[string]any{
		"name":                  "New Designer",
		"username":              "newid",
		"email":                 "newid@bydesignworks.com",
		"role":                  "designer",
		"password":              "SecurePass123",
		"password_confirmation": "SecurePass123",
	}).AssertRedirect("/dashboard")

	created, err := model.Query[models.User]().WhereEq("username", "newid").First(client.Context())
	if err != nil {
		t.Fatalf("expected registered user: %v", err)
	}
	if created.Role != models.RoleDesigner {
		t.Fatalf("expected role designer, got %s", created.Role)
	}
}

func TestPublicEnquiryAndLeadConversionFlow(t *testing.T) {
	client := tests.New(t).Seed("database")
	ctx := client.Context()

	client.PostJSON("/enquire", map[string]any{
		"name":          "Grace Tan",
		"phone":         "+65 9555 1234",
		"email":         "grace.tan@example.sg",
		"property_type": "HDB BTO",
		"unit_type":     "4-Room Clementi",
		"design_theme":  "Modern Japandi",
		"budget_sgd":    62000,
		"notes":         "Interested in E0 plywood kitchen.",
	}).AssertRedirect("/enquire")

	lead, err := model.Query[models.Lead]().WhereEq("email", "grace.tan@example.sg").First(ctx)
	if err != nil {
		t.Fatalf("expected enquiry lead: %v", err)
	}

	admin, err := model.Query[models.User]().WhereEq("username", "bydesign").First(ctx)
	if err != nil {
		t.Fatalf("load admin: %v", err)
	}
	adminClient := client.ActingAs(&admin)

	adminClient.PostJSON(fmt.Sprintf("/leads/%d/convert", lead.ID), map[string]any{}).AssertOK().AssertInertia("Projects/Show")

	updatedLead, err := model.Find[models.Lead](ctx, lead.ID)
	if err != nil {
		t.Fatalf("reload lead: %v", err)
	}
	if updatedLead.Stage != "Won" || updatedLead.ClientID == nil {
		t.Fatalf("expected converted lead Won with client_id, got stage=%s client_id=%v", updatedLead.Stage, updatedLead.ClientID)
	}

	csvRes := adminClient.Get("/leads/export").AssertOK()
	if !strings.Contains(csvRes.Body, "Grace Tan") {
		t.Fatalf("expected CSV export to contain Grace Tan")
	}
}

func TestQuotationCalculatesNinePercentGST(t *testing.T) {
	client := tests.New(t).Seed("database")
	ctx := client.Context()

	admin, err := model.Query[models.User]().WhereEq("username", "bydesign").First(ctx)
	if err != nil {
		t.Fatalf("load admin: %v", err)
	}
	c, err := model.Query[models.Client]().First(ctx)
	if err != nil {
		t.Fatalf("load client: %v", err)
	}

	adminClient := client.ActingAs(&admin)
	adminClient.PostJSON("/quotations", map[string]any{
		"title":                 "GST Verification Quote",
		"client_id":             c.ID,
		"status":                "Draft",
		"casetrust_deposit_pct": 20,
		"items": []map[string]any{
			{
				"category":       "In-House Carpentry (E0 Plywood)",
				"description":    "Kitchen cabinets",
				"quantity":       10,
				"unit":           "ft run",
				"unit_price_sgd": 500,
			},
		},
	}).AssertOK().AssertInertia("Quotations/Show")

	qt, err := model.Query[models.Quotation]().WhereEq("title", "GST Verification Quote").First(ctx)
	if err != nil {
		t.Fatalf("expected quotation: %v", err)
	}
	if qt.SubtotalCents != 500000 || qt.GSTCents != 45000 || qt.TotalCents != 545000 {
		t.Fatalf("unexpected totals: sub=%d gst=%d total=%d", qt.SubtotalCents, qt.GSTCents, qt.TotalCents)
	}
}
