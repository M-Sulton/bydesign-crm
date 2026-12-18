package seeders

import (
	"context"
	"crypto/rand"
	"encoding/base64"
	"fmt"
	"os"
	"strings"

	laravel "go.laravel.com"
	"go.laravel.com/date"
	"go.laravel.com/hash"
	"go.laravel.com/model"

	"app/models"
)

var All = []laravel.Seeder{
	{Name: "database", Run: database, WithoutEvents: true},
}

func strPtr(s string) *string { return &s }

func envOr(key, fallback string) string {
	if v := strings.TrimSpace(os.Getenv(key)); v != "" {
		return v
	}

	return fallback
}

func seedPassword(envKey string) (string, error) {
	if v := os.Getenv(envKey); v != "" {
		return v, nil
	}

	raw := make([]byte, 16)
	if _, err := rand.Read(raw); err != nil {
		return "", fmt.Errorf("generate fallback password for %s: %w", envKey, err)
	}

	return base64.RawURLEncoding.EncodeToString(raw), nil
}

func database(ctx context.Context) error {
	adminUsername := strings.ToLower(envOr("SEED_ADMIN_USERNAME", "bydesign"))
	exists, err := model.Query[models.User]().WhereEq("username", adminUsername).Exists(ctx)
	if err != nil {
		return err
	}
	if exists {
		return nil
	}

	now := date.Now(ctx)

	adminRaw, err := seedPassword("SEED_ADMIN_PASSWORD")
	if err != nil {
		return err
	}
	managerRaw, err := seedPassword("SEED_MANAGER_PASSWORD")
	if err != nil {
		return err
	}
	designerRaw, err := seedPassword("SEED_DESIGNER_PASSWORD")
	if err != nil {
		return err
	}
	staffRaw, err := seedPassword("SEED_STAFF_PASSWORD")
	if err != nil {
		return err
	}

	adminPass, err := hash.Make(ctx, adminRaw)
	if err != nil {
		return err
	}
	managerPass, err := hash.Make(ctx, managerRaw)
	if err != nil {
		return err
	}
	designerPass, err := hash.Make(ctx, designerRaw)
	if err != nil {
		return err
	}
	staffPass, err := hash.Make(ctx, staffRaw)
	if err != nil {
		return err
	}

	admin := models.User{
		Name:            "By Design Director",
		Username:        adminUsername,
		Email:           strings.ToLower(envOr("SEED_ADMIN_EMAIL", "contact@bydesignworks.com")),
		Role:            models.RoleAdmin,
		Title:           strPtr("Studio Director"),
		Phone:           strPtr("+65 8789 8250"),
		IsActive:        true,
		EmailVerifiedAt: &now,
		Password:        adminPass,
	}
	if err := model.Create(ctx, &admin); err != nil {
		return err
	}

	manager := models.User{
		Name:            "Marcus Tan",
		Username:        strings.ToLower(envOr("SEED_MANAGER_USERNAME", "marcus")),
		Email:           strings.ToLower(envOr("SEED_MANAGER_EMAIL", "marcus@bydesignworks.com")),
		Role:            models.RoleManager,
		Title:           strPtr("Senior Project Manager"),
		Phone:           strPtr("+65 9123 4401"),
		IsActive:        true,
		EmailVerifiedAt: &now,
		Password:        managerPass,
	}
	if err := model.Create(ctx, &manager); err != nil {
		return err
	}

	designer := models.User{
		Name:            "Shermaine Lee",
		Username:        strings.ToLower(envOr("SEED_DESIGNER_USERNAME", "shermaine")),
		Email:           strings.ToLower(envOr("SEED_DESIGNER_EMAIL", "shermaine@bydesignworks.com")),
		Role:            models.RoleDesigner,
		Title:           strPtr("Lead Interior Designer"),
		Phone:           strPtr("+65 9284 7710"),
		IsActive:        true,
		EmailVerifiedAt: &now,
		Password:        designerPass,
	}
	if err := model.Create(ctx, &designer); err != nil {
		return err
	}

	staff := models.User{
		Name:            "Kenny Ng",
		Username:        strings.ToLower(envOr("SEED_STAFF_USERNAME", "kenny")),
		Email:           strings.ToLower(envOr("SEED_STAFF_EMAIL", "kenny@bydesignworks.com")),
		Role:            models.RoleStaff,
		Title:           strPtr("Carpentry & Site Coordinator"),
		Phone:           strPtr("+65 8652 3092"),
		IsActive:        true,
		EmailVerifiedAt: &now,
		Password:        staffPass,
	}
	if err := model.Create(ctx, &staff); err != nil {
		return err
	}

	// Seed clients inspired by By Design Works portfolio locations in Singapore.
	clients := []models.Client{
		{
			Code:           "CL-2026-001",
			Name:           "Daniel & Cheryl Lim",
			Email:          "daniel.lim@example.sg",
			Phone:          "+65 9612 3408",
			Whatsapp:       strPtr("+65 9612 3408"),
			PropertyType:   "HDB Resale",
			Address:        strPtr("Blk 208 Boon Lay Place #09-14, Singapore 640208"),
			PreferredTheme: strPtr("Modern Japandi"),
			Source:         "Referral",
			Status:         "Completed",
			Notes:          strPtr("Warm timber joinery with curved foyer cove lighting and E0 kitchen cabinetry."),
			OwnerID:        &designer.ID,
		},
		{
			Code:           "CL-2026-002",
			Name:           "Karen Chow",
			Email:          "karen.chow@example.sg",
			Phone:          "+65 9844 5120",
			Whatsapp:       strPtr("+65 9844 5120"),
			PropertyType:   "Condo",
			Address:        strPtr("Botanique at Bartley, 9 Upper Paya Lebar Rd #12-06"),
			PreferredTheme: strPtr("Modern Minimalist"),
			Source:         "Website Enquire",
			Status:         "Active",
			Notes:          strPtr("Dark walnut cabinetry with fluted glass kitchen door and concealed bar niche."),
			OwnerID:        &designer.ID,
		},
		{
			Code:           "CL-2026-003",
			Name:           "Ryan & Michelle Goh",
			Email:          "ryan.goh@example.sg",
			Phone:          "+65 9178 6034",
			Whatsapp:       strPtr("+65 9178 6034"),
			PropertyType:   "HDB BTO",
			Address:        strPtr("Blk 302B Punggol Central #15-22, Singapore 822302"),
			PreferredTheme: strPtr("Modern Minimalist"),
			Source:         "CaseTrust Directory",
			Status:         "Active",
			Notes:          strPtr("Curved dark wood TV feature wall with hidden bomb shelter cladding and site CCTV."),
			OwnerID:        &manager.ID,
		},
		{
			Code:           "CL-2026-004",
			Name:           "Nicholas Koh",
			Email:          "nicholas.koh@example.sg",
			Phone:          "+65 9350 8821",
			Whatsapp:       strPtr("+65 9350 8821"),
			PropertyType:   "Condo",
			Address:        strPtr("Sceneca Residence, 26 Tanah Merah Kechil Link #07-11"),
			PreferredTheme: strPtr("Modern Luxury"),
			Source:         "Showroom Walk-in",
			Status:         "Active",
			Notes:          strPtr("Dry kitchen island with integrated wine chiller and flush pop-up power sockets."),
			OwnerID:        &designer.ID,
		},
		{
			Code:           "CL-2026-005",
			Name:           "Haris & Farhana Rahman",
			Email:          "haris.rahman@example.sg",
			Phone:          "+65 8911 2475",
			Whatsapp:       strPtr("+65 8911 2475"),
			PropertyType:   "HDB BTO",
			Address:        strPtr("Blk 641A Tampines St 62 #08-308, Singapore 521641"),
			PreferredTheme: strPtr("Modern Minimalist"),
			Source:         "WhatsApp",
			Status:         "Active",
			Notes:          strPtr("Open-concept living-dining with paper lantern focal point and smart dimming scenes."),
			OwnerID:        &designer.ID,
		},
		{
			Code:           "CL-2026-006",
			Name:           "Ubi Craft Roasters Pte Ltd",
			Email:          "ops@ubicroasters.example.sg",
			Phone:          "+65 6742 1980",
			Whatsapp:       strPtr("+65 8711 1980"),
			PropertyType:   "Commercial",
			Address:        strPtr("33 Ubi Ave 3, #01-12 VERTEX, Singapore 408868"),
			PreferredTheme: strPtr("Wabi-Sabi"),
			Source:         "Referral",
			Status:         "Prospect",
			Notes:          strPtr("Boutique espresso bar and meeting lounge next to our VERTEX showroom."),
			OwnerID:        &admin.ID,
		},
	}

	for i := range clients {
		if err := model.Create(ctx, &clients[i]); err != nil {
			return err
		}
	}

	projects := []models.Project{
		{
			Code:                "BDW-2026-001",
			Title:               "Boon Lay 5-Room Resale HDB",
			ClientID:            clients[0].ID,
			DesignerID:          &designer.ID,
			ManagerID:           &manager.ID,
			PropertyType:        "HDB Resale",
			DesignTheme:         "Modern Japandi",
			Address:             "Blk 208 Boon Lay Place #09-14",
			Stage:               "Handover",
			ContractValueCents:  6850000,
			Progress:            100,
			StartDate:           strPtr("2026-08-03"),
			TargetHandoverDate:  strPtr("2026-11-18"),
			CoverImage:          strPtr("/images/brand/proj-boon-lay-japandi.jpg"),
			HDBPermitRef:        strPtr("HDB-RENO-2026-44120"),
			E0Plywood:           true,
			E0CertRef:           strPtr("BDW-E0-2608-19"),
			SiteCCTVActive:      false,
			SiteCCTVRef:         strPtr("CAM-BL-01"),
			SiteCCTVStatus:      "Completed",
			CCTVPrivacyVerified: true,
			SmartHomeEnabled:    true,
			SmartHomeScope:      strPtr("Smart digital door lock, warm/neutral cove lighting scenes"),
			CarpentryStatus:     "Installed",
			Notes:               strPtr("Handed over on schedule. Defect list cleared with zero outstanding items."),
		},
		{
			Code:                "BDW-2026-002",
			Title:               "Botanique at Bartley 3-Bed Condo",
			ClientID:            clients[1].ID,
			DesignerID:          &designer.ID,
			ManagerID:           &manager.ID,
			PropertyType:        "Condo",
			DesignTheme:         "Modern Minimalist",
			Address:             "9 Upper Paya Lebar Rd #12-06",
			Stage:               "Carpentry Fabrication",
			ContractValueCents:  8420000,
			Progress:            67,
			StartDate:           strPtr("2026-10-12"),
			TargetHandoverDate:  strPtr("2027-01-22"),
			CoverImage:          strPtr("/images/brand/proj-botanique-bartley.jpg"),
			HDBPermitRef:        strPtr("MCST-BQT-2026-088"),
			E0Plywood:           true,
			E0CertRef:           strPtr("BDW-E0-2610-44"),
			SiteCCTVActive:      true,
			SiteCCTVRef:         strPtr("CAM-BQT-02"),
			SiteCCTVStatus:      "Online",
			CCTVPrivacyVerified: true,
			SmartHomeEnabled:    true,
			SmartHomeScope:      strPtr("Automated curtains, Zigbee recessed track lights, smart thermostat"),
			CarpentryStatus:     "Laminating",
			Notes:               strPtr("Fluted glass sliding kitchen door approved. Full-height walnut pantry in fabrication."),
		},
		{
			Code:                "BDW-2026-003",
			Title:               "Punggol Central 5-Room Resale BTO",
			ClientID:            clients[2].ID,
			DesignerID:          &designer.ID,
			ManagerID:           &manager.ID,
			PropertyType:        "HDB BTO",
			DesignTheme:         "Modern Minimalist",
			Address:             "Blk 302B Punggol Central #15-22",
			Stage:               "Smart Home & MEP",
			ContractValueCents:  6180000,
			Progress:            80,
			StartDate:           strPtr("2026-09-21"),
			TargetHandoverDate:  strPtr("2026-12-30"),
			CoverImage:          strPtr("/images/brand/proj-punggol-central.jpg"),
			HDBPermitRef:        strPtr("HDB-RENO-2026-50812"),
			E0Plywood:           true,
			E0CertRef:           strPtr("BDW-E0-2609-31"),
			SiteCCTVActive:      true,
			SiteCCTVRef:         strPtr("CAM-PGC-04"),
			SiteCCTVStatus:      "Online",
			CCTVPrivacyVerified: true,
			SmartHomeEnabled:    true,
			SmartHomeScope:      strPtr("Smart switches, recessed TV soundbar wiring, foyer motion lights"),
			CarpentryStatus:     "Ready for Site",
			Notes:               strPtr("Curved TV wall module cleared QC inspection at Tuas workshop."),
		},
		{
			Code:                "BDW-2026-004",
			Title:               "Sceneca Residence 4-Bed Condo",
			ClientID:            clients[3].ID,
			DesignerID:          &designer.ID,
			ManagerID:           &manager.ID,
			PropertyType:        "Condo",
			DesignTheme:         "Modern Luxury",
			Address:             "26 Tanah Merah Kechil Link #07-11",
			Stage:               "Hacking & Masonry",
			ContractValueCents:  11200000,
			Progress:            40,
			StartDate:           strPtr("2026-11-09"),
			TargetHandoverDate:  strPtr("2027-02-28"),
			CoverImage:          strPtr("/images/brand/proj-sceneca-residence.jpg"),
			HDBPermitRef:        strPtr("MCST-SCN-2026-114"),
			E0Plywood:           true,
			E0CertRef:           strPtr("BDW-E0-2611-08"),
			SiteCCTVActive:      true,
			SiteCCTVRef:         strPtr("CAM-SCN-07"),
			SiteCCTVStatus:      "Online",
			CCTVPrivacyVerified: true,
			SmartHomeEnabled:    true,
			SmartHomeScope:      strPtr("Central smart hub, wine chiller power monitor, dining scene dimmers"),
			CarpentryStatus:     "Cutting",
			Notes:               strPtr("Sintered stone island slab reserved. Built-in island socket routing completed."),
		},
		{
			Code:                "BDW-2026-005",
			Title:               "Tampines 5-Room BTO Residence",
			ClientID:            clients[4].ID,
			DesignerID:          &designer.ID,
			ManagerID:           &manager.ID,
			PropertyType:        "HDB BTO",
			DesignTheme:         "Modern Minimalist",
			Address:             "Blk 641A Tampines St 62 #08-308",
			Stage:               "Permit Submission",
			ContractValueCents:  5740000,
			Progress:            25,
			StartDate:           strPtr("2026-12-01"),
			TargetHandoverDate:  strPtr("2027-03-19"),
			CoverImage:          strPtr("/images/brand/proj-tampines-bto.jpg"),
			HDBPermitRef:        strPtr("HDB-PENDING-641A"),
			E0Plywood:           true,
			E0CertRef:           nil,
			SiteCCTVActive:      false,
			SiteCCTVRef:         nil,
			SiteCCTVStatus:      "Scheduled",
			CCTVPrivacyVerified: false,
			SmartHomeEnabled:    false,
			SmartHomeScope:      nil,
			CarpentryStatus:     "Drafting",
			Notes:               strPtr("HDB permit submitted on 10 Dec. Site CCTV scheduled upon hacking start."),
		},
		{
			Code:                "BDW-2026-006",
			Title:               "Zyanya 4-Bed Condo Concept",
			ClientID:            clients[5].ID,
			DesignerID:          &admin.ID,
			ManagerID:           &manager.ID,
			PropertyType:        "Commercial",
			DesignTheme:         "Wabi-Sabi",
			Address:             "33 Ubi Ave 3 #01-12 VERTEX",
			Stage:               "3D Concept",
			ContractValueCents:  9600000,
			Progress:            15,
			StartDate:           strPtr("2026-12-10"),
			TargetHandoverDate:  strPtr("2027-04-15"),
			CoverImage:          strPtr("/images/brand/proj-zyanya.jpg"),
			HDBPermitRef:        strPtr("MCST-VTX-2026-021"),
			E0Plywood:           true,
			E0CertRef:           nil,
			SiteCCTVActive:      false,
			SiteCCTVRef:         nil,
			SiteCCTVStatus:      "Not Installed",
			CCTVPrivacyVerified: false,
			SmartHomeEnabled:    true,
			SmartHomeScope:      strPtr("Commercial lighting schedule, smart access keypad"),
			CarpentryStatus:     "Pending",
			Notes:               strPtr("Presenting limewash texture boards and timber bar counter elevations next week."),
		},
	}

	for i := range projects {
		if err := model.Create(ctx, &projects[i]); err != nil {
			return err
		}
	}

	// Milestones for active projects.
	milestones := []models.ProjectMilestone{
		{ProjectID: projects[1].ID, Title: "Floorplan & MCST approval", Phase: "Permit", DueDate: strPtr("2026-10-18"), IsCompleted: true, SortOrder: 1, CompletedAt: &now},
		{ProjectID: projects[1].ID, Title: "Kitchen hacking & waterproofing", Phase: "Masonry", DueDate: strPtr("2026-11-04"), IsCompleted: true, SortOrder: 2, CompletedAt: &now},
		{ProjectID: projects[1].ID, Title: "Site CCTV installation & privacy check", Phase: "Site Ops", DueDate: strPtr("2026-11-06"), IsCompleted: true, SortOrder: 3, CompletedAt: &now},
		{ProjectID: projects[1].ID, Title: "Electrical rewiring & ceiling cove", Phase: "MEP", DueDate: strPtr("2026-11-28"), IsCompleted: true, SortOrder: 4, CompletedAt: &now},
		{ProjectID: projects[1].ID, Title: "E0 plywood walnut cabinetry fabrication", Phase: "Carpentry", DueDate: strPtr("2026-12-26"), IsCompleted: false, SortOrder: 5},
		{ProjectID: projects[1].ID, Title: "Smart home commissioning & handover", Phase: "Handover", DueDate: strPtr("2027-01-22"), IsCompleted: false, SortOrder: 6},

		{ProjectID: projects[2].ID, Title: "HDB hacking permit approved", Phase: "Permit", DueDate: strPtr("2026-09-29"), IsCompleted: true, SortOrder: 1, CompletedAt: &now},
		{ProjectID: projects[2].ID, Title: "Tile overlay & masonry kerb", Phase: "Masonry", DueDate: strPtr("2026-10-19"), IsCompleted: true, SortOrder: 2, CompletedAt: &now},
		{ProjectID: projects[2].ID, Title: "Curved TV wall carpentry QC", Phase: "Carpentry", DueDate: strPtr("2026-12-08"), IsCompleted: true, SortOrder: 3, CompletedAt: &now},
		{ProjectID: projects[2].ID, Title: "Smart switch & lighting setup", Phase: "Smart Home", DueDate: strPtr("2026-12-22"), IsCompleted: true, SortOrder: 4, CompletedAt: &now},
		{ProjectID: projects[2].ID, Title: "Final cleaning & key handover", Phase: "Handover", DueDate: strPtr("2026-12-30"), IsCompleted: false, SortOrder: 5},

		{ProjectID: projects[3].ID, Title: "MCST renovation deposit & permit", Phase: "Permit", DueDate: strPtr("2026-11-12"), IsCompleted: true, SortOrder: 1, CompletedAt: &now},
		{ProjectID: projects[3].ID, Title: "Floor protection & CCTV mount", Phase: "Site Ops", DueDate: strPtr("2026-11-15"), IsCompleted: true, SortOrder: 2, CompletedAt: &now},
		{ProjectID: projects[3].ID, Title: "Dry kitchen wall hacking & floor prep", Phase: "Masonry", DueDate: strPtr("2026-12-20"), IsCompleted: false, SortOrder: 3},
		{ProjectID: projects[3].ID, Title: "Island wine chiller & socket integration", Phase: "Carpentry", DueDate: strPtr("2027-01-25"), IsCompleted: false, SortOrder: 4},
		{ProjectID: projects[3].ID, Title: "Defect inspection & handover", Phase: "Handover", DueDate: strPtr("2027-02-28"), IsCompleted: false, SortOrder: 5},
	}
	for i := range milestones {
		if err := model.Create(ctx, &milestones[i]); err != nil {
			return err
		}
	}

	// Leads pipeline entries matching bydesignworks.com/enquire fields.
	leads := []models.Lead{
		{
			Code:                 "LD-2026-001",
			Name:                 "Jolene Seah",
			Phone:                "+65 9421 7765",
			Email:                "jolene.seah@example.sg",
			PropertyType:         "HDB BTO",
			UnitType:             strPtr("4-Room Bartley Walk"),
			DesignTheme:          strPtr("Modern Japandi"),
			EstimatedBudgetCents: 5500000,
			Source:               "Website Enquire",
			Stage:                "New",
			Priority:             "High",
			AssignedID:           &designer.ID,
			NextFollowUpDate:     strPtr("2026-12-19"),
			Notes:                strPtr("Key collection scheduled Jan 2027. Interested in E0 plywood wardrobe and kitchen."),
		},
		{
			Code:                 "LD-2026-002",
			Name:                 "Adrian & Mei Ling Ong",
			Phone:                "+65 9810 2234",
			Email:                "adrian.ong@example.sg",
			PropertyType:         "Condo",
			UnitType:             strPtr("4-Bed The Quintet"),
			DesignTheme:          strPtr("Modern Japandi"),
			EstimatedBudgetCents: 9200000,
			Source:               "WhatsApp",
			Stage:                "Showroom Visit",
			Priority:             "High",
			AssignedID:           &designer.ID,
			NextFollowUpDate:     strPtr("2026-12-20"),
			Notes:                strPtr("Showroom consultation booked at VERTEX #08-32. Requested live site CCTV info."),
		},
		{
			Code:                 "LD-2026-003",
			Name:                 "Kelvin Tay",
			Phone:                "+65 9633 1189",
			Email:                "kelvin.tay@example.sg",
			PropertyType:         "HDB Resale",
			UnitType:             strPtr("5-Room Bishan"),
			DesignTheme:          strPtr("Modern Minimalist"),
			EstimatedBudgetCents: 7800000,
			Source:               "CaseTrust Directory",
			Stage:                "3D Proposal",
			Priority:             "Medium",
			AssignedID:           &manager.ID,
			NextFollowUpDate:     strPtr("2026-12-22"),
			Notes:                strPtr("Full hacking of kitchen and 2 bathrooms plus smart lighting scenes."),
		},
		{
			Code:                 "LD-2026-004",
			Name:                 "Evelyn Teo",
			Phone:                "+65 8742 5091",
			Email:                "evelyn.teo@example.sg",
			PropertyType:         "Landed",
			UnitType:             strPtr("Inter-Terrace Serangoon"),
			DesignTheme:          strPtr("Contemporary"),
			EstimatedBudgetCents: 21500000,
			Source:               "Referral",
			Stage:                "Quoted",
			Priority:             "High",
			AssignedID:           &admin.ID,
			NextFollowUpDate:     strPtr("2026-12-21"),
			Notes:                strPtr("Whole-house dry/wet kitchen, master suite joinery, and full smart home hub."),
		},
		{
			Code:                 "LD-2026-005",
			Name:                 "Darren & Grace Chia",
			Phone:                "+65 9012 8845",
			Email:                "darren.chia@example.sg",
			PropertyType:         "HDB BTO",
			UnitType:             strPtr("4-Room Kallang"),
			DesignTheme:          strPtr("Wabi-Sabi"),
			EstimatedBudgetCents: 4800000,
			Source:               "Website Enquire",
			Stage:                "Contacted",
			Priority:             "Medium",
			AssignedID:           &designer.ID,
			NextFollowUpDate:     strPtr("2026-12-23"),
			Notes:                strPtr("Sent initial portfolio deck and requested floorplan PDF."),
		},
		{
			Code:                 "LD-2026-006",
			Name:                 "Siti Nurhaliza binte Aziz",
			Phone:                "+65 9231 4409",
			Email:                "siti.aziz@example.sg",
			PropertyType:         "HDB Resale",
			UnitType:             strPtr("4-Room Bedok Reservoir"),
			DesignTheme:          strPtr("Modern Minimalist"),
			EstimatedBudgetCents: 5900000,
			Source:               "Showroom Walk-in",
			Stage:                "New",
			Priority:             "Low",
			AssignedID:           &staff.ID,
			NextFollowUpDate:     strPtr("2026-12-24"),
			Notes:                strPtr("Walked in asking about E0 low-emission cabinetry for children bedroom."),
		},
	}
	for i := range leads {
		if err := model.Create(ctx, &leads[i]); err != nil {
			return err
		}
	}

	// Quotations with exact SGD cents and 9% Singapore GST.
	q1Items := []models.QuotationItem{
		{Category: "Preliminaries & Permits", Description: "MCST permit application, floor protection, haulage & post-reno cleaning", Quantity: 1, Unit: "lot", UnitPriceCents: 420000, LineTotalCents: 420000, SortOrder: 1},
		{Category: "Hacking & Masonry", Description: "Kitchen wall prep, quartz backsplash, shower kerb & floor waterproofing", Quantity: 1, Unit: "lot", UnitPriceCents: 1180000, LineTotalCents: 1180000, SortOrder: 2},
		{Category: "In-House Carpentry (E0 Plywood)", Description: "Top & bottom kitchen cabinets in dark walnut laminate, E0 plywood core", Quantity: 28, Unit: "ft run", UnitPriceCents: 48000, LineTotalCents: 1344000, SortOrder: 3},
		{Category: "In-House Carpentry (E0 Plywood)", Description: "Full-height fluted glass dining divider & recessed bar cabinet", Quantity: 12, Unit: "ft run", UnitPriceCents: 56000, LineTotalCents: 672000, SortOrder: 4},
		{Category: "Smart Home Integration", Description: "Automated curtain tracks, smart dimmer switches & hub setup", Quantity: 1, Unit: "lot", UnitPriceCents: 490000, LineTotalCents: 490000, SortOrder: 5},
		{Category: "Renovation Site CCTV", Description: "Remote site CCTV camera installation, monitoring & privacy blur setup", Quantity: 1, Unit: "lot", UnitPriceCents: 95000, LineTotalCents: 95000, SortOrder: 6},
	}
	q1Sub := int64(0)
	for _, it := range q1Items {
		q1Sub += it.LineTotalCents
	}
	q1GST := (q1Sub * 900) / 10000
	q1 := models.Quotation{
		QuoteNumber:         "QT-2026-001",
		Title:               "Botanique at Bartley Full Renovation Package",
		ClientID:            clients[1].ID,
		ProjectID:           &projects[1].ID,
		CreatedByID:         &designer.ID,
		Status:              "Approved",
		SubtotalCents:       q1Sub,
		GSTRateBps:          900,
		GSTCents:            q1GST,
		TotalCents:          q1Sub + q1GST,
		ValidUntil:          strPtr("2026-11-30"),
		CaseTrustDepositPct: 20,
		Notes:               strPtr("Protected under CaseTrust deposit bond. All built-in carpentry fabricated in-house using E0 low-emission plywood."),
	}
	if err := model.Create(ctx, &q1); err != nil {
		return err
	}
	for i := range q1Items {
		q1Items[i].QuotationID = q1.ID
		if err := model.Create(ctx, &q1Items[i]); err != nil {
			return err
		}
	}

	q2Items := []models.QuotationItem{
		{Category: "Preliminaries & Permits", Description: "HDB renovation permit, corridor protection & debris clearing", Quantity: 1, Unit: "lot", UnitPriceCents: 280000, LineTotalCents: 280000, SortOrder: 1},
		{Category: "In-House Carpentry (E0 Plywood)", Description: "Curved walnut TV console & concealed bomb shelter door", Quantity: 18, Unit: "ft run", UnitPriceCents: 52000, LineTotalCents: 936000, SortOrder: 2},
		{Category: "Electrical & Lighting", Description: "Cove lighting rewiring, track lights & concealed soundbar conduit", Quantity: 1, Unit: "lot", UnitPriceCents: 540000, LineTotalCents: 540000, SortOrder: 3},
		{Category: "Renovation Site CCTV", Description: "Site monitoring CCTV package (3-month duration)", Quantity: 1, Unit: "lot", UnitPriceCents: 75000, LineTotalCents: 75000, SortOrder: 4},
	}
	q2Sub := int64(0)
	for _, it := range q2Items {
		q2Sub += it.LineTotalCents
	}
	q2GST := (q2Sub * 900) / 10000
	q2 := models.Quotation{
		QuoteNumber:         "QT-2026-002",
		Title:               "Punggol Central Carpentry & Smart Lighting VO",
		ClientID:            clients[2].ID,
		ProjectID:           &projects[2].ID,
		CreatedByID:         &manager.ID,
		Status:              "Sent",
		SubtotalCents:       q2Sub,
		GSTRateBps:          900,
		GSTCents:            q2GST,
		TotalCents:          q2Sub + q2GST,
		ValidUntil:          strPtr("2027-01-10"),
		CaseTrustDepositPct: 20,
		Notes:               strPtr("Variation order for concealed fluted bomb shelter cladding and recessed foyer motion sensor."),
	}
	if err := model.Create(ctx, &q2); err != nil {
		return err
	}
	for i := range q2Items {
		q2Items[i].QuotationID = q2.ID
		if err := model.Create(ctx, &q2Items[i]); err != nil {
			return err
		}
	}

	q3Items := []models.QuotationItem{
		{Category: "Preliminaries & Permits", Description: "Commercial fit-out hoarding, management submission & M&E endorsement", Quantity: 1, Unit: "lot", UnitPriceCents: 650000, LineTotalCents: 650000, SortOrder: 1},
		{Category: "In-House Carpentry (E0 Plywood)", Description: "Custom oak espresso bar, retail shelving & acoustic wall slatting", Quantity: 30, Unit: "ft run", UnitPriceCents: 62000, LineTotalCents: 1860000, SortOrder: 2},
		{Category: "Painting & Finishing", Description: "Mineral limewash feature wall & low-VOC commercial finish", Quantity: 1, Unit: "lot", UnitPriceCents: 720000, LineTotalCents: 720000, SortOrder: 3},
	}
	q3Sub := int64(0)
	for _, it := range q3Items {
		q3Sub += it.LineTotalCents
	}
	q3GST := (q3Sub * 900) / 10000
	q3 := models.Quotation{
		QuoteNumber:         "QT-2026-003",
		Title:               "VERTEX Espresso Bar Fit-Out Draft",
		ClientID:            clients[5].ID,
		ProjectID:           &projects[5].ID,
		CreatedByID:         &admin.ID,
		Status:              "Draft",
		SubtotalCents:       q3Sub,
		GSTRateBps:          900,
		GSTCents:            q3GST,
		TotalCents:          q3Sub + q3GST,
		ValidUntil:          strPtr("2027-01-31"),
		CaseTrustDepositPct: 30,
		Notes:               strPtr("Pending final coffee machine plumbing layout from client."),
	}
	if err := model.Create(ctx, &q3); err != nil {
		return err
	}
	for i := range q3Items {
		q3Items[i].QuotationID = q3.ID
		if err := model.Create(ctx, &q3Items[i]); err != nil {
			return err
		}
	}

	// Studio activities & follow-ups.
	activities := []models.Activity{
		{
			Type:          "Showroom Visit",
			Title:         "Material & laminate review with Adrian & Mei Ling Ong",
			Description:   strPtr("Review E0 plywood core samples, warm oak veneers, and live site CCTV walkthrough at VERTEX #08-32."),
			LeadID:        &leads[1].ID,
			AssignedID:    &designer.ID,
			CreatedByID:   &designer.ID,
			ScheduledDate: strPtr("2026-12-19"),
			ScheduledTime: strPtr("11:00"),
		},
		{
			Type:          "Site Inspection",
			Title:         "Pre-delivery carpentry alignment check at Punggol Central",
			Description:   strPtr("Verify bomb shelter hinge clearance and curved TV wall socket cutouts before installation."),
			ProjectID:     &projects[2].ID,
			ClientID:      &clients[2].ID,
			AssignedID:    &staff.ID,
			CreatedByID:   &manager.ID,
			ScheduledDate: strPtr("2026-12-19"),
			ScheduledTime: strPtr("14:30"),
		},
		{
			Type:          "WhatsApp",
			Title:         "Follow up floorplan & budget brief with Jolene Seah",
			Description:   strPtr("Reply to website enquiry with Bartley Walk sample photos and available consultation slots."),
			LeadID:        &leads[0].ID,
			AssignedID:    &designer.ID,
			CreatedByID:   &admin.ID,
			ScheduledDate: strPtr("2026-12-18"),
			ScheduledTime: strPtr("16:00"),
		},
		{
			Type:          "3D Presentation",
			Title:         "Present limewash bar elevations for Ubi Craft Roasters",
			Description:   strPtr("Walk through lighting warmth (2700K vs 3000K) and counter ergonomics."),
			ProjectID:     &projects[5].ID,
			ClientID:      &clients[5].ID,
			AssignedID:    &admin.ID,
			CreatedByID:   &admin.ID,
			ScheduledDate: strPtr("2026-12-22"),
			ScheduledTime: strPtr("15:00"),
		},
		{
			Type:          "Call",
			Title:         "Confirm island socket positions with Nicholas Koh",
			Description:   strPtr("Sign off sintered stone cutout drawings prior to CNC fabrication."),
			ProjectID:     &projects[3].ID,
			ClientID:      &clients[3].ID,
			AssignedID:    &manager.ID,
			CreatedByID:   &designer.ID,
			ScheduledDate: strPtr("2026-12-20"),
			ScheduledTime: strPtr("10:30"),
		},
		{
			Type:          "Defect Check",
			Title:         "Final handover inspection completed at Boon Lay",
			Description:   strPtr("Homeowner signed off completion form and left a 5-star review."),
			ProjectID:     &projects[0].ID,
			ClientID:      &clients[0].ID,
			AssignedID:    &manager.ID,
			CreatedByID:   &manager.ID,
			ScheduledDate: strPtr("2026-11-18"),
			ScheduledTime: strPtr("17:00"),
			CompletedAt:   &now,
		},
	}
	for i := range activities {
		if err := model.Create(ctx, &activities[i]); err != nil {
			return err
		}
	}

	return nil
}
