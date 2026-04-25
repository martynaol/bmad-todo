---
stepsCompleted:
  [
    "step-01-validate-prerequisites",
    "step-02-design-epics",
    "step-03-create-stories",
    "step-04-final-validation",
  ]
inputDocuments:
  - "_bmad-output/planning-artifacts/prd.md"
  - "_bmad-output/planning-artifacts/architecture.md"
  - "_bmad-output/planning-artifacts/ux-design-specification.md"
---

# bmad-todo - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for bmad-todo, decomposing the requirements from the PRD, UX Design, and Architecture into implementable stories.

## Requirements Inventory

### Functional Requirements

FR1: User can type a task description and submit to create a new todo
FR2: New todo appears immediately in the list without page refresh
FR3: Todo is persisted to the database and survives browser refresh
FR4: Todo stores creation timestamp in UTC
FR5: User sees their full list of todos on app load
FR6: Active and completed todos are visually distinguishable at a glance
FR7: Empty state shows a clear, inviting message when no todos exist
FR8: Loading state is displayed while data is being fetched
FR9: User can toggle a todo between active and completed
FR10: Status change is reflected instantly in the UI
FR11: Status change is persisted to the database
FR12: User can delete a todo
FR13: Deleted todo is removed from the UI immediately
FR14: Deleted todo is removed from the database

### NonFunctional Requirements

NFR1: Empty or whitespace-only todo descriptions are rejected with a clear validation message
NFR2: Todo description has a defined max length; input enforced client-side and validated server-side
NFR3: If the database is unreachable, the user sees a meaningful error — no silent data loss
NFR4: App handles stale data gracefully if open in multiple tabs (refresh or notify)
NFR5: If the user refreshes mid-action, the UI recovers to a consistent state
NFR6: Large todo lists (hundreds of items) remain performant and usable
NFR7: Rapid repeated actions are handled without duplicate requests or errors
NFR8: Double-submit on create is prevented — no accidental duplicate todos
NFR9: Completed todos do not visually bury active todos when the majority are done
NFR10: Concurrent requests to modify the same todo do not corrupt state
NFR11: Deleting an already-deleted todo returns a safe response (idempotent)
NFR12: Malformed or oversized API payloads are rejected with appropriate HTTP status codes
NFR13: API returns proper status codes: 200/201, 400, 404, 500
NFR14: Data model includes a user identifier for future multi-user auth
NFR15: API route structure can be scoped per-user later without breaking v1 contract
NFR16: Timestamps stored in UTC; display converts to local time

### Additional Requirements

- TypeScript strict mode enforced across entire codebase
- Shared validation rules (min/max length, whitespace rejection) as single source of truth consumed by both FE and BE — not duplicated
- Standardized error response contract: `{ error, statusCode }` shape used everywhere
- Optimistic UI with explicit rollback strategy: revert state + show toast on API failure
- Debounce/throttle pattern on client-side for rapid actions; server-side idempotency as safety net
- Last-write-wins concurrency model in v1 (no ETags or optimistic locking)
- Frontend sort/partition layer: active items by user-defined `sort_order`, completed items sink to bottom
- Drag-and-drop reordering (deferrable to v1.1)
- List rendering strategy decision needed (flat render vs virtual scrolling for hundreds of items)
- Gesture library consideration for swipe handling (affects bundle size)
- Playwright must support API mocking/interception for E2E tests
- `user_id` field required in data model from day one
- API route structure must be scopable per-user without breaking v1 contract
- ~8 architectural components: API layer, data layer, validation, UI components, state management, service layer, test infrastructure, E2E framework

### UX Design Requirements

UX-DR1: "WHAT TO DO?" title always visible — same position, same styling, in both empty and active states
UX-DR2: Input field with placeholder text "Write before you forget" positioned below title
UX-DR3: Input validation: 2–100 characters. Below 2: "Almost there — just need a couple more characters". Above 100: "That's quite a mouthful — try keeping it under 100 characters". Whitespace-only silently rejected.
UX-DR4: Todo text wraps naturally — no truncation, no ellipsis. Default text field width ~30 characters.
UX-DR5: Mobile: swipe right to complete, swipe left to delete. Desktop: hover reveals checkbox icon (right side) for complete, trash icon (left side) for delete.
UX-DR6: Drag-and-drop reordering for active items only (grab/hold cursor on hover, optimistic UI, debounced API save). Deferrable to v1.1.
UX-DR7: Bulk delete completed items: red trash icon visible only when 1+ completed items exist, tooltip "Remove completed items", confirmation prompt ("Delete N completed items?"), permanent database deletion.
UX-DR8: Completed items automatically sink to bottom of list; active items sorted newest-first (or by user-defined sort_order).
UX-DR9: Empty state: centered vertically, spacious layout, warm and inviting feel — not hollow.
UX-DR10: Micro-interactions: check animation on complete, gentle fade-out on delete, smooth input focus transitions, slide-in on new item creation.
UX-DR11: Color palette: light beige warmth, soft sage green for completion/success states, grounding dark accent for primary text. Red used only for the bulk-delete trash icon.
UX-DR12: Typography-driven identity: modern humanist sans-serif (Plus Jakarta Sans or Inter), generous sizing and spacing.
UX-DR13: Error messages displayed inline with calm styling — warm, conversational tone consistent with app palette. No aggressive alerts or red banners.
UX-DR14: Loading state displayed while data is being fetched; optimistic UI for all mutations with background persistence.

### FR Coverage Map

FR1: Epic 1 - Create a new todo via text input
FR2: Epic 1 - New todo appears immediately (optimistic UI)
FR3: Epic 1 - Todo persisted to database, survives refresh
FR4: Epic 1 - Todo stores creation timestamp in UTC
FR5: Epic 1 - Full list of todos visible on app load
FR6: Epic 2 - Active and completed todos visually distinguishable
FR7: Epic 1 - Empty state with inviting message
FR8: Epic 1 - Loading state during data fetch
FR9: Epic 2 - Toggle todo between active and completed
FR10: Epic 2 - Status change reflected instantly in UI
FR11: Epic 2 - Status change persisted to database
FR12: Epic 2 - User can delete a todo
FR13: Epic 2 - Deleted todo removed from UI immediately
FR14: Epic 2 - Deleted todo removed from database

## Epic List

### Epic 1: Create and View Todos

Users can add new tasks and see their full todo list. This is the foundational experience — type a task, see it appear, come back later and it's still there.
**FRs covered:** FR1, FR2, FR3, FR4, FR5, FR7, FR8
**NFRs addressed:** NFR1, NFR2, NFR3, NFR8, NFR12, NFR13, NFR14, NFR15, NFR16
**UX-DRs addressed:** UX-DR1, UX-DR2, UX-DR3, UX-DR4, UX-DR9, UX-DR11, UX-DR12, UX-DR13, UX-DR14

### Epic 2: Complete and Delete Todos

Users can mark tasks as done and remove tasks they no longer need. Completed items visually separate from active ones.
**FRs covered:** FR6, FR9, FR10, FR11, FR12, FR13, FR14
**NFRs addressed:** NFR7, NFR9, NFR10, NFR11
**UX-DRs addressed:** UX-DR5, UX-DR8, UX-DR10

### Epic 3: Manage and Organize Todos

Users can bulk-clear completed items and reorder their active list to match their priorities.
**FRs covered:** Extends FR6, FR9–FR14 with bulk operations and reorder
**NFRs addressed:** NFR4, NFR5, NFR6
**UX-DRs addressed:** UX-DR6, UX-DR7

---

## Epic Story Files

Detailed stories for each epic are maintained in separate files:

- [Epic 1: Create and View Todos](epics/epic-01-create-and-view-todos.md) — 4 stories
- [Epic 2: Complete and Delete Todos](epics/epic-02-complete-and-delete-todos.md) — 3 stories
- [Epic 3: Manage and Organize Todos](epics/epic-03-manage-and-organize-todos.md) — 3 stories
