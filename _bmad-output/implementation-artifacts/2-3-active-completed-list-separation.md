# Story 2.3: Active/Completed List Separation

Status: in-progress

## Story

As a user,
I want completed tasks to move to the bottom automatically,
So that my active tasks stay prominent and I'm not buried in done items.

## Acceptance Criteria

1. **Given** the todo list contains both active and completed items **When** the list renders **Then** active items appear at the top, sorted newest-first (by `created_at`) **And** completed items sink to the bottom, visually distinct (muted styling, strikethrough) **And** the separation is maintained after any toggle, create, or delete action

2. **Given** the majority of items are completed **When** the user views the list **Then** active items remain visually prominent — completed items do not bury them (NFR9)

## Tasks / Subtasks

> **CRITICAL CONTEXT:** Story 2.1 already implemented active/completed sorting and visual distinction in `TodoList.tsx` and `TodoItem.css`. This story validates/refines that work and ensures robust E2E coverage.

- [x] Task 1: Audit and verify existing sort/separation logic (AC: #1)
  - [x] Confirm `TodoList.tsx` `useMemo` sort correctly partitions active vs completed
  - [x] Confirm sort within active partition is newest-first by `createdAt`
  - [x] Confirm completed items always render below all active items
  - [x] Verify sort stability after toggle (complete → active items reorder correctly)
  - [x] Verify sort stability after create (new item appears at top of active section)
  - [x] Fix any issues found during audit

- [x] Task 2: Audit and verify completed visual distinction (AC: #1, #2)
  - [x] Confirm `.todo-item--completed` styling: opacity reduction, strikethrough, muted color
  - [x] Verify active items remain visually prominent when majority are completed (NFR9)
  - [x] Ensure there is a clear visual boundary between active and completed sections
  - [x] If no visual separator exists between sections, add a subtle divider or spacing
  - [x] Fix any issues found during audit

- [x] Task 3: Add E2E tests for list separation behavior (AC: #1, #2)
  - [x] Test: mixed active/completed list renders active items above completed items
  - [x] Test: toggling a todo to completed moves it to the bottom section
  - [x] Test: toggling a completed todo back to active moves it to the active section
  - [x] Test: creating a new todo places it at the top of the active section
  - [x] Test: active items remain visually distinct when majority are completed
  - [x] Test: sort order is maintained after page refresh

## Dev Notes

### What Already Exists — DO NOT REINVENT

| File                                  | Status | What's Already There                                                                                                                  |
| ------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| `client/src/components/TodoList.tsx`  | EXISTS | `useMemo` sort: active first (newest-first by `createdAt`), completed last                                                            |
| `client/src/components/TodoList.css`  | EXISTS | Flex column layout with gap spacing                                                                                                   |
| `client/src/components/TodoItem.tsx`  | EXISTS | Conditional `todo-item--completed` class, toggle button, completed checkmark                                                          |
| `client/src/components/TodoItem.css`  | EXISTS | `.todo-item--completed` (opacity 0.6), `.todo-item--completed .todo-item__title` (line-through, secondary color), check-pop animation |
| `client/src/hooks/useTodos.ts`        | EXISTS | `toggleTodo` with optimistic UI, debounce (300ms), rollback on failure, `todosRef` mirror                                             |
| `client/src/services/todo-service.ts` | EXISTS | `fetchTodos`, `createTodo`, `toggleTodo` API functions                                                                                |
| `client/src/types/todo.ts`            | EXISTS | `Todo` interface with `id`, `title`, `completed`, `sortOrder`, `userId`, `createdAt`, `updatedAt`                                     |
| `server/src/routes/todo-routes.ts`    | EXISTS | POST, GET, PATCH endpoints — GET returns all todos ordered by `created_at DESC`                                                       |
| `e2e/pages/todo-page.ts`              | EXISTS | Page Object Model for todo interactions                                                                                               |
| `e2e/tests/view-todo-list.spec.ts`    | EXISTS | Existing E2E tests for todo list viewing                                                                                              |

### Existing Sort Logic (TodoList.tsx)

```typescript
const sorted = useMemo(
  () =>
    [...todos].sort((a, b) => {
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }),
  [todos],
);
```

This already:

- Partitions active items above completed items
- Sorts within each partition by `createdAt` descending (newest first)
- Recomputes when `todos` array changes (toggle, create, delete all trigger re-sort)

### Existing Completed Styling (TodoItem.css)

```css
.todo-item--completed {
  opacity: 0.6;
}
.todo-item--completed .todo-item__title {
  text-decoration: line-through;
  color: var(--color-text-secondary);
}
.todo-item--completed .todo-item__toggle {
  border-color: var(--color-success);
  background-color: var(--color-success);
}
```

### What May Need Adding

1. **Visual separator between active and completed sections** — Currently there is no explicit divider or spacing gap between the last active item and the first completed item. The UX spec says completed items should "sink to the bottom" with "visually distinct" styling. Consider adding:
   - A subtle horizontal rule or extra spacing between sections in `TodoList.tsx`
   - A "Completed" section label (muted, small text) — optional, only if it enhances clarity without adding clutter
   - A CSS class on the first completed item or gap between sections

2. **NFR9 validation** — When the majority of items are completed, active items must remain visually prominent. The current opacity (0.6) and styling help, but verify this holds with 1 active + 20 completed items on screen.

### Architecture Constraints

- **Optimistic UI**: Sort recomputes instantly on any state change — no server round-trip needed for visual reordering
- **No `any` types** — use proper TypeScript types
- **Functional components with hooks only**
- **Sort is client-side only** — the GET endpoint returns all todos; frontend partitions and sorts
- **CSS custom properties** — use existing design tokens from `client/src/styles/` (e.g., `--color-text-secondary`, `--spacing-*`, `--transition-*`)
- **Naming conventions**: kebab-case files, PascalCase components, camelCase functions
- **E2E tests**: Page Object Model pattern, test files in `e2e/tests/`, page objects in `e2e/pages/`

### DB Schema (Reference)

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

### Testing Standards

- **E2E tests required** — this story's primary deliverable is E2E validation of separation behavior
- Use existing `e2e/pages/todo-page.ts` POM — extend if needed for completed item assertions
- Add tests to a new file: `e2e/tests/active-completed-separation.spec.ts`
- Use `e2e/helpers/db.ts` for test data setup if direct DB seeding is needed
- Keep tests independent — each test should create its own state

### Previous Story Intelligence (from Story 2.1)

- Story 2.1 implemented the core toggle, sort, and completed styling — **do not rewrite any of this**
- Code review feedback applied: `todosRef` mirror, timer cleanup on unmount, `useMemo` sort, touch-visible toggle
- All 24 server tests pass; client builds cleanly
- The sort in `TodoList.tsx` was specifically added as part of Task 5 in Story 2.1

### UX Design References

- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#Core User Experience] — "Completed items sink to the bottom of the list automatically"
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#Emotional Design] — "Completed = resolved, not deleted. Done items move down, stay visible"
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#Emotional Design] — "Avoid overwhelm: Completed items auto-sink, keeping the active list focused. No visual clutter."
- [Source: _bmad-output/planning-artifacts/prd.md#Edge Cases] — "Completed todos do not visually bury active todos when the majority are done" (NFR9)
- [Source: _bmad-output/planning-artifacts/epics/epic-02-complete-and-delete-todos.md#Story 2.3] — Full acceptance criteria

### References

- [Source: _bmad-output/planning-artifacts/epics/epic-02-complete-and-delete-todos.md#Story 2.3]
- [Source: _bmad-output/planning-artifacts/architecture.md#Frontend Complexity Notes]
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#Core User Experience]
- [Source: _bmad-output/planning-artifacts/prd.md#Edge Cases]
- [Source: _bmad-output/implementation-artifacts/2-1-complete-a-todo.md]
- [Source: project-context.md]

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6

### Debug Log References

### Completion Notes List

- AC #1: Sort logic in `TodoList.tsx` confirmed correct — `useMemo` partitions active (newest-first) above completed. Recomputes on every state change (toggle, create, delete).
- AC #1: Added visual separator (`todo-list__separator`) between active and completed sections — subtle 1px line with 0.2 opacity, using existing `--color-text-secondary` token.
- AC #1: Separator appears only when both active and completed items exist; disappears when all items are same state.
- AC #2: Active items at full opacity (1.0); completed items at 0.6 opacity with line-through and muted color. Active items remain visually prominent even when outnumbered.
- E2E: 8 new tests in `active-completed-separation.spec.ts` — all pass. Covers: rendering order, separator visibility, toggle-to-bottom, toggle-to-active, create-at-top, visual prominence with majority completed, persistence through refresh.
- Extended POM with `completedItems`, `activeItems`, `separator` locators and `toggleTodo` method.
- Added `seedMixedTodos` DB helper for seeding mixed active/completed test data.
- Pre-existing test failure in `view-todo-list.spec.ts:19` ("displays todos in newest-first order") — caused by delete button "✕" text captured by `allTextContents()`. Not introduced by this story.
- All 30 server tests pass (no regressions). 32/33 E2E tests pass (1 pre-existing failure).

### Change Log

- 2026-04-18: Implemented story 2.3 — Active/Completed List Separation (all 3 tasks completed, 8 E2E tests added, visual separator added)

### Senior Developer Review (AI)

**Review Date:** 2026-04-18
**Review Outcome:** Changes Requested
**Reviewer Model:** Claude Opus 4.6

#### Action Items

- [ ] [Review][Patch] Add E2E test for list separation maintained after delete action — AC #1 explicitly requires separation after "any toggle, create, or delete action" but no delete test exists [e2e/tests/active-completed-separation.spec.ts]
- [x] [Review][Defer] `seedMixedTodos` gives completed items newer timestamps than active items — confusing for future test authors but functionally correct [e2e/helpers/db.ts]
- [x] [Review][Defer] `getTodoTexts()` captures button text via `allTextContents()` — pre-existing issue, tests use `toContain()` which masks it [e2e/pages/todo-page.ts]

**Summary:** 1 `patch`, 0 `decision-needed`, 2 `defer`, 11 dismissed as noise.

### Review Follow-ups (AI)

- [ ] [AI-Review] Add E2E test: deleting a todo from a mixed list maintains active/completed separation order

### File List

- `client/src/components/TodoList.tsx` — modified (added Fragment import, visual separator between active/completed sections)
- `client/src/components/TodoList.css` — modified (added `.todo-list__separator` styling)
- `e2e/tests/active-completed-separation.spec.ts` — created (8 E2E tests for list separation)
- `e2e/pages/todo-page.ts` — modified (added `completedItems`, `activeItems`, `separator` locators and `toggleTodo` method)
- `e2e/helpers/db.ts` — modified (added `seedMixedTodos` helper)
