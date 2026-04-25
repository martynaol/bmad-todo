# Story 3.3: Performance and Resilience

Status: done

## Story

As a user,
I want the app to stay fast and recover gracefully,
So that I can trust it with a large or busy task list.

## Acceptance Criteria

1. **Given** the todo list contains hundreds of items **When** the list renders **Then** scrolling and interactions remain smooth and responsive (NFR6)

2. **Given** the user refreshes mid-action (e.g., during a toggle or delete) **When** the page reloads **Then** the UI recovers to a consistent state — no orphaned or corrupted items (NFR5)

3. **Given** the app is open in multiple tabs **When** data is modified in one tab **Then** the other tab handles stale data gracefully — refresh or notify (NFR4)

## Scope Constraints (User-Specified)

- **SKIP** API-level tests (Jest integration tests) — TEA will cover these
- **SKIP** E2E tests (Playwright specs) — TEA will cover these
- **FOCUS** on implementation code for performance optimizations and resilience mechanisms

## Tasks / Subtasks

- [x] Task 1: Memoize TodoItem with React.memo (AC: #1)
  - [x] Wrap `TodoItem` component in `React.memo` in `client/src/components/TodoItem.tsx`
  - [x] Extract inline `onToggle`/`onDelete` callbacks in `App.tsx` or ensure stable references are passed (they already use `useCallback` in `useTodos` — verify)
  - [x] Verify that `useSortable` hook props don't break memoization (the hook returns new objects each render — wrap style computation in `useMemo` if needed)
  - [x] TodoItem should only re-render when its own `todo` object, `onToggle`, `onDelete`, or `isOverlay` props change

- [x] Task 2: Add CSS containment for list performance (AC: #1)
  - [x] Add `contain: content` to `.todo-item` in `client/src/components/TodoItem.css` — tells the browser each item's layout/paint is independent, enabling paint optimizations
  - [x] Add `content-visibility: auto` to `.todo-item` with a reasonable `contain-intrinsic-size` (e.g., `auto 60px`) — enables browser to skip rendering off-screen items
  - [x] Add `will-change: transform` to `.todo-item--dragging` only (not all items — that would waste GPU memory)

- [x] Task 3: Limit slide-in animation to small lists (AC: #1)
  - [x] The current `todo-slide-in` animation plays on every `TodoItem` mount — with hundreds of items on initial load, this causes a rendering storm
  - [x] Add a mechanism to skip the slide-in animation during initial list load: use a ref flag (e.g., `initialLoadComplete`) in `useTodos` that starts `false` and flips to `true` after the first `fetchTodos` resolves
  - [x] Pass `skipAnimation` boolean to `TodoList` → `TodoItem` so items rendered on initial load don't animate
  - [x] New items added via `addTodo` should STILL animate (only skip for bulk initial render)
  - [x] Implementation approach: add `isInitialLoad` state to `useTodos` hook, default `true`, set to `false` after first fetch completes. Pass to `TodoList` which passes `skipAnimation={isInitialLoad}` to each `TodoItem`. In `TodoItem`, conditionally apply the `todo-slide-in` class

- [x] Task 4: Add database index for query performance (AC: #1)
  - [x] Add composite index on `(completed, sort_order)` to `server/src/db.ts` in `initDb()` after table creation
  - [x] SQL: `CREATE INDEX IF NOT EXISTS idx_todos_completed_sort ON todos (completed, sort_order DESC)`
  - [x] This accelerates both `SELECT * FROM todos ORDER BY sort_order DESC` and any `WHERE completed = ?` queries used in toggle/delete/reorder
  - [x] Use `IF NOT EXISTS` so it's safe on existing databases

- [x] Task 5: Add visibility-based refetch for multi-tab resilience (AC: #3)
  - [x] In `useTodos` hook, add a `visibilitychange` event listener that refetches todos when the tab becomes visible again
  - [x] Use `document.addEventListener('visibilitychange', handler)` — when `document.visibilityState === 'visible'`, call `fetchTodos()` silently (no loading spinner, no error flash for transient failures)
  - [x] Clean up the listener in the `useEffect` cleanup function
  - [x] During refetch: do NOT set `loading` to `true` (avoid flash of loading state) — use a separate `isRefreshing` flag or just silently update `todos`
  - [x] If refetch fails, do NOT show error (tab was just backgrounded, user shouldn't be alarmed) — log to console for debugging
  - [x] Cancel any pending debounce timers (toggle, reorder) before refetching to avoid stale writes racing with fresh data
  - [x] After successful refetch, reset `error` state (clears any stale errors from before tab was backgrounded)

- [x] Task 6: Verify mid-refresh resilience (AC: #2)
  - [x] This is largely already handled by architecture: server is source of truth, all mutations use optimistic UI with API persistence, page reload does a fresh `GET /api/todos`
  - [x] Verify: if a toggle is debounced (pending 300ms timer) and user refreshes, the toggle is lost client-side but the previous server state is authoritative — user sees the pre-toggle state, which is consistent
  - [x] Verify: if a reorder is debounced and user refreshes, same behavior — reverts to server order
  - [x] Verify: `DELETE` operations are immediate (no debounce) so refresh is safe — item is already deleted server-side
  - [x] Add a `beforeunload` event listener that flushes pending debounced operations: if `toggleTimers` has entries or `reorderTimer` is pending, execute the API calls immediately (fire-and-forget with `navigator.sendBeacon` or synchronous XHR as last resort)
  - [x] Implementation: in `useTodos`, add `useEffect` that registers `beforeunload` handler. The handler checks for pending timers and uses `navigator.sendBeacon` to send pending toggle/reorder data to the server before the page unloads
  - [x] `sendBeacon` approach for toggle: serialize all pending toggle IDs and their intended states, send to a batch endpoint or individual endpoints
  - [x] NOTE: `sendBeacon` only supports POST — if current toggle uses PATCH, consider adding a `POST /api/todos/batch-toggle` endpoint, OR accept that pending toggles are lost on refresh (the server state is still consistent, just not up-to-date). **Recommendation: Accept the loss** — the debounce is 300ms, the window for data loss is tiny, and the server state is always consistent. Document this as a known limitation rather than over-engineering a batch endpoint
  - [x] **Final approach**: Skip `beforeunload` flush. The existing architecture already ensures resilience — server is always consistent, and the 300ms/500ms debounce window is negligible. Add a code comment documenting this design decision in `useTodos.ts`

### Review Findings

- [x] [Review][Patch] DragOverlay TodoItem always gets slide-in animation — overlay fades in instead of appearing instantly [client/src/components/TodoList.tsx:155]
- [x] [Review][Defer] `visibilitychange` refetch can drop in-flight optimistic `addTodo` — self-healing on next refetch, no data loss, extremely low probability — deferred, pre-existing pattern
- [x] [Review][Defer] `content-visibility: auto` may cause minor scroll jumps with variable-height items — known accepted tradeoff, mitigated by `auto` keyword — deferred, pre-existing

## Dev Notes

### What Already Exists — DO NOT REINVENT

| File                                  | Status | What's There                                                                                                                                        |
| ------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `client/src/components/TodoItem.tsx`  | EXISTS | Functional component with `useSortable`, toggle/delete handlers — needs `React.memo` wrap                                                           |
| `client/src/components/TodoItem.css`  | EXISTS | `todo-slide-in` animation, transition properties — needs containment + animation gating                                                             |
| `client/src/components/TodoList.tsx`  | EXISTS | `useMemo` for sorting, `DndContext` + `SortableContext`, active/completed split — pass `skipAnimation`                                              |
| `client/src/hooks/useTodos.ts`        | EXISTS | `useState`/`useRef` for todos, debounced toggle (300ms) and reorder (500ms), cleanup on unmount — add `visibilitychange` listener + `isInitialLoad` |
| `client/src/services/todo-service.ts` | EXISTS | `fetchTodos`, `createTodo`, `toggleTodo`, `deleteTodo`, `deleteCompletedTodos`, `reorderTodos` — no changes needed                                  |
| `client/src/App.tsx`                  | EXISTS | Top-level state management, props drilling to children — pass `isInitialLoad` to `TodoList`                                                         |
| `server/src/db.ts`                    | EXISTS | SQLite init with WAL mode, `better-sqlite3`, no indexes beyond PK — add composite index                                                             |
| `server/src/routes/todo-routes.ts`    | EXISTS | GET (all todos), POST, PATCH/:id, PATCH/reorder, DELETE/completed, DELETE/:id — no changes needed                                                   |
| `client/src/types/todo.ts`            | EXISTS | `Todo` interface with `id`, `title`, `completed`, `sortOrder`, `userId`, `createdAt`, `updatedAt`                                                   |
| `client/src/styles/variables.css`     | EXISTS | Design tokens including `--transition-normal` (250ms)                                                                                               |

### CRITICAL: React.memo Considerations with @dnd-kit

`useSortable` returns new `transform` and `transition` objects on every render cycle during drag operations. This means:

- The `style` object computed from `useSortable` will be a NEW object each render
- `React.memo` will still trigger re-renders for the actively dragged item AND items being displaced
- This is **correct behavior** — those items genuinely need to re-render for drag animation
- The win is preventing re-renders of items NOT involved in the drag operation

To maximize memoization:

- Do NOT spread all `useSortable` return values into the style — only use `transform` and `transition`
- The `attributes` and `listeners` objects from `useSortable` are stable when not dragging
- Custom comparison function is NOT needed — default shallow comparison works because `todo` objects don't change identity unless the todos array changes

### content-visibility: auto — Browser Support

`content-visibility: auto` is supported in Chrome 85+, Edge 85+, Firefox 125+, Safari 18+. For this app's target audience this is fine. It gracefully degrades — unsupporting browsers simply render all items normally.

The `contain-intrinsic-size: auto 60px` hint tells the browser the estimated size of each item when hidden, preventing layout jumps during scroll.

### Visibility-Based Refetch Pattern

```typescript
// In useTodos hook, inside the existing useEffect or a new one:
useEffect(() => {
  const handleVisibilityChange = () => {
    if (document.visibilityState === 'visible') {
      // Cancel pending debounced operations — fresh data will override
      toggleTimers.current.forEach((timer) => clearTimeout(timer));
      toggleTimers.current.clear();
      if (reorderTimer.current) {
        clearTimeout(reorderTimer.current);
        reorderTimer.current = null;
      }

      // Silent refetch — no loading state, no error on failure
      fetchTodos()
        .then((freshTodos) => {
          setTodosWithRef(freshTodos);
          setError(null);
        })
        .catch(() => {
          // Silently ignore — user just switched tabs, don't alarm them
          console.debug('Background refetch failed — using cached data');
        });
    }
  };

  document.addEventListener('visibilitychange', handleVisibilityChange);
  return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
}, []);
```

Key decisions:

- Cancel pending timers BEFORE refetch to prevent stale writes racing with fresh data
- Do NOT set `loading = true` — avoid flash of loading state when switching tabs
- Swallow errors silently — tab-switch refetch failure is not user-actionable
- Clear existing errors on success — stale errors from before backgrounding are no longer relevant

### Initial Load Animation Gating

```typescript
// In useTodos hook:
const [isInitialLoad, setIsInitialLoad] = useState(true);

useEffect(() => {
  let cancelled = false;
  setLoading(true);
  fetchTodos()
    .then((data) => {
      if (!cancelled) {
        setTodosWithRef(data);
        setLoading(false);
        // Flip AFTER state update so first render skips animation
        requestAnimationFrame(() => {
          if (!cancelled) setIsInitialLoad(false);
        });
      }
    })
    .catch(/* existing error handling */);
  return () => {
    cancelled = true;
  };
}, []);

// Return isInitialLoad from hook
return { todos, loading, error, submitting, isInitialLoad /* ...existing */ };
```

In `TodoItem`:

```tsx
// Add skipAnimation prop
interface TodoItemProps {
  todo: Todo;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
  isOverlay?: boolean;
  skipAnimation?: boolean;
}

// In className construction:
className={`todo-item ${todo.completed ? 'todo-item--completed' : ''} ${isDragging ? 'todo-item--dragging' : ''} ${isOverlay ? 'todo-item--overlay' : ''} ${!skipAnimation ? 'todo-item--animate' : ''}`}
```

In `TodoItem.css`:

```css
/* Move animation to opt-in class instead of default */
.todo-item--animate {
  animation: todo-slide-in var(--transition-normal, 250ms) ease-out;
}
```

### Database Index Design

```sql
CREATE INDEX IF NOT EXISTS idx_todos_completed_sort
ON todos (completed, sort_order DESC);
```

This composite index covers:

- `SELECT * FROM todos ORDER BY sort_order DESC` — partial index use for sorting
- `DELETE FROM todos WHERE completed = 1` — index on `completed` column
- `SELECT id FROM todos WHERE completed = 0` — used by reorder validation
- Future queries filtering by completion status

Place the `CREATE INDEX` statement after the `CREATE TABLE` in `initDb()`:

```typescript
database.exec(`
  CREATE TABLE IF NOT EXISTS todos (
    /* existing schema */
  )
`);
database.exec(`
  CREATE INDEX IF NOT EXISTS idx_todos_completed_sort
  ON todos (completed, sort_order DESC)
`);
```

### Mid-Refresh Resilience — Design Decision

The current architecture is already resilient to mid-refresh scenarios:

1. **Server is always the source of truth** — page reload fetches fresh data from `GET /api/todos`
2. **Debounced toggles (300ms) / reorders (500ms)** — if user refreshes within this window, the pending mutation is lost, but the server state is consistent (the pre-mutation state)
3. **Non-debounced operations** (create, delete, bulk delete) — these fire immediately, so refresh after clicking means the server already has the mutation
4. **WAL mode** — SQLite handles concurrent reads/writes safely
5. **No orphaned state** — all mutations are atomic SQL statements or transactions

The only edge case is: user toggles a todo and refreshes within 300ms. The toggle appears reverted on reload. This is acceptable because:

- The 300ms window is tiny
- The server state is consistent (not corrupted)
- The user can simply re-toggle

This is documented as an intentional design tradeoff, not a bug. Add a comment in `useTodos.ts` explaining this.

### Architecture Constraints

- **No `any` types** — strict TypeScript throughout
- **Functional components with hooks only** — no class components
- **CSS custom properties** — use existing design tokens from `client/src/styles/variables.css`
- **No external dependencies** for performance — `React.memo`, `content-visibility`, and `visibilitychange` are all built-in
- **No virtual scrolling library** — `content-visibility: auto` provides native browser-level virtualization without adding a dependency. If this proves insufficient with truly massive lists (1000+), virtual scrolling can be added in a future story

### What NOT to Do

- **DO NOT** add `react-window` or `@tanstack/react-virtual` — `content-visibility: auto` handles the rendering optimization natively without a library dependency
- **DO NOT** add a service worker or offline mode — not in scope for v1
- **DO NOT** add WebSocket or Server-Sent Events for real-time sync — `visibilitychange` refetch is sufficient for v1
- **DO NOT** add `localStorage` caching or persistence — server is the single source of truth
- **DO NOT** add pagination to the GET endpoint — the API returns all items, and with `content-visibility` the browser handles rendering efficiently
- **DO NOT** add loading spinners during tab-switch refetch — it should be invisible to the user
- **DO NOT** add `beforeunload` flush logic — the debounce windows are tiny and server state is always consistent
- **DO NOT** add polling/setInterval for freshness — `visibilitychange` is sufficient and battery-friendly
- **DO NOT** add `React.memo` to `TodoList` — it re-renders when todos change (which is its job); memoizing it gains nothing
- **DO NOT** break existing drag-and-drop behavior, sort order, or optimistic UI patterns

### Previous Story Intelligence

**From Story 3.2 (Drag-and-Drop Reorder):**

- `useSortable` hook is already integrated in `TodoItem` — `React.memo` must account for its return values
- `reorderTimer` ref (500ms debounce) exists — `visibilitychange` handler must clear it before refetching
- `DndContext` and `SortableContext` are already set up in `TodoList` — no structural changes needed
- Sorting logic uses `useMemo` on `[todos]` — already optimized for re-renders

**From Story 3.1 (Bulk Delete Completed Todos):**

- `toggleTimers` Map and cancellation pattern established — `visibilitychange` handler must clear all timers
- `setTodosWithRef` pattern is the standard for all state updates — use it in the refetch handler
- `deleteCompletedTodos` is immediate (no debounce) — safe across refresh
- `completedCount` derived value exists in hook — no performance concern, it's computed from state

**From Story 2.3 (Active/Completed List Separation):**

- `hasActive`/`hasCompleted` computed booleans exist in `TodoList` — these are cheap boolean comparisons
- Separator rendering is conditional — no performance impact

### Testing Standards (For Reference by TEA)

This story's testing will be handled by the TEA module. For reference, the relevant test patterns:

**Performance verification approach:**

- Seed database with 200+ todos via `e2e/helpers/db.ts`
- Verify list renders within acceptable time
- Verify scrolling smoothness (no jank)
- Verify toggle/delete operations remain responsive with large list

**Multi-tab verification approach:**

- Open app in two browser contexts
- Modify data in one tab
- Switch to second tab
- Verify data refreshes automatically

**Mid-refresh verification approach:**

- Toggle a todo
- Refresh immediately
- Verify consistent state (either toggled or not, never corrupted)

### Project Structure Notes

- **Modified files**: `client/src/components/TodoItem.tsx`, `client/src/components/TodoItem.css`, `client/src/components/TodoList.tsx`, `client/src/hooks/useTodos.ts`, `client/src/App.tsx`, `server/src/db.ts`
- **No new files** — this story modifies existing files only
- **No new dependencies** — all optimizations use built-in browser/React APIs

### References

- [Source: _bmad-output/planning-artifacts/epics/epic-03-manage-and-organize-todos.md#Story 3.3]
- [Source: _bmad-output/planning-artifacts/architecture.md#Performance, Frontend Complexity Notes, Quality Assurance Strategy]
- [Source: _bmad-output/planning-artifacts/prd.md#Edge Cases — Data & Persistence, Edge Cases — UI & Interaction]
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#Experience Principles — "Always welcoming", "Trusted"]
- [Source: _bmad-output/implementation-artifacts/3-2-drag-and-drop-reorder.md — DnD integration, reorder debounce, useSortable patterns]
- [Source: _bmad-output/implementation-artifacts/3-1-bulk-delete-completed-todos.md — Timer cancellation, optimistic UI, setTodosWithRef]
- [Source: project-context.md — Testing Rules, Tech Stack, Implementation Rules]

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6 (GitHub Copilot)

### Debug Log References

### Completion Notes List

- Task 1: Wrapped `TodoItem` in `React.memo` with named function. Verified all callback props (`onToggle`, `onDelete`) use `useCallback` in `useTodos` — stable references confirmed. `useSortable` hook returns new objects during drag but that's correct behavior (only dragged/displaced items re-render).
- Task 2: Added `contain: content`, `content-visibility: auto` with `contain-intrinsic-size: auto 60px` to `.todo-item`. Added `will-change: transform` only to `.todo-item--dragging` to avoid GPU memory waste.
- Task 3: Added `isInitialLoad` state to `useTodos` hook (default `true`, flips to `false` via `requestAnimationFrame` after first fetch). Passed through `App.tsx` → `TodoList` → `TodoItem` as `skipAnimation`. Moved `todo-slide-in` animation to opt-in `.todo-item--animate` class. New items added via `addTodo` still animate.
- Task 4: Added composite index `idx_todos_completed_sort` on `(completed, sort_order DESC)` with `IF NOT EXISTS` in `server/src/db.ts`. All 46 server tests pass.
- Task 5: Added `visibilitychange` event listener in `useTodos` that silently refetches todos when tab becomes visible. Cancels all pending debounce timers before refetch. No loading spinner, no error shown on failure. Cleanup on unmount.
- Task 6: Verified existing architecture is resilient to mid-refresh. Server is always source of truth. Documented design decision as code comment in `useTodos.ts` explaining why `beforeunload` flush is unnecessary.

### Change Log

- 2026-04-20: Implemented all 6 tasks for Story 3.3 — performance optimizations (React.memo, CSS containment, animation gating, DB index) and resilience mechanisms (visibility refetch, mid-refresh documentation)

### File List

- `client/src/components/TodoItem.tsx` — modified (React.memo wrap, skipAnimation prop, --animate class)
- `client/src/components/TodoItem.css` — modified (contain, content-visibility, will-change, animation moved to .todo-item--animate)
- `client/src/components/TodoList.tsx` — modified (skipAnimation prop passthrough)
- `client/src/hooks/useTodos.ts` — modified (isInitialLoad state, visibilitychange listener, mid-refresh resilience comment)
- `client/src/App.tsx` — modified (isInitialLoad destructured and passed as skipAnimation)
- `server/src/db.ts` — modified (composite index on completed + sort_order)
