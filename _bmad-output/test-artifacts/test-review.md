---
stepsCompleted: ['step-01-load-context', 'step-02-discover-tests']
lastStep: 'step-02-discover-tests'
lastSaved: '2026-04-18'
review_scope: suite
detected_stack: fullstack
inputDocuments:
  - 'server/src/routes/todo-routes.test.ts'
  - 'e2e/tests/app-shell.spec.ts'
  - 'e2e/tests/create-todo.spec.ts'
  - 'e2e/tests/view-todo-list.spec.ts'
  - 'e2e/pages/todo-page.ts'
  - 'e2e/helpers/db.ts'
  - 'e2e/global-setup.ts'
  - 'e2e/playwright.config.ts'
  - 'server/jest.config.ts'
  - 'server/coverage/lcov.info'
  - 'project-context.md'
  - '_bmad-output/planning-artifacts/epics.md'
  - '_bmad-output/implementation-artifacts/sprint-status.yaml'
---

# Test Quality Review — bmad-todo (Suite)

**Date:** 2026-04-18
**Scope:** Full suite (API + E2E)
**Stack:** Fullstack — React + Express + Playwright + Jest

---

## Test Inventory

| Layer            | File                                    | Tests  | Status        |
| ---------------- | --------------------------------------- | ------ | ------------- |
| API (Jest)       | `server/src/routes/todo-routes.test.ts` | 11     | ✅ Passing    |
| E2E (Playwright) | `e2e/tests/app-shell.spec.ts`           | 8      | ✅ Passing    |
| E2E (Playwright) | `e2e/tests/create-todo.spec.ts`         | 10     | ⚠️ Flake risk |
| E2E (Playwright) | `e2e/tests/view-todo-list.spec.ts`      | 6      | ✅ Passing    |
| **Total**        |                                         | **35** |               |

**POM:** 1 (`e2e/pages/todo-page.ts`)
**Helpers:** `e2e/helpers/db.ts` (clearTodos, seedTodos, seedTodoWithTitle)

---

## Coverage Summary (Jest/lcov)

| File             | Lines           | Functions | Branches | Verdict                       |
| ---------------- | --------------- | --------- | -------- | ----------------------------- |
| todo-routes.ts   | 96% (26/27)     | 100%      | 100%     | ✅ Strong                     |
| types/todo.ts    | 100% (2/2)      | 100%      | —        | ✅ Complete                   |
| error-handler.ts | **47%** (8/17)  | 100%      | **33%**  | ❌ Critical gap               |
| app.ts           | **75%** (12/16) | 50%       | —        | ⚠️ Health endpoint untested   |
| db.ts            | **65%** (13/20) | 33%       | 33%      | ⚠️ Singleton pattern untested |

---

## Findings

### CRITICAL (Must fix — flakiness or reliability risk)

#### C1: Hard wait in duplicate submission test

**File:** `e2e/tests/create-todo.spec.ts:131`
**Pattern:** `await page.waitForTimeout(1500)`
**Risk:** Non-deterministic — will flake in CI under load. Violates test quality DoD.
**Fix:** Replace with deterministic wait on response or element state:

```typescript
// Instead of: await page.waitForTimeout(1500)
await expect(todoPage.todoItems).toHaveCount(1, { timeout: 5000 });
```

#### C2: Error handler has 0% branch coverage on 2 of 3 error paths

**File:** `server/src/middleware/error-handler.ts`
**Untested paths:** `entity.too.large`, `entity.parse.failed`, generic 500 error
**Risk:** These are production error paths — if they break, you get unhandled exceptions. Express body parser errors silently pass through without validation.
**Fix:** Add 3 integration tests:

```typescript
it('returns 400 for oversized payload', async () => { ... });
it('returns 400 for malformed JSON', async () => { ... });
it('returns 500 for unexpected errors', async () => { ... });
```

#### C3: CSS class selectors in POM (5/12 locators)

**File:** `e2e/pages/todo-page.ts`
**Brittle locators:**

- `.empty-state__message`
- `.empty-state__hint`
- `.error-state`
- `.todo-input__error`
- `.todo-item__title` (used in `view-todo-list.spec.ts`)

**Risk:** Any CSS refactor (renaming BEM classes, switching to CSS modules, etc.) breaks tests without any functional change. Bottom of the selector resilience hierarchy.
**Fix:** Replace with `data-testid` or ARIA attributes:

```typescript
// Before
this.emptyStateMessage = page.locator('.empty-state__message');
// After
this.emptyStateMessage = page.getByTestId('empty-state-message');
```

---

### HIGH (Should fix — quality or maintainability concern)

#### H1: No `beforeEach` cleanup in `app-shell.spec.ts`

**File:** `e2e/tests/app-shell.spec.ts`
**Issue:** Unlike the other E2E test files, this file has no `clearTodos()` in `beforeEach`. Tests rely on global-setup running once, meaning test order matters.
**Risk:** If any test file runs before app-shell and leaves data, "displays empty state when no todos exist" will fail. Breaks test isolation.
**Fix:** Add `test.beforeEach(() => { clearTodos(); })`.

#### H2: No network-first safeguards in happy path E2E tests

**Files:** All E2E spec files
**Issue:** Tests navigate (`goto('/')`) and immediately assert on UI elements without waiting for the API response. There is no `waitForResponse` on `/api/todos` before asserting state.
**Risk:** Works with fast local SQLite, but will race in CI or with network latency. The empty state message could flash before data loads, causing false positives.
**Fix:** Intercept API response before navigation in critical assertions:

```typescript
const todosResponse = page.waitForResponse('**/api/todos');
await todoPage.goto();
await todosResponse;
```

#### H3: Health endpoint `/health` has zero test coverage

**File:** `server/src/app.ts:15-20`
**Issue:** The healthy and unhealthy paths are both untested.
**Fix:** Add 2 tests — one for healthy DB connection, one for broken DB returning 503.

#### H4: Playwright config — contradictory trace/retry settings

**File:** `e2e/playwright.config.ts`
**Issue:** `trace: 'on-first-retry'` but `retries: 0`. Traces are never generated because there are never any retries. Debugging failures in CI becomes guesswork.
**Fix:** Either set `retries: 1` for CI, or change to `trace: 'retain-on-failure'` to capture traces on first failure.

#### H5: No screenshot-on-failure in Playwright config

**File:** `e2e/playwright.config.ts`
**Issue:** No `screenshot` artifact configured. When E2E tests fail in CI, there's no visual evidence.
**Fix:** Add `screenshot: 'only-on-failure'` to the `use` block.

---

### MEDIUM (Recommended improvements)

#### M1: No factory functions for test data

**Files:** `server/src/routes/todo-routes.test.ts`, `e2e/helpers/db.ts`
**Issue:** Test data is hardcoded inline (`{ title: 'Buy groceries' }`). No reusable factory pattern.
**Impact:** As the app grows (users, categories, priorities), you'll be duplicating default values everywhere. Schema changes require updating every test.
**Recommendation:** Create a `createTodo(overrides)` factory following the data-factories pattern.

#### M2: Direct DB seeding bypasses the API layer

**File:** `e2e/helpers/db.ts`
**Issue:** E2E tests seed data by opening a separate DB connection and inserting rows directly. This creates hidden coupling — if the schema changes, tests break even if the API still works.
**Trade-off:** Direct DB is faster, but API seeding validates the full stack and is more realistic.
**Recommendation:** For E2E, prefer API seeding for happy paths. Reserve direct DB for edge cases (e.g., corrupt data, specific timestamps).

#### M3: No `fullyParallel: true` in Playwright config

**File:** `e2e/playwright.config.ts`
**Issue:** Tests may run serially, losing parallelization benefits as the suite grows.
**Blocker:** Current DB seeding strategy (shared SQLite file, `clearTodos` in beforeEach) would cause collisions with parallel tests.
**Recommendation:** Address after moving to API seeding or per-worker DB isolation.

#### M4: No Jest coverage thresholds

**File:** `server/jest.config.ts`
**Issue:** No `coverageThreshold` configured. Coverage can silently degrade without CI catching it.
**Recommendation:** Add minimum thresholds:

```typescript
coverageThreshold: {
  global: { branches: 70, functions: 80, lines: 80, statements: 80 }
}
```

#### M5: `view-todo-list.spec.ts` — CSS computed style assertion

**File:** `e2e/tests/view-todo-list.spec.ts:43-45`
**Issue:** `evaluate((el) => getComputedStyle(el).textOverflow)` asserts on CSS computed property via brittle CSS class selector.
**Risk:** This tests implementation detail (CSS rendering), not user behavior. Fragile to style changes.
**Recommendation:** Replace with visual assertion or verify text content is fully visible instead.

---

## Scorecard

| Category                | Score      | Notes                                                                                                            |
| ----------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------- |
| **Test isolation**      | 7/10       | Good API test isolation (in-memory DB). E2E relies on shared file DB + beforeEach cleanup (app-shell missing it) |
| **Selector resilience** | 5/10       | 42% of POM locators use CSS classes. Strong ARIA/testid usage for the rest                                       |
| **Determinism**         | 6/10       | One hard wait. No network-first pattern in happy paths. Works locally, risky in CI                               |
| **Coverage breadth**    | 6/10       | Strong for implemented stories (1.1–1.4). Error handler and health endpoint have critical gaps                   |
| **Data management**     | 5/10       | No factory functions. Direct DB seeding creates schema coupling                                                  |
| **Config & tooling**    | 6/10       | Working configs but trace/retry mismatch, no screenshots, no coverage thresholds                                 |
| **POM quality**         | 8/10       | Lean, well-structured. Actions encapsulate behavior. Only dinged for CSS selectors                               |
| **Overall**             | **6.1/10** | Solid foundation with clear improvement areas                                                                    |

---

## Recommended Priority Order

1. **C1** — Fix the hard wait (5 min fix, eliminates a flake timebomb)
2. **C3** — Replace CSS class selectors in POM with data-testid (30 min, prevents cascade of failures on any CSS refactor)
3. **H1** — Add beforeEach cleanup to app-shell (2 min fix)
4. **C2** — Add error handler tests (20 min, closes the biggest coverage gap)
5. **H4/H5** — Fix Playwright config (trace + screenshots, 5 min)
6. **H2** — Add network-first waits to critical happy paths
7. **H3** — Test health endpoint
8. **M1** — Introduce factory functions (before stories 2.x land)
9. **M4** — Add Jest coverage thresholds
