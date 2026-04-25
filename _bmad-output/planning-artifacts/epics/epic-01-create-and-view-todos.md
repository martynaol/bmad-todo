# Epic 1: Create and View Todos

Users can add new tasks and see their full todo list. This is the foundational experience — type a task, see it appear, come back later and it's still there.

**FRs covered:** FR1, FR2, FR3, FR4, FR5, FR7, FR8
**NFRs addressed:** NFR1, NFR2, NFR3, NFR8, NFR12, NFR13, NFR14, NFR15, NFR16
**UX-DRs addressed:** UX-DR1, UX-DR2, UX-DR3, UX-DR4, UX-DR9, UX-DR11, UX-DR12, UX-DR13, UX-DR14

---

## Story 1.1: Project Setup and Todo API

As a developer,
I want a working backend with a todo data model and CRUD API endpoints,
So that the application has a foundation to build features on.

**Acceptance Criteria:**

**Given** the project is initialized
**When** the backend starts
**Then** it runs with TypeScript strict mode, Express, and a database (SQLite or Postgres)
**And** a `todos` table exists with fields: `id`, `title`, `completed`, `sort_order`, `user_id`, `created_at` (UTC), `updated_at` (UTC)
**And** `user_id` defaults to a placeholder value for v1 single-user mode
**And** shared validation constants exist (min: 2, max: 100 chars, whitespace rejection) consumed by both FE and BE
**And** a standardized error response shape `{ error, statusCode }` is used across all endpoints
**And** `POST /api/todos` creates a todo and returns 201
**And** `GET /api/todos` returns all todos sorted by `created_at` desc
**And** malformed or oversized payloads return 400 with a clear error message
**And** server errors return 500

---

## Story 1.2: App Shell and Design System Foundation

As a user,
I want to see a clean, welcoming app interface,
So that I feel invited to start adding tasks.

**Acceptance Criteria:**

**Given** the user opens the app
**When** the page loads
**Then** the "WHAT TO DO?" title is displayed prominently — same position, same styling, always visible
**And** the app uses the beige-green-dark color palette (light beige background, sage green for success, dark accent for text)
**And** typography uses a modern humanist sans-serif (Plus Jakarta Sans or Inter) with generous sizing and spacing
**And** when no todos exist, the empty state is centered vertically with a warm, inviting feel
**And** a loading state is displayed while data is being fetched
**And** the layout is responsive across desktop and mobile

---

## Story 1.3: Create a Todo

As a user,
I want to type a task and submit it,
So that I can capture what I need to do before I forget.

**Acceptance Criteria:**

**Given** the user sees the input field with placeholder "Write before you forget"
**When** the user types a valid description (2–100 characters) and submits (Enter or tap submit)
**Then** the new todo appears immediately at the top of the list without page refresh (optimistic UI)
**And** the todo is persisted to the database with a UTC timestamp
**And** the item slides in smoothly (micro-interaction)
**And** the input field is cleared after successful submission

**Given** the user submits an empty or whitespace-only input
**When** the submit action fires
**Then** the submission is silently rejected — input is not accepted

**Given** the user types fewer than 2 characters and submits
**When** validation runs
**Then** an inline error displays: "Almost there — just need a couple more characters" in calm styling

**Given** the user types more than 100 characters
**When** validation runs
**Then** an inline error displays: "That's quite a mouthful — try keeping it under 100 characters" in calm styling

**Given** the user rapidly clicks submit multiple times
**When** debounce/throttle is active
**Then** only one todo is created — no duplicate submissions

**Given** the API fails after optimistic UI update
**When** the error response is received
**Then** the optimistic todo is reverted from the list and an inline error message is shown in calm, conversational tone

---

## Story 1.4: View Todo List

As a user,
I want to see all my todos when I open the app,
So that I know what I need to work on.

**Acceptance Criteria:**

**Given** the user opens the app and todos exist in the database
**When** the page loads
**Then** all todos are displayed in a list below the input field, newest first
**And** todo text wraps naturally — no truncation, no ellipsis
**And** the list remains performant with hundreds of items

**Given** the database is unreachable
**When** the fetch fails
**Then** a meaningful error message is displayed in calm, conversational tone — no silent failure

**Given** the user refreshes the browser after creating todos
**When** the page reloads
**Then** all previously created todos are still visible (persisted data)
