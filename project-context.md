# Project Context — AI Agent Rules

> These are mandatory rules for all AI agents working on bmad-todo.
> Do NOT deviate. Do NOT invent features, acceptance criteria, or edge cases beyond what the story specifies.

---

## Tech Stack

- **Language:** TypeScript (strict mode) — both frontend and backend
- **Backend:** Node.js + Express
- **Frontend:** React (functional components, hooks only)
- **API Style:** REST
- **Unit/Integration Tests:** Jest
- **E2E Tests:** Playwright
- **Database:** TBD (architecture decision pending)

---

## Critical Implementation Rules

1. **Do NOT invent your own ideas.** Implement ONLY the acceptance criteria and edge cases defined in the user story. Nothing more, nothing less.
2. **All timestamps must be stored in UTC.** Display logic converts to local time on the frontend.
3. **Follow best practices** for each technology — do not cut corners or skip validation.
4. **No class components** — React functional components with hooks only.
5. **No `any` type** — use proper TypeScript types everywhere.

---

## Testing Rules

### API Tests (Jest)

- Every API endpoint MUST have tests covering:
  - **Happy path** — successful operations
  - **Error cases** — bad input, missing resources, server errors
  - **Edge cases** — where the story defines them
- Test files live alongside the code they test (co-located)

### E2E Tests (Playwright)

- Use **Page Object Model (POM)** pattern — simple, clean page objects
- E2E tests are **part of the implementation**, not a separate phase
- Each user story's acceptance criteria MUST have a corresponding E2E test
- E2E tests are a **required deliverable** — a story is not done without them
- Keep page objects lean: one class per page/component, expose user-facing actions

---

## Code Style & Quality

### Formatting & Linting

- **Prettier** for formatting — consistent, no debates
- **ESLint** for linting — strict TypeScript rules
- No code is merged without passing lint and format checks

### Naming Conventions

- **Files:** kebab-case (`todo-list.tsx`, `todo-routes.ts`, `todo-list.test.ts`)
- **Components:** PascalCase (`TodoList`, `TodoItem`)
- **Functions/variables:** camelCase (`getTodos`, `isCompleted`)
- **Constants:** UPPER_SNAKE_CASE (`MAX_TODO_LENGTH`)
- **Types/Interfaces:** PascalCase, no `I` prefix (`TodoItem`, not `ITodoItem`)

---

## Folder Structure

```
├── client/                    # React frontend
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── hooks/             # Custom hooks
│   │   ├── services/          # API client functions
│   │   ├── types/             # Shared TypeScript types
│   │   └── App.tsx
│   └── package.json
├── server/                    # Node.js backend
│   ├── src/
│   │   ├── routes/            # Express route handlers
│   │   ├── models/            # Data models
│   │   ├── middleware/        # Express middleware
│   │   ├── types/             # Backend TypeScript types
│   │   └── app.ts
│   └── package.json
├── e2e/                       # Playwright E2E tests
│   ├── pages/                 # Page Object Models
│   ├── tests/                 # Test specs
│   └── playwright.config.ts
└── project-context.md
```

- **Components** → `client/src/components/`
- **API routes** → `server/src/routes/`
- **Unit/Integration tests** → co-located with source (e.g., `todo-routes.test.ts` next to `todo-routes.ts`)
- **E2E tests** → `e2e/tests/` with POM classes in `e2e/pages/`
- Keep the structure flat and clean — no unnecessary nesting

---

## API Conventions

- RESTful routes under `/api/` prefix
- Consistent JSON error response shape: `{ error: string, statusCode: number }`
- Status codes: `200` success, `201` created, `400` bad input, `404` not found, `500` server error
- Validate all input server-side — never trust the client

---

## Implementation Workflow

Implementation follows this component order. Each component includes its QA integration — tests are built alongside code, not after.

### 1. Project Setup

- Initialize monorepo structure: `client/`, `server/`, `e2e/`
- Configure TypeScript (strict mode) for both frontend and backend
- Set up Jest for unit/integration tests, Playwright for E2E tests
- Configure test commands in `package.json` (`test`, `test:e2e`, `test:api`)
- Set up Prettier + ESLint configs

### 2. Backend (API)

- Build REST API for CRUD operations on todos
- Generate endpoints, validation, and error handling based on BMAD specs
- **QA:** Write integration tests for each API endpoint as you build them
- **QA:** Every endpoint must have happy path + error + edge case coverage before moving on

### 3. Frontend (UI)

- Build React components and state management based on BMAD specs
- Connect to backend API via service layer
- **QA:** Write component tests as you build each component

### 4. E2E Tests

- Create Playwright tests covering all user journeys defined in stories
- Use POM pattern — page objects in `e2e/pages/`, specs in `e2e/tests/`
- **Must cover:** create todo, complete todo, delete todo, empty state, error handling
- E2E tests are a required part of each story's acceptance criteria

---

_This file will be expanded with architecture decisions as they are made._
