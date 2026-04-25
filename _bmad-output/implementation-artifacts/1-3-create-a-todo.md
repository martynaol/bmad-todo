# Story 1.3: Create a Todo

Status: done

## Story

As a user,
I want to type a task and submit it,
so that I can capture what I need to do before I forget.

## Acceptance Criteria

1. **Given** the user sees the input field with placeholder "Write before you forget" **When** the user types a valid description (2–100 characters) and submits (Enter or tap submit) **Then** the new todo appears immediately at the top of the list without page refresh (optimistic UI) **And** the todo is persisted to the database with a UTC timestamp **And** the item slides in smoothly (micro-interaction) **And** the input field is cleared after successful submission

2. **Given** the user submits an empty or whitespace-only input **When** the submit action fires **Then** the submission is silently rejected — input is not accepted

3. **Given** the user types fewer than 2 characters and submits **When** validation runs **Then** an inline error displays: "Almost there — just need a couple more characters" in calm styling

4. **Given** the user types more than 100 characters **When** validation runs **Then** an inline error displays: "That's quite a mouthful — try keeping it under 100 characters" in calm styling

5. **Given** the user rapidly clicks submit multiple times **When** debounce/throttle is active **Then** only one todo is created — no duplicate submissions

6. **Given** the API fails after optimistic UI update **When** the error response is received **Then** the optimistic todo is reverted from the list and an inline error message is shown in calm, conversational tone

## Tasks / Subtasks

- [x] Task 1: Add `createTodo` to API service layer (AC: #1, #6)
  - [x] Add `createTodo(title: string): Promise<Todo>` to `client/src/services/todo-service.ts`
  - [x] POST to `/api/todos` with `{ title }` body, parse JSON response as `Todo`
  - [x] Throw on non-2xx responses — extract error message from `{ error, statusCode }` body

- [x] Task 2: Extend `useTodos` hook with create + optimistic UI (AC: #1, #5, #6)
  - [x] Add `addTodo(title: string): Promise<void>` to `UseTodosResult`
  - [x] Implement optimistic insert: generate a temporary `Todo` (negative id, title, `completed: false`, current ISO timestamp) and prepend to `todos` state immediately
  - [x] Call `createTodo` service; on success, replace the optimistic item with the real server response
  - [x] On API failure: remove the optimistic item from `todos` and set an `error` message (calm, conversational tone)
  - [x] Add `submitting` boolean state to prevent duplicate submissions (AC: #5)
  - [x] Guard `addTodo` with `submitting` flag — reject calls while a create is in-flight

- [x] Task 3: Wire `TodoInput` for real submission with validation (AC: #1, #2, #3, #4)
  - [x] Convert `TodoInput` from read-only to interactive — remove `readOnly` attribute
  - [x] Add local state: `value` (string), `validationError` (string | null)
  - [x] Accept props: `onSubmit: (title: string) => void`, `disabled: boolean`
  - [x] On submit (Enter key or form submit):
    - Trim input value
    - If empty/whitespace-only → silently reject (do nothing, no error shown)
    - If < 2 chars → set validation error: "Almost there — just need a couple more characters"
    - If > 100 chars → set validation error: "That's quite a mouthful — try keeping it under 100 characters"
    - If valid → call `onSubmit(trimmedValue)`, clear input, clear validation error
  - [x] Use constants from `shared/constants.ts` (`TODO_TITLE_MIN_LENGTH`, `TODO_TITLE_MAX_LENGTH`) for validation thresholds — do NOT hardcode magic numbers
  - [x] Display inline validation error below input field when present, using `--color-error` (muted terracotta) with calm styling
  - [x] Clear validation error when user starts typing again

- [x] Task 4: Create `TodoItem` component for displaying a single todo (AC: #1)
  - [x] Create `client/src/components/TodoItem.tsx` — renders a single todo (title text only for this story, no actions)
  - [x] Create `client/src/components/TodoItem.css` with appropriate styling
  - [x] Text wraps naturally — no truncation, no ellipsis
  - [x] Add `data-testid="todo-item"` for E2E targetability

- [x] Task 5: Create `TodoList` component for displaying all todos (AC: #1)
  - [x] Create `client/src/components/TodoList.tsx` — receives `todos: Todo[]`, maps over items rendering `TodoItem` for each
  - [x] Create `client/src/components/TodoList.css`
  - [x] List displays newest first (already sorted by API response — `created_at DESC`)

- [x] Task 6: Add slide-in animation for new items (AC: #1)
  - [x] Add CSS animation (keyframe or transition) on `TodoItem` entry — smooth slide-in from top or fade-in
  - [x] Keep animation subtle and fast (`--transition-normal`: 250ms)

- [x] Task 7: Wire everything in `App.tsx` (AC: all)
  - [x] Pass `addTodo` and `submitting` from `useTodos` to `TodoInput` via props
  - [x] Render `TodoList` when `todos.length > 0` (replaces empty state)
  - [x] Display inline error from `useTodos` error state for API failures

- [x] Task 8: E2E tests for create-a-todo (AC: all)
  - [x] Extend `e2e/pages/todo-page.ts` with: `todoItems` locator, `validationError` locator, and `submitTodo(title: string)` action method
  - [x] Create `e2e/tests/create-todo.spec.ts`:
    - Happy path: type valid title, submit, todo appears in list at top
    - Input cleared after successful submission
    - Empty/whitespace input silently rejected (no todo created, no error)
    - Short input (1 char) shows "Almost there" validation error
    - Long input (101+ chars) shows "That's quite a mouthful" validation error
    - Validation error clears when user types
    - API failure: optimistic item reverted, error message shown (use `page.route` to mock 500 response)
    - Double-submit prevention: rapid clicks create only one todo
    - Persisted: after creating a todo and refreshing the page, the todo is still visible

## Dev Notes

### Existing Code to Modify (Do NOT Recreate)

The following files already exist from Story 1.2 and MUST be extended, not recreated:

- `client/src/services/todo-service.ts` — add `createTodo()` alongside existing `fetchTodos()`
- `client/src/hooks/useTodos.ts` — extend with `addTodo`, `submitting` state
- `client/src/components/TodoInput.tsx` — convert from read-only placeholder to interactive form
- `client/src/components/TodoInput.css` — extend with validation error styles
- `client/src/App.tsx` — wire new components and props
- `client/src/App.css` — extend if needed for todo list area
- `e2e/pages/todo-page.ts` — extend POM with new locators/actions

### New Files to Create

- `client/src/components/TodoItem.tsx` + `TodoItem.css`
- `client/src/components/TodoList.tsx` + `TodoList.css`
- `e2e/tests/create-todo.spec.ts`

### Architecture Constraints

- **Frontend:** React functional components, hooks only — NO class components
- **TypeScript strict mode** — no `any` type anywhere
- **Shared validation constants:** Import `TODO_TITLE_MIN_LENGTH` (2), `TODO_TITLE_MAX_LENGTH` (100) from `shared/constants.ts` via the Vite alias `shared` (already configured in `vite.config.ts`)
- **Shared validators:** You MAY use `validateTodoTitle()` from `shared/validators.ts` for client-side validation, but note its error messages are generic. The UX-specified messages ("Almost there…", "That's quite a mouthful…") are user-facing and must be used in the UI — either map from the validator output or validate directly with constants
- **API error response shape:** Server returns `{ error: string, statusCode: number }` on failure
- **CSS naming:** BEM convention (e.g., `.todo-item`, `.todo-item__title`)
- **File naming:** kebab-case for all files

### API Endpoint — POST /api/todos

Already implemented in `server/src/routes/todo-routes.ts`:

```
POST /api/todos
Content-Type: application/json
Body: { "title": "My task" }

Success: 201 { id, title, completed, sortOrder, userId, createdAt, updatedAt }
Validation fail: 400 { error: "...", statusCode: 400 }
Server error: 500 { error: "...", statusCode: 500 }
```

- Server trims whitespace from title before saving
- Server validates using `shared/validators.ts` — same rules as client
- `user_id` defaults to `"default-user"`
- `completed` defaults to `false` (0)
- `sort_order` auto-increments
- Timestamps are ISO 8601 UTC strings

### Optimistic UI Strategy

From the architecture document, the optimistic UI pattern is:

1. **Immediately prepend** a temporary todo to the state (use a negative/temp id to distinguish from server-assigned ids)
2. **Fire API call** in background
3. **On success:** Replace temp todo with real server response (matching by temp id)
4. **On failure:** Remove temp todo from state + show calm error message (e.g., "We couldn't save that one — give it another try?")
5. **During submission:** Disable the input/submit to prevent duplicate requests (use `submitting` boolean)

### Debounce/Throttle Strategy

For duplicate submission prevention, use a simple `submitting` boolean guard in the hook rather than a debounce library. The flow:

- Set `submitting = true` before API call
- Set `submitting = false` after success or failure
- Pass `submitting` to `TodoInput` as `disabled` prop to disable the input during submission
- This is simpler and more reliable than time-based debounce for form submission

### Client-Side Validation UX Messages

These are specified in the UX design and MUST be used exactly:

| Condition             | Message                                                         |
| --------------------- | --------------------------------------------------------------- |
| Empty/whitespace-only | Silently reject (no error shown)                                |
| Fewer than 2 chars    | "Almost there — just need a couple more characters"             |
| More than 100 chars   | "That's quite a mouthful — try keeping it under 100 characters" |

Error styling: Use `--color-error` (#C4756E, muted terracotta) — NOT `--color-danger` (red). Error text should be calm, not alarming. Consider slightly smaller font size, italic, with gentle spacing.

### Design Token Quick-Reference

| Token                  | Value        | Usage                       |
| ---------------------- | ------------ | --------------------------- |
| `--color-error`        | `#C4756E`    | Validation error text       |
| `--color-surface`      | `#FAFAF7`    | Input background            |
| `--color-text-primary` | `#2D2D2D`    | Todo item text              |
| `--color-accent`       | `#5B7F5B`    | Input focus border          |
| `--transition-normal`  | `250ms ease` | Slide-in animation duration |
| `--border-radius-lg`   | `12px`       | Input border radius         |
| `--font-size-lg`       | `18px`       | Input font size             |

### TodoInput Current State (from Story 1.2)

The input is currently **read-only** and purely visual:

```tsx
export function TodoInput() {
  return (
    <div className="todo-input">
      <input
        className="todo-input__field"
        type="text"
        placeholder="Write before you forget"
        aria-label="New todo"
        readOnly
      />
    </div>
  );
}
```

You need to:

1. Remove `readOnly`
2. Add local state for `value` and `validationError`
3. Accept `onSubmit` and `disabled` props
4. Handle form submission (wrap in `<form>` for Enter key support)
5. Add inline validation error display below the input

### useTodos Hook Current State (from Story 1.2)

```typescript
interface UseTodosResult {
  todos: Todo[];
  loading: boolean;
  error: string | null;
}
```

Extend to:

```typescript
interface UseTodosResult {
  todos: Todo[];
  loading: boolean;
  error: string | null;
  addTodo: (title: string) => Promise<void>;
  submitting: boolean;
}
```

### Todo Type (Already Defined)

Client type at `client/src/types/todo.ts`:

```typescript
interface Todo {
  id: number;
  title: string;
  completed: boolean;
  sortOrder: number;
  userId: string;
  createdAt: string;
  updatedAt: string;
}
```

### E2E Test Infrastructure

- Playwright config: `e2e/playwright.config.ts`
- Base URL: `http://localhost:5110` (Vite dev server, proxies `/api` to port 3001)
- POM pattern: page objects in `e2e/pages/`, specs in `e2e/tests/`
- `@axe-core/playwright` available for accessibility checks
- Use `page.route('**/api/todos', ...)` to intercept API calls for error testing

### Project Structure After This Story

```
client/src/
├── App.tsx                    # MODIFIED — wires TodoInput + TodoList
├── App.css                    # MODIFIED — may need list area styling
├── components/
│   ├── Header.tsx             # Unchanged
│   ├── Header.css             # Unchanged
│   ├── TodoInput.tsx          # MODIFIED — interactive form with validation
│   ├── TodoInput.css          # MODIFIED — validation error styles
│   ├── TodoItem.tsx           # NEW — single todo display
│   ├── TodoItem.css           # NEW
│   ├── TodoList.tsx           # NEW — todo list container
│   ├── TodoList.css           # NEW
│   ├── EmptyState.tsx         # Unchanged
│   ├── EmptyState.css         # Unchanged
│   ├── LoadingState.tsx       # Unchanged
│   ├── LoadingState.css       # Unchanged
│   ├── ErrorState.tsx         # Unchanged
│   └── ErrorState.css         # Unchanged
├── hooks/
│   └── useTodos.ts            # MODIFIED — addTodo, submitting, optimistic UI
├── services/
│   └── todo-service.ts        # MODIFIED — createTodo function
├── types/
│   └── todo.ts                # Unchanged
└── styles/
    ├── variables.css           # Unchanged
    └── global.css              # Unchanged

e2e/
├── pages/
│   └── todo-page.ts           # MODIFIED — new locators and actions
└── tests/
    ├── app-shell.spec.ts      # Unchanged — existing tests must still pass
    └── create-todo.spec.ts    # NEW — all AC coverage
```

### Key Guardrails

- **Do NOT modify server code** — the POST endpoint already works correctly
- **Do NOT break existing E2E tests** — `app-shell.spec.ts` must continue to pass
- **Do NOT add swipe gestures, hover icons, checkbox, or delete functionality** — those are later stories
- **Do NOT implement drag-and-drop** — that's Epic 3
- **Do NOT add any state management library** — React useState/useEffect is sufficient
- **TodoItem displays title text only** — no action buttons, no checkbox, no completion state UI. Those come in Epic 2
- **Validation errors are inline below the input** — not toast/modal/alert

### References

- [Source: _bmad-output/planning-artifacts/epics/epic-01-create-and-view-todos.md#Story 1.3]
- [Source: _bmad-output/planning-artifacts/prd.md#Create Todo]
- [Source: _bmad-output/planning-artifacts/architecture.md#Cross-Cutting Concerns]
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#Input Validation]
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#Critical Success Moments]
- [Source: _bmad-output/implementation-artifacts/1-2-app-shell-and-design-system-foundation.md — previous story]
- [Source: project-context.md — AI agent rules]

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6 (GitHub Copilot)

### Debug Log References

- Fixed Vite module resolution: `shared/constants.js` (CJS) was loaded instead of `shared/constants.ts` (ESM). Added `extensions: ['.ts', '.tsx', '.js', '.jsx', '.json']` to `vite.config.ts` resolve config.
- Added E2E test isolation: created `e2e/global-setup.ts` and `e2e/helpers/db.ts` to clear todos table before test runs. Added `beforeEach` DB cleanup in `create-todo.spec.ts`.
- Fixed duplicate submission E2E test: used mocked slow API response (1000ms delay) to keep `submitting` state active during rapid Enter presses.

### Completion Notes List

- All 6 acceptance criteria satisfied and covered by E2E tests
- 13 server unit tests pass (no regressions)
- 19 E2E tests pass (8 app-shell + 11 create-todo)
- Optimistic UI with rollback on API failure implemented
- Client-side validation with UX-specified messages
- Slide-in animation via CSS `@keyframes` on TodoItem
- Duplicate submission prevention via `submitting` boolean guard + disabled input
- Shared constants imported from `shared/constants.ts` (no magic numbers)

### Change Log

- 2026-04-13: Story 1.3 implementation complete — create todo with optimistic UI, validation, and E2E tests

### File List

**Modified:**

- client/src/App.tsx
- client/src/components/TodoInput.tsx
- client/src/components/TodoInput.css
- client/src/hooks/useTodos.ts
- client/src/services/todo-service.ts
- client/vite.config.ts
- e2e/pages/todo-page.ts
- e2e/playwright.config.ts

**Created:**

- client/src/components/TodoItem.tsx
- client/src/components/TodoItem.css
- client/src/components/TodoList.tsx
- client/src/components/TodoList.css
- e2e/tests/create-todo.spec.ts
- e2e/global-setup.ts
- e2e/helpers/db.ts
