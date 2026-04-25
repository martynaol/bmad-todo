# Story 2.1: Complete a Todo

Status: done

## Story

As a user,
I want to mark a task as done,
So that I can track what I've accomplished.

## Acceptance Criteria

1. **Given** the user sees an active todo in the list **When** the user clicks the hover-revealed checkbox icon on the right side (desktop) **Then** the todo is marked as completed with a check animation (micro-interaction) **And** the completed todo visually moves to the bottom of the list, distinct from active items (e.g., strikethrough, muted color) **And** the status change is persisted to the database **And** `PATCH /api/todos/:id` endpoint updates the `completed` field and returns 200

2. **Given** a completed todo exists **When** the user clicks the checkbox icon again (desktop) **Then** the todo is toggled back to active and moves up into the active section

3. **Given** the user rapidly toggles a todo multiple times **When** debounce/throttle is active **Then** only the final state is persisted — no duplicate or conflicting requests

4. **Given** the API fails after optimistic UI toggle **When** the error response is received **Then** the todo reverts to its previous state and a calm inline error is shown

## Tasks / Subtasks

- [x] Task 1: Add PATCH /api/todos/:id endpoint (AC: #1, #2)
  - [x] Add PATCH route to `server/src/routes/todo-routes.ts`
  - [x] Accept `{ completed: boolean }` in request body
  - [x] Validate `completed` is a boolean, return 400 if invalid
  - [x] Return 404 if todo doesn't exist
  - [x] Update `completed` and `updated_at` fields in DB
  - [x] Return 200 with updated todo
  - [x] Add integration tests for PATCH endpoint in `todo-routes.test.ts`

- [x] Task 2: Add `toggleTodo` to frontend service layer (AC: #1)
  - [x] Add `toggleTodo(id: number, completed: boolean): Promise<Todo>` to `client/src/services/todo-service.ts`

- [x] Task 3: Add `toggleTodo` to useTodos hook with optimistic UI, debounce, rollback (AC: #1, #2, #3, #4)
  - [x] Add `toggleTodo(id: number)` to `useTodos` hook return type
  - [x] Implement optimistic UI toggle (immediately flip `completed` in state)
  - [x] Implement debounce to prevent rapid toggle spam (AC #3)
  - [x] Rollback on API failure + show error (AC #4)

- [x] Task 4: Update TodoItem with checkbox toggle and completion styling (AC: #1, #2)
  - [x] Add `onToggle` callback prop to `TodoItem`
  - [x] Add checkbox icon (hover-revealed on desktop) on the right side
  - [x] Add completed styling: strikethrough title, muted color
  - [x] Add check animation micro-interaction

- [x] Task 5: Wire TodoList and App to pass toggle handler (AC: #1, #2)
  - [x] Pass `onToggle` prop through `TodoList` to `TodoItem`
  - [x] Sort todos: active first (newest first), completed last

## Dev Notes

### What Already Exists

| File                                    | Status | Notes                                               |
| --------------------------------------- | ------ | --------------------------------------------------- |
| `server/src/routes/todo-routes.ts`      | Exists | Has POST and GET, needs PATCH                       |
| `server/src/routes/todo-routes.test.ts` | Exists | Has POST/GET tests, needs PATCH tests               |
| `client/src/services/todo-service.ts`   | Exists | Has fetchTodos, createTodo                          |
| `client/src/hooks/useTodos.ts`          | Exists | Has addTodo, needs toggleTodo                       |
| `client/src/components/TodoItem.tsx`    | Exists | Renders title, needs checkbox + completed state     |
| `client/src/components/TodoList.tsx`    | Exists | Maps todos to TodoItem, needs onToggle pass-through |
| `client/src/App.tsx`                    | Exists | Wires all components                                |
| `client/src/types/todo.ts`              | Exists | Todo interface has `completed` field already        |

### DB Schema

```sql
todos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  completed INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL,
  user_id TEXT NOT NULL DEFAULT 'default-user',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
)
```

### Architecture Constraints

- Optimistic UI: toggle immediately in state, persist in background, rollback on failure
- Debounce rapid toggles: only final state persisted
- Error messages: calm, conversational tone
- No `any` types
- Functional components with hooks only

### Testing Note

API and E2E tests will be handled by TEA agent separately. This implementation focuses on server integration tests (supertest) and implementation code.

## Dev Agent Record

### Senior Developer Review (AI)

**Review Date:** 2026-04-18
**Review Outcome:** Changes Requested
**Reviewer Model:** Claude Opus 4.6

#### Action Items

- [x] [Review][Patch] Replace `setTodos`-as-reader hack with a `useRef` mirror to avoid unnecessary React re-renders [client/src/hooks/useTodos.ts:114-120]
- [x] [Review][Patch] Add `useEffect` cleanup to clear all pending debounce timers on unmount — prevents state updates after unmount [client/src/hooks/useTodos.ts:96]
- [x] [Review][Patch] Wrap `TodoList` sort in `useMemo` to avoid re-sorting on every render [client/src/components/TodoList.tsx:12-17]
- [x] [Review][Dismiss] Empty deps `[]` on `toggleTodo` `useCallback` — functionally correct, refs and setters are stable
- [x] [Review][Patch] Checkbox is invisible on touch devices — add always-visible toggle or touch handler for mobile accessibility [client/src/components/TodoItem.css / TodoItem.tsx]

**Summary:** 4 `patch`, 0 `decision-needed`, 0 `defer`, 1 dismissed as noise.

### Review Follow-ups (AI)

- [x] [AI-Review] Fix setTodos-as-reader: add `todosRef` useRef mirror alongside setTodos, read ref in debounce callback
- [x] [AI-Review] Add useEffect cleanup for toggleTimers on unmount
- [x] [AI-Review] Memoize sorted array in TodoList with useMemo
- [x] [AI-Review] Make checkbox toggle visible on touch/mobile devices

### Agent Model Used

Claude Opus 4.6

### Debug Log References

### Completion Notes List

- AC #1: PATCH /api/todos/:id endpoint implemented with validation (boolean check, 404, 400). Checkbox icon hover-revealed on desktop right side with check-pop animation. Completed todos show strikethrough + muted color + opacity reduction.
- AC #2: Toggle back to active works via same checkbox click — optimistic state flip in hook.
- AC #3: 300ms debounce per-todo-id prevents rapid toggle spam — only final state persisted.
- AC #4: On API failure, todo reverts to previous completed state, calm error message shown.
- Active/completed visual separation: TodoList sorts active items first (newest first), completed items sink to bottom.
- 8 integration tests added for PATCH endpoint (all 24 server tests pass).
- Client builds cleanly. Server type-checks cleanly.

### Change Log

- 2026-04-18: Implemented story 2.1 — Complete a Todo (all 5 tasks completed)
- 2026-04-18: Addressed code review findings — 4 patches applied (todosRef mirror, timer cleanup, useMemo sort, touch-visible toggle)

### File List

- `server/src/routes/todo-routes.ts` — modified (added PATCH /:id endpoint)
- `server/src/routes/todo-routes.test.ts` — modified (added 8 PATCH integration tests)
- `client/src/services/todo-service.ts` — modified (added toggleTodo function)
- `client/src/hooks/useTodos.ts` — modified (added toggleTodo with optimistic UI, debounce, rollback)
- `client/src/components/TodoItem.tsx` — modified (added onToggle prop, checkbox button, completed class)
- `client/src/components/TodoItem.css` — modified (added completion styling, checkbox, check-pop animation)
- `client/src/components/TodoList.tsx` — modified (added onToggle prop pass-through, active/completed sort)
- `client/src/App.tsx` — modified (wired toggleTodo from hook to TodoList)
