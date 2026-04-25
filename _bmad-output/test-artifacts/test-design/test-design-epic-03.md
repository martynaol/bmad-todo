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
lastSaved: '2026-04-20'
---

# Test Design: Epic 3 - Manage and Organize Todos

**Date:** 2026-04-20
**Author:** martynaol
**Status:** Approved

---

## Executive Summary

**Scope:** Epic-level test design for Epic 3 — Bulk delete completed items, drag-and-drop reorder, and performance/resilience hardening.

**Risk Summary:**

- Total risks identified: 8
- High-priority risks (≥6): 3 (E3-R01 data race, E3-R02 optimistic rollback, E3-R03 large-list perf)
- Critical categories: DATA, TECH, PERF

**Coverage Summary:**

- P0 scenarios: 8 (0 hours — all existing)
- P1 scenarios: 15 (~4–6 hours, 3 new)
- P2 scenarios: 12 (~6–10 hours, 8 new)
- **Total effort**: ~10–16 hours (~2–3 days for new tests only)

---

## Not in Scope

| Item                                     | Reasoning                                                               | Mitigation                                                                                                |
| ---------------------------------------- | ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| **Drag-and-drop E2E**                    | Explicitly scoped out in Story 3.2 constraints                          | Server-side reorder endpoint fully tested via Jest (10 tests). P2 E2E tests recommended for future sprint |
| **`beforeunload` flush tests**           | Decided to accept debounce loss on refresh (300ms window) per Story 3.3 | Server is always source of truth; documented design decision                                              |
| **Mobile swipe gesture for bulk delete** | No swipe interaction defined for bulk delete (button-only)              | Button interaction fully covered via E2E                                                                  |

---

## Risk Assessment

### High-Priority Risks (Score ≥ 6)

| Risk ID | Category | Description                                                                                                                                                                                       | P   | I   | Score | Mitigation                                                                                                                                                      | Owner  | Timeline |
| ------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --- | --- | ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | -------- |
| E3-R01  | DATA     | Bulk delete races with individual toggle — user toggles item to "active" during debounce window, then bulk-deletes "completed" → toggled item may be deleted or survive depending on server state | 2   | 3   | **6** | Server-side `WHERE completed = 1` is atomic and authoritative. Add API test for concurrent toggle + bulk-delete. Existing E2E verifies active items survive.    | DEV/QA | Sprint 3 |
| E3-R02  | TECH     | Drag-and-drop optimistic reorder fails silently after multiple rapid drags — rollback may not restore exact prior order if snapshot is stale                                                      | 2   | 3   | **6** | Snapshot-before-drag pattern implemented in `useTodos`. No E2E coverage for rollback (skipped per scope). Add API-level concurrent reorder test.                | DEV    | Sprint 3 |
| E3-R03  | PERF     | Large list (200+ items) with drag-enabled causes layout thrash — `content-visibility: auto` may miscalculate scroll positions with variable-height items                                          | 3   | 2   | **6** | `React.memo`, CSS containment, animation gating implemented. Existing perf test covers toggle on 200 items. Add E2E benchmark for initial render of large list. | QA     | Sprint 3 |

### Medium-Priority Risks (Score 3–4)

| Risk ID | Category | Description                                                                                                                              | P   | I   | Score | Mitigation                                                                                                            | Owner |
| ------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------- | --- | --- | ----- | --------------------------------------------------------------------------------------------------------------------- | ----- |
| E3-R04  | DATA     | Multi-tab stale data after bulk delete — Tab B still shows completed items deleted in Tab A, user may re-complete ghost items            | 2   | 2   | **4** | `visibilitychange` refetch implemented. Add E2E multi-tab scenario at P2.                                             | QA    |
| E3-R05  | BUS      | Bulk delete confirmation shows wrong count if toggle debounce is pending — count derived from local state which may be ahead of server   | 2   | 2   | **4** | Count derived from React state (optimistic). Add E2E test: toggle + immediate bulk delete shows correct prompt count. | QA    |
| E3-R06  | TECH     | Reorder with partial active todo set — client sends incomplete `orderedIds` → server correctly rejects 400 but user sees confusing error | 1   | 3   | **3** | Server validates all active IDs present. Existing API test covers this case.                                          | DEV   |

### Low-Priority Risks (Score 1–2)

| Risk ID | Category | Description                                                                                                                          | P   | I   | Score | Action   |
| ------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------ | --- | --- | ----- | -------- |
| E3-R07  | OPS      | Database composite index not created on existing installations — `IF NOT EXISTS` handles this but no explicit migration verification | 1   | 2   | **2** | Monitor  |
| E3-R08  | BUS      | Fade-out animation on bulk delete may confuse screen reader users — `aria-live` region may announce removal but timing may overlap   | 1   | 1   | **1** | Document |

### Risk Category Legend

- **TECH**: Technical/Architecture (flaws, integration, scalability)
- **SEC**: Security (access controls, auth, data exposure)
- **PERF**: Performance (SLA violations, degradation, resource limits)
- **DATA**: Data Integrity (loss, corruption, inconsistency)
- **BUS**: Business Impact (UX harm, logic errors, revenue)
- **OPS**: Operations (deployment, config, monitoring)

---

## Entry Criteria

- [x] Epic 1 and Epic 2 stories implemented and passing
- [x] `DELETE /api/todos/completed` endpoint implemented
- [x] `PATCH /api/todos/reorder` endpoint implemented
- [x] `@dnd-kit` installed and integrated
- [x] Performance optimizations (React.memo, CSS containment, animation gating) applied
- [x] `visibilitychange` refetch implemented
- [x] Test environment provisioned and accessible
- [x] Test data factories ready (DB helper in `e2e/helpers/db.ts`)

## Exit Criteria

- [x] All P0 tests passing (100%) — 8/8 ✅
- [x] All P1 tests passing (≥95%) — 15/15 ✅
- [x] No open Sev-1/Sev-2 bugs against Epic 3 stories
- [x] High-risk mitigations (E3-R01, E3-R02, E3-R03) verified via tests
- [x] Jest line coverage ≥80% for Epic 3 routes — 93.82% lines

---

## Test Coverage Plan

### P0 (Critical) — Run on every commit

**Criteria**: Blocks core journey + High risk (≥6) + No workaround

| ID          | Requirement                                               | Test Level | Risk Link | Exists? | Notes |
| ----------- | --------------------------------------------------------- | ---------- | --------- | ------- | ----- |
| 3.1-API-001 | Delete all completed todos, return correct `deletedCount` | API (Jest) | E3-R01    | ✅      | —     |
| 3.1-API-003 | Active todos not deleted by bulk delete                   | API (Jest) | E3-R01    | ✅      | —     |
| 3.1-E2E-001 | Bulk delete button visible when completed items exist     | E2E        | —         | ✅      | —     |
| 3.1-E2E-003 | Confirmation prompt shows correct count                   | E2E        | E3-R05    | ✅      | —     |
| 3.1-E2E-004 | Confirming deletes all completed from UI                  | E2E        | —         | ✅      | —     |
| 3.1-E2E-005 | Completed items persist as deleted after page refresh     | E2E        | —         | ✅      | —     |
| 3.1-E2E-006 | Active items remain after bulk delete                     | E2E        | E3-R01    | ✅      | —     |
| 3.2-API-001 | Reorder active todos returns 200                          | API (Jest) | —         | ✅      | —     |

**Total P0**: 8 tests, **0 hours** (all existing)

### P1 (High) — Run on PR to main

**Criteria**: Important features + Medium risk (3–4) + Common workflows

| ID          | Requirement                                              | Test Level | Risk Link | Exists? | Notes            |
| ----------- | -------------------------------------------------------- | ---------- | --------- | ------- | ---------------- |
| 3.1-API-002 | Return `{ deletedCount: 0 }` when no completed           | API (Jest) | —         | ✅      | —                |
| 3.1-API-004 | Active todos accessible via GET after bulk delete        | API (Jest) | —         | ✅      | —                |
| 3.1-API-005 | Concurrent toggle + bulk delete — active item survives   | API (Jest) | E3-R01    | ✅      | Race condition   |
| 3.1-E2E-002 | Bulk delete button NOT visible when no completed         | E2E        | —         | ✅      | —                |
| 3.1-E2E-007 | Cancel preserves all items                               | E2E        | —         | ✅      | —                |
| 3.1-E2E-008 | Button disappears after all completed deleted            | E2E        | —         | ✅      | —                |
| 3.1-E2E-010 | Toggle item then immediately bulk delete — correct count | E2E        | E3-R05    | ✅      | Debounce + count |
| 3.1-E2E-011 | Bulk delete with API failure — optimistic rollback       | E2E        | E3-R01    | ✅      | Network failure  |
| 3.2-API-002 | GET returns new sort order after reorder                 | API (Jest) | —         | ✅      | —                |
| 3.2-API-003 | Reorder with completed todo ID returns 400               | API (Jest) | —         | ✅      | —                |
| 3.2-API-004 | Reorder with non-existent ID returns 400                 | API (Jest) | —         | ✅      | —                |
| 3.2-API-005 | Reorder with duplicates returns 400                      | API (Jest) | —         | ✅      | —                |
| 3.2-API-006 | Reorder with partial subset returns 400                  | API (Jest) | E3-R06    | ✅      | —                |
| 3.2-API-009 | Completed todos unchanged after reorder                  | API (Jest) | —         | ✅      | —                |
| 3.3-E2E-001 | Large list (200+ items) toggle perf ≤500ms               | E2E        | E3-R03    | ✅      | —                |

**Total P1**: 15 tests (3 new), **~4–6 hours**

### P2 (Medium) — Run nightly

**Criteria**: Secondary features + Low risk (1–2) + Edge cases

| ID          | Requirement                                         | Test Level | Risk Link | Exists? | Notes                |
| ----------- | --------------------------------------------------- | ---------- | --------- | ------- | -------------------- |
| 3.1-E2E-009 | Singular "item" text for count=1                    | E2E        | —         | ✅      | —                    |
| 3.2-API-007 | Reorder with empty array returns 400                | API (Jest) | —         | ✅      | —                    |
| 3.2-API-008 | Reorder with non-array body returns 400             | API (Jest) | —         | ✅      | —                    |
| 3.2-API-010 | Reorder is atomic (rollback on partial failure)     | API (Jest) | E3-R02    | ✅      | —                    |
| 3.2-API-011 | Concurrent reorder requests — no corruption         | API (Jest) | E3-R02    | ✅      | Last-write-wins      |
| 3.2-E2E-001 | Drag active item — order persists after refresh     | E2E        | E3-R02    | ✅      | Recommended          |
| 3.2-E2E-002 | Completed item is not draggable                     | E2E        | —         | ✅      | Recommended          |
| 3.3-E2E-002 | Large list initial render — no animation storm      | E2E        | E3-R03    | ✅      | skipAnimation gating |
| 3.3-E2E-003 | Multi-tab: delete in Tab A, refetch in Tab B        | E2E        | E3-R04    | ✅      | visibilitychange     |
| 3.3-E2E-004 | Mid-refresh resilience — refresh during debounce    | E2E        | —         | ✅      | Server authoritative |
| 3.3-API-002 | Large dataset (500 todos) GET perf ≤200ms           | API (Jest) | E3-R03    | ✅      | Index validation     |
| 3.3-API-003 | Composite index exists on `(completed, sort_order)` | API (Jest) | E3-R07    | ✅      | Index check          |

**Total P2**: 12 tests (8 new), **~6–10 hours**

---

## Execution Order

### Smoke Tests (<2 min)

**Purpose**: Fast feedback, catch build-breaking issues

- [x] `GET /api/todos` returns 200 (30s)
- [x] App loads and renders todo list (30s)
- [x] Create + display a todo (45s)

**Total**: 3 scenarios

### P0 Tests (<5 min)

**Purpose**: Critical path validation — bulk delete core flow

- [x] 3.1-API-001: Bulk delete returns correct count (API)
- [x] 3.1-API-003: Active todos survive bulk delete (API)
- [x] 3.1-E2E-001: Bulk delete button visible (E2E)
- [x] 3.1-E2E-003: Confirmation prompt correct count (E2E)
- [x] 3.1-E2E-004: Confirm deletes all completed (E2E)
- [x] 3.1-E2E-005: Deletion persists after refresh (E2E)
- [x] 3.1-E2E-006: Active items remain (E2E)
- [x] 3.2-API-001: Reorder returns 200 (API)

**Total**: 8 scenarios

### P1 Tests (<15 min)

**Purpose**: Important feature coverage — error paths, race conditions

- [x] 3.1-API-005: Concurrent toggle + bulk delete (API)
- [x] 3.1-E2E-010: Toggle + immediate bulk delete count (E2E)
- [x] 3.1-E2E-011: Bulk delete API failure rollback (E2E)
- [x] - 12 existing P1 tests

**Total**: 15 scenarios

### P2 Tests (<30 min)

**Purpose**: Full regression — perf benchmarks, edge cases, multi-tab

- [x] 3.2-API-011: Concurrent reorder (API)
- [x] 3.2-E2E-001: Drag reorder persists (E2E)
- [x] 3.2-E2E-002: Completed not draggable (E2E)
- [x] 3.3-E2E-002: Large list no animation storm (E2E)
- [x] 3.3-E2E-003: Multi-tab refetch (E2E)
- [x] 3.3-E2E-004: Mid-refresh resilience (E2E)
- [x] 3.3-API-002: Large dataset GET perf (API)
- [x] 3.3-API-003: Composite index check (API)
- [x] - 4 existing P2 tests

**Total**: 12 scenarios

---

## Resource Estimates

### Test Development Effort

| Priority  | Count        | Hours/Test (avg) | Total Hours | Notes                                             |
| --------- | ------------ | ---------------- | ----------- | ------------------------------------------------- |
| P0        | 8 (existing) | 0                | 0           | Already covered                                   |
| P1 (new)  | 3            | 1.5              | ~4–6        | Race condition + rollback scenarios need setup    |
| P2 (new)  | 8            | 1.0              | ~6–10       | Perf benchmarks + multi-tab require careful setup |
| **Total** | **35**       | **—**            | **~10–16**  | **~2–3 days**                                     |

### Prerequisites

**Test Data:**

- `e2e/helpers/db.ts` — Direct DB seeding for E2E test setup (existing)
- Jest test helpers in `todo-routes.test.ts` — Supertest-based API factory (existing)

**Tooling:**

- Playwright for E2E (configured, `playwright.config.ts`)
- Jest + Supertest for API integration tests (configured)
- `@axe-core/playwright` for accessibility checks (installed)

**Environment:**

- Server running on port 3001 (dev mode)
- Client running on port 5110 (Vite dev server)
- SQLite database with test isolation per spec file

---

## Quality Gate Criteria

### Pass/Fail Thresholds

- **P0 pass rate**: 100% (no exceptions)
- **P1 pass rate**: ≥95% (waivers required for failures)
- **P2 pass rate**: ≥90% (informational)
- **High-risk mitigations**: 100% complete or approved waivers

### Coverage Targets

- **Critical paths (bulk delete, reorder)**: ≥80%
- **Business logic (sort order, count, idempotency)**: ≥70%
- **Edge cases (concurrency, large lists, multi-tab)**: ≥50%

### Non-Negotiable Requirements

- [x] All P0 tests pass
- [x] No high-risk (≥6) items unmitigated (E3-R01, E3-R02, E3-R03)
- [x] Performance benchmarks met (200+ items toggle ≤500ms)
- [x] Jest line coverage ≥80% for `server/src/routes/todo-routes.ts` — 93.82%

---

## Mitigation Plans

### E3-R01: Bulk Delete Races with Toggle (Score: 6)

**Mitigation Strategy:** Server-side `DELETE FROM todos WHERE completed = 1` is atomic — it only deletes rows where `completed = 1` at execution time. If a toggle PATCH arrives first and sets `completed = 0`, the row is safe. If the DELETE arrives first, the toggle PATCH will return 200 (item is already gone). Both orderings produce consistent state.
**Owner:** DEV/QA
**Timeline:** Sprint 3
**Status:** Partially mitigated (architecture is sound; adding explicit concurrent test)
**Verification:** 3.1-API-005 (concurrent toggle + bulk delete test)

### E3-R02: Optimistic Reorder Rollback Fidelity (Score: 6)

**Mitigation Strategy:** `useTodos` hook captures a pre-drag snapshot before any optimistic state update. On API failure, the snapshot is restored wholesale. Risk remains for multiple rapid drags where the snapshot may be from an earlier state — mitigated by debounce (500ms) which serializes drags effectively.
**Owner:** DEV
**Timeline:** Sprint 3
**Status:** Mitigated by implementation design; adding concurrent API test
**Verification:** 3.2-API-011 (concurrent reorder test), 3.2-API-010 (atomic rollback — existing)

### E3-R03: Large List Performance Degradation (Score: 6)

**Mitigation Strategy:** Three-layer defense: (1) `React.memo` prevents unnecessary re-renders, (2) `content-visibility: auto` + `contain: content` enables browser paint optimization, (3) `skipAnimation` gating prevents animation storm on initial load. Database composite index accelerates queries.
**Owner:** QA
**Timeline:** Sprint 3
**Status:** Implemented; adding verification tests
**Verification:** 3.3-E2E-001 (toggle perf — existing), 3.3-E2E-002 (animation gating — new), 3.3-API-002 (large dataset GET — new)

---

## Assumptions and Dependencies

### Assumptions

1. Server-side SQLite is single-writer — concurrent API tests may need serialized execution or separate DB files
2. `visibilitychange` event fires reliably in Playwright's Chromium — may need `page.evaluate` to simulate
3. Drag-and-drop E2E tests (P2) can use Playwright's `dragTo()` API with `@dnd-kit` — may need mouse-event simulation as fallback

### Dependencies

1. Epic 1 + Epic 2 stories fully passing — required before Epic 3 test execution
2. `e2e/helpers/db.ts` database seeding helper — required for large-dataset performance tests
3. Playwright test infrastructure — configured and working (`playwright.config.ts`)

### Risks to Plan

- **Risk**: `@dnd-kit` drag simulation in Playwright may be flaky
  - **Impact**: P2 drag E2E tests (3.2-E2E-001, 3.2-E2E-002) may be unstable
  - **Contingency**: Rely on existing server-side reorder tests (10 passing) + manual drag verification. Defer E2E drag tests if flakiness >10%

- **Risk**: Multi-tab E2E test (3.3-E2E-003) requires two browser contexts sharing state
  - **Impact**: Complex setup, potential timing issues
  - **Contingency**: Use Playwright's `browser.newContext()` for isolation + explicit wait for refetch

---

## Follow-on Workflows (Manual)

- Run `bmad-testarch-automate` (TA) to generate the 11 new test implementations
- Run `bmad-testarch-trace` (TR) to verify Epic 3 requirement → test traceability
- Consider `bmad-testarch-atdd` (AT) if starting a new epic to generate failing tests first

---

## Approval

| Role     | Name      | Date       | Decision |
| -------- | --------- | ---------- | -------- |
| QA Lead  | martynaol | 2026-04-21 | Approved |
| Dev Lead | martynaol | 2026-04-21 | Approved |
| PM       | martynaol | 2026-04-21 | Approved |
