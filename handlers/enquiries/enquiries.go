package enquiries

import (
	"fmt"
	"io"
	"os"
	"path/filepath"
	"strings"

	"github.com/google/uuid"
	"go.laravel.com/date"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type EnquiryForm struct {
	Name         string      `json:"name"`
	Phone        string      `json:"phone"`
	Email        string      `json:"email" transform:"lowercase"`
	PropertyType string      `json:"property_type"`
	UnitType     *string     `json:"unit_type"`
	DesignTheme  *string     `json:"design_theme"`
	BudgetSGD    int64       `json:"budget_sgd"`
	Notes        *string     `json:"notes"`
	Floorplan    *web.Upload `json:"floorplan"`
}

func (f *EnquiryForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(120)),
		rule.Field(&f.Phone, rule.Required, rule.Max(40)),
		rule.Field(&f.Email, rule.Required, rule.Email, rule.Max(255)),
		rule.Field(&f.PropertyType, rule.Required, rule.Max(60)),
		rule.Field(&f.UnitType, rule.Max(80)),
		rule.Field(&f.DesignTheme, rule.Max(80)),
		rule.Field(&f.BudgetSGD, rule.Min(0), rule.Max(5000000)),
		rule.Field(&f.Notes, rule.Max(2000)),
	)
}

func Create(r *web.Request) *web.Response {
	return inertia.Render("Public/Enquire", inertia.Props{
		"propertyTypes": models.PropertyTypes,
		"designThemes":  models.DesignThemes,
	})
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[EnquiryForm]()
	if err != nil {
		return web.Fail(err)
	}

	if !models.ContainsString(models.PropertyTypes, form.PropertyType) {
		return web.Invalid("property_type", "Please choose a valid property type.")
	}

	var floorplanPath, floorplanName *string
	if form.Floorplan != nil {
		savedPath, origName, err := saveFloorplan(form.Floorplan)
		if err != nil {
			return web.Invalid("floorplan", err.Error())
		}
		floorplanPath = &savedPath
		floorplanName = &origName
	}

	count, err := model.Query[models.Lead]().Count(r)
	if err != nil {
		return web.Fail(err)
	}

	now := date.Now(r)
	followUp := now.AddDate(0, 0, 1).Format("2006-01-02")

	lead := models.Lead{
		Code:                 models.FormatCode("LD", count+1, now.Year()),
		Name:                 form.Name,
		Phone:                form.Phone,
		Email:                form.Email,
		PropertyType:         form.PropertyType,
		UnitType:             form.UnitType,
		DesignTheme:          form.DesignTheme,
		EstimatedBudgetCents: form.BudgetSGD * 100,
		Source:               "Website Enquire",
		Stage:                "New",
		Priority:             "High",
		FloorplanPath:        floorplanPath,
		FloorplanName:        floorplanName,
		NextFollowUpDate:     &followUp,
		Notes:                form.Notes,
	}
	if err := model.Create(r, &lead); err != nil {
		return web.Fail(err)
	}

	desc := fmt.Sprintf("Website enquiry received for %s. Follow up within 24 hours.", form.PropertyType)
	activity := models.Activity{
		Type:          "WhatsApp",
		Title:         "New enquiry from " + form.Name,
		Description:   &desc,
		LeadID:        &lead.ID,
		ScheduledDate: &followUp,
	}
	if err := model.Create(r, &activity); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "enquirySubmitted", fmt.Sprintf("Enquiry %s received. Our consultants at VERTEX will contact you shortly.", lead.Code))

	return web.RedirectRoute("enquire.create")
}

func saveFloorplan(upload *web.Upload) (string, string, error) {
	if upload.Size > 10<<20 {
		return "", "", fmt.Errorf("Floorplan file must be 10 MB or smaller.")
	}

	ct := upload.ContentType()
	allowed := map[string]string{
		"application/pdf": ".pdf",
		"image/jpeg":      ".jpg",
		"image/png":       ".png",
		"image/webp":      ".webp",
	}
	ext, ok := allowed[ct]
	if !ok {
		return "", "", fmt.Errorf("Upload a PDF, JPG, PNG, or WebP floorplan.")
	}

	dir := filepath.Join("storage", "floorplans")
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return "", "", fmt.Errorf("Unable to store floorplan right now.")
	}

	safeName := uuid.NewString() + ext
	destPath := filepath.Join(dir, safeName)

	src, err := upload.Open()
	if err != nil {
		return "", "", fmt.Errorf("Unable to read uploaded file.")
	}
	defer src.Close()

	dst, err := os.Create(destPath)
	if err != nil {
		return "", "", fmt.Errorf("Unable to save uploaded file.")
	}
	defer dst.Close()

	if _, err := io.Copy(dst, src); err != nil {
		return "", "", fmt.Errorf("Unable to write uploaded file.")
	}

	orig := strings.TrimSpace(filepath.Base(upload.Name))
	if orig == "" {
		orig = "floorplan" + ext
	}

	return filepath.ToSlash(destPath), orig, nil
}
