# Story 1.4: View Todo List

Status: done

## Story

As a user,
I want to see all my todos when I open the app,
so that I know what I need to work on.

## Acceptance Criteria

1. **Given** the user opens the app and todos exist in the database **When** the page loads **Then** all todos are displayed in a list below the input field, newest first **And** todo text wraps naturally — no truncation, no ellipsis **And** the list remains performant with hundreds of items

2. **Given** the database is unreachable **When** the fetch fails **Then** a meaningful error message is displayed in calm, conversational tone — no silent failure

3. **Given** the user refreshes the browser after creating todos **When** the page reloads **Then** all previously created todos are still visible (persisted data)

## Tasks / Subtasks

- [x] Task 1: Add `seedTodos` helper function to E2E DB helper (AC: #1, #3)
  - [x] Add `seedTodos(count: number)` to `e2e/helpers/db.ts` — inserts `count` todos directly into the database with incrementing titles ("Todo 1", "Todo 2", etc.) and timestamps such that the newest has the latest `created_at`
  - [x] This enables testing the list display with pre-populated data, without relying on the UI

- [x] Task 2: Extend `TodoPage` POM with list-level locators (AC: #1)
  - [x] Add `todoList` locator targeting `[aria-label="Todo list"]` to `e2e/pages/todo-page.ts`
  - [x] Add `getTodoTexts(): Promise<string[]>` helper method that returns all visible todo item text contents in display order

- [x] Task 3: Create `e2e/tests/view-todo-list.spec.ts` (AC: all)
  - [x] **Displays todos on load:** Seed 3 todos via `seedTodos`, load page, verify all 3 appear in the list
  - [x] **Newest first order:** Seed 3 todos with known order, verify the list displays them newest first (latest `created_at` at top)
  - [x] **Text wraps naturally:** Seed a todo with a long title (~80 chars), verify the full text is visible and not truncated (assert `text-overflow` is not `ellipsis` or use text content assertion)
  - [x] **Performant with many items:** Seed 200 todos, load page, verify all 200 `todo-item` elements render, and the page load completes within a reasonable timeout (Playwright default 30s is fine — the test passing at all proves performance)
  - [x] **Error on DB unreachable:** Use `page.route` to abort `**/api/todos` GET request, load page, verify error state is visible with a meaningful message
  - [x] **Data persists through refresh:** Seed 2 todos, load page and verify they appear, then `page.reload()`, verify same 2 todos still appear

## Dev Notes

### What Already Exists (Do NOT Recreate)

Story 1-3 already implemented the full TodoList/TodoItem rendering pipeline. These files exist and are COMPLETE for the view functionality:

| File                                     | Status  | Notes                                                                    |
| ---------------------------------------- | ------- | ------------------------------------------------------------------------ |
| `client/src/components/TodoList.tsx`     | ✅ Done | Maps `todos` array to `TodoItem`, uses `aria-label="Todo list"`          |
| `client/src/components/TodoList.css`     | ✅ Done | Flex column layout, gap spacing                                          |
| `client/src/components/TodoItem.tsx`     | ✅ Done | Renders `todo.title` in `<li>` with `data-testid="todo-item"`            |
| `client/src/components/TodoItem.css`     | ✅ Done | `word-wrap: break-word`, `overflow-wrap: break-word`, slide-in animation |
| `client/src/hooks/useTodos.ts`           | ✅ Done | `fetchTodos` on mount, error/loading states, optimistic create           |
| `client/src/services/todo-service.ts`    | ✅ Done | `fetchTodos()` GET `/api/todos`, `createTodo()` POST                     |
| `client/src/components/ErrorState.tsx`   | ✅ Done | Renders error `role="alert"` with message                                |
| `client/src/components/LoadingState.tsx` | ✅ Done | Renders loading indicator                                                |
| `client/src/App.tsx`                     | ✅ Done | Wires all components — loading → error → empty → list                    |
| `server/src/routes/todo-routes.ts`       | ✅ Done | `GET /api/todos` returns all rows ordered `created_at DESC`              |
| `e2e/pages/todo-page.ts`                 | ✅ Done | POM with `todoItems`, `errorState`, `loadingState` locators              |
| `e2e/helpers/db.ts`                      | ✅ Done | `clearTodos()` helper                                                    |

### This Story is Primarily E2E Test-Focused

The client/server code for viewing todos is **already implemented** by stories 1-1 through 1-3. This story's primary deliverable is **a dedicated E2E test file** that validates all "View Todo List" acceptance criteria, including the performance scenario (hundreds of items).

**DO NOT modify any client or server source files unless a bug is discovered during testing.**

### New Files to Create

- `e2e/tests/view-todo-list.spec.ts` — E2E tests for view-specific scenarios

### Files to Modify

- `e2e/helpers/db.ts` — add `seedTodos(count)` helper
- `e2e/pages/todo-page.ts` — add `todoList` locator and `getTodoTexts()` helper (only if needed)

### Architecture Constraints

- **E2E framework:** Playwright with POM pattern
- **DB helper:** Direct SQLite access via `better-sqlite3` for test setup (see `e2e/helpers/db.ts` — uses path `../../server/data/todos.db`)
- **Test data setup:** Use DB seeding, NOT the UI, for pre-populating test data in view tests — faster and more reliable
- **No offline mode** in v1 — network errors should show the `ErrorState` component
- **Sort order:** API returns todos sorted by `created_at DESC` — newest first. The frontend does not re-sort; it trusts API order

### DB Schema Reference

```sql
todos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  completed INTEGER DEFAULT 0,
  sort_order INTEGER NOT NULL,
  user_id TEXT DEFAULT 'default-user',
  created_at TEXT NOT NULL,  -- ISO 8601 UTC
  updated_at TEXT NOT NULL   -- ISO 8601 UTC
)
```

### Seeding Strategy for `seedTodos`

When implementing `seedTodos(count)`, insert rows directly via SQL:

```ts
function seedTodos(count: number) {
  const db = new Database(DB_PATH);
  const stmt = db.prepare(`
    INSERT INTO todos (title, completed, sort_order, user_id, created_at, updated_at)
    VALUES (?, 0, ?, 'default-user', ?, ?)
  `);
  for (let i = 1; i <= count; i++) {
    // Stagger timestamps so newest = highest i
    const ts = new Date(Date.now() - (count - i) * 1000).toISOString();
    stmt.run(`Todo ${i}`, i, ts, ts);
  }
  db.close();
}
```

This ensures `Todo {count}` has the latest timestamp and appears first in the list (API returns `ORDER BY created_at DESC`).

### Existing E2E Patterns to Follow

From `e2e/tests/create-todo.spec.ts` and `e2e/tests/app-shell.spec.ts`:

- Use `clearTodos()` in `test.beforeEach` to guarantee a clean slate
- Use `TodoPage` POM for all page interactions and locators
- Use `page.route('**/api/todos', ...)` with `route.abort('connectionrefused')` to simulate network failures
- Import `{ test, expect }` from `@playwright/test`
- Test names should be descriptive and start with a verb

### Performance Testing Approach

For the "hundreds of items" AC (#1):

- Seed 200 todos via `seedTodos(200)`
- Navigate to the page and assert `todoPage.todoItems` has count 200
- The test passing within Playwright's default timeout (30s) provides sufficient proof of performance
- Do NOT add artificial performance benchmarks or timer assertions — that's fragile and environment-dependent

### Error State Testing

From `app-shell.spec.ts`, the pattern for testing API failure:

```ts
await page.route('**/api/todos', (route) => route.abort('connectionrefused'));
```

The `useTodos` hook catches the error and displays it via `ErrorState` component. The error message will be "Failed to load your todos. Try refreshing?" (from `todo-service.ts` `fetchTodos`). Assert the `errorState` locator is visible.

### What NOT to Do

- **DO NOT** add virtual scrolling or windowing — the architecture doc does not require it for v1, and the "performant with hundreds" AC just means it should render without crashing or being unacceptably slow
- **DO NOT** modify `TodoList`, `TodoItem`, or any client components — they already satisfy all view requirements (text wrapping, newest-first order, no truncation)
- **DO NOT** add server-side pagination — the API returns all todos and this is the intended v1 behavior
- **DO NOT** duplicate tests that already exist in `create-todo.spec.ts` (e.g., "persisted: todo survives page refresh" already tests persistence via UI creation)

### References

- [Source: _bmad-output/planning-artifacts/epics/epic-01-create-and-view-todos.md — Story 1.4]
- [Source: _bmad-output/planning-artifacts/architecture.md — Quality Assurance Strategy]
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md — Item Display, Error States]
- [Source: _bmad-output/planning-artifacts/prd.md — View Todos acceptance criteria]
- [Source: _bmad-output/implementation-artifacts/1-3-create-a-todo.md — Previous Story Intelligence]
- [Source: project-context.md — Testing Rules, Folder Structure]

## Dev Agent Record

### Review Findings

- [x] [Review][Patch] Remove unused `Database`, `path` imports and duplicate `DB_PATH` from `view-todo-list.spec.ts` — use helper instead [e2e/tests/view-todo-list.spec.ts:2-7]
- [x] [Review][Patch] Extract inline DB seeding in "wraps long text" test into a reusable helper (e.g. `seedTodoWithTitle(title)` in `db.ts`) to keep tests consistent [e2e/tests/view-todo-list.spec.ts:39-48]
- [x] [Review][Patch] Wrap `seedTodos` inserts in a SQLite transaction for atomicity and performance [e2e/helpers/db.ts:12-24]
- [x] [Review][Patch] Error state test should assert message text content, not just element visibility — verify "Failed to load" or similar meaningful text [e2e/tests/view-todo-list.spec.ts:72-78]

### Agent Model Used

Claude Opus 4.6

### Debug Log References

### Completion Notes List

- All 3 ACs verified via dedicated E2E tests (6 tests total, all passing)
- AC #1: Tests verify display-on-load (3 items), newest-first order, text wrapping without truncation, performance with 200 items
- AC #2: Test verifies error state when API is unreachable via route abort
- AC #3: Test verifies data persists through page.reload()
- No client/server code changes needed — all view functionality already implemented by stories 1-1 through 1-3
- `seedTodos(count)` helper added to `e2e/helpers/db.ts` for efficient DB-level test data setup
- `TodoPage` POM extended with `todoList` locator and `getTodoTexts()` helper
- Pre-existing test isolation issue noted: 2 tests from earlier stories fail with 3 parallel workers due to shared SQLite DB; all 25 tests pass with 1 worker

### Change Log

- 2026-04-13: Implemented story 1.4 — E2E tests for View Todo List (all 3 tasks completed)

### File List

- `e2e/helpers/db.ts` — modified (added `seedTodos` export)
- `e2e/pages/todo-page.ts` — modified (added `todoList` locator, `getTodoTexts()` method)
- `e2e/tests/view-todo-list.spec.ts` — created (6 E2E tests for view todo list)
