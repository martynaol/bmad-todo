---
stepsCompleted:
  [
    'step-01-preflight-and-context',
    'step-02-identify-targets',
    'step-03-generate-tests',
    'step-04-validate-and-summarize',
  ]
lastStep: 'step-04-validate-and-summarize'
lastSaved: '2026-04-21'
---

# Automation Summary: Epic 3 — Manage and Organize Todos

**Date:** 2026-04-21
**Author:** martynaol
**Source:** test-design-epic-03.md (Approved 2026-04-21)
**Stack:** Fullstack (React + Express/Node.js)
**Execution Mode:** Sequential

---

## Coverage Plan

### API Tests (Jest + Supertest) — 4 new

| ID          | Test Name                                                     | Priority | Risk Link | File                                    |
| ----------- | ------------------------------------------------------------- | -------- | --------- | --------------------------------------- |
| 3.1-API-005 | Concurrent toggle + bulk delete — active item survives        | P1       | E3-R01    | `server/src/routes/todo-routes.test.ts` |
| 3.2-API-011 | Concurrent reorder requests — no corruption (last write wins) | P2       | E3-R02    | `server/src/routes/todo-routes.test.ts` |
| 3.3-API-002 | Large dataset (500 todos) GET performance ≤200ms              | P2       | E3-R03    | `server/src/routes/todo-routes.test.ts` |
| 3.3-API-003 | Composite index exists on (completed, sort_order)             | P2       | E3-R07    | `server/src/routes/todo-routes.test.ts` |

### E2E Tests (Playwright) — 7 new

| ID          | Test Name                                                | Priority | Risk Link | File                                       |
| ----------- | -------------------------------------------------------- | -------- | --------- | ------------------------------------------ |
| 3.1-E2E-010 | Toggle item then immediately bulk delete — correct count | P1       | E3-R05    | `e2e/tests/bulk-delete-completed.spec.ts`  |
| 3.1-E2E-011 | Bulk delete with API failure — items roll back           | P1       | E3-R01    | `e2e/tests/bulk-delete-completed.spec.ts`  |
| 3.2-E2E-001 | Drag active item — order persists after refresh          | P2       | E3-R02    | `e2e/tests/drag-reorder.spec.ts`           |
| 3.2-E2E-002 | Completed item is not draggable                          | P2       | —         | `e2e/tests/drag-reorder.spec.ts`           |
| 3.3-E2E-002 | Large list initial render — no animation storm           | P2       | E3-R03    | `e2e/tests/performance-resilience.spec.ts` |
| 3.3-E2E-003 | Multi-tab: delete in Tab A, refetch in Tab B             | P2       | E3-R04    | `e2e/tests/performance-resilience.spec.ts` |
| 3.3-E2E-004 | Mid-refresh resilience — refresh during debounce         | P2       | —         | `e2e/tests/performance-resilience.spec.ts` |

---

## Files Created/Updated

| Action  | File                                       | Changes                                                       |
| ------- | ------------------------------------------ | ------------------------------------------------------------- |
| Updated | `server/src/routes/todo-routes.test.ts`    | +4 tests (3.1-API-005, 3.2-API-011, 3.3-API-002, 3.3-API-003) |
| Updated | `e2e/tests/bulk-delete-completed.spec.ts`  | +2 tests (3.1-E2E-010, 3.1-E2E-011)                           |
| Created | `e2e/tests/drag-reorder.spec.ts`           | +2 tests (3.2-E2E-001, 3.2-E2E-002)                           |
| Created | `e2e/tests/performance-resilience.spec.ts` | +3 tests (3.3-E2E-002, 3.3-E2E-003, 3.3-E2E-004)              |

---

## Validation Results

### API Tests

- **Total**: 50 tests (46 existing + 4 new)
- **Pass rate**: 100% (50/50)
- **Regressions**: None
- **Performance**: 3.3-API-002 passed in 3ms (well under 200ms threshold)

### E2E Tests

- **Total**: 7 new tests across 3 spec files
- **Status**: Generated, pending E2E environment run
- **Patterns followed**: Existing page object (`TodoPage`), DB helpers (`clearTodos`, `seedMixedTodos`, `seedTodos`), Playwright `page.route` for network interception

---

## Risk Mitigation Verification

| Risk ID | Score | Mitigation Test(s)       | Status     |
| ------- | ----- | ------------------------ | ---------- |
| E3-R01  | 6     | 3.1-API-005, 3.1-E2E-011 | ✅ Covered |
| E3-R02  | 6     | 3.2-API-011, 3.2-E2E-001 | ✅ Covered |
| E3-R03  | 6     | 3.3-API-002, 3.3-E2E-002 | ✅ Covered |
| E3-R04  | 4     | 3.3-E2E-003              | ✅ Covered |
| E3-R05  | 4     | 3.1-E2E-010              | ✅ Covered |
| E3-R07  | 2     | 3.3-API-003              | ✅ Covered |

---

## Key Assumptions

1. **Drag-and-drop E2E** (3.2-E2E-001): Uses Playwright's `dragTo()` API — may need mouse-event fallback if flaky with `@dnd-kit`
2. **Multi-tab test** (3.3-E2E-003): Simulates `visibilitychange` via `document.dispatchEvent` — real tab switching not possible in Playwright
3. **Mid-refresh test** (3.3-E2E-004): Relies on 300ms debounce window — `page.reload()` fires before debounced API call

---

## Next Recommended Workflows

1. **Run E2E tests** — `cd e2e && npx playwright test` to validate all 7 new E2E tests against the running app
2. **`bmad-testarch-trace`** — Verify Epic 3 requirement → test traceability matrix
3. **`bmad-testarch-test-review`** — Review test quality for the new tests
