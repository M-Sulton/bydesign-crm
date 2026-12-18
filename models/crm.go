package models

import (
	"fmt"
	"strings"
	"time"

	"go.laravel.com/model"
)

var (
	PropertyTypes = []string{
		"HDB BTO",
		"HDB Resale",
		"Condo",
		"Landed",
		"Commercial",
	}

	DesignThemes = []string{
		"Modern Japandi",
		"Modern Minimalist",
		"Modern Luxury",
		"Contemporary",
		"Wabi-Sabi",
		"Scandinavian-Mediterranean",
	}

	LeadSources = []string{
		"Website Enquire",
		"WhatsApp",
		"Showroom Walk-in",
		"Referral",
		"CaseTrust Directory",
	}

	LeadStages = []string{
		"New",
		"Contacted",
		"Showroom Visit",
		"3D Proposal",
		"Quoted",
		"Won",
		"Lost",
	}

	LeadPriorities = []string{
		"Low",
		"Medium",
		"High",
	}

	ClientStatuses = []string{
		"Prospect",
		"Active",
		"Completed",
		"Inactive",
	}

	ProjectStages = []string{
		"Consultation",
		"3D Concept",
		"Permit Submission",
		"Hacking & Masonry",
		"Carpentry Fabrication",
		"Smart Home & MEP",
		"Handover",
	}

	CCTVStatuses = []string{
		"Not Installed",
		"Scheduled",
		"Online",
		"Completed",
	}

	CarpentryStatuses = []string{
		"Pending",
		"Drafting",
		"Cutting",
		"Laminating",
		"QC Inspection",
		"Ready for Site",
		"Installed",
	}

	QuotationStatuses = []string{
		"Draft",
		"Sent",
		"Approved",
		"Rejected",
		"Revised",
	}

	QuotationCategories = []string{
		"Preliminaries & Permits",
		"Hacking & Masonry",
		"In-House Carpentry (E0 Plywood)",
		"Electrical & Lighting",
		"Smart Home Integration",
		"Renovation Site CCTV",
		"Plumbing & Sanitary",
		"Flooring & Tiling",
		"Painting & Finishing",
	}

	ActivityTypes = []string{
		"Call",
		"WhatsApp",
		"Showroom Visit",
		"Site Inspection",
		"3D Presentation",
		"Defect Check",
		"Note",
	}

	StudioCoverImages = []string{
		"/images/brand/proj-boon-lay-japandi.jpg",
		"/images/brand/proj-botanique-bartley.jpg",
		"/images/brand/proj-punggol-central.jpg",
		"/images/brand/proj-tampines-bto.jpg",
		"/images/brand/proj-sceneca-residence.jpg",
		"/images/brand/proj-bartley-walk.jpg",
		"/images/brand/proj-the-quintet.jpg",
		"/images/brand/proj-zyanya.jpg",
		"/images/brand/hero-living-1.jpg",
		"/images/brand/hero-minimalist.jpg",
	}
)

func ContainsString(list []string, target string) bool {
	for _, item := range list {
		if item == target {
			return true
		}
	}

	return false
}

func FormatCode(prefix string, seq int, year int) string {
	return fmt.Sprintf("%s-%d-%03d", prefix, year, seq)
}

func NormalizePhoneSG(raw string) string {
	cleaned := strings.TrimSpace(raw)
	if cleaned == "" {
		return ""
	}

	return cleaned
}

type Client struct {
	model.Model

	ID             int64     `json:"id"`
	Code           string    `json:"code"`
	Name           string    `json:"name"`
	Company        *string   `json:"company"`
	Email          string    `json:"email"`
	Phone          string    `json:"phone"`
	Whatsapp       *string   `json:"whatsapp"`
	PropertyType   string    `json:"property_type"`
	Address        *string   `json:"address"`
	PreferredTheme *string   `json:"preferred_theme"`
	Source         string    `json:"source"`
	Status         string    `json:"status"`
	Notes          *string   `json:"notes"`
	OwnerID        *int64    `json:"owner_id"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`

	Owner    *User     `json:"owner,omitzero" model:"belongs_to,foreign_key=owner_id"`
	Projects []Project `json:"projects,omitzero" model:"has_many"`
}

type Lead struct {
	model.Model

	ID                   int64     `json:"id"`
	Code                 string    `json:"code"`
	Name                 string    `json:"name"`
	Phone                string    `json:"phone"`
	Email                string    `json:"email"`
	PropertyType         string    `json:"property_type"`
	UnitType             *string   `json:"unit_type"`
	DesignTheme          *string   `json:"design_theme"`
	EstimatedBudgetCents int64     `json:"estimated_budget_cents"`
	Source               string    `json:"source"`
	Stage                string    `json:"stage"`
	Priority             string    `json:"priority"`
	AssignedID           *int64    `json:"assigned_id"`
	ClientID             *int64    `json:"client_id"`
	FloorplanPath        *string   `json:"floorplan_path"`
	FloorplanName        *string   `json:"floorplan_name"`
	NextFollowUpDate     *string   `json:"next_follow_up_date"`
	Notes                *string   `json:"notes"`
	CreatedAt            time.Time `json:"created_at"`
	UpdatedAt            time.Time `json:"updated_at"`

	Assigned *User   `json:"assigned,omitzero" model:"belongs_to,foreign_key=assigned_id"`
	Client   *Client `json:"client,omitzero" model:"belongs_to,foreign_key=client_id"`
}

type Project struct {
	model.Model

	ID                  int64     `json:"id"`
	Code                string    `json:"code"`
	Title               string    `json:"title"`
	ClientID            int64     `json:"client_id"`
	DesignerID          *int64    `json:"designer_id"`
	ManagerID           *int64    `json:"manager_id"`
	PropertyType        string    `json:"property_type"`
	DesignTheme         string    `json:"design_theme"`
	Address             string    `json:"address"`
	Stage               string    `json:"stage"`
	ContractValueCents  int64     `json:"contract_value_cents"`
	Progress            int64     `json:"progress"`
	StartDate           *string   `json:"start_date"`
	TargetHandoverDate  *string   `json:"target_handover_date"`
	CoverImage          *string   `json:"cover_image"`
	HDBPermitRef        *string   `json:"hdb_permit_ref"`
	E0Plywood           bool      `json:"e0_plywood"`
	E0CertRef           *string   `json:"e0_cert_ref"`
	SiteCCTVActive      bool      `json:"site_cctv_active"`
	SiteCCTVRef         *string   `json:"site_cctv_ref"`
	SiteCCTVStatus      string    `json:"site_cctv_status"`
	CCTVPrivacyVerified bool      `json:"cctv_privacy_verified"`
	SmartHomeEnabled    bool      `json:"smart_home_enabled"`
	SmartHomeScope      *string   `json:"smart_home_scope"`
	CarpentryStatus     string    `json:"carpentry_status"`
	Notes               *string   `json:"notes"`
	CreatedAt           time.Time `json:"created_at"`
	UpdatedAt           time.Time `json:"updated_at"`

	Client     *Client            `json:"client,omitzero" model:"belongs_to,foreign_key=client_id"`
	Designer   *User              `json:"designer,omitzero" model:"belongs_to,foreign_key=designer_id"`
	Manager    *User              `json:"manager,omitzero" model:"belongs_to,foreign_key=manager_id"`
	Milestones []ProjectMilestone `json:"milestones,omitzero" model:"has_many"`
}

type ProjectMilestone struct {
	model.Model

	ID          int64      `json:"id"`
	ProjectID   int64      `json:"project_id"`
	Title       string     `json:"title"`
	Phase       string     `json:"phase"`
	DueDate     *string    `json:"due_date"`
	IsCompleted bool       `json:"is_completed"`
	SortOrder   int64      `json:"sort_order"`
	CompletedAt *time.Time `json:"completed_at"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`
}

type Quotation struct {
	model.Model

	ID                  int64     `json:"id"`
	QuoteNumber         string    `json:"quote_number"`
	Title               string    `json:"title"`
	ClientID            int64     `json:"client_id"`
	ProjectID           *int64    `json:"project_id"`
	CreatedByID         *int64    `json:"created_by_id"`
	Status              string    `json:"status"`
	SubtotalCents       int64     `json:"subtotal_cents"`
	GSTRateBps          int64     `json:"gst_rate_bps"`
	GSTCents            int64     `json:"gst_cents"`
	TotalCents          int64     `json:"total_cents"`
	ValidUntil          *string   `json:"valid_until"`
	CaseTrustDepositPct int64     `json:"casetrust_deposit_pct" db:"casetrust_deposit_pct"`
	Notes               *string   `json:"notes"`
	CreatedAt           time.Time `json:"created_at"`
	UpdatedAt           time.Time `json:"updated_at"`

	Client    *Client         `json:"client,omitzero" model:"belongs_to,foreign_key=client_id"`
	Project   *Project        `json:"project,omitzero" model:"belongs_to,foreign_key=project_id"`
	CreatedBy *User           `json:"created_by,omitzero" model:"belongs_to,foreign_key=created_by_id"`
	Items     []QuotationItem `json:"items,omitzero" model:"has_many"`
}

type QuotationItem struct {
	model.Model

	ID             int64     `json:"id"`
	QuotationID    int64     `json:"quotation_id"`
	Category       string    `json:"category"`
	Description    string    `json:"description"`
	Quantity       int64     `json:"quantity"`
	Unit           string    `json:"unit"`
	UnitPriceCents int64     `json:"unit_price_cents"`
	LineTotalCents int64     `json:"line_total_cents"`
	SortOrder      int64     `json:"sort_order"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`
}

type Activity struct {
	model.Model

	ID            int64      `json:"id"`
	Type          string     `json:"type"`
	Title         string     `json:"title"`
	Description   *string    `json:"description"`
	LeadID        *int64     `json:"lead_id"`
	ClientID      *int64     `json:"client_id"`
	ProjectID     *int64     `json:"project_id"`
	AssignedID    *int64     `json:"assigned_id"`
	CreatedByID   *int64     `json:"created_by_id"`
	ScheduledDate *string    `json:"scheduled_date"`
	ScheduledTime *string    `json:"scheduled_time"`
	CompletedAt   *time.Time `json:"completed_at"`
	CreatedAt     time.Time  `json:"created_at"`
	UpdatedAt     time.Time  `json:"updated_at"`

	Lead      *Lead    `json:"lead,omitzero" model:"belongs_to,foreign_key=lead_id"`
	Client    *Client  `json:"client,omitzero" model:"belongs_to,foreign_key=client_id"`
	Project   *Project `json:"project,omitzero" model:"belongs_to,foreign_key=project_id"`
	Assigned  *User    `json:"assigned,omitzero" model:"belongs_to,foreign_key=assigned_id"`
	CreatedBy *User    `json:"created_by,omitzero" model:"belongs_to,foreign_key=created_by_id"`
}
