---
stepsCompleted:
  [
    'step-01-detect-mode',
    'step-02-load-context',
    'step-03-risk-and-testability',
    'step-04-coverage-plan',
    'step-05-generate-output',
  ]
lastStep: 'step-05-generate-output'
lastSaved: '2026-04-25'
---

# Test Design: Epic 1 - Create and View Todos

**Date:** 2026-04-25
**Author:** martynaol
**Status:** Approved

---

## Executive Summary

**Scope:** Epic-level test design for Epic 1 — Project setup, todo API, app shell, create todo, and view todo list. This is the foundational experience — type a task, see it appear, come back later and it's still there.

**Risk Summary:**

- Total risks identified: 6
- High-priority risks (≥6): 1 (E1-R01 optimistic UI divergence)
- Critical categories: DATA, TECH, PERF

**Coverage Summary:**

- P0 scenarios: 12 (0 hours — all existing)
- P1 scenarios: 14 (0 hours — all existing)
- P2 scenarios: 9 (0 hours — all existing)
- **Total effort**: 0 hours (full coverage already in place)

---

## Not in Scope

| Item                              | Reasoning                                                                | Mitigation                                                                 |
| --------------------------------- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| **PATCH/DELETE endpoints**        | Belong to Epic 2 (Complete and Delete Todos)                             | Covered in Epic 2 test design                                              |
| **Reorder endpoint**              | Belongs to Epic 3 (Manage and Organize Todos)                            | Covered in Epic 3 test design                                              |
| **Bulk delete endpoint**          | Belongs to Epic 3                                                        | Covered in Epic 3 test design                                              |
| **Multi-tab data staleness**      | NFR4 deferred — no cross-tab sync required for Epic 1                    | Server is source of truth; refresh always fetches latest                   |
| **Drag-and-drop reorder**         | Explicitly deferred to Epic 3 / v1.1                                     | Sort by `sort_order DESC` is the only ordering in Epic 1                   |
| **Mobile swipe gestures**         | Belong to Epic 2 (UX-DR5)                                               | Desktop hover interactions not in Epic 1 scope either                      |

---

## Risk Assessment

### High-Priority Risks (Score ≥ 6)

| Risk ID | Category | Description                                                                                                                                                                  | P   | I   | Score | Mitigation                                                                                                                                                             | Owner  | Timeline |
| ------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --- | --- | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | -------- |
| E1-R01  | DATA     | Optimistic UI state diverges from server on API failure — user sees a todo that was never persisted. If user navigates away before rollback completes, mental model corrupted | 2   | 3   | **6** | Rollback on API failure + inline error message. E2E test `create-todo.spec.ts` verifies revert to 0 items and error display. API test confirms 500 response shape.     | DEV/QA | Sprint 1 |

### Medium-Priority Risks (Score 3–4)

| Risk ID | Category | Description                                                                                                                             | P   | I   | Score | Mitigation                                                                                                                     | Owner |
| ------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------- | --- | --- | ----- | ------------------------------------------------------------------------------------------------------------------------------ | ----- |
| E1-R02  | DATA     | Double-submit creates duplicate todos if debounce/throttle fails — input not properly disabled during submission                        | 2   | 2   | **4** | Input disabled during submission. E2E test tracks POST count and verifies exactly 1 request.                                   | QA    |
| E1-R03  | PERF     | Large list (200+ items) causes layout thrash or slow render — no virtual scrolling in v1                                                | 2   | 2   | **4** | E2E test seeds 200 items and verifies all render. Performance baseline established.                                            | QA    |
| E1-R04  | TECH     | Database unreachable on page load — user sees blank screen or no feedback                                                               | 1   | 3   | **3** | Error state UI with meaningful message. Two independent E2E tests verify error display (app-shell + view-todo-list).            | DEV   |
| E1-R05  | DATA     | Malformed or oversized payloads bypass validation — potential XSS or data corruption in stored titles                                   | 1   | 3   | **3** | Server-side validation with shared constants. API tests cover malformed JSON, oversized body, non-string title, missing field.  | DEV   |

### Low-Priority Risks (Score 1–2)

| Risk ID | Category | Description                                                                                                                          | P   | I   | Score | Action   |
| ------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------ | --- | --- | ----- | -------- |
| E1-R06  | TECH     | Client-server validation boundary mismatch — client allows input that server rejects, or vice versa (shared constants mitigate this) | 1   | 2   | **2** | Monitor  |

### Risk Category Legend

- **TECH**: Technical/Architecture (flaws, integration, scalability)
- **SEC**: Security (access controls, auth, data exposure)
- **PERF**: Performance (SLA violations, degradation, resource limits)
- **DATA**: Data Integrity (loss, corruption, inconsistency)
- **BUS**: Business Impact (UX harm, logic errors, revenue)
- **OPS**: Operations (deployment, config, monitoring)

---

## Entry Criteria

- [x] Express server running with TypeScript strict mode
- [x] SQLite database with `todos` table (id, title, completed, sort_order, user_id, created_at, updated_at)
- [x] `POST /api/todos` and `GET /api/todos` endpoints implemented
- [x] Shared validation constants (min: 2, max: 100, whitespace rejection) in `shared/`
- [x] Standardized error response shape `{ error, statusCode }` across all endpoints
- [x] React app shell with title, input, empty state, loading state, error state
- [x] Optimistic UI for todo creation with rollback on failure
- [x] Test environment provisioned and accessible (in-memory SQLite for Jest, DB helper for E2E)

## Exit Criteria

- [x] All P0 tests passing (100%) — 12/12 ✅
- [x] All P1 tests passing (≥95%) — 14/14 ✅
- [x] No open Sev-1/Sev-2 bugs against Epic 1 stories
- [x] High-risk mitigation (E1-R01 optimistic UI rollback) verified via tests
- [x] Jest line coverage ≥80% for Epic 1 routes — 93.82% lines ✅

---

## Test Coverage Plan

### P0 (Critical) — Run on every commit

**Criteria**: Blocks core journey + High risk (≥6) + No workaround

| ID          | Requirement                                                    | Test Level | Risk Link | Exists? | Notes                      |
| ----------- | -------------------------------------------------------------- | ---------- | --------- | ------- | -------------------------- |
| 1.1-API-001 | POST creates todo with valid title, returns 201                | API (Jest) | —         | ✅      | —                          |
| 1.1-API-002 | POST returns 400 for empty title                               | API (Jest) | E1-R05    | ✅      | —                          |
| 1.1-API-003 | POST returns 400 for whitespace-only title                     | API (Jest) | E1-R05    | ✅      | —                          |
| 1.1-API-004 | GET returns all todos sorted by sort_order desc                | API (Jest) | —         | ✅      | —                          |
| 1.1-API-005 | GET returns 200 with empty array when no todos                 | API (Jest) | —         | ✅      | —                          |
| 1.2-E2E-001 | "WHAT TO DO?" title displayed on load                          | E2E        | —         | ✅      | —                          |
| 1.2-E2E-002 | Empty state shown when no todos exist                          | E2E        | —         | ✅      | —                          |
| 1.3-E2E-001 | Create todo with valid input, displayed at top                 | E2E        | —         | ✅      | —                          |
| 1.3-E2E-002 | Reverts optimistic todo and shows error on API failure          | E2E        | E1-R01    | ✅      | Key risk mitigation        |
| 1.3-E2E-003 | Prevents duplicate submissions on rapid clicks                 | E2E        | E1-R02    | ✅      | Debounce/throttle verified |
| 1.4-E2E-001 | Displays all seeded todos on page load                         | E2E        | —         | ✅      | —                          |
| 1.4-E2E-002 | Todo persists through page refresh                             | E2E        | —         | ✅      | Data persistence           |

**Total P0**: 12 tests, **0 hours** (all existing)

### P1 (High) — Run on PR to main

**Criteria**: Important features + Medium risk (3–4) + Common workflows

| ID          | Requirement                                                    | Test Level | Risk Link | Exists? | Notes                          |
| ----------- | -------------------------------------------------------------- | ---------- | --------- | ------- | ------------------------------ |
| 1.1-API-006 | POST returns 400 for title below min length (1 char)           | API (Jest) | E1-R05    | ✅      | Boundary: `MIN_LENGTH - 1`     |
| 1.1-API-007 | POST returns 400 for title above max length (101 chars)        | API (Jest) | E1-R05    | ✅      | Boundary: `MAX_LENGTH + 1`     |
| 1.1-API-008 | POST returns 400 for missing title field                       | API (Jest) | E1-R05    | ✅      | —                              |
| 1.1-API-009 | POST returns 400 for non-string title                          | API (Jest) | E1-R05    | ✅      | Type coercion guard            |
| 1.1-API-010 | POST trims whitespace from title                               | API (Jest) | —         | ✅      | —                              |
| 1.1-API-011 | POST stores timestamps in UTC ISO 8601 format                  | API (Jest) | —         | ✅      | NFR16 verification             |
| 1.1-API-012 | POST assigns incrementing sort_order                           | API (Jest) | —         | ✅      | —                              |
| 1.1-API-013 | GET returns todos with correct camelCase shape                 | API (Jest) | —         | ✅      | No snake_case leak             |
| 1.1-API-014 | Error handling: 400 for oversized payload                      | API (Jest) | E1-R05    | ✅      | Body size limit                |
| 1.1-API-015 | Error handling: 400 for malformed JSON                         | API (Jest) | E1-R05    | ✅      | —                              |
| 1.1-API-016 | Error handling: 500 for server error (DB closed)               | API (Jest) | E1-R04    | ✅      | —                              |
| 1.2-E2E-003 | Input field with "Write before you forget" placeholder         | E2E        | —         | ✅      | UX-DR2                         |
| 1.2-E2E-004 | Loading state displayed while fetching data                    | E2E        | —         | ✅      | FR8                            |
| 1.2-E2E-005 | Error state when API unreachable                               | E2E        | E1-R04    | ✅      | NFR3                           |

**Total P1**: 14 tests, **0 hours** (all existing)

### P2 (Medium) — Run nightly

**Criteria**: Secondary features + Low risk (1–2) + Edge cases

| ID          | Requirement                                                    | Test Level | Risk Link | Exists? | Notes                    |
| ----------- | -------------------------------------------------------------- | ---------- | --------- | ------- | ------------------------ |
| 1.1-API-017 | GET returns sort_order desc regardless of created_at           | API (Jest) | —         | ✅      | Edge case: manual insert |
| 1.2-E2E-006 | Responsive at mobile viewport (375×667)                        | E2E        | —         | ✅      | —                        |
| 1.2-E2E-007 | Responsive at desktop viewport (1280×800)                      | E2E        | —         | ✅      | —                        |
| 1.2-E2E-008 | Passes accessibility checks (axe-core)                         | E2E        | —         | ✅      | a11y audit               |
| 1.3-E2E-004 | Clears input after successful submission                       | E2E        | —         | ✅      | —                        |
| 1.3-E2E-005 | Newest todo appears at top of list                             | E2E        | —         | ✅      | FR2                      |
| 1.3-E2E-006 | Silently rejects empty input                                   | E2E        | E1-R06    | ✅      | Client validation        |
| 1.3-E2E-007 | Silently rejects whitespace-only input                         | E2E        | E1-R06    | ✅      | Client validation        |
| 1.3-E2E-008 | Shows validation error for <2 chars                            | E2E        | E1-R06    | ✅      | UX-DR3 message           |
| 1.3-E2E-009 | Shows validation error for >100 chars                          | E2E        | E1-R06    | ✅      | UX-DR3 message           |
| 1.3-E2E-010 | Clears validation error when user starts typing                | E2E        | —         | ✅      | UX polish                |
| 1.3-E2E-011 | Todo survives page refresh (persistence)                       | E2E        | —         | ✅      | FR3 duplicate check      |
| 1.4-E2E-003 | Displays todos in newest-first order                           | E2E        | —         | ✅      | —                        |
| 1.4-E2E-004 | Long todo text wraps naturally without truncation              | E2E        | —         | ✅      | UX-DR4                   |
| 1.4-E2E-005 | Renders performantly with 200 items                            | E2E        | E1-R03    | ✅      | NFR6                     |
| 1.4-E2E-006 | Error state when API unreachable (view-specific)               | E2E        | E1-R04    | ✅      | NFR3                     |
| 1.4-E2E-007 | Persists through page refresh (view-specific)                  | E2E        | —         | ✅      | —                        |

**Total P2**: 17 tests, **0 hours** (all existing)

---

## Execution Order

### Smoke Tests (<2 min)

**Purpose**: Fast feedback, catch build-breaking issues

- [x] `GET /api/todos` returns 200 (30s)
- [x] App loads and renders "WHAT TO DO?" title (30s)
- [x] Create + display a todo (45s)

**Total**: 3 scenarios

### P0 Tests (<5 min)

**Purpose**: Critical path validation — create and view core flow

- [x] 1.1-API-001: POST creates todo, returns 201 (API)
- [x] 1.1-API-002: POST rejects empty title (API)
- [x] 1.1-API-003: POST rejects whitespace-only (API)
- [x] 1.1-API-004: GET returns sorted todos (API)
- [x] 1.1-API-005: GET returns empty array (API)
- [x] 1.2-E2E-001: Title displayed on load (E2E)
- [x] 1.2-E2E-002: Empty state shown (E2E)
- [x] 1.3-E2E-001: Create todo displayed at top (E2E)
- [x] 1.3-E2E-002: Optimistic rollback on failure (E2E)
- [x] 1.3-E2E-003: Duplicate submission prevention (E2E)
- [x] 1.4-E2E-001: All seeded todos displayed (E2E)
- [x] 1.4-E2E-002: Persistence through refresh (E2E)

**Total**: 12 scenarios

### P1 Tests (<10 min)

**Purpose**: Validation boundaries, error handling, API contract

- [x] 1.1-API-006 through 1.1-API-016: API validation + error handling (11 tests)
- [x] 1.2-E2E-003 through 1.2-E2E-005: UI states — placeholder, loading, error (3 tests)

**Total**: 14 scenarios

### P2 Tests (<15 min)

**Purpose**: UX polish, accessibility, edge cases, responsive

- [x] All 17 P2 scenarios covering a11y, responsive viewports, validation messages, text wrapping, performance

**Total**: 17 scenarios

---

## Requirements Traceability

| Requirement | Description                                             | Test IDs                                           | Status |
| ----------- | ------------------------------------------------------- | -------------------------------------------------- | ------ |
| FR1         | Create a new todo via text input                        | 1.1-API-001, 1.3-E2E-001                           | ✅     |
| FR2         | New todo appears immediately (optimistic UI)            | 1.3-E2E-001, 1.3-E2E-005                           | ✅     |
| FR3         | Todo persisted, survives refresh                        | 1.3-E2E-011, 1.4-E2E-002, 1.4-E2E-007             | ✅     |
| FR4         | Todo stores creation timestamp in UTC                   | 1.1-API-011                                        | ✅     |
| FR5         | Full list of todos visible on app load                  | 1.1-API-004, 1.4-E2E-001                           | ✅     |
| FR7         | Empty state with inviting message                       | 1.2-E2E-002                                        | ✅     |
| FR8         | Loading state during data fetch                         | 1.2-E2E-004                                        | ✅     |
| NFR1        | Whitespace-only rejected with clear message             | 1.1-API-003, 1.3-E2E-007                           | ✅     |
| NFR2        | Max length enforced client + server                     | 1.1-API-007, 1.3-E2E-009                           | ✅     |
| NFR3        | DB unreachable → meaningful error                       | 1.1-API-016, 1.2-E2E-005, 1.4-E2E-006             | ✅     |
| NFR8        | Double-submit prevention                                | 1.3-E2E-003                                        | ✅     |
| NFR12       | Malformed/oversized payloads rejected with proper codes | 1.1-API-014, 1.1-API-015                           | ✅     |
| NFR13       | Proper status codes (200/201, 400, 500)                 | 1.1-API-001 through 1.1-API-016                    | ✅     |
| NFR14       | Data model includes user_id                             | 1.1-API-013 (shape includes userId)                | ✅     |
| NFR16       | Timestamps stored in UTC                                | 1.1-API-011                                        | ✅     |
| UX-DR1      | "WHAT TO DO?" title always visible                      | 1.2-E2E-001                                        | ✅     |
| UX-DR2      | Input with "Write before you forget" placeholder        | 1.2-E2E-003                                        | ✅     |
| UX-DR3      | Validation messages (min/max length)                    | 1.3-E2E-008, 1.3-E2E-009                           | ✅     |
| UX-DR4      | Todo text wraps naturally, no truncation                | 1.4-E2E-004                                        | ✅     |
| UX-DR9      | Empty state centered, warm, inviting                    | 1.2-E2E-002                                        | ✅     |
| UX-DR13     | Error messages inline, calm styling                     | 1.3-E2E-002, 1.2-E2E-005                           | ✅     |
| UX-DR14     | Loading state + optimistic UI                           | 1.2-E2E-004, 1.3-E2E-001                           | ✅     |

---

## Coverage Metrics

### API Tests (Jest)

- **File**: `server/src/routes/todo-routes.test.ts`
- **Total tests**: 50 (all passing) — includes Epic 2 & 3 tests in same file
- **Epic 1 relevant tests (POST + GET + Error handling)**: 17
- **Line coverage**: 93.82%
- **Branch coverage**: 92.3%
- **Function coverage**: 100%
- **Uncovered lines**: 52, 111, 146, 155, 168 (catch blocks for unexpected DB errors in PATCH/DELETE — Epic 2/3 scope)

### E2E Tests (Playwright)

- **Epic 1 spec files**: 3 (`app-shell.spec.ts`, `create-todo.spec.ts`, `view-todo-list.spec.ts`)
- **Total E2E tests for Epic 1**: 25
- **Page Object**: `todo-page.ts` (single POM, lean and focused)
- **Test data**: DB helper (`e2e/helpers/db.ts`) with `clearTodos`, `seedTodos`, `seedTodoWithTitle`

### Summary

| Level      | Files | Tests | Coverage         |
| ---------- | ----- | ----- | ---------------- |
| API (Jest) | 1     | 17    | 93.82% lines     |
| E2E        | 3     | 25    | All ACs covered  |
| **Total**  | **4** | **42**| **Full coverage**|

---

## Gaps & Recommendations

### No Gaps Found

All functional requirements (FR1–FR8), non-functional requirements (NFR1–NFR3, NFR8, NFR12–NFR16), and UX design requirements (UX-DR1–DR4, DR9, DR13–DR14) scoped to Epic 1 have corresponding test coverage at both API and E2E levels.

### Recommendations (Future Sprints)

| # | Recommendation                                                              | Priority | Effort |
| - | --------------------------------------------------------------------------- | -------- | ------ |
| 1 | Add contract test (Pact) for `POST /api/todos` and `GET /api/todos`         | P2       | ~2h    |
| 2 | Add performance benchmark for POST endpoint under concurrent load (k6)      | P2       | ~3h    |
| 3 | Consider visual regression test for empty state and loaded state (Playwright screenshot) | P3 | ~1h |

---

## Gate Decision

**PASS** ✅

- All P0 tests passing: 12/12
- All P1 tests passing: 14/14
- All P2 tests passing: 17/17
- Jest line coverage: 93.82% (threshold: ≥80%)
- Zero open defects against Epic 1
- High-risk mitigation (E1-R01) verified via E2E test
- All functional, non-functional, and UX requirements traced to tests
