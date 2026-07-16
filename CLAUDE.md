# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

ServiceNow Fluent application called "Incident Helper" (scope: `x_2133260_incident`). A CRUD UI for ServiceNow incidents, built with React 19 and deployed to a ServiceNow Personal Developer Instance (PDI).

## Commands

```bash
npm run dev       # Start dev server with file watching (now-sdk run dev)
npm run build     # Build all artifacts for deployment (now-sdk build)
npm run deploy    # Install/deploy to ServiceNow instance (now-sdk install)
npm run transform # Transform artifacts (now-sdk transform)
npm run types     # Generate TypeScript types from instance (now-sdk dependencies)
```

There are no tests or linting configuration in this project.

## Architecture

Two layers built together by the Now SDK:

### Fluent Layer (`src/fluent/`)
`ui-pages/incident-manager.now.ts` registers a `UiPage` served at `x_2133260_incident_incident_manager.do`. It embeds the compiled React client as `html` with `direct: true`, meaning it is served without a wrapper frame.

- `now.config.json` defines scope (`x_2133260_incident`) and `scopeId`
- `Now.ID[...]` references resolve at build time from the scope registry
- `#now:*` import alias maps to generated types under `./@types/servicenow/fluent/`

### Client Layer (`src/client/`)
Standard React 19 SPA:
- `app.jsx` — root; owns incidents state, loading/error state, and create/edit/delete orchestration
- `components/IncidentList.jsx` — table view; handles display and delete action
- `components/IncidentForm.jsx` — modal overlay for create and edit
- `services/IncidentService.js` — all REST calls to the ServiceNow Table API

### Build System
`@servicenow/isomorphic-rollup` bundles the client (entry: `index.html`) into static assets.
- `now.prebuild.mjs` — production rollup build; writes to `staticContentDir`
- `now.dev.mjs` — watch mode used by `npm run dev`; `editableSourceCodeOnInstance: true` is set, so source is editable on the instance after deploy

## ServiceNow Table API

`IncidentService` calls `/api/now/table/incident` directly using `window.g_ck` as `X-UserToken` (the CSRF token injected by ServiceNow).

All requests use `sysparm_display_value=all`, so every field returns as `{ value, display_value }`. Components must unwrap these defensively — use `.value` when sending data back to the API and `.display_value` for rendering.

**Incident state codes** (numeric string stored in `.value`):
| Value | Label |
|-------|-------|
| `"1"` | New |
| `"2"` | In Progress |
| `"3"` | On Hold |
| `"6"` | Resolved |
| `"7"` | Closed |

**Impact codes**: `"1"` = High, `"2"` = Medium, `"3"` = Low.

**Hardcoded caller_id**: `IncidentService.create()` injects `caller_id: '6816f79cc0a8016401c5a33be04be441'`, which is the PDI admin user's `sys_id`. This will break if deployed to a different instance.

## Development Workflow

`npm run dev` connects to the ServiceNow instance (credentials are managed by the Now SDK), watches `src/client/` for changes, rebuilds via rollup, and hot-reloads the page. Changes to the Fluent layer (`src/fluent/`) require a full `npm run build && npm run deploy`.
