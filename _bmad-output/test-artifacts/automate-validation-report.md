---
date: '2026-04-18'
scope: 'Epic 2 — Complete and Delete Todos'
mode: 'Validate'
author: 'TEA (Murat)'
---

# Automate Workflow Validation Report — Epic 2

## Validation Summary

| Section                             | Result  | Details                                     |
| ----------------------------------- | ------- | ------------------------------------------- |
| Prerequisites                       | ✅ PASS | Framework, deps, directory all present      |
| Test File Structure                 | ⚠️ WARN | Missing dedicated delete/complete specs     |
| POM Quality                         | ⚠️ WARN | 3 CSS-class locators, missing deleteTodo    |
| E2E Test Quality Standards          | ⚠️ WARN | No priority tags, CSS selectors in tests    |
| Server Test Quality                 | ✅ PASS | 14 tests, AAA pattern, full isolation       |
| Test Infrastructure                 | ⚠️ WARN | No faker, no JUnit reporter                 |
| Coverage Alignment (vs Test Design) | ⚠️ WARN | 10 scenarios from design not implemented    |
| Network-First Pattern               | ✅ PASS | No violations detected                      |
| Determinism / Isolation             | ✅ PASS | clearTodos() in beforeEach, no shared state |

**Overall Score: 6/10** — Solid foundation, significant coverage gaps remain.

---

## Section 1: Prerequisites

| Check                                    | Status  |
| ---------------------------------------- | ------- |
| playwright.config.ts exists              | ✅ PASS |
| Test directory structure (tests/) exists | ✅ PASS |
| @playwright/test in devDependencies      | ✅ PASS |
| Test runner configured (webServer dual)  | ✅ PASS |
| Global setup clears database             | ✅ PASS |

---

## Section 2: Test File Structure

| Check                               | Status  | Finding                                                 |
| ----------------------------------- | ------- | ------------------------------------------------------- |
| E2E tests in `e2e/tests/`           | ✅ PASS | 4 spec files present                                    |
| Dedicated complete-todo.spec.ts     | ❌ FAIL | No dedicated file for Story 2.1 toggle E2E tests        |
| Dedicated delete-todo.spec.ts       | ❌ FAIL | No dedicated file for Story 2.2 delete E2E tests        |
| active-completed-separation.spec.ts | ✅ PASS | 8 tests covering Story 2.3 + some 2.1 toggle assertions |
| Server tests co-located             | ✅ PASS | `todo-routes.test.ts` next to `todo-routes.ts`          |
| POM in `e2e/pages/`                 | ✅ PASS | `todo-page.ts` present                                  |
| Helpers in `e2e/helpers/`           | ✅ PASS | `db.ts` with seed/clear utilities                       |

**Verdict:** ⚠️ WARN — Tests for toggle and delete are partially embedded in separation spec but lack dedicated spec files for complete and delete flows (optimistic rollback, debounce, hover interactions).

---

## Section 3: POM Quality

### Locator Audit

| Locator            | Selector Strategy          | Quality      |
| ------------------ | -------------------------- | ------------ |
| title              | `getByRole('heading')`     | ✅ Semantic  |
| todoInput          | `getByLabel('New todo')`   | ✅ Semantic  |
| emptyStateMessage  | `getByTestId`              | ✅ Explicit  |
| emptyStateHint     | `getByTestId`              | ✅ Explicit  |
| loadingState       | `getByRole('status')`      | ✅ Semantic  |
| errorState         | `getByTestId`              | ✅ Explicit  |
| todoItems          | `getByTestId('todo-item')` | ✅ Explicit  |
| todoList           | `locator('[aria-label]')`  | ✅ Semantic  |
| validationError    | `getByTestId`              | ✅ Explicit  |
| **completedItems** | `.todo-item--completed`    | ⚠️ CSS class |
| **activeItems**    | `.todo-item:not(...)`      | ⚠️ CSS class |
| **separator**      | `.todo-list__separator`    | ⚠️ CSS class |

**9/12 locators are robust** (data-testid or ARIA). 3 rely on CSS class names.

### Method Audit

| Method              | Exists? | Quality                                         |
| ------------------- | ------- | ----------------------------------------------- |
| `goto()`            | ✅      | Simple navigation                               |
| `submitTodo()`      | ✅      | Fill + Enter                                    |
| `getTodoTexts()`    | ✅      | Returns all item texts                          |
| `toggleTodo()`      | ✅      | Uses `.todo-item__toggle` CSS class — fragile   |
| `deleteTodo()`      | ❌      | **MISSING** — blocks delete E2E tests           |
| `getDeleteButton()` | ❌      | **MISSING** — needed for hover visibility tests |
| `getToggleButton()` | ❌      | **MISSING** — needed for hover visibility tests |

**Verdict:** ⚠️ WARN — POM is lean but missing delete method and helper locators for hover interaction tests.

---

## Section 4: E2E Test Quality Standards

### active-completed-separation.spec.ts (8 tests)

| Quality Criterion                 | Status  | Finding                                                                                          |
| --------------------------------- | ------- | ------------------------------------------------------------------------------------------------ |
| Given-When-Then structure         | ✅ PASS | All tests follow setup → action → assertion                                                      |
| Priority tags in test names       | ❌ FAIL | No `[P0]`, `[P1]` markings — all unnamed priority                                                |
| data-testid selectors             | ⚠️ WARN | Primary queries via `getByTestId`, but assertions use CSS classes for completed/active filtering |
| No hard waits (waitForTimeout)    | ✅ PASS | Zero instances                                                                                   |
| One assertion per test (atomic)   | ⚠️ WARN | Some tests have 3–5 assertions — acceptable for flow tests                                       |
| No shared state between tests     | ✅ PASS | `clearTodos()` in beforeEach                                                                     |
| No test interdependencies         | ✅ PASS | Each test seeds its own data                                                                     |
| No conditional flow (if/else)     | ✅ PASS | No conditional logic                                                                             |
| No try-catch in test logic        | ✅ PASS | Clean assertion flow                                                                             |
| Network-first pattern             | ✅ PASS | No route interceptions used (not needed for these tests)                                         |
| No console.log / debug statements | ✅ PASS | Clean                                                                                            |

### Tests Using CSS Class Assertions (Detail)

```typescript
// In 'renders active items above completed items':
els.map((el) => el.classList.contains('todo-item--completed'));
// → evaluateAll with CSS class check — fragile

// In 'active items remain visually prominent':
await expect(firstItem).not.toHaveClass(/todo-item--completed/);
// → regex class assertion — fragile
```

**Verdict:** ⚠️ WARN — Solid test structure, but missing priority tags and relying on CSS classes for visual state filtering.

---

## Section 5: Server Test Quality

### todo-routes.test.ts — PATCH & DELETE (14 tests)

| Quality Criterion                       | Status  |
| --------------------------------------- | ------- |
| AAA pattern (Arrange-Act-Assert)        | ✅ PASS |
| Database isolation (:memory:)           | ✅ PASS |
| beforeEach/afterEach cleanup            | ✅ PASS |
| Error handling coverage                 | ✅ PASS |
| Request/response shape validation       | ✅ PASS |
| HTTP status codes verified              | ✅ PASS |
| Edge cases (invalid ID, missing fields) | ✅ PASS |
| Idempotent DELETE tested                | ✅ PASS |

**Verdict:** ✅ PASS — Server-side test coverage for Epic 2 is comprehensive and well-structured.

---

## Section 6: Test Infrastructure

| Check                                       | Status  | Finding                                           |
| ------------------------------------------- | ------- | ------------------------------------------------- |
| `trace: 'retain-on-failure'`                | ✅ PASS | Configured correctly                              |
| `screenshot: 'only-on-failure'`             | ✅ PASS | Configured correctly                              |
| `timeout: 30000`                            | ✅ PASS | Reasonable for E2E                                |
| `faker` / data generation library           | ❌ FAIL | Not installed — tests use hardcoded strings       |
| `retries: 0`                                | ⚠️ WARN | No retry on failure — could mask flakiness        |
| `workers: 1`                                | ⚠️ WARN | Sequential execution — acceptable for small suite |
| JUnit reporter for CI                       | ❌ FAIL | Only HTML reporter — no CI integration            |
| Priority-based test scripts in package.json | ❌ FAIL | Only `test` script — no `test:p0`, `test:p1`      |
| Data factory with overrides                 | ❌ FAIL | Only `seedTodos(count)` — no factory pattern      |
| Auto-cleanup fixtures (test.extend)         | ❌ FAIL | Not used — relies on beforeEach manual cleanup    |

**Verdict:** ⚠️ WARN — Core config is solid but missing CI-ready tooling and modern fixture patterns.

---

## Section 7: Coverage Alignment vs Test Design

Cross-referencing against [test-design-epic-02.md](test-design/test-design-epic-02.md):

### P0 Scenarios

| Test ID       | Requirement                      | Status     | Gap                                     |
| ------------- | -------------------------------- | ---------- | --------------------------------------- |
| E2-P0-001     | FR9: Toggle to completed (API)   | ✅ Covered | —                                       |
| E2-P0-002     | FR9: Toggle back to active (API) | ✅ Covered | —                                       |
| E2-P0-003     | FR11: Toggle state persisted     | ✅ Covered | —                                       |
| E2-P0-004     | FR9: Toggle updates UI (E2E)     | ✅ Covered | In separation spec                      |
| E2-P0-005     | FR12: Delete todo (API)          | ✅ Covered | —                                       |
| E2-P0-006     | FR14: Delete persisted (API)     | ✅ Covered | —                                       |
| **E2-P0-007** | **FR13: Delete removes from UI** | ❌ MISSING | **No E2E test for basic delete action** |
| E2-P0-008     | NFR11: Idempotent delete (API)   | ✅ Covered | —                                       |
| E2-P0-009     | FR6: Active/completed separation | ✅ Covered | —                                       |
| E2-P0-010     | FR10: Toggle reflected instantly | ✅ Covered | —                                       |

**P0 Gap: 1 missing** (E2-P0-007)

### P1 Scenarios

| Test ID       | Requirement                           | Status     | Gap                              |
| ------------- | ------------------------------------- | ---------- | -------------------------------- |
| **E2-P1-001** | Optimistic rollback on toggle failure | ❌ MISSING | Network interception test needed |
| **E2-P1-002** | Optimistic rollback on delete failure | ❌ MISSING | Network interception test needed |
| **E2-P1-003** | Rapid toggle debounce                 | ❌ MISSING | Request counting test needed     |
| **E2-P1-004** | Rapid delete no duplicates            | ❌ MISSING | Request counting test needed     |
| **E2-P1-005** | Concurrent toggle + delete (API)      | ❌ MISSING | Server test with Promise.all     |
| **E2-P1-006** | Delete cancels pending toggle timer   | ❌ MISSING | Timer race condition test        |
| **E2-P1-007** | Hover reveals toggle icon             | ❌ MISSING | Desktop hover interaction test   |
| **E2-P1-008** | Hover reveals delete icon             | ❌ MISSING | Desktop hover interaction test   |
| E2-P1-009     | Completed sink to bottom              | ✅ Covered | In separation spec               |
| **E2-P1-010** | Delete maintains separation           | ❌ MISSING | Separation after delete test     |
| E2-P1-011     | Invalid completed value → 400         | ✅ Covered | Server test                      |
| E2-P1-012     | Invalid ID → 400                      | ✅ Covered | Server test                      |
| E2-P1-013     | Non-existent todo → 404               | ✅ Covered | Server test                      |
| E2-P1-014     | Check animation on complete           | ✅ Covered | CSS class applied (implicit)     |

**P1 Gap: 9 missing**

### P2 Scenarios

| Test ID       | Requirement                         | Status     | Gap                      |
| ------------- | ----------------------------------- | ---------- | ------------------------ |
| **E2-P2-001** | Fade-out animation on delete        | ❌ MISSING | Animation class/CSS test |
| E2-P2-002     | Active prominent when majority done | ✅ Covered | —                        |
| E2-P2-003     | Completed styling strikethrough     | ✅ Covered | —                        |
| E2-P2-004     | Toggle + reload persistence         | ✅ Covered | —                        |
| **E2-P2-005** | Delete + reload persistence         | ❌ MISSING | Delete → reload → verify |
| **E2-P2-006** | Large list toggle performance       | ❌ MISSING | 200 items perf benchmark |

**P2 Gap: 3 missing**

### Total Coverage Gap

| Priority  | Designed | Implemented | Gap                            |
| --------- | -------- | ----------- | ------------------------------ |
| P0        | 10       | 9           | **1**                          |
| P1        | 14       | 5           | **9**                          |
| P2        | 6        | 3           | **3**                          |
| P3        | 2        | 0           | 2 (deferred)                   |
| **Total** | **32**   | **17**      | **13 actionable + 2 deferred** |

---

## Section 8: Findings Summary

### 🔴 Critical (Must Fix Before Ship)

| #   | Finding                                         | Checklist Item          |
| --- | ----------------------------------------------- | ----------------------- |
| 1   | No E2E test for basic delete action (E2-P0-007) | Test Coverage Plan — P0 |
| 2   | No `deleteTodo()` method in POM                 | POM completeness        |

### 🟡 Warnings (Should Fix)

| #   | Finding                                            | Checklist Item                |
| --- | -------------------------------------------------- | ----------------------------- |
| 3   | No priority tags in test names                     | Quality Standards — naming    |
| 4   | 3 CSS-class locators in POM (fragile)              | Selector resilience           |
| 5   | 9 P1 scenarios from test design not implemented    | Test Coverage Plan — P1       |
| 6   | No faker/data generation library installed         | Data Factories                |
| 7   | No JUnit reporter for CI                           | Infrastructure — CI readiness |
| 8   | No priority-based test scripts (test:p0, test:p1)  | Infrastructure — scripts      |
| 9   | `toggleTodo()` uses CSS class `.todo-item__toggle` | Selector resilience           |
| 10  | 3 P2 scenarios from test design not implemented    | Test Coverage Plan — P2       |

### 🟢 Strengths

| #   | Finding                                             |
| --- | --------------------------------------------------- |
| 1   | Server tests comprehensive (14/14 passing)          |
| 2   | Zero hard waits in E2E tests                        |
| 3   | Full test isolation via clearTodos()                |
| 4   | Given-When-Then structure consistently followed     |
| 5   | Playwright config has trace + screenshot on failure |
| 6   | No test interdependencies                           |
| 7   | globalSetup correctly resets database state         |

---

## Recommended Actions (Priority Order)

| Priority | Action                                                       | Effort    |
| -------- | ------------------------------------------------------------ | --------- |
| **P0**   | Add `deleteTodo()` to POM + basic delete E2E test            | 1 hour    |
| **P1**   | Implement 9 missing P1 E2E tests (rollback, debounce, hover) | 6–8 hours |
| **P1**   | Add priority tags to all test names                          | 30 min    |
| **P1**   | Migrate 3 CSS locators to data-testid in POM                 | 1 hour    |
| **P2**   | Install faker + create data factory                          | 1 hour    |
| **P2**   | Add JUnit reporter to playwright.config.ts                   | 5 min     |
| **P2**   | Add test:p0 / test:p1 scripts to package.json                | 10 min    |
| **P2**   | Implement 3 missing P2 E2E tests                             | 2–3 hours |
