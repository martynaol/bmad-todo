# Epic 3: Manage and Organize Todos

Users can bulk-clear completed items and reorder their active list to match their priorities.

**FRs covered:** Extends FR6, FR9–FR14 with bulk operations and reorder
**NFRs addressed:** NFR4, NFR5, NFR6
**UX-DRs addressed:** UX-DR6, UX-DR7

---

## Story 3.1: Bulk Delete Completed Todos

As a user,
I want to clear all completed tasks at once,
So that I can clean up my list and feel a sense of closure.

**Acceptance Criteria:**

**Given** the todo list contains 1 or more completed items
**When** the list renders
**Then** a red trash icon button appears with tooltip "Remove completed items"

**Given** the user clicks the red trash icon
**When** the confirmation prompt appears
**Then** it displays "Delete N completed items?" (where N is the actual count)
**And** the prompt uses a lightweight inline expand or bottom sheet on mobile — no heavy modals

**Given** the user confirms the bulk delete
**When** the action executes
**Then** all completed items are permanently deleted from the database
**And** the items fade out from the UI
**And** `DELETE /api/todos/completed` (or equivalent batch endpoint) removes all completed todos and returns 200

**Given** the user cancels the confirmation
**When** they dismiss the prompt
**Then** no items are deleted and the list remains unchanged

**Given** no completed items exist
**When** the list renders
**Then** the red trash icon is not visible

---

## Story 3.2: Drag-and-Drop Reorder (v1.1 Deferrable)

As a user,
I want to drag and drop my active tasks to reorder them,
So that I can prioritize my list the way I want.

**Acceptance Criteria:**

**Given** the user hovers over an active todo item
**When** the cursor is over the draggable area
**Then** the cursor changes to grab/hold

**Given** the user picks up an active todo item
**When** they drag it to a new position among active items
**Then** the item drops into the new position with smooth animation (optimistic UI)
**And** the `sort_order` values are updated for affected items
**And** the API save is debounced on drop (`PATCH /api/todos/reorder` or equivalent)

**Given** a completed todo exists
**When** the user attempts to drag it
**Then** the item is not draggable — completed items stay at the bottom

**Given** the API fails after optimistic reorder
**When** the error response is received
**Then** the list reverts to the previous order and a calm inline error is shown

**Given** the user opens the app in multiple tabs
**When** stale data is detected
**Then** the app handles it gracefully — refresh or notify (NFR4)

**Note:** This story is deferrable to v1.1 if implementation friction arises. The core experience works without it.

---

## Story 3.3: Performance and Resilience

As a user,
I want the app to stay fast and recover gracefully,
So that I can trust it with a large or busy task list.

**Acceptance Criteria:**

**Given** the todo list contains hundreds of items
**When** the list renders
**Then** scrolling and interactions remain smooth and responsive (NFR6)

**Given** the user refreshes mid-action (e.g., during a toggle or delete)
**When** the page reloads
**Then** the UI recovers to a consistent state — no orphaned or corrupted items (NFR5)

**Given** the app is open in multiple tabs
**When** data is modified in one tab
**Then** the other tab handles stale data gracefully — refresh or notify (NFR4)
