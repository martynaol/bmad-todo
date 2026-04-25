# Epic 2: Complete and Delete Todos

Users can mark tasks as done and remove tasks they no longer need. Completed items visually separate from active ones.

**FRs covered:** FR6, FR9, FR10, FR11, FR12, FR13, FR14
**NFRs addressed:** NFR7, NFR9, NFR10, NFR11
**UX-DRs addressed:** UX-DR5, UX-DR8, UX-DR10

---

## Story 2.1: Complete a Todo

As a user,
I want to mark a task as done,
So that I can track what I've accomplished.

**Acceptance Criteria:**

**Given** the user sees an active todo in the list
**When** the user swipes right on the item (mobile) or clicks the hover-revealed checkbox icon on the right side (desktop)
**Then** the todo is marked as completed with a check animation (micro-interaction)
**And** the completed todo visually moves to the bottom of the list, distinct from active items (e.g., strikethrough, muted color)
**And** the status change is persisted to the database
**And** `PATCH /api/todos/:id` endpoint updates the `completed` field and returns 200

**Given** a completed todo exists
**When** the user swipes right (mobile) or clicks the checkbox icon again (desktop)
**Then** the todo is toggled back to active and moves up into the active section

**Given** the user rapidly toggles a todo multiple times
**When** debounce/throttle is active
**Then** only the final state is persisted — no duplicate or conflicting requests

**Given** the API fails after optimistic UI toggle
**When** the error response is received
**Then** the todo reverts to its previous state and a calm inline error is shown

---

## Story 2.2: Delete a Todo

As a user,
I want to remove a task I no longer need,
So that my list stays clean and relevant.

**Acceptance Criteria:**

**Given** the user sees a todo in the list
**When** the user swipes left on the item (mobile) or clicks the hover-revealed trash icon on the left side (desktop)
**Then** the todo fades out gently (micro-interaction) and is removed from the list immediately
**And** the todo is permanently deleted from the database
**And** `DELETE /api/todos/:id` endpoint removes the todo and returns 200

**Given** the user deletes an already-deleted todo (e.g., stale tab)
**When** the API receives the delete request
**Then** it returns a safe, idempotent response (200 or 204) — no error

**Given** the user rapidly clicks delete on multiple items
**When** debounce/throttle is active
**Then** each delete is processed without duplicate requests or errors

**Given** the API fails after optimistic UI removal
**When** the error response is received
**Then** the todo reappears in its original position and a calm inline error is shown

**Given** concurrent requests modify the same todo (e.g., toggle + delete)
**When** both requests reach the server
**Then** state is not corrupted — last-write-wins applies cleanly

---

## Story 2.3: Active/Completed List Separation

As a user,
I want completed tasks to move to the bottom automatically,
So that my active tasks stay prominent and I'm not buried in done items.

**Acceptance Criteria:**

**Given** the todo list contains both active and completed items
**When** the list renders
**Then** active items appear at the top, sorted newest-first (by `created_at`)
**And** completed items sink to the bottom, visually distinct (muted styling, strikethrough)
**And** the separation is maintained after any toggle, create, or delete action

**Given** the majority of items are completed
**When** the user views the list
**Then** active items remain visually prominent — completed items do not bury them (NFR9)
