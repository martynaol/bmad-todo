# Story 1.1: Project Setup and Todo API

Status: done

## Story

As a developer,
I want a working backend with a todo data model and CRUD API endpoints,
so that the application has a foundation to build features on.

## Acceptance Criteria

1. **Given** the project is initialized **When** the backend starts **Then** it runs with TypeScript strict mode, Express, and a database (SQLite via better-sqlite3)
2. **Given** the database is configured **Then** a `todos` table exists with fields: `id` (UUID or auto-increment), `title` (text, not null), `completed` (boolean, default false), `sort_order` (integer), `user_id` (text, default placeholder), `created_at` (UTC timestamp), `updated_at` (UTC timestamp)
3. **Given** v1 is single-user **Then** `user_id` defaults to a placeholder value (e.g., `"default-user"`)
4. **Given** both FE and BE need validation **Then** shared validation constants exist: min length 2, max length 100, whitespace-only rejection — in a single source-of-truth file consumable by both client and server
5. **Given** the API is called **Then** a standardized error response shape `{ error: string, statusCode: number }` is used across all endpoints
6. **Given** a valid todo payload is sent **When** `POST /api/todos` is called **Then** a todo is created and returns 201 with the created todo object
7. **Given** todos exist in the database **When** `GET /api/todos` is called **Then** all todos are returned sorted by `created_at` descending (newest first)
8. **Given** a malformed or oversized payload is sent **When** any mutation endpoint is called **Then** it returns 400 with a clear error message in the standard shape
9. **Given** a server error occurs **Then** it returns 500 with error details in the standard shape

## Tasks / Subtasks

- [x] Task 1: Initialize monorepo structure (AC: #1)
  - [x] Create `server/` directory with `package.json`, `tsconfig.json`
  - [x] Create `client/` directory with `package.json`, `tsconfig.json` (skeleton only — no UI in this story)
  - [x] Create `e2e/` directory with placeholder config (skeleton only)
  - [x] Create root `package.json` with workspace scripts
  - [x] Configure TypeScript strict mode for server (`strict: true`, `noImplicitAny: true`, `strictNullChecks: true`)
  - [x] Set up ESLint + Prettier configs (root-level, shared across workspaces)
- [x] Task 2: Set up shared validation constants (AC: #4)
  - [x] Create `shared/` directory at project root (or `shared/constants.ts`)
  - [x] Define `TODO_TITLE_MIN_LENGTH = 2`, `TODO_TITLE_MAX_LENGTH = 100`
  - [x] Define whitespace-only rejection regex/function
  - [x] Ensure importable from both `server/` and `client/` (TypeScript path aliases or shared package)
- [x] Task 3: Set up database and data model (AC: #1, #2, #3)
  - [x] Install `better-sqlite3` and `@types/better-sqlite3`
  - [x] Create database initialization module (`server/src/db.ts`)
  - [x] Create `todos` table migration/schema with all required fields
  - [x] Set `user_id` default to `"default-user"`
  - [x] Ensure `created_at` and `updated_at` store UTC timestamps
  - [x] Create Todo model type (`server/src/types/todo.ts`)
- [x] Task 4: Implement standardized error handling (AC: #5, #8, #9)
  - [x] Create error response helper (`server/src/middleware/error-handler.ts`)
  - [x] Define `ApiError` class or factory producing `{ error: string, statusCode: number }`
  - [x] Create global Express error-handling middleware
  - [x] Add request body size limit middleware (reject oversized payloads)
- [x] Task 5: Implement `POST /api/todos` (AC: #6, #8)
  - [x] Create `server/src/routes/todo-routes.ts`
  - [x] Validate title: min 2 chars, max 100 chars, reject whitespace-only — using shared constants
  - [x] Insert into database, auto-generate `id`, `created_at`, `updated_at`, default `completed = false`
  - [x] Auto-assign `sort_order` (e.g., max existing + 1, or timestamp-based)
  - [x] Return 201 with created todo object
  - [x] Return 400 for validation failures with descriptive error
- [x] Task 6: Implement `GET /api/todos` (AC: #7)
  - [x] Query all todos sorted by `created_at` DESC
  - [x] Return 200 with array of todo objects
  - [x] Handle empty list gracefully (return empty array, not error)
- [x] Task 7: Create Express app entry point (AC: #1)
  - [x] Create `server/src/app.ts` — configure Express with JSON body parsing, CORS, routes, error middleware
  - [x] Create `server/src/index.ts` — start server on configurable port
  - [x] Add npm scripts: `dev` (ts-node or tsx for development), `build`, `start`
- [x] Task 8: Write API integration tests (AC: all)
  - [x] Create `server/src/routes/todo-routes.test.ts` (co-located)
  - [x] Test POST /api/todos — happy path: valid title returns 201 + todo object
  - [x] Test POST /api/todos — error: empty title returns 400
  - [x] Test POST /api/todos — error: whitespace-only title returns 400
  - [x] Test POST /api/todos — error: title below min length returns 400
  - [x] Test POST /api/todos — error: title above max length returns 400
  - [x] Test POST /api/todos — error: missing title field returns 400
  - [x] Test GET /api/todos — happy path: returns all todos sorted by created_at desc
  - [x] Test GET /api/todos — empty database returns 200 with empty array
  - [x] Configure Jest for TypeScript (`jest.config.ts` with `ts-jest`)

## Dev Notes

### Architecture Constraints

- **Database choice: SQLite via `better-sqlite3`** — Architecture mentions "SQLite or Postgres." For a v1 single-user local app, SQLite is the pragmatic choice. It requires zero infrastructure, runs embedded, and satisfies all v1 requirements. The sync API of `better-sqlite3` simplifies the Express handlers (no async/await needed for DB calls).
- **No ORM** — Use raw SQL with `better-sqlite3` directly. The data model is simple (one table) and an ORM adds unnecessary complexity and bundle weight for this scale.
- **UUID vs auto-increment for `id`**: Use auto-increment integer (`INTEGER PRIMARY KEY AUTOINCREMENT` in SQLite). Simpler, faster, and sufficient for single-user v1. The API returns the id in responses for client reference.

### Shared Validation Strategy

- Create a `shared/` directory at project root containing `constants.ts` and `validators.ts`
- Both `server/` and `client/` import from `shared/` — configure TypeScript `paths` or use a simple relative import strategy
- **Single source of truth** — validation rules MUST NOT be duplicated between FE and BE

### Error Response Contract

All API errors MUST follow this shape:

```typescript
interface ApiErrorResponse {
  error: string;
  statusCode: number;
}
```

Examples:

- `{ error: "Title must be between 2 and 100 characters", statusCode: 400 }`
- `{ error: "Internal server error", statusCode: 500 }`

### API Endpoints Defined in This Story

| Method | Endpoint     | Success            | Error Cases                    |
| ------ | ------------ | ------------------ | ------------------------------ |
| POST   | `/api/todos` | 201 + created todo | 400 (validation), 500 (server) |
| GET    | `/api/todos` | 200 + todo array   | 500 (server)                   |

### Todo Data Model

```sql
CREATE TABLE todos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  completed INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL,
  user_id TEXT NOT NULL DEFAULT 'default-user',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

- `completed` stored as INTEGER (0/1) — SQLite has no native boolean
- Timestamps stored as ISO 8601 UTC strings (e.g., `"2026-04-08T12:00:00.000Z"`)
- `sort_order` auto-assigned on creation (monotonically increasing)

### Todo Response Shape

```typescript
interface Todo {
  id: number;
  title: string;
  completed: boolean;
  sortOrder: number;
  userId: string;
  createdAt: string; // ISO 8601 UTC
  updatedAt: string; // ISO 8601 UTC
}
```

Note: API responses use camelCase (JS convention), database columns use snake_case (SQL convention). Map between them in the data access layer.

### Testing Standards

- **Framework:** Jest with `ts-jest`
- **Test location:** Co-located with source (`todo-routes.test.ts` next to `todo-routes.ts`)
- **Test database:** Use a fresh in-memory SQLite database for each test suite (`:memory:`) — fast, isolated, no cleanup needed
- **Coverage requirements:** Every endpoint must have happy path + error cases + edge cases
- **No E2E tests in this story** — This is backend-only; E2E tests come with Story 1.2+ when UI exists

### Project Structure Notes

After this story, the project structure should look like:

```
├── shared/
│   ├── constants.ts           # Validation constants (min/max length, etc.)
│   └── validators.ts          # Shared validation functions
├── client/                    # Skeleton only — populated in Story 1.2
│   ├── package.json
│   └── tsconfig.json
├── server/
│   ├── package.json
│   ├── tsconfig.json
│   ├── jest.config.ts
│   └── src/
│       ├── app.ts             # Express app setup
│       ├── index.ts           # Server entry point
│       ├── db.ts              # SQLite database init
│       ├── routes/
│       │   ├── todo-routes.ts
│       │   └── todo-routes.test.ts
│       ├── middleware/
│       │   └── error-handler.ts
│       └── types/
│           └── todo.ts
├── e2e/                       # Skeleton only — populated in Story 1.2+
│   └── playwright.config.ts
├── package.json               # Root workspace config
├── tsconfig.json              # Root/base TypeScript config
├── .eslintrc.json             # ESLint config
├── .prettierrc                # Prettier config
└── project-context.md
```

### Key Decisions & Guardrails

- **Do NOT create any React components** — this story is backend-only
- **Do NOT create any E2E tests** — no UI to test yet
- **Do NOT implement PUT, PATCH, or DELETE endpoints** — those come in Epic 2
- **Do NOT implement drag-and-drop or reorder endpoints** — that's Epic 3
- **Do NOT add authentication** — v1 is single-user with placeholder `user_id`
- **CORS must be configured** — the client (future Story 1.2) will run on a different port during development
- **Body size limit** — Set a reasonable Express body parser limit (e.g., 1KB for todo payloads) to reject oversized payloads

### References

- [Source: project-context.md — Folder Structure, API Conventions, Testing Rules]
- [Source: _bmad-output/planning-artifacts/epics/epic-01-create-and-view-todos.md — Story 1.1]
- [Source: _bmad-output/planning-artifacts/architecture.md — Technical Stack, Database Schemas, API Patterns]
- [Source: _bmad-output/planning-artifacts/prd.md — Acceptance Criteria, Edge Cases - API]
- [Source: _bmad-output/planning-artifacts/epics.md — Requirements Inventory, Additional Requirements]

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6 (GitHub Copilot)

### Debug Log References

None — clean implementation, no blocking issues.

### Completion Notes List

- Monorepo initialized with yarn workspaces: server, client (skeleton), e2e (skeleton), shared
- TypeScript strict mode configured across all workspaces via root tsconfig.json
- Shared validation constants and validators in `shared/` — single source of truth for FE/BE
- SQLite via better-sqlite3 with in-memory support for tests; `todos` table with all required fields
- Standardized error handling: ApiError class + global Express error middleware + body parser error handling
- POST /api/todos: validates title (2-100 chars, no whitespace-only), auto-assigns sort_order, returns 201
- GET /api/todos: returns all todos sorted by created_at DESC, empty array when none exist
- API responses use camelCase (todoRowToTodo mapper handles snake_case DB → camelCase API)
- 13 integration tests covering all happy paths, error cases, and edge cases — all passing
- Body size limit set to 1KB via Express json() middleware
- CORS enabled for future client development

### Change Log

- 2026-04-08: Initial implementation — all 8 tasks completed, 13/13 tests passing
- 2026-04-08: Code review — fixed data directory auto-creation in db.ts; deferred sort_order race condition (acceptable for v1 single-user)

### Review Findings

- [x] [Review][Patch] Server crashes on first start — data directory missing [server/src/db.ts:4] — FIXED: added fs.mkdirSync with recursive:true
- [x] [Review][Defer] sort_order race condition under concurrent POSTs [server/src/routes/todo-routes.ts:25-28] — deferred, acceptable for v1 single-user (last-write-wins)

### File List

- package.json (new)
- tsconfig.json (new)
- .eslintrc.json (new)
- .prettierrc (new)
- shared/package.json (new)
- shared/constants.ts (new)
- shared/validators.ts (new)
- server/package.json (new)
- server/tsconfig.json (new)
- server/jest.config.ts (new)
- server/src/app.ts (new)
- server/src/index.ts (new)
- server/src/db.ts (new)
- server/src/types/todo.ts (new)
- server/src/middleware/error-handler.ts (new)
- server/src/routes/todo-routes.ts (new)
- server/src/routes/todo-routes.test.ts (new)
- client/package.json (new)
- client/tsconfig.json (new)
- e2e/package.json (new)
- e2e/playwright.config.ts (new)
