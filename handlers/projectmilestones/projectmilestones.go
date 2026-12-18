package projectmilestones

import (
	"go.laravel.com/auth"
	"go.laravel.com/date"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type StoreMilestone struct {
	Title   string  `json:"title"`
	Phase   string  `json:"phase"`
	DueDate *string `json:"due_date"`
}

func (f *StoreMilestone) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Title, rule.Required, rule.Max(160)),
		rule.Field(&f.Phase, rule.Required, rule.Max(40)),
	)
}

type UpdateMilestone struct {
	IsCompleted bool `json:"is_completed"`
}

func (f *UpdateMilestone) Rules() validation.Rules {
	return validation.For(f)
}

func Store(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.UpdateProjectSiteOps()); err != nil {
		return web.Fail(err)
	}

	project, err := model.FromRoute[models.Project](r)
	if err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[StoreMilestone]()
	if err != nil {
		return web.Fail(err)
	}

	count, err := model.Query[models.ProjectMilestone]().WhereEq("project_id", project.ID).Count(r)
	if err != nil {
		return web.Fail(err)
	}

	m := models.ProjectMilestone{
		ProjectID: project.ID,
		Title:     form.Title,
		Phase:     form.Phase,
		DueDate:   form.DueDate,
		SortOrder: int64(count + 1),
	}
	if err := model.Create(r, &m); err != nil {
		return web.Fail(err)
	}

	if err := recalculateProgress(r, &project); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Milestone added.")

	return web.Back()
}

func Update(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.UpdateProjectSiteOps()); err != nil {
		return web.Fail(err)
	}

	project, err := model.FromRoute[models.Project](r)
	if err != nil {
		return web.Fail(err)
	}

	milestone, err := model.FromRoute[models.ProjectMilestone](r, "milestone")
	if err != nil || milestone.ProjectID != project.ID {
		return web.Abort(404)
	}

	form, err := r.Validate[UpdateMilestone]()
	if err != nil {
		return web.Fail(err)
	}

	milestone.IsCompleted = form.IsCompleted
	if form.IsCompleted {
		now := date.Now(r)
		milestone.CompletedAt = &now
	} else {
		milestone.CompletedAt = nil
	}

	if err := model.Save(r, &milestone); err != nil {
		return web.Fail(err)
	}

	if err := recalculateProgress(r, &project); err != nil {
		return web.Fail(err)
	}

	return web.Back()
}

func Destroy(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageProjects()); err != nil {
		return web.Fail(err)
	}

	project, err := model.FromRoute[models.Project](r)
	if err != nil {
		return web.Fail(err)
	}

	milestone, err := model.FromRoute[models.ProjectMilestone](r, "milestone")
	if err != nil || milestone.ProjectID != project.ID {
		return web.Abort(404)
	}

	if err := model.Delete(r, &milestone); err != nil {
		return web.Fail(err)
	}

	if err := recalculateProgress(r, &project); err != nil {
		return web.Fail(err)
	}

	return web.Back()
}

func recalculateProgress(r *web.Request, project *models.Project) error {
	items, err := model.Query[models.ProjectMilestone]().WhereEq("project_id", project.ID).Get(r)
	if err != nil {
		return err
	}
	if len(items) == 0 {
		return nil
	}

	done := 0
	for _, it := range items {
		if it.IsCompleted {
			done++
		}
	}
	project.Progress = int64((done * 100) / len(items))

	return model.Save(r, project)
}
