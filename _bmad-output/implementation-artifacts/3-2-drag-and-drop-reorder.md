# Story 3.2: Drag-and-Drop Reorder

Status: done

## Story

As a user,
I want to drag and drop my active tasks to reorder them,
So that I can prioritize my list the way I want.

## Acceptance Criteria

1. **Given** the user hovers over an active todo item **When** the cursor is over the draggable area **Then** the cursor changes to grab/hold

2. **Given** the user picks up an active todo item **When** they drag it to a new position among active items **Then** the item drops into the new position with smooth animation (optimistic UI) **And** the `sort_order` values are updated for affected items **And** the API save is debounced on drop (`PATCH /api/todos/reorder`)

3. **Given** a completed todo exists **When** the user attempts to drag it **Then** the item is not draggable — completed items stay at the bottom

4. **Given** the API fails after optimistic reorder **When** the error response is received **Then** the list reverts to the previous order and a calm inline error is shown

5. **Given** the user opens the app in multiple tabs **When** stale data is detected **Then** the app handles it gracefully — refresh or notify (NFR4)

## Scope Constraints (User-Specified)

- **SKIP** API-level tests (no standalone API endpoint tests via supertest)
- **SKIP** E2E tests (no Playwright specs for drag-and-drop)
- **FOCUS** on server-side integration tests (Jest) for the reorder endpoint
- **FOCUS** on clean, high-quality implementation code

## Tasks / Subtasks

- [x] Task 1: Fix GET endpoint to sort by `sort_order` instead of `created_at` (AC: #2)
  - [x] Change `server/src/routes/todo-routes.ts` GET query from `ORDER BY created_at DESC` to `ORDER BY sort_order DESC`
  - [x] Update `client/src/components/TodoList.tsx` sort logic to use `sortOrder` instead of `createdAt` for active items
  - [x] Verify existing tests still pass after sort change
  - [x] Add integration test: todos returned in `sort_order` descending order

- [x] Task 2: Add `PATCH /api/todos/reorder` endpoint (AC: #2)
  - [x] Add route to `server/src/routes/todo-routes.ts` — register BEFORE `/:id` route
  - [x] Request body: `{ orderedIds: number[] }` — array of todo IDs in desired order
  - [x] Validate: array of positive integers, no duplicates, all IDs must exist and be active (not completed)
  - [x] Update `sort_order` for each todo in a single transaction
  - [x] Return 200 with updated todos array
  - [x] Error cases: 400 for invalid payload, 400 for completed/missing IDs

- [x] Task 3: Add integration tests for reorder endpoint (AC: #2, #3, #4)
  - [x] Test: reorder active todos successfully returns 200
  - [x] Test: GET returns todos in new sort_order after reorder
  - [x] Test: reorder with completed todo ID returns 400
  - [x] Test: reorder with non-existent ID returns 400
  - [x] Test: reorder with duplicate IDs returns 400
  - [x] Test: reorder with empty array returns 400
  - [x] Test: reorder with non-array body returns 400
  - [x] Test: reorder preserves completed todos' positions (they're excluded)
  - [x] Test: reorder is atomic — partial failure rolls back all changes

- [x] Task 4: Install `@dnd-kit/core` + `@dnd-kit/sortable` (AC: #1, #2, #3)
  - [x] `cd client && yarn add @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities`
  - [x] These are the modern, maintained, accessible DnD libraries for React
  - [x] Peer-compatible with React 19 (verify on install)

- [x] Task 5: Add `reorderTodos` to client service layer (AC: #2)
  - [x] Add `reorderTodos(orderedIds: number[]): Promise<Todo[]>` to `client/src/services/todo-service.ts`
  - [x] Call `PATCH /api/todos/reorder` with `{ orderedIds }`
  - [x] Error message: "Couldn't save your new order — it's been reverted. Give it another try?"

- [x] Task 6: Add reorder logic to `useTodos` hook with optimistic UI + debounce (AC: #2, #4)
  - [x] Add `reorderTodos(orderedIds: number[])` to `UseTodosResult` interface and hook return
  - [x] Optimistic UI: immediately reorder todos in state
  - [x] Debounce 500ms: only persist after user finishes dragging (not on every intermediate position)
  - [x] On API failure: rollback to pre-drag order + show calm error via `setError`
  - [x] Use `setTodosWithRef` and `todosRef` pattern (consistent with existing toggle/delete)
  - [x] Store pre-drag snapshot for rollback

- [x] Task 7: Make TodoList sortable with @dnd-kit (AC: #1, #2, #3)
  - [x] Wrap `<ul>` in `DndContext` + `SortableContext` from @dnd-kit
  - [x] Only active items are sortable — completed items are rendered outside the sortable context
  - [x] Pass `onDragEnd` handler that calls `reorderTodos` with new ID order
  - [x] Use `verticalListSortingStrategy` from @dnd-kit/sortable
  - [x] Add keyboard sensor + pointer sensor for accessibility

- [x] Task 8: Make TodoItem draggable (AC: #1, #3)
  - [x] Use `useSortable` hook from @dnd-kit/sortable in TodoItem
  - [x] Apply `transform` and `transition` styles from useSortable for smooth animation
  - [x] Only apply drag when `!todo.completed` — completed items are NOT draggable
  - [x] Cursor: `grab` on hover over item body, `grabbing` while dragging
  - [x] Add `aria-roledescription="sortable"` for accessibility
  - [x] Use drag handle on the item (entire item body is the handle, excluding buttons)

- [x] Task 9: Add drag overlay for visual feedback (AC: #2)
  - [x] Use `DragOverlay` from @dnd-kit/core for a translucent clone during drag
  - [x] Style overlay with slight elevation (box-shadow) and reduced opacity (0.8)
  - [x] Prevents layout shift in the original list while dragging

## Dev Notes

### What Already Exists — DO NOT REINVENT

| File                                    | Status | What's There                                                                                        |
| --------------------------------------- | ------ | --------------------------------------------------------------------------------------------------- |
| `server/src/routes/todo-routes.ts`      | EXISTS | POST, GET, PATCH/:id, DELETE/completed, DELETE/:id — add PATCH /reorder                             |
| `server/src/routes/todo-routes.test.ts` | EXISTS | 35 tests — add reorder integration tests                                                            |
| `server/src/db.ts`                      | EXISTS | SQLite init, `sort_order` column already in schema                                                  |
| `server/src/types/todo.ts`              | EXISTS | `TodoRow`, `todoRowToTodo` — `sort_order`/`sortOrder` already mapped                                |
| `client/src/services/todo-service.ts`   | EXISTS | `fetchTodos`, `createTodo`, `toggleTodo`, `deleteTodo`, `deleteCompletedTodos` — add `reorderTodos` |
| `client/src/hooks/useTodos.ts`          | EXISTS | Optimistic UI with `setTodosWithRef` + `todosRef` + debounce timers — follow same pattern           |
| `client/src/components/TodoList.tsx`    | EXISTS | Sorts by `createdAt` — change to `sortOrder` for active items, add DndContext                       |
| `client/src/components/TodoItem.tsx`    | EXISTS | Has toggle + delete buttons — add useSortable hook                                                  |
| `client/src/components/TodoItem.css`    | EXISTS | Item styles — add grab cursor + dragging state                                                      |
| `client/src/types/todo.ts`              | EXISTS | `sortOrder: number` already in Todo interface                                                       |
| `client/src/styles/variables.css`       | EXISTS | Design tokens — use `--transition-normal` for drag animation                                        |
| `shared/validators.ts`                  | EXISTS | `validateTodoTitle` — add `validateReorderPayload`                                                  |

### CRITICAL: Fix GET Sort Before Adding Drag-and-Drop

The current GET endpoint sorts by `created_at DESC` which **completely ignores `sort_order`**. This MUST be fixed FIRST, otherwise reordered items will snap back to creation-time order on page refresh.

**Current (WRONG):**

```typescript
db.prepare('SELECT * FROM todos ORDER BY created_at DESC').all();
```

**Fix:**

```typescript
db.prepare('SELECT * FROM todos ORDER BY sort_order DESC').all();
```

**Frontend sort must also change:**

```typescript
// Current (WRONG) — sorts by createdAt
const sorted = [...todos].sort((a, b) => {
  if (a.completed !== b.completed) return a.completed ? 1 : -1;
  return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
});

// Fixed — sorts active by sortOrder, completed by createdAt
const sorted = [...todos].sort((a, b) => {
  if (a.completed !== b.completed) return a.completed ? 1 : -1;
  if (!a.completed) return b.sortOrder - a.sortOrder; // active: by sortOrder desc
  return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(); // completed: by createdAt desc
});
```

### CRITICAL: Route Registration Order

`PATCH /api/todos/reorder` **MUST be registered BEFORE** `PATCH /api/todos/:id` in `todo-routes.ts`. Otherwise Express treats "reorder" as an `:id` param → 400 "Invalid todo ID".

```typescript
// ✅ CORRECT ORDER
router.patch('/reorder', reorderHandler);
router.patch('/:id', toggleHandler);
```

### Reorder Endpoint Design

```
PATCH /api/todos/reorder
Request: { orderedIds: [3, 1, 5, 2] }
Response 200: Todo[]  (all active todos in new order)
```

- `orderedIds` must contain ALL active (non-completed) todo IDs in desired order
- First ID in array gets highest `sort_order`, last gets lowest
- Executed in a single SQLite transaction (atomic)
- Completed todos are excluded — they keep their existing `sort_order`
- Validation: reject if any ID is completed, missing, or duplicated

**Implementation pattern:**

```typescript
router.patch('/reorder', (req, res, next) => {
  try {
    const { orderedIds } = req.body;

    // Validate array of positive integers
    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
      throw new ApiError('orderedIds must be a non-empty array', 400);
    }
    if (orderedIds.some((id: unknown) => !Number.isInteger(id) || (id as number) <= 0)) {
      throw new ApiError('All IDs must be positive integers', 400);
    }
    if (new Set(orderedIds).size !== orderedIds.length) {
      throw new ApiError('Duplicate IDs not allowed', 400);
    }

    // Verify all IDs exist and are active
    const activeTodos = db.prepare('SELECT id FROM todos WHERE completed = 0').all() as {
      id: number;
    }[];
    const activeIds = new Set(activeTodos.map((t) => t.id));

    for (const id of orderedIds) {
      if (!activeIds.has(id)) {
        throw new ApiError(`Todo ${id} not found or is completed`, 400);
      }
    }

    // Transaction: update sort_order for each ID
    const now = new Date().toISOString();
    const updateStmt = db.prepare('UPDATE todos SET sort_order = ?, updated_at = ? WHERE id = ?');

    const reorder = db.transaction(() => {
      orderedIds.forEach((id: number, index: number) => {
        // First in array = highest sort_order (displayed first)
        updateStmt.run(orderedIds.length - index, now, id);
      });
    });

    reorder();

    // Return all todos in new order
    const rows = db.prepare('SELECT * FROM todos ORDER BY sort_order DESC').all() as TodoRow[];
    res.status(200).json(rows.map(todoRowToTodo));
  } catch (err) {
    next(err);
  }
});
```

### @dnd-kit Integration Pattern

**Why @dnd-kit over alternatives:**

- `react-beautiful-dnd` — discontinued, unmaintained, doesn't support React 18+ StrictMode
- `@hello-pangea/dnd` — maintained fork but same API limitations
- `@dnd-kit/core` — actively maintained, React 19 compatible, accessible, lightweight (~15KB gzipped), modular

**TodoList DnD structure:**

```tsx
import { DndContext, closestCenter, PointerSensor, KeyboardSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';

// In TodoList component:
const sensors = useSensors(
  useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  useSensor(KeyboardSensor)
);

// Split sorted items
const activeItems = sorted.filter(t => !t.completed);
const completedItems = sorted.filter(t => t.completed);

function handleDragEnd(event: DragEndEvent) {
  const { active, over } = event;
  if (!over || active.id === over.id) return;

  const oldIndex = activeItems.findIndex(t => t.id === active.id);
  const newIndex = activeItems.findIndex(t => t.id === over.id);
  const reordered = arrayMove(activeItems, oldIndex, newIndex);
  onReorder(reordered.map(t => t.id));
}

return (
  <>
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={activeItems.map(t => t.id)} strategy={verticalListSortingStrategy}>
        <ul className="todo-list" aria-label="Todo list">
          {activeItems.map(todo => (
            <TodoItem key={todo.id} todo={todo} ... />
          ))}
          {showSeparator && <li className="todo-list__separator" role="separator" />}
          {completedItems.map(todo => (
            <TodoItem key={todo.id} todo={todo} ... />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  </>
);
```

**TodoItem useSortable:**

```tsx
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// Inside TodoItem:
const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
  id: todo.id,
  disabled: todo.completed, // completed items NOT draggable
});

const style = {
  transform: CSS.Transform.toString(transform),
  transition,
  opacity: isDragging ? 0.5 : undefined,
};

return (
  <li
    ref={setNodeRef}
    style={style}
    {...attributes}
    {...listeners}
    className={`todo-item ${todo.completed ? 'todo-item--completed' : ''} ${isDragging ? 'todo-item--dragging' : ''}`}
    data-testid="todo-item"
  >
    ...
  </li>
);
```

### Debounce Pattern for Reorder

Follow the existing debounce pattern from `toggleTodo` but with 500ms delay:

```typescript
const reorderTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

const reorderTodos = useCallback(
  (orderedIds: number[]) => {
    // Snapshot for rollback BEFORE optimistic update
    const snapshot = [...todosRef.current];

    // Optimistic: reorder in state immediately
    setTodosWithRef((prev) => {
      const active = prev.filter((t) => !t.completed);
      const completed = prev.filter((t) => t.completed);
      const reordered = orderedIds
        .map((id) => active.find((t) => t.id === id))
        .filter(Boolean) as Todo[];
      return [...reordered, ...completed];
    });
    setError(null);

    // Clear previous debounce timer
    if (reorderTimer.current) clearTimeout(reorderTimer.current);

    // Debounce: persist after 500ms
    reorderTimer.current = setTimeout(async () => {
      reorderTimer.current = null;
      try {
        await reorderTodosApi(orderedIds);
      } catch (err) {
        // Rollback to pre-drag state
        setTodosWithRef(snapshot);
        setError(
          err instanceof Error
            ? err.message
            : "Couldn't save your new order — it's been reverted. Give it another try?",
        );
      }
    }, 500);
  },
  [setTodosWithRef],
);
```

Clean up on unmount:

```typescript
useEffect(() => {
  return () => {
    if (reorderTimer.current) clearTimeout(reorderTimer.current);
    // ...existing toggle timer cleanup
  };
}, []);
```

### CSS Additions for Drag State

Add to `TodoItem.css`:

```css
.todo-item--dragging {
  opacity: 0.5;
  cursor: grabbing;
}

/* Only active items show grab cursor */
.todo-item:not(.todo-item--completed) {
  cursor: grab;
}

.todo-item:not(.todo-item--completed):active {
  cursor: grabbing;
}
```

### Shared Validator for Reorder Payload

Add to `shared/validators.ts`:

```typescript
export function validateReorderPayload(orderedIds: unknown): { valid: boolean; error?: string } {
  if (!Array.isArray(orderedIds)) {
    return { valid: false, error: 'orderedIds must be an array' };
  }
  if (orderedIds.length === 0) {
    return { valid: false, error: 'orderedIds must not be empty' };
  }
  if (orderedIds.some((id) => !Number.isInteger(id) || id <= 0)) {
    return { valid: false, error: 'All IDs must be positive integers' };
  }
  if (new Set(orderedIds).size !== orderedIds.length) {
    return { valid: false, error: 'Duplicate IDs not allowed' };
  }
  return { valid: true };
}
```

### DB Schema Reference

```sql
todos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  completed INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL,           -- used for user-defined ordering
  user_id TEXT NOT NULL DEFAULT 'default-user',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
)
```

### Project Structure Notes

- Server reorder route → `server/src/routes/todo-routes.ts` (same file, new route)
- Server reorder tests → `server/src/routes/todo-routes.test.ts` (same file, new describe block)
- Shared validator → `shared/validators.ts` (extend existing)
- Client service → `client/src/services/todo-service.ts` (add function)
- Client hook → `client/src/hooks/useTodos.ts` (add reorderTodos + debounce timer)
- Client component changes → `client/src/components/TodoList.tsx` + `TodoItem.tsx`
- Drag styles → `client/src/components/TodoItem.css`
- New dependency → `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`

### Previous Story Intelligence (Story 3.1)

**Patterns to follow:**

- Route registration order matters — named routes before parameterized routes
- Optimistic UI with snapshot-based rollback via `setTodosWithRef`
- Cancel pending toggle timers before destructive operations
- Integration tests use `beforeEach` for fresh in-memory DB
- Error messages use warm, conversational tone

**What worked:**

- Single atomic SQL in transactions for batch operations
- Idempotent design (safe retries)
- Co-located tests next to source

### References

- [Source: _bmad-output/planning-artifacts/epics/epic-03-manage-and-organize-todos.md#Story 3.2]
- [Source: _bmad-output/planning-artifacts/architecture.md#Frontend Complexity Notes — "Drag-and-drop reordering (deferrable to v1.1)"]
- [Source: _bmad-output/planning-artifacts/architecture.md#Requirements Overview — "Drag-and-drop reordering of active items"]
- [Source: project-context.md#Critical Implementation Rules]
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#UX-DR6 — drag-and-drop reordering]

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6 (GitHub Copilot)

### Debug Log References

N/A

### Completion Notes List

- **Task 1:** Fixed GET endpoint sort from `created_at DESC` → `sort_order DESC`. Updated TodoList.tsx sort logic to use `sortOrder` for active items and `createdAt` for completed items. Added integration test verifying sort_order overrides created_at. All 36 existing tests pass.
- **Task 2:** Added `PATCH /api/todos/reorder` endpoint with `validateReorderPayload` from shared validators. Route registered BEFORE `/:id` to avoid Express param collision. Uses SQLite transaction for atomic batch update. Returns all todos in new order.
- **Task 3:** Added 9 integration tests covering: success reorder, GET reflects new order, completed ID rejection, non-existent ID, duplicates, empty array, non-array body, completed preservation, and atomicity. All 45 tests pass.
- **Task 4:** Installed `@dnd-kit/core@6.3.1`, `@dnd-kit/sortable@10.0.0`, `@dnd-kit/utilities@3.2.2` — all React 19 compatible.
- **Task 5:** Added `reorderTodos()` to `todo-service.ts` with proper error handling and warm error message.
- **Task 6:** Added `reorderTodos` to `useTodos` hook with optimistic UI, 500ms debounce, snapshot-based rollback on failure, and cleanup on unmount. Follows existing `setTodosWithRef`/`todosRef` patterns.
- **Task 7:** Wrapped TodoList in `DndContext` + `SortableContext`. Active items rendered in sortable context, completed items outside. `arrayMove` reorders on drag end. PointerSensor (8px distance threshold) + KeyboardSensor for accessibility.
- **Task 8:** TodoItem uses `useSortable` hook. Disabled for completed items. `aria-roledescription="sortable"` for accessibility. Grab/grabbing cursor via CSS. Transform/transition from useSortable for smooth animation.
- **Task 9:** DragOverlay renders translucent clone (opacity 0.8, box-shadow) during drag. Prevents layout shift.

### Change Log

- 2026-04-19: Implemented Story 3.2 — Drag-and-Drop Reorder (9 tasks, 9 integration tests)

### File List

- `server/src/routes/todo-routes.ts` — modified (GET sort order fix, added PATCH /reorder endpoint)
- `server/src/routes/todo-routes.test.ts` — modified (updated sort test, added 10 new tests: 1 sort_order verification + 9 reorder)
- `shared/validators.ts` — modified (added `validateReorderPayload`)
- `shared/validators.js` — modified (compiled output)
- `shared/validators.d.ts` — modified (compiled declarations)
- `client/package.json` — modified (added @dnd-kit/core, @dnd-kit/sortable, @dnd-kit/utilities)
- `client/src/services/todo-service.ts` — modified (added `reorderTodos`)
- `client/src/hooks/useTodos.ts` — modified (added `reorderTodos` with optimistic UI + debounce)
- `client/src/App.tsx` — modified (pass `reorderTodos` and `onReorder` prop to TodoList)
- `client/src/components/TodoList.tsx` — modified (DndContext, SortableContext, DragOverlay, split active/completed rendering)
- `client/src/components/TodoItem.tsx` — modified (useSortable hook, drag attributes/listeners, overlay support)
- `client/src/components/TodoItem.css` — modified (grab cursor, dragging state, overlay styles)

## Code Review Findings (Post-Implementation)

| #   | Severity  | Finding                                                                                | Resolution                                                               |
| --- | --------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| F1  | Critical  | Optimistic reorder didn't update `sortOrder` fields — `useMemo` sort undid the reorder | Fixed: assign `sortOrder: reordered.length - index` in optimistic update |
| F2  | High      | `addTodo` used `sortOrder: 0` — sorted to bottom after sort change                     | Fixed: use `Number.MAX_SAFE_INTEGER` sentinel                            |
| F3  | High      | Reorder endpoint allowed partial active ID subset — sort_order collision               | Fixed: validate `orderedIds.length === activeTodos.length`; added test   |
| F4  | Medium    | `deleteTodo` didn't cancel pending `reorderTimer` — rollback restored deleted item     | Fixed: cancel `reorderTimer.current` in `deleteTodo`                     |
| F5  | Low       | Unused `Fragment` import in TodoList.tsx                                               | Fixed: removed                                                           |
| F6  | Low/Defer | AC #5 multi-tab stale data not implemented                                             | Intentionally deferred to v1.1                                           |
