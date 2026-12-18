package leadfloorplans

import (
	"net/http"
	"path/filepath"
	"strings"

	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

func Show(r *web.Request) *web.Response {
	lead, err := model.FromRoute[models.Lead](r)
	if err != nil {
		return web.Fail(err)
	}

	if lead.FloorplanPath == nil || *lead.FloorplanPath == "" {
		return web.Abort(http.StatusNotFound)
	}

	clean := filepath.ToSlash(filepath.Clean(*lead.FloorplanPath))
	if !strings.HasPrefix(clean, "storage/floorplans/") {
		return web.Abort(http.StatusNotFound)
	}

	name := "floorplan"
	if lead.FloorplanName != nil && *lead.FloorplanName != "" {
		name = filepath.Base(*lead.FloorplanName)
	}

	return web.Download(clean, name)
}
