# bmad-todo

A full-stack Todo application built with TypeScript, React, Express, and SQLite. Entirely planned, designed, and implemented using AI agents via the [BMad Method](https://github.com/bmadcode/bmad-agent).

## Prerequisites

- **Node.js** 20+
- **Yarn** 1.x (Classic)
- **Docker** & **Docker Compose** (optional, for containerized usage)

## Quick Start (Local Development)

```bash
# 1. Clone the repository
git clone <repo-url> && cd bmad-todo

# 2. Install all workspace dependencies
yarn install

# 3. Start the API server (port 3001)
yarn dev:server

# 4. In a second terminal, start the React client (port 5110)
yarn dev:client
```

Open **http://localhost:5110** in your browser. The Vite dev server proxies all `/api` requests to the Express server on port 3001 — you only need to interact with port **5110**.

For API-only work (no frontend), access the server directly at **http://localhost:3001**.

### Available Endpoints

| Method | Endpoint               | Description                |
| ------ | ---------------------- | -------------------------- |
| GET    | `/api/todos`           | List all todos             |
| POST   | `/api/todos`           | Create a new todo          |
| PATCH  | `/api/todos/:id`       | Update a todo              |
| DELETE | `/api/todos/:id`       | Delete a single todo       |
| DELETE | `/api/todos/completed` | Bulk delete completed todos|
| PATCH  | `/api/todos/reorder`   | Reorder todos              |
| GET    | `/health`              | Health check               |

### Example: Create a Todo

```bash
curl -X POST http://localhost:3001/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "Buy groceries"}'
```

## Scripts

| Command             | Description                           |
| ------------------- | ------------------------------------- |
| `yarn dev:server`   | Start server in dev mode (hot-reload) |
| `yarn dev:client`   | Start React client (Vite dev server)  |
| `yarn build:server` | Compile server TypeScript             |
| `yarn build:client` | Build client for production           |
| `yarn start:server` | Run compiled server                   |
| `yarn test`         | Run API tests (Jest)                  |
| `yarn test:e2e`     | Run Playwright E2E tests              |
| `yarn lint`         | Lint all TypeScript files             |
| `yarn format`       | Format code with Prettier             |
| `yarn format:check` | Check formatting without writing      |

## Testing

### Unit & Integration Tests (Jest)

```bash
yarn test
```

Tests are co-located next to source files (e.g. `todo-routes.test.ts` beside `todo-routes.ts`).

### End-to-End Tests (Playwright)

```bash
yarn test:e2e
```

E2E tests use the **Page Object Model** pattern. Page objects live in `e2e/pages/`, test specs in `e2e/tests/`.

## Docker

### Production

```bash
docker compose up server
```

Runs the compiled server on port **3001**. SQLite data is persisted in a Docker volume.

### Development (hot-reload)

```bash
docker compose --profile dev up server-dev
```

Mounts source files read-only for live reloading.

### Run Tests in Docker

```bash
docker compose --profile test up e2e --abort-on-container-exit
```

## Environment Variables

| Variable      | Default                | Description             |
| ------------- | ---------------------- | ----------------------- |
| `PORT`        | `3001`                 | Server listen port      |
| `DB_PATH`     | `server/data/todos.db` | SQLite database path    |
| `NODE_ENV`    | `development`          | Environment mode        |
| `SERVER_PORT` | `3001`                 | Docker host-mapped port |
| `CLIENT_PORT` | `3000`                 | Docker client port      |

## Project Structure

```
├── shared/              # Shared validation constants & functions
├── server/              # Express API server
│   └── src/
│       ├── routes/      # Route handlers + co-located tests
│       ├── middleware/  # Express middleware
│       └── types/       # Backend TypeScript types
├── client/              # React frontend (Vite)
│   └── src/
│       ├── components/  # React components
│       ├── hooks/       # Custom hooks
│       ├── services/    # API client functions
│       ├── styles/      # CSS styles
│       └── types/       # Frontend TypeScript types
├── e2e/                 # Playwright E2E tests
│   ├── pages/           # Page Object Models
│   └── tests/           # Test specs
├── _bmad/               # BMad agent configuration
├── _bmad-output/        # AI-generated planning & implementation artifacts
└── project-context.md   # AI agent rules & conventions
```

## Tech Stack

- **TypeScript** (strict mode) — frontend and backend
- **React 19** — functional components, hooks only
- **Express** — REST API
- **SQLite** via better-sqlite3
- **Vite** — frontend build tool
- **@dnd-kit** — drag-and-drop reordering
- **Jest** — unit/integration tests
- **Playwright** — E2E tests
- **Docker** — containerized deployment

## AI Integration Log

This project was built entirely using the **BMad Method** — an AI-agent-driven software development workflow. Every phase from product requirements through implementation was executed by AI agents with human oversight.

### Methodology

The [BMad Agent](https://github.com/bmadcode/bmad-agent) framework provides specialized AI personas (Product Manager, Architect, UX Designer, Developer, QA Engineer, Scrum Master) that collaborate through structured artifacts. Each agent follows strict rules defined in [project-context.md](project-context.md).

### Planning Phase (AI-Generated Artifacts)

All planning documents live in `_bmad-output/planning-artifacts/`:

| Artifact | Description |
| --- | --- |
| [PRD](_bmad-output/planning-artifacts/prd.md) | Product Requirements Document — functional & non-functional requirements |
| [Architecture](_bmad-output/planning-artifacts/architecture.md) | Technical architecture & solution design decisions |
| [UX Design Spec](_bmad-output/planning-artifacts/ux-design-specification.md) | UX patterns, component specs, interaction design |
| [Epics & Stories](_bmad-output/planning-artifacts/epics.md) | Full epic breakdown with user stories |

### Implementation Phase (AI-Driven Sprints)

Stories were implemented by AI developer agents following sprint plans. Each story file in `_bmad-output/implementation-artifacts/` contains acceptance criteria, technical guidance, and test requirements that the AI agent used for implementation.

| Epic | Stories | Status |
| --- | --- | --- |
| **Epic 1: Create and View Todos** | 1-1 Project Setup, 1-2 App Shell, 1-3 Create Todo, 1-4 View List | In Progress |
| **Epic 2: Complete and Delete Todos** | 2-1 Complete, 2-2 Delete, 2-3 Active/Completed Separation | In Progress |
| **Epic 3: Manage and Organize** | 3-1 Bulk Delete, 3-2 Drag & Drop Reorder, 3-3 Performance | In Progress |

### QA & Test Artifacts

AI-generated test plans and reports live in `_bmad-output/test-artifacts/`. Includes traceability matrices, test design documents, and automation coverage reports.

### Key Conventions Enforced by AI Agents

- Shared validation rules (single source of truth in `shared/`)
- Optimistic UI with rollback on API failure
- Co-located unit tests alongside source files
- Page Object Model for E2E tests
- Standardized error response contract (`{ error, statusCode }`)
- UTC timestamps with client-side local conversion
