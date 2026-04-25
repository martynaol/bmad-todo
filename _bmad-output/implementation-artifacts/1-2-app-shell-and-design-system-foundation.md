# Story 1.2: App Shell and Design System Foundation

Status: done

## Story

As a user,
I want to see a clean, welcoming app interface,
so that I feel invited to start adding tasks.

## Acceptance Criteria

1. **Given** the user opens the app **When** the page loads **Then** the "WHAT TO DO?" title is displayed prominently — same position, same styling, always visible
2. **Given** the app is rendered **Then** it uses the beige-green-dark color palette (light beige background, sage green for success, dark accent for text)
3. **Given** the app is rendered **Then** typography uses a modern humanist sans-serif (Plus Jakarta Sans or Inter) with generous sizing and spacing
4. **Given** no todos exist **When** the page loads **Then** the empty state is centered vertically with a warm, inviting feel
5. **Given** the app is loading data **When** the page loads **Then** a loading state is displayed while data is being fetched
6. **Given** the user opens the app on any device **Then** the layout is responsive across desktop and mobile
7. **Given** the database is unreachable **When** the fetch fails **Then** a meaningful error message is displayed in calm, conversational tone — no silent failure

## Tasks / Subtasks

- [ ] Task 1: Initialize React + Vite client project (AC: all — foundation)
  - [ ] Install Vite + React + TypeScript in `client/`
  - [ ] Configure Vite dev server with proxy to `http://localhost:3001` for `/api` routes
  - [ ] Configure TypeScript path aliases for shared imports (`shared/`)
  - [ ] Add Plus Jakarta Sans font via Google Fonts `<link>` in `index.html`
  - [ ] Add root `dev:client` and `dev` (concurrent server+client) scripts to root `package.json`
- [ ] Task 2: Create design system / CSS foundation (AC: #2, #3)
  - [ ] Create `client/src/styles/variables.css` with the full color palette and typography tokens
  - [ ] Create `client/src/styles/global.css` with base reset, body styles, font setup
  - [ ] Import global styles in `client/src/main.tsx`
- [ ] Task 3: Build App Shell layout component (AC: #1, #4, #6)
  - [ ] Create `client/src/App.tsx` with app shell structure
  - [ ] Create `client/src/components/Header.tsx` — renders "WHAT TO DO?" title prominently
  - [ ] Create `client/src/components/TodoInput.tsx` — placeholder input field (visual only in this story — wiring comes in Story 1.3)
  - [ ] Create `client/src/components/EmptyState.tsx` — centered warm message when no todos exist
  - [ ] Ensure the layout is responsive (centered, max-width container, mobile-friendly padding)
- [ ] Task 4: Build API service layer and data fetching hook (AC: #5, #7)
  - [ ] Create `client/src/services/todo-service.ts` — `fetchTodos()` function calling `GET /api/todos`
  - [ ] Create `client/src/hooks/useTodos.ts` — custom hook managing loading, error, and data states
  - [ ] Wire `useTodos` into `App.tsx` to drive loading/empty/error/list states
- [ ] Task 5: Build loading and error states (AC: #5, #7)
  - [ ] Create `client/src/components/LoadingState.tsx` — gentle loading indicator matching the design palette
  - [ ] Create `client/src/components/ErrorState.tsx` — calm, conversational error message (e.g., "Something went wrong — we couldn't load your todos. Try refreshing?")
  - [ ] Wire states into the app shell conditional rendering
- [ ] Task 6: E2E tests for app shell (AC: all)
  - [ ] Create `e2e/pages/todo-page.ts` — Page Object Model for the main todo page
  - [ ] Create `e2e/tests/app-shell.spec.ts` — E2E tests for:
    - Title "WHAT TO DO?" is visible on load
    - Empty state displays when no todos exist
    - Loading state briefly appears during data fetch
    - Error state displays when API is unreachable
    - Layout is responsive (test at desktop and mobile viewports)
  - [ ] Install Playwright and `@axe-core/playwright` in e2e workspace
  - [ ] Update `e2e/playwright.config.ts` with proper webServer config for both client and server

## Dev Notes

### Architecture Constraints

- **Frontend framework:** React with functional components and hooks only — NO class components
- **Build tool:** Vite — fast HMR, native TypeScript support, simpler config than Webpack
- **No `any` type** — proper TypeScript types everywhere
- **Shared imports:** Import validation constants from `shared/` (already exists: `shared/constants.ts`, `shared/validators.ts`). Configure path resolution so client can import from `shared/`.

### Design System — Color Palette

From the UX specification, the beige-green-dark palette:

| Token                    | Usage                                  | Value (suggested)            |
| ------------------------ | -------------------------------------- | ---------------------------- |
| `--color-bg`             | Page background                        | `#F5F0EB` (warm beige)       |
| `--color-surface`        | Card/input backgrounds                 | `#FAFAF7` (off-white)        |
| `--color-text-primary`   | Main text, headings                    | `#2D2D2D` (near-black)       |
| `--color-text-secondary` | Subtitles, placeholders                | `#6B6B6B` (muted gray)       |
| `--color-success`        | Completed items, positive states       | `#8FAE8B` (sage green)       |
| `--color-error`          | Validation errors (calm, not alarming) | `#C4756E` (muted terracotta) |
| `--color-danger`         | Destructive actions (trash icon)       | `#D94F4F` (deliberate red)   |
| `--color-accent`         | Interactive elements, focus            | `#5B7F5B` (deeper sage)      |

**CRITICAL:** Red is ONLY used for the deliberate trash/delete icon. Error states use muted terracotta (calm, not alarming).

### Design System — Typography

- **Primary font:** Plus Jakarta Sans (Google Fonts) — fallback: Inter, system-ui, sans-serif
- **Title "WHAT TO DO?":** Large, bold, uppercase, tracking wide — the app's identity anchor
- **Body text:** 16px base, generous line-height (1.5+)
- **Input text:** Same as body — comfortable reading and writing
- **Error messages:** Slightly smaller, italic or muted — calm styling, NOT aggressive

### Layout Specification

**Empty State Layout:**

- Title "WHAT TO DO?" centered vertically (roughly) on the page
- Input field below the title
- Spacious, inviting feel with generous whitespace
- The overall composition should feel centered and calm

**Active State Layout (for future stories):**

- Title "WHAT TO DO?" at the top — same styling, same prominence, always visible
- Input field below title
- Todo list below input, newest first
- Max-width container (e.g., `640px`) centered horizontally

**Responsive Behavior:**

- Desktop: centered container with comfortable max-width
- Mobile: full-width with horizontal padding (16–24px)
- Title sizing may reduce slightly on mobile but remains prominent

### API Integration

- **Base URL:** The Vite dev server proxies `/api` to `http://localhost:3001` (where the Express server runs)
- **Endpoint used in this story:** `GET /api/todos` — returns `Todo[]` sorted by `created_at` desc
- **Todo type already defined** in `server/src/types/todo.ts` — reuse the `Todo` interface in client types or create a matching client-side type
- **Error handling:** Fetch failures should be caught and pushed to the error state — no unhandled promise rejections

### Todo Interface (from Story 1.1)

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

### Existing Server Configuration

- Server runs on port **3001** (`server/src/index.ts`)
- CORS is enabled (`cors()` middleware in `app.ts`)
- Health check at `GET /health`
- API routes at `/api/todos`

### E2E Test Configuration

Update `e2e/playwright.config.ts` to:

- Set `baseURL` to `http://localhost:5110` (Vite dev server)
- Configure `webServer` to start both the Express server (port 3001) and Vite dev server (port 5110)
- Or use a simpler approach: Vite serves the SPA and proxies API calls to the server

Playwright should test against the Vite dev server that proxies API calls.

> **Note:** Port 3000 was originally planned but is occupied by Docker on the dev machine. Port 5110 is used instead.

### Testing Standards (from project-context.md)

- **E2E tests are REQUIRED** — a story is not done without them
- **Page Object Model pattern** — POM classes in `e2e/pages/`, specs in `e2e/tests/`
- **Accessibility:** Use `@axe-core/playwright` for automated a11y checks
- Install Playwright deps: `@playwright/test`, `@axe-core/playwright`

### Project Structure After This Story

```
├── client/
│   ├── package.json           # React + Vite + TypeScript deps
│   ├── tsconfig.json          # Already exists, extended with paths
│   ├── vite.config.ts         # Vite config with API proxy
│   ├── index.html             # Entry HTML with Plus Jakarta Sans font link
│   └── src/
│       ├── main.tsx           # React root render + global styles import
│       ├── App.tsx            # App shell — layout, state routing
│       ├── components/
│       │   ├── Header.tsx     # "WHAT TO DO?" title
│       │   ├── TodoInput.tsx  # Input field (visual placeholder only)
│       │   ├── EmptyState.tsx # Warm empty state display
│       │   ├── LoadingState.tsx # Loading indicator
│       │   └── ErrorState.tsx # Calm error message
│       ├── hooks/
│       │   └── useTodos.ts    # Data fetching hook
│       ├── services/
│       │   └── todo-service.ts # API client
│       ├── types/
│       │   └── todo.ts        # Client-side Todo type
│       └── styles/
│           ├── variables.css  # Design tokens (colors, fonts, spacing)
│           └── global.css     # Base reset + body styles
├── e2e/
│   ├── package.json           # Playwright + axe-core deps
│   ├── playwright.config.ts   # Updated with webServer config
│   ├── pages/
│   │   └── todo-page.ts      # Page Object Model
│   └── tests/
│       └── app-shell.spec.ts # E2E tests for this story
```

### Key Decisions & Guardrails

- **Do NOT implement todo creation logic** — the input field is visual only in this story (placeholder text "Write before you forget"). Creation wiring happens in Story 1.3.
- **Do NOT implement todo list rendering** — this story only handles empty state, loading, and error states. List rendering is Story 1.4.
- **Do NOT add swipe gestures, hover icons, or drag-and-drop** — those are later stories/epics.
- **Do NOT implement any backend changes** — the server from Story 1.1 is complete and untouched in this story.
- **Do NOT install a CSS framework** (like Tailwind, Bootstrap, etc.) — use plain CSS with CSS custom properties (design tokens). Keep it simple.
- **Do NOT use styled-components or CSS-in-JS** — plain CSS files, co-located or in `styles/`.
- **CSS approach:** CSS Modules or plain `.css` files imported in components. Keep styling simple and maintainable.
- **Font loading:** Use Google Fonts CDN `<link>` in `index.html` — no self-hosting complexity for v1.
- **The "WHAT TO DO?" title is the app's identity** — it MUST be present in both empty and active states, same styling, same position at top.

### Previous Story Intelligence (Story 1.1)

**Patterns established:**

- Yarn workspaces for monorepo: `shared`, `server`, `client`, `e2e`
- TypeScript strict mode everywhere (root `tsconfig.json` with `strict: true`)
- Shared validation in `shared/constants.ts` and `shared/validators.ts` — single source of truth
- Express server on port 3001 with CORS enabled
- Co-located test files (test next to source)
- `ApiError` class for structured error responses: `{ error: string, statusCode: number }`
- `todoRowToTodo()` mapper: snake_case DB → camelCase API responses
- SQLite via `better-sqlite3`, WAL mode, in-memory for tests

**Review findings from Story 1.1:**

- Data directory auto-creation was missing — fixed with `fs.mkdirSync({ recursive: true })`
- sort_order race condition deferred (acceptable for v1 single-user)

**File conventions:**

- kebab-case filenames throughout (`todo-routes.ts`, `error-handler.ts`)
- PascalCase for component names
- camelCase for functions/variables

### References

- [Source: _bmad-output/planning-artifacts/epics/epic-01-create-and-view-todos.md — Story 1.2 acceptance criteria]
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md — Core UX, Color Palette, Typography, Layout, Emotional Design]
- [Source: _bmad-output/planning-artifacts/architecture.md — Technical Stack, Containerization, QA Strategy]
- [Source: _bmad-output/planning-artifacts/prd.md — View Todos acceptance criteria, Edge Cases - UI]
- [Source: project-context.md — Folder Structure, Testing Rules, Naming Conventions, E2E requirements]
- [Source: _bmad-output/implementation-artifacts/1-1-project-setup-and-todo-api.md — Previous story learnings, File List, Review Findings]

## Dev Agent Record

### Agent Model Used

### Debug Log References

### Completion Notes List

### Change Log

- 2026-04-13: Initial implementation — Tasks 1-6 completed, 7/7 E2E tests passing, 13/13 server tests (no regressions)

### Review Findings

- [x] [Review][Patch] TodoInput `disabled` attribute prevents focus/interaction but was intended as visual-only — changed to `readOnly` so it's focusable for Story 1.3 wiring [client/src/components/TodoInput.tsx:11]
- [x] [Review][Patch] `fetchTodos` return type not validated — added `Array.isArray` runtime check on response [client/src/services/todo-service.ts:9]
- [x] [Review][Patch] `TodoInput` has double max-width constraint — removed redundant max-width/margin/padding from `.todo-input` [client/src/components/TodoInput.css:1-4]
- [x] [Review][Patch] E2E test for loading state missing — added test using route interception with 500ms delay [e2e/tests/app-shell.spec.ts]
- [x] [Review][Defer] No `<meta name="description">` tag in index.html — minor SEO/accessibility gap, pre-existing pattern from skeleton [client/index.html] — deferred, cosmetic
- [x] [Review][Defer] No `prefers-reduced-motion` media query for loading spinner animation — a11y enhancement for users with motion sensitivity [client/src/components/LoadingState.css:18] — deferred, not in AC

### File List

- client/package.json (modified)
- client/tsconfig.json (modified)
- client/vite.config.ts (new)
- client/index.html (new)
- client/src/main.tsx (new)
- client/src/App.tsx (new)
- client/src/App.css (new)
- client/src/types/todo.ts (new)
- client/src/services/todo-service.ts (new)
- client/src/hooks/useTodos.ts (new)
- client/src/styles/variables.css (new)
- client/src/styles/global.css (new)
- client/src/components/Header.tsx (new)
- client/src/components/Header.css (new)
- client/src/components/TodoInput.tsx (new)
- client/src/components/TodoInput.css (new)
- client/src/components/EmptyState.tsx (new)
- client/src/components/EmptyState.css (new)
- client/src/components/LoadingState.tsx (new)
- client/src/components/LoadingState.css (new)
- client/src/components/ErrorState.tsx (new)
- client/src/components/ErrorState.css (new)
- e2e/package.json (modified)
- e2e/playwright.config.ts (modified)
- e2e/pages/todo-page.ts (new)
- e2e/tests/app-shell.spec.ts (new)
- package.json (modified)
