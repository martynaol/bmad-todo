---
stepsCompleted: [1, 2]
inputDocuments:
  - '_bmad-output/planning-artifacts/prd.md'
  - '_bmad-output/planning-artifacts/ux-design-specification.md'
  - 'project-context.md'
workflowType: 'architecture'
project_name: 'bmad-todo'
user_name: 'martynaol'
date: '2026-04-08'
---

# Architecture Decision Document

_This document builds collaboratively through step-by-step discovery. Sections are appended as we work through each architectural decision together._

## Project Context Analysis

### Requirements Overview

**Functional Requirements:**

- CRUD operations on todo items (create, read, complete/toggle, delete)
- Drag-and-drop reordering of active items (deferrable to v1.1)
- Bulk delete of completed items with confirmation
- Optimistic UI — instant feedback, background persistence
- Dual interaction patterns: swipe gestures (mobile) + hover-reveal icons (desktop)

**Non-Functional Requirements:**

- Performant with hundreds of items in the list
- Idempotent API operations (safe retries, no duplicate side effects)
- Concurrent request safety — last-write-wins acceptable at this scale (no optimistic locking/ETags in v1)
- Input validation: 2–100 characters, no whitespace-only, enforced both client and server
- Consistent error handling with calm, non-alarming UX messaging
- Debounce/throttle on rapid user actions (create, delete, toggle) to prevent duplicate requests

**Scale & Complexity:**

- Primary domain: Full-stack web (React SPA + Node/Express REST API)
- Complexity level: Low (extensibility-aware)
- Estimated architectural components: ~8 (API layer, data layer, validation, UI components, state management, service layer, test infrastructure, E2E framework)

### Technical Constraints & Dependencies

- Single-user v1 — but data model MUST include `user_id` field for future multi-user
- API route structure MUST be scopable per-user without breaking v1 contract
- All timestamps stored in UTC; frontend converts for display
- No offline mode in v1 — network connection required
- TypeScript strict mode enforced across entire codebase

### Cross-Cutting Concerns Identified

- **Shared validation rules** — min/max length, whitespace rejection must be a single source of truth (shared `constants.ts` or equivalent) consumed by both FE and BE, not duplicated
- **Error response contract** — single `{ error, statusCode }` shape used everywhere
- **Optimistic UI rollback strategy** — explicit architectural decision needed: when API fails after UI update, define revert behavior (revert state + show toast), not just "optimistic UI" as a buzzword
- **Dual input handling** — touch gestures and mouse interactions on same components
- **Debounce/throttle pattern** — client-side rate limiting for rapid actions; server-side idempotency as safety net
- **Concurrency model** — last-write-wins in v1; no ETags or optimistic locking

### Frontend Complexity Notes

- **Todo item is the most complex component** — handles swipe gestures (L/R), hover-reveal icons, drag handle, text wrapping (no truncation), active/completed visual states, and transition animations
- **Frontend sort/partition layer needed** — list must separate active from completed items, active items sorted by user-defined `sort_order`, completed items sink to bottom
- **List rendering strategy** — decision needed: flat render vs virtual scrolling for hundreds of items
- **Gesture library consideration** — swipe handling may require a dependency (affects bundle size)

### Test Infrastructure Constraints

- **Playwright must support API mocking/interception** — needed to simulate network failures and test optimistic UI rollback in E2E tests
- **API test coverage** — debounce/throttle bypassed at API level; idempotency must be verified server-side in isolation
- **Error state E2E coverage** — requires intercepting API responses to force error conditions

---

## Containerization Strategy

### Decision: Docker Compose Orchestration

All application services are containerized via Docker Compose with multi-stage builds, non-root execution, and integrated health checks.

### Container Architecture

```
docker-compose.yml
├── server          (production: node:20-alpine, port 3001)
├── server-dev      (dev profile: hot-reload via tsx watch)
└── e2e             (test profile: runs Playwright against server)
```

**Database:** Embedded SQLite (via better-sqlite3) — no separate database container required. Data persisted via Docker named volume `server-data`.

### Dockerfile Design (server/Dockerfile)

- **Multi-stage build:** `builder` stage installs all deps + compiles TypeScript; `production` stage copies only compiled JS + production deps
- **Non-root user:** `appuser:appgroup` created in production stage; all runtime operations run as this user
- **Health check:** `HEALTHCHECK` instruction pings `GET /health` every 30s via `wget`
- **Image base:** `node:20-alpine` for minimal attack surface (~180MB vs ~1GB for full node image)

### Health Check Endpoint

`GET /health` — added to Express app, runs `SELECT 1` against SQLite to verify DB connectivity.

| Status      | Code | Meaning                      |
| ----------- | ---- | ---------------------------- |
| `healthy`   | 200  | DB reachable, app functional |
| `unhealthy` | 503  | DB query failed              |

### Environment Configuration

| Variable      | Default                     | Description                       |
| ------------- | --------------------------- | --------------------------------- |
| `NODE_ENV`    | `production`                | Runtime environment               |
| `PORT`        | `3001`                      | Server listen port                |
| `DB_PATH`     | `/app/server/data/todos.db` | SQLite database file path         |
| `SERVER_PORT` | `3001`                      | Host-side published port          |
| `CORS_ORIGIN` | `http://localhost:3000`     | Allowed CORS origin (recommended) |

### Compose Profiles

| Profile     | Command                                      | Services Started                            |
| ----------- | -------------------------------------------- | ------------------------------------------- |
| _(default)_ | `docker compose up`                          | `server` (production build)                 |
| `dev`       | `docker compose --profile dev up server-dev` | `server-dev` (hot-reload, source-mounted)   |
| `test`      | `docker compose --profile test up e2e`       | `server` + `e2e` (waits for healthy server) |

### Data Persistence

SQLite database stored in Docker named volume `server-data`, mounted at `/app/server/data/`. Volume survives container restarts and rebuilds.

---

## Quality Assurance Strategy

### Test Coverage

- **Current:** 74.4% statements, 50% branches (13 passing tests)
- **Target:** ≥70% meaningful coverage (met)
- **Gaps:** error-handler.ts (47%), db.ts (65%) — see QA report for specific recommendations
- **Coverage command:** `npx jest --coverage --config server/jest.config.ts`

### Security Posture

- SQL injection: **mitigated** (parameterized queries throughout)
- Input validation: **enforced** (shared validators, 1KB body limit)
- Container security: **hardened** (non-root user, Alpine base, no dev deps in production)
- **Recommended additions:** `helmet` (security headers), `express-rate-limit` (DoS protection), CORS origin restriction

### Accessibility (WCAG AA)

- Framework: `@axe-core/playwright` integrated into E2E suite
- Automated scans for: color contrast, keyboard navigation, ARIA labels, focus management
- Applied when client is implemented

### Performance

- API benchmarking via `autocannon` against containerized server
- SQLite WAL mode enabled for concurrent read performance
- Lighthouse CI for frontend Core Web Vitals (when client exists)
