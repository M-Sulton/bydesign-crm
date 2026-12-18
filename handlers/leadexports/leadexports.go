package leadexports

import (
	"encoding/csv"
	"fmt"
	"strings"

	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

func Show(r *web.Request) *web.Response {
	leads, err := model.Query[models.Lead]().With("assigned").OrderByDesc("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	var buf strings.Builder
	w := csv.NewWriter(&buf)
	_ = w.Write([]string{
		"Code", "Name", "Phone", "Email", "Property Type", "Unit", "Theme",
		"Budget (SGD)", "Source", "Stage", "Priority", "Consultant", "Next Follow-up",
	})

	for _, l := range leads {
		unit, theme, consultant, followUp := "", "", "", ""
		if l.UnitType != nil {
			unit = *l.UnitType
		}
		if l.DesignTheme != nil {
			theme = *l.DesignTheme
		}
		if l.Assigned != nil {
			consultant = l.Assigned.Name
		}
		if l.NextFollowUpDate != nil {
			followUp = *l.NextFollowUpDate
		}
		_ = w.Write([]string{
			l.Code,
			l.Name,
			l.Phone,
			l.Email,
			l.PropertyType,
			unit,
			theme,
			fmt.Sprintf("%.2f", float64(l.EstimatedBudgetCents)/100),
			l.Source,
			l.Stage,
			l.Priority,
			consultant,
			followUp,
		})
	}
	w.Flush()

	return web.Attachment("by-design-works-leads.csv", strings.NewReader(buf.String()))
}
