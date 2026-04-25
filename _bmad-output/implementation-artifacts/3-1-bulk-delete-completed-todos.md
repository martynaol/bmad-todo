# Story 3.1: Bulk Delete Completed Todos

Status: in-progress

## Story

As a user,
I want to clear all completed tasks at once,
So that I can clean up my list and feel a sense of closure.

## Acceptance Criteria

1. **Given** the todo list contains 1 or more completed items **When** the list renders **Then** a red trash icon button appears with tooltip "Remove completed items"

2. **Given** the user clicks the red trash icon **When** the confirmation prompt appears **Then** it displays "Delete N completed items?" (where N is the actual count) **And** the prompt uses a lightweight inline expand or bottom sheet on mobile — no heavy modals

3. **Given** the user confirms the bulk delete **When** the action executes **Then** all completed items are permanently deleted from the database **And** the items fade out from the UI **And** `DELETE /api/todos/completed` removes all completed todos and returns 200

4. **Given** the user cancels the confirmation **When** they dismiss the prompt **Then** no items are deleted and the list remains unchanged

5. **Given** no completed items exist **When** the list renders **Then** the red trash icon is not visible

## Tasks / Subtasks

- [ ] Task 1: Add `DELETE /api/todos/completed` endpoint (AC: #3)
  - [ ] Add DELETE route to `server/src/routes/todo-routes.ts` — **MUST be registered BEFORE the `/:id` routes** to prevent Express treating "completed" as an `:id` param
  - [ ] Query: `DELETE FROM todos WHERE completed = 1` — single atomic SQL statement
  - [ ] Return `{ deletedCount: result.changes }` with status 200
  - [ ] If no completed todos exist, still return 200 with `{ deletedCount: 0 }` (idempotent)
  - [ ] Add integration tests for the endpoint in `todo-routes.test.ts`

- [ ] Task 2: Add `deleteCompletedTodos` to client service layer (AC: #3)
  - [ ] Add `deleteCompletedTodos(): Promise<{ deletedCount: number }>` to `client/src/services/todo-service.ts`
  - [ ] Call `DELETE /api/todos/completed`
  - [ ] Parse response JSON for `deletedCount`
  - [ ] Error message: "Couldn't clear completed items — they're still there. Give it another try?"

- [ ] Task 3: Add `deleteCompletedTodos` to `useTodos` hook with optimistic UI (AC: #3)
  - [ ] Add `deleteCompletedTodos` to `UseTodosResult` interface and hook return
  - [ ] Add `completedCount` computed value to hook return (derived from `todos.filter(t => t.completed).length`)
  - [ ] Optimistic UI: snapshot all completed todos with positions, then filter them out of state
  - [ ] Cancel all pending toggle timers for completed todo IDs before executing (prevents stale PATCH after bulk DELETE)
  - [ ] On API failure: rollback by restoring the snapshot (reinsert todos at original positions), show calm error
  - [ ] No debounce — this is a confirmed, deliberate action

- [ ] Task 4: Create inline confirmation prompt component (AC: #2, #4)
  - [ ] Create `client/src/components/BulkDeleteConfirm.tsx`
  - [ ] Create `client/src/components/BulkDeleteConfirm.css`
  - [ ] Props: `count: number`, `onConfirm: () => void`, `onCancel: () => void`
  - [ ] Display text: "Delete {count} completed items?" (use singular "item" when count === 1)
  - [ ] Two buttons: "Delete" (styled with `--color-danger`) and "Cancel" (neutral)
  - [ ] Lightweight inline expand — NOT a modal. Slide-down or expand-in-place below the bulk delete button
  - [ ] Focus management: auto-focus the Cancel button for safety (prevent accidental confirm)
  - [ ] Keyboard: Escape key dismisses the prompt (triggers onCancel)
  - [ ] ARIA: `role="alertdialog"`, `aria-label="Confirm bulk delete"`

- [ ] Task 5: Add bulk delete button to TodoList (AC: #1, #5)
  - [ ] Add props to `TodoListProps`: `completedCount: number`, `onDeleteCompleted: () => void`
  - [ ] Render a red trash icon button above the list (after the `<ul>`) ONLY when `completedCount > 0`
  - [ ] Button styling: uses `--color-danger`, same icon pattern as individual delete (🗑 or trash icon)
  - [ ] Tooltip: `title="Remove completed items"`
  - [ ] `aria-label="Remove completed items"`
  - [ ] Clicking the button toggles the inline confirmation prompt (local state in TodoList)
  - [ ] After confirm callback fires, hide the prompt

- [ ] Task 6: Wire bulk delete through App.tsx (AC: #1–#5)
  - [ ] Destructure `deleteCompletedTodos` and `completedCount` from `useTodos()`
  - [ ] Pass `completedCount` and `onDeleteCompleted={deleteCompletedTodos}` to `<TodoList>`

- [ ] Task 7: Add fade-out animation for bulk-deleted items (AC: #3)
  - [ ] Add CSS keyframe animation `todo-fade-out` in `TodoItem.css` (opacity 1→0, translate-y slight down)
  - [ ] Use `--transition-normal` (250ms) for animation duration
  - [ ] The optimistic removal approach removes items from React state immediately, so the "fade" effect should be implemented as a CSS transition on the list reflow (the remaining items smoothly close the gap)
  - [ ] Alternative: if true per-item fade is needed, add a `deleting` state to items and delay removal — but optimistic instant removal is the established pattern in this codebase

- [ ] Task 8: Add E2E tests for bulk delete (AC: #1–#5)
  - [ ] Create `e2e/tests/bulk-delete-completed.spec.ts`
  - [ ] Extend `e2e/pages/todo-page.ts` with: `bulkDeleteButton`, `bulkDeleteConfirmation`, `confirmDeleteButton`, `cancelDeleteButton` locators and `clickBulkDelete()`, `confirmBulkDelete()`, `cancelBulkDelete()` methods
  - [ ] Tests:
    - [ ] Bulk delete button visible when completed items exist
    - [ ] Bulk delete button NOT visible when no completed items exist
    - [ ] Confirmation prompt shows correct count
    - [ ] Confirming deletes all completed items from UI
    - [ ] Confirming deletes all completed items from database (verify via DB helper or page refresh)
    - [ ] Active items remain unchanged after bulk delete
    - [ ] Cancelling preserves all items unchanged
    - [ ] Bulk delete button disappears after all completed items are deleted
    - [ ] Singular "item" text when only 1 completed item exists

- [ ] Task 9: Add server integration tests for DELETE /api/todos/completed (AC: #3)
  - [ ] Test: deletes all completed todos and returns correct deletedCount
  - [ ] Test: returns `{ deletedCount: 0 }` when no completed todos exist
  - [ ] Test: does not delete active (uncompleted) todos
  - [ ] Test: active todos remain accessible via GET after bulk delete

## Dev Notes

### What Already Exists — DO NOT REINVENT

| File                                     | Status | What's There                                                                                             |
| ---------------------------------------- | ------ | -------------------------------------------------------------------------------------------------------- |
| `server/src/routes/todo-routes.ts`       | EXISTS | POST, GET, PATCH, DELETE /:id — need new DELETE /completed route                                         |
| `server/src/routes/todo-routes.test.ts`  | EXISTS | 30 tests (POST/GET/PATCH/DELETE) — add bulk delete tests                                                 |
| `server/src/db.ts`                       | EXISTS | SQLite init with WAL mode, `better-sqlite3` — schema includes `completed` column                         |
| `server/src/types/todo.ts`               | EXISTS | `TodoRow`, `todoRowToTodo`, `Todo` interface                                                             |
| `server/src/middleware/error-handler.ts` | EXISTS | `ApiError` class, error handler middleware                                                               |
| `client/src/services/todo-service.ts`    | EXISTS | `fetchTodos`, `createTodo`, `toggleTodo`, `deleteTodo` — add `deleteCompletedTodos`                      |
| `client/src/hooks/useTodos.ts`           | EXISTS | `addTodo`, `toggleTodo`, `deleteTodo` with optimistic UI — add `deleteCompletedTodos` + `completedCount` |
| `client/src/components/TodoList.tsx`     | EXISTS | Renders sorted list with separator — add bulk delete button + confirmation                               |
| `client/src/components/TodoList.css`     | EXISTS | List and separator styles                                                                                |
| `client/src/components/TodoItem.tsx`     | EXISTS | Individual todo with toggle + delete buttons                                                             |
| `client/src/components/TodoItem.css`     | EXISTS | Item styles including completed state, delete hover, slide-in animation                                  |
| `client/src/App.tsx`                     | EXISTS | Wires `toggleTodo`, `deleteTodo` — add `deleteCompletedTodos` + `completedCount` wiring                  |
| `client/src/types/todo.ts`               | EXISTS | `Todo` interface: `id`, `title`, `completed`, `sortOrder`, `userId`, `createdAt`, `updatedAt`            |
| `client/src/styles/variables.css`        | EXISTS | All design tokens — use `--color-danger` for button                                                      |
| `e2e/pages/todo-page.ts`                 | EXISTS | POM with `completedItems`, `activeItems`, `separator` locators — extend for bulk delete                  |
| `e2e/helpers/db.ts`                      | EXISTS | `clearTodos`, `seedTodos`, `seedTodoWithTitle`, `seedMixedTodos`                                         |

### CRITICAL: Route Registration Order

The `DELETE /api/todos/completed` route **MUST be registered BEFORE** `DELETE /api/todos/:id` in `todo-routes.ts`. Express matches routes in order, and if `/:id` comes first, "completed" will be interpreted as an ID parameter, causing a 400 ("Invalid todo ID").

```typescript
// ✅ CORRECT ORDER
router.delete('/completed', handler); // matches /api/todos/completed
router.delete('/:id', handler); // matches /api/todos/123

// ❌ WRONG ORDER — "completed" treated as :id, returns 400
router.delete('/:id', handler);
router.delete('/completed', handler); // never reached
```

### API Endpoint Design

```
DELETE /api/todos/completed
Response 200: { deletedCount: number }
```

- Single atomic SQL: `DELETE FROM todos WHERE completed = 1`
- Returns count of deleted rows via `result.changes`
- Idempotent: calling when no completed todos exist returns `{ deletedCount: 0 }` with 200
- No request body needed
- No auth in v1 (single user)

### DB Schema Reference

```sql
todos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  completed INTEGER NOT NULL DEFAULT 0,  -- 0=active, 1=completed
  sort_order INTEGER NOT NULL,
  user_id TEXT NOT NULL DEFAULT 'default-user',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
)
```

### Optimistic UI Pattern — Follow Existing Conventions

The `useTodos` hook uses a consistent pattern for optimistic UI. Follow it exactly:

```typescript
// 1. Cancel pending toggle timers for affected IDs
todos
  .filter((t) => t.completed)
  .forEach((t) => {
    const timer = toggleTimers.current.get(t.id);
    if (timer) {
      clearTimeout(timer);
      toggleTimers.current.delete(t.id);
    }
  });

// 2. Snapshot for rollback
const completedTodos = todosRef.current.filter((t) => t.completed);

// 3. Optimistic removal
setTodosWithRef((prev) => prev.filter((t) => !t.completed));
setError(null);

// 4. API call + rollback on failure
deleteCompletedTodosApi().catch((err) => {
  setTodosWithRef((prev) => [...prev, ...completedTodos]); // restore
  setError(err instanceof Error ? err.message : '...');
});
```

Key details:

- Use `setTodosWithRef` (NOT `setTodos`) for all state updates — keeps `todosRef` in sync
- Use `todosRef.current` to read current state in async callbacks
- Cancel toggle timers using `toggleTimers` ref before executing delete
- Error messages: warm, conversational tone matching existing patterns

### Confirmation UX — Inline, Not Modal

The UX spec explicitly says: "Lightweight inline expand or bottom sheet on mobile — no heavy modals."

Implementation approach:

- Use local `useState` in `TodoList` to toggle confirmation visibility
- The confirmation expands inline below the bulk delete button
- CSS animation for expand/collapse (`max-height` transition or similar)
- Auto-focus Cancel button for safety (prevent accidental destructive action)
- Escape key dismisses

### Styling Guidelines

- **Bulk delete button**: `--color-danger` (#d94f4f), trash icon (🗑), follows same hover-reveal patterns as delete button
- **Confirmation text**: Use existing typography tokens, calm tone
- **"Delete" confirm button**: `--color-danger` background, white text
- **"Cancel" button**: Neutral, uses `--color-text-secondary`
- **Animations**: Use `--transition-normal` (250ms) for expand/collapse
- **Responsive**: On touch devices (`@media (hover: none)`), button always visible — same as individual delete buttons

### Architecture Constraints

- **No `any` types** — strict TypeScript throughout
- **Functional components with hooks only** — no class components
- **API error response shape**: `{ error: string, statusCode: number }` — use `ApiError` class
- **CSS custom properties** — use existing design tokens from `client/src/styles/variables.css`
- **BEM naming** — `.bulk-delete__button`, `.bulk-delete__confirm`, etc.
- **Co-located tests** — server tests next to routes, E2E in `e2e/tests/`
- **Page Object Model** — extend existing POM, don't create a new page class

### What NOT to Do

- **DO NOT** create a modal/dialog overlay — use inline confirmation per UX spec
- **DO NOT** add undo/snackbar functionality — not in scope
- **DO NOT** add a "select items" checkbox pattern — this is bulk delete of ALL completed, not selective
- **DO NOT** modify existing single-item delete behavior
- **DO NOT** add loading spinners to the bulk delete button — the action is optimistic and instant
- **DO NOT** use an external icon library — use text/emoji icon (🗑) consistent with existing delete button (✕)
- **DO NOT** add server-side rate limiting for this endpoint — client handles via confirmation flow
- **DO NOT** break existing sort logic — active items above completed, newest first within each group

### Previous Story Intelligence

**From Story 2.2 (Delete a Todo):**

- Single-item DELETE uses atomic `DELETE FROM todos WHERE id = ?` with `result.changes` check — follow same pattern for bulk
- Idempotent: 200 if items deleted, 204 if nothing to delete (for bulk: always 200 with `deletedCount`)
- Toggle timer cancellation pattern established in `useTodos.ts` — must cancel timers for ALL completed IDs before bulk delete
- `deleteTodoApi` catches errors and rollbacks — same pattern for bulk
- Review finding: non-atomic SELECT-then-DELETE was fixed to single DELETE — apply same principle

**From Story 2.3 (Active/Completed Separation):**

- `TodoList.tsx` has `hasActive`/`hasCompleted` computed booleans — reuse `hasCompleted` for bulk delete button visibility
- `completedItems` and `activeItems` locators exist in POM — reuse for assertions
- `seedMixedTodos` DB helper exists — use for E2E test setup
- Separator between active/completed sections exists and must still work correctly after bulk delete
- Pre-existing test issue: `getTodoTexts()` captures button text — use `completedItems`/`activeItems` locators instead of `getTodoTexts()`

**From Story 2.1 (Complete a Todo):**

- `todosRef` mirror pattern — always use `setTodosWithRef` for state updates
- Toggle debounce uses `toggleTimers` Map — bulk delete must clear relevant entries
- `@media (hover: none)` for touch visibility — apply to bulk delete button

### Testing Standards

**Server Integration Tests (`todo-routes.test.ts`):**

- Use in-memory database via `initDb(':memory:')`
- Setup: `beforeEach` creates fresh DB and seeds test data
- Use `supertest` to test HTTP layer
- Assert response status, body shape, and database state

**E2E Tests (`e2e/tests/bulk-delete-completed.spec.ts`):**

- Use `beforeEach` with `clearTodos()` for clean state
- Seed test data with `seedMixedTodos(activeItems, completedItems)`
- Use POM methods for all interactions — never use raw selectors in test files
- Assert counts with `toHaveCount()`, text with `toContainText()`
- Test persistence by refreshing page after action
- Use `e2e/helpers/db.ts` for direct DB verification if needed

### Project Structure Notes

- New files: `client/src/components/BulkDeleteConfirm.tsx`, `client/src/components/BulkDeleteConfirm.css`, `e2e/tests/bulk-delete-completed.spec.ts`
- Modified files: `server/src/routes/todo-routes.ts`, `server/src/routes/todo-routes.test.ts`, `client/src/services/todo-service.ts`, `client/src/hooks/useTodos.ts`, `client/src/components/TodoList.tsx`, `client/src/components/TodoList.css`, `client/src/App.tsx`, `e2e/pages/todo-page.ts`
- No new shared constants needed — the endpoint has no special parametric validation
- Naming: `BulkDeleteConfirm` (PascalCase component), `bulk-delete-confirm.tsx` — wait, follow existing naming: file names are PascalCase in this project (`TodoItem.tsx`, `TodoList.tsx`). Use `BulkDeleteConfirm.tsx`.

### References

- [Source: _bmad-output/planning-artifacts/epics/epic-03-manage-and-organize-todos.md#Story 3.1]
- [Source: _bmad-output/planning-artifacts/architecture.md#API Conventions, Quality Assurance]
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#Bulk Delete Completed, Core User Experience]
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#Emotional Design — "Clean sweep" as critical success moment]
- [Source: _bmad-output/planning-artifacts/prd.md#Happy Path — Delete Todo, Edge Cases]
- [Source: _bmad-output/implementation-artifacts/2-2-delete-a-todo.md — Delete patterns, optimistic UI, timer cancellation]
- [Source: _bmad-output/implementation-artifacts/2-3-active-completed-list-separation.md — Separator logic, hasCompleted, POM locators]
- [Source: project-context.md — Testing Rules, API Conventions, Folder Structure]

## Dev Agent Record

### Agent Model Used

### Debug Log References

### Completion Notes List

### Change Log

### File List
