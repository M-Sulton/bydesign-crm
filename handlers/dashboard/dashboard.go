package dashboard

import (
	"go.laravel.com/date"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

type stageMetric struct {
	Stage      string `json:"stage"`
	Count      int    `json:"count"`
	ValueCents int64  `json:"value_cents"`
}

func Show(r *web.Request) *web.Response {
	leads, err := model.Query[models.Lead]().With("assigned").OrderByDesc("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	projects, err := model.Query[models.Project]().With("client", "designer", "manager").OrderByDesc("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	quotations, err := model.Query[models.Quotation]().With("client").OrderByDesc("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	activities, err := model.Query[models.Activity]().With("lead", "client", "project", "assigned").OrderBy("scheduled_date").OrderByDesc("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	today := date.Now(r).Format("2006-01-02")

	var openPipelineCents int64
	var openLeadCount int
	stageMap := make(map[string]*stageMetric, len(models.LeadStages))
	stageList := make([]stageMetric, 0, len(models.LeadStages))
	for _, st := range models.LeadStages {
		if st == "Lost" {
			continue
		}
		m := stageMetric{Stage: st}
		stageList = append(stageList, m)
		stageMap[st] = &stageList[len(stageList)-1]
	}

	for _, l := range leads {
		if l.Stage != "Lost" && l.Stage != "Won" {
			openLeadCount++
			openPipelineCents += l.EstimatedBudgetCents
		}
		if sm, ok := stageMap[l.Stage]; ok {
			sm.Count++
			sm.ValueCents += l.EstimatedBudgetCents
		}
	}

	var activeProjects []models.Project
	var activeContractCents int64
	var cctvOnlineCount int
	var smartHomeCount int
	var e0PlywoodCount int
	for _, p := range projects {
		if p.Stage != "Handover" {
			activeProjects = append(activeProjects, p)
			activeContractCents += p.ContractValueCents
		}
		if p.SiteCCTVStatus == "Online" {
			cctvOnlineCount++
		}
		if p.SmartHomeEnabled {
			smartHomeCount++
		}
		if p.E0Plywood {
			e0PlywoodCount++
		}
	}

	var approvedQuoteCents int64
	var pendingQuotes int
	for _, q := range quotations {
		if q.Status == "Approved" {
			approvedQuoteCents += q.TotalCents
		} else if q.Status == "Sent" || q.Status == "Draft" {
			pendingQuotes++
		}
	}

	upcoming := make([]models.Activity, 0, 6)
	overdueCount := 0
	for _, a := range activities {
		if a.CompletedAt != nil {
			continue
		}
		if a.ScheduledDate != nil && *a.ScheduledDate < today {
			overdueCount++
		}
		if len(upcoming) < 6 {
			upcoming = append(upcoming, a)
		}
	}

	recentLeads := leads
	if len(recentLeads) > 5 {
		recentLeads = recentLeads[:5]
	}

	if len(activeProjects) > 6 {
		activeProjects = activeProjects[:6]
	}

	return inertia.Render("Dashboard", inertia.Props{
		"today": today,
		"metrics": map[string]any{
			"openLeadCount":       openLeadCount,
			"openPipelineCents":   openPipelineCents,
			"activeProjectCount":  len(activeProjects),
			"totalProjectCount":   len(projects),
			"activeContractCents": activeContractCents,
			"approvedQuoteCents":  approvedQuoteCents,
			"pendingQuotes":       pendingQuotes,
			"cctvOnlineCount":     cctvOnlineCount,
			"smartHomeCount":      smartHomeCount,
			"e0PlywoodCount":      e0PlywoodCount,
			"overdueActivities":   overdueCount,
		},
		"pipelineStages": stageList,
		"activeProjects": activeProjects,
		"recentLeads":    recentLeads,
		"upcomingTasks":  upcoming,
	})
}
