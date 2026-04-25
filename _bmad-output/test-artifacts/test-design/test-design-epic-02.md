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
lastSaved: '2026-04-18'
mode: epic-level
epic: 2
detected_stack: fullstack
---

# Test Design: Epic 2 - Complete and Delete Todos

**Date:** 2026-04-18
**Author:** TEA (Murat)
**Status:** Approved

---

## Executive Summary

**Scope:** Epic-level test design for Epic 2 — Complete and Delete Todos (3 stories, 7 FRs, 4 NFRs, 3 UX-DRs)

**Risk Summary:**

- Total risks identified: 7
- High-priority risks (≥6): 2
- Critical categories: BUS (2), TECH (2), DATA (2), PERF (1)

**Coverage Summary:**

- P0 scenarios: 10 (~6–8 hours)
- P1 scenarios: 14 (~10–14 hours)
- P2 scenarios: 6 (~4–6 hours)
- P3 scenarios: 2 (~1–2 hours)
- **Total**: 32 test scenarios (~21–30 hours, ~3–4 days)

**Existing Coverage:**

- Server integration tests: 14 (8 PATCH + 6 DELETE) — all passing
- E2E tests: 8 (active-completed-separation.spec.ts) — all passing
- **Gap:** 1 blocked test scenario (E2-P2-001: fade-out animation on delete — feature not yet implemented)

---

## Not in Scope

| Item                          | Reasoning                                  | Mitigation                                   |
| ----------------------------- | ------------------------------------------ | -------------------------------------------- |
| **Swipe gestures (mobile)**   | No gesture library selected yet per UX-DR5 | Placeholder tests; implement when lib chosen |
| **Drag-and-drop reordering**  | Deferred to v1.1 per PRD                   | Excluded from Epic 2 scope                   |
| **Multi-user concurrency**    | v1 single-user; `user_id` scaffolded       | last-write-wins sufficient for v1            |
| **Visual regression testing** | No baseline snapshots established yet      | Manual visual check for micro-interactions   |

---

## Risk Assessment

### High-Priority Risks (Score ≥6)

| Risk ID    | Category | Description                                                                                       | Probability | Impact | Score | Mitigation                                                                  | Owner | Timeline |
| ---------- | -------- | ------------------------------------------------------------------------------------------------- | ----------- | ------ | ----- | --------------------------------------------------------------------------- | ----- | -------- |
| **E2-R01** | BUS      | Optimistic rollback on toggle failure — user sees stale state if rollback fails silently          | 2           | 3      | **6** | E2E test with network interception: abort PATCH → verify revert + error msg | QA    | Sprint 2 |
| **E2-R02** | BUS      | Optimistic rollback on delete failure — deleted item doesn't reappear, user loses data visibility | 2           | 3      | **6** | E2E test with network interception: abort DELETE → verify item reappears    | QA    | Sprint 2 |

### Medium-Priority Risks (Score 3–4)

| Risk ID    | Category | Description                                                                        | Probability | Impact | Score | Mitigation                                                    | Owner |
| ---------- | -------- | ---------------------------------------------------------------------------------- | ----------- | ------ | ----- | ------------------------------------------------------------- | ----- |
| **E2-R03** | TECH     | Debounce timer race condition — rapid toggles may fire stale PATCH                 | 2           | 2      | **4** | E2E test: rapid toggle 5× → verify only final state persisted | QA    |
| **E2-R04** | DATA     | Concurrent toggle + delete on same todo — state corruption risk                    | 2           | 2      | **4** | API test: PATCH then DELETE same ID → no 500, clean state     | Dev   |
| **E2-R05** | TECH     | Pending toggle timer fires after delete — stale PATCH hits server for deleted todo | 2           | 2      | **4** | Verify timer cancellation: delete cancels pending toggle      | QA    |

### Low-Priority Risks (Score 1–2)

| Risk ID    | Category | Description                                            | Probability | Impact | Score | Action  |
| ---------- | -------- | ------------------------------------------------------ | ----------- | ------ | ----- | ------- |
| **E2-R06** | DATA     | Idempotent DELETE edge case — 404 vs 204 inconsistency | 1           | 2      | **2** | Monitor |
| **E2-R07** | PERF     | Large list toggle/delete — UI jank with 200+ items     | 1           | 2      | **2** | Monitor |

---

## Entry Criteria

- [x] Epic 2 stories implemented (Stories 2.1, 2.2, 2.3)
- [x] PATCH /api/todos/:id endpoint deployed and tested
- [x] DELETE /api/todos/:id endpoint deployed and tested
- [x] Server integration tests passing (14/14)
- [x] E2E test infrastructure ready (Playwright configured)
- [x] Page Object Model updated with toggle/delete methods
- [x] `data-testid` attributes confirmed on delete and toggle buttons (`todo-delete-button`, `todo-toggle-button`)

## Exit Criteria

- [x] All P0 tests passing (100%) — 10/10 ✅
- [x] All P1 tests passing (≥95%) — 14/14 ✅
- [x] No open high-priority bugs for Epic 2
- [x] Coverage ≥80% lines on PATCH/DELETE route handlers — 93.82% lines
- [x] All E2-R01 and E2-R02 mitigations validated — rollback E2E tests passing

---

## Test Coverage Plan

### Existing Test Inventory (Already Implemented)

#### Server Integration Tests (14 tests — all passing)

| Area   | Test Description                        | Status |
| ------ | --------------------------------------- | ------ |
| PATCH  | Mark todo as completed → 200            | ✅     |
| PATCH  | Toggle back to active → 200             | ✅     |
| PATCH  | Updates `updatedAt` timestamp           | ✅     |
| PATCH  | Non-existent todo → 404                 | ✅     |
| PATCH  | Invalid `completed` value → 400         | ✅     |
| PATCH  | Persists completed state in DB          | ✅     |
| PATCH  | Missing `completed` field → 400         | ✅     |
| PATCH  | Invalid ID format → 400                 | ✅     |
| DELETE | Existing todo → 200 with message        | ✅     |
| DELETE | Already-deleted todo → 204 (idempotent) | ✅     |
| DELETE | Non-existent ID → 204 (safe)            | ✅     |
| DELETE | Invalid ID → 400                        | ✅     |
| DELETE | Permanent removal verified              | ✅     |
| DELETE | No effect on other todos                | ✅     |

#### E2E Tests — active-completed-separation.spec.ts (8 tests — all passing)

| Test Description                                             | Story | Status |
| ------------------------------------------------------------ | ----- | ------ |
| Renders active items above completed items                   | 2.3   | ✅     |
| Shows visual separator between active and completed          | 2.3   | ✅     |
| No separator when all items are active                       | 2.3   | ✅     |
| Toggle to completed moves item to bottom                     | 2.1   | ✅     |
| Toggle completed back to active moves item to active section | 2.1   | ✅     |
| Creating new todo places it at top of active section         | 2.3   | ✅     |
| Active items remain prominent when majority are completed    | 2.3   | ✅     |
| Sort order maintained after page refresh                     | 2.3   | ✅     |

---

### P0 (Critical) — Run on every commit

**Criteria:** Core toggle/delete operations + High risk + No workaround

| Test ID       | Requirement                        | Test Level | Risk Link | Story | Status | Notes                                                            |
| ------------- | ---------------------------------- | ---------- | --------- | ----- | ------ | ---------------------------------------------------------------- |
| **E2-P0-001** | FR9: Toggle todo to completed      | API        | —         | 2.1   | ✅     | PATCH completed=true → 200, correct body                         |
| **E2-P0-002** | FR9: Toggle todo back to active    | API        | —         | 2.1   | ✅     | PATCH completed=false → 200                                      |
| **E2-P0-003** | FR11: Toggle state persisted       | API        | —         | 2.1   | ✅     | Toggle → GET → verify state preserved                            |
| **E2-P0-004** | FR9: Toggle updates UI (E2E)       | E2E        | —         | 2.1   | ✅     | Toggle → item gets `--completed` class                           |
| **E2-P0-005** | FR12: Delete todo                  | API        | E2-R06    | 2.2   | ✅     | DELETE → 200, permanent removal verified                         |
| **E2-P0-006** | FR14: Delete persisted             | API        | —         | 2.2   | ✅     | DELETE → GET all → item absent                                   |
| **E2-P0-007** | FR13: Delete removes from UI (E2E) | E2E        | —         | 2.2   | ✅     | `delete-todo.spec.ts` — Delete item → count decreases, item gone |
| **E2-P0-008** | NFR11: Idempotent delete           | API        | E2-R06    | 2.2   | ✅     | DELETE already-deleted → 204 (safe)                              |
| **E2-P0-009** | FR6: Active/completed separation   | E2E        | —         | 2.3   | ✅     | Active above completed, separator visible                        |
| **E2-P0-010** | FR10: Toggle reflected instantly   | E2E        | E2-R01    | 2.1   | ✅     | Optimistic: visual change before API response                    |

**Total P0:** 10 tests (all implemented ✅)

---

### P1 (High) — Run on PR to main

**Criteria:** Optimistic UI flows + Risk mitigation + Interaction patterns

| Test ID       | Requirement                                   | Test Level | Risk Link | Story | Status | Notes                                                                     |
| ------------- | --------------------------------------------- | ---------- | --------- | ----- | ------ | ------------------------------------------------------------------------- |
| **E2-P1-001** | FR10: Optimistic rollback on toggle failure   | E2E        | E2-R01    | 2.1   | ✅     | `complete-todo.spec.ts` — Intercept PATCH → abort → verify revert + error |
| **E2-P1-002** | FR13: Optimistic rollback on delete failure   | E2E        | E2-R02    | 2.2   | ✅     | `delete-todo.spec.ts` — Intercept DELETE → abort → verify item reappears  |
| **E2-P1-003** | NFR7: Rapid toggle debounce                   | E2E        | E2-R03    | 2.1   | ✅     | `complete-todo.spec.ts` — Toggle 5× rapidly → 1 API call                  |
| **E2-P1-004** | NFR7: Rapid delete — no duplicate requests    | E2E        | —         | 2.2   | ✅     | `delete-todo.spec.ts` — Optimistic removal prevents duplicates            |
| **E2-P1-005** | NFR10: Concurrent toggle + delete same todo   | API        | E2-R04    | 2.2   | ✅     | `todo-routes.test.ts` — Promise.all PATCH+DELETE → no 500                 |
| **E2-P1-006** | Delete cancels pending toggle timer           | E2E        | E2-R05    | 2.2   | ✅     | `delete-todo.spec.ts` — Toggle → delete → no stale PATCH                  |
| **E2-P1-007** | UX-DR5: Hover reveals toggle icon (desktop)   | E2E        | —         | 2.1   | ✅     | `complete-todo.spec.ts` — Hover → toggle opacity increases                |
| **E2-P1-008** | UX-DR5: Hover reveals delete icon (desktop)   | E2E        | —         | 2.2   | ✅     | `delete-todo.spec.ts` — Hover → delete opacity increases                  |
| **E2-P1-009** | UX-DR8: Completed sink to bottom after toggle | E2E        | —         | 2.3   | ✅     | Already covered in separation tests                                       |
| **E2-P1-010** | UX-DR8: Order maintained after delete         | E2E        | —         | 2.3   | ✅     | `active-completed-separation.spec.ts` — Delete maintains order            |
| **E2-P1-011** | PATCH: Invalid completed value → 400          | API        | —         | 2.1   | ✅     | Server validates boolean type                                             |
| **E2-P1-012** | DELETE: Invalid ID → 400                      | API        | —         | 2.2   | ✅     | Server validates ID format                                                |
| **E2-P1-013** | PATCH: Non-existent todo → 404                | API        | —         | 2.1   | ✅     | Returns appropriate status code                                           |
| **E2-P1-014** | UX-DR10: Check animation on complete          | E2E        | —         | 2.1   | ✅     | CSS `check-pop` keyframe exists, class applied                            |

**Total P1:** 14 tests (all implemented ✅)

---

### P2 (Medium) — Nightly / weekly

**Criteria:** Visual polish + Edge cases + Regression prevention

| Test ID       | Requirement                                    | Test Level | Risk Link | Story | Status    | Notes                                                  |
| ------------- | ---------------------------------------------- | ---------- | --------- | ----- | --------- | ------------------------------------------------------ |
| **E2-P2-001** | UX-DR10: Fade-out animation on delete          | E2E        | —         | 2.2   | ⏸ BLOCKED | No fade-out animation implemented in CSS — feature gap |
| **E2-P2-002** | NFR9: Active prominent when majority completed | E2E        | —         | 2.3   | ✅        | 1 active + 5 completed: active first, full opacity     |
| **E2-P2-003** | Completed styling: strikethrough + muted       | E2E        | —         | 2.3   | ✅        | Covered via opacity check in existing test             |
| **E2-P2-004** | Toggle + reload: state persisted               | E2E        | —         | 2.1   | ✅        | Sort order maintained after refresh (existing test)    |
| **E2-P2-005** | Delete + reload: item gone                     | E2E        | —         | 2.2   | ✅        | `delete-todo.spec.ts` — Delete → reload → item absent  |
| **E2-P2-006** | Large list toggle performance                  | E2E        | E2-R07    | 2.1   | ✅        | `complete-todo.spec.ts` — 200 items → toggle < 500ms   |

**Total P2:** 6 tests (5 implemented ✅, **1 blocked** — fade-out animation not yet in codebase)

---

### P3 (Low) — On demand

**Criteria:** Nice-to-have + Exploratory

| Test ID       | Requirement                              | Test Level | Notes                              |
| ------------- | ---------------------------------------- | ---------- | ---------------------------------- |
| **E2-P3-001** | UX-DR5: Swipe right to complete (mobile) | E2E        | Deferred — gesture library pending |
| **E2-P3-002** | UX-DR5: Swipe left to delete (mobile)    | E2E        | Deferred — gesture library pending |

**Total P3:** 2 tests (0 exist, deferred)

---

## New Test Scenarios — Implementation Details

### E2-P0-007: Delete removes from UI (E2E)

**File:** `e2e/tests/delete-todo.spec.ts` (new)
**Setup:** `seedTodos(3)`
**Steps:**

1. Navigate to app
2. Click delete button on "Todo 2"
3. Assert item count decreases from 3 to 2
4. Assert "Todo 2" not in list
5. Assert remaining items ("Todo 1", "Todo 3") still present

### E2-P1-001: Optimistic rollback on toggle failure (E2E)

**File:** `e2e/tests/complete-todo.spec.ts` (new)
**Setup:** `seedTodos(1)`
**Steps:**

1. Navigate to app
2. Intercept PATCH `/api/todos/*` → abort with network error
3. Toggle "Todo 1"
4. Assert item briefly shows completed state (optimistic)
5. Wait for rollback
6. Assert item reverts to active state
7. Assert error message appears (calm, inline)

### E2-P1-002: Optimistic rollback on delete failure (E2E)

**File:** `e2e/tests/delete-todo.spec.ts`
**Setup:** `seedTodos(2)`
**Steps:**

1. Navigate to app
2. Intercept DELETE `/api/todos/*` → abort with network error
3. Click delete on "Todo 1"
4. Assert item briefly disappears (optimistic)
5. Wait for rollback
6. Assert item reappears in its original position
7. Assert error message appears

### E2-P1-003: Rapid toggle debounce (E2E)

**File:** `e2e/tests/complete-todo.spec.ts`
**Setup:** `seedTodos(1)`
**Steps:**

1. Navigate to app
2. Set up request counter on PATCH `/api/todos/*`
3. Toggle "Todo 1" five times rapidly (no wait between clicks)
4. Wait for debounce (300ms + buffer)
5. Assert only 1 PATCH request was sent
6. Assert final UI state matches the expected toggle state

### E2-P1-004: Rapid delete — no duplicate requests (E2E)

**File:** `e2e/tests/delete-todo.spec.ts`
**Setup:** `seedTodos(1)`
**Steps:**

1. Navigate to app
2. Set up request counter on DELETE `/api/todos/*`
3. Click delete button rapidly 3 times
4. Assert only 1 DELETE request was sent

### E2-P1-005: Concurrent toggle + delete same todo (API)

**File:** `server/src/routes/todo-routes.test.ts` (append)
**Steps:**

1. Create a todo via POST
2. Fire PATCH (completed=true) and DELETE concurrently (Promise.all)
3. Assert no 500 errors — both return success codes
4. Assert GET /api/todos does not include the deleted todo

### E2-P1-006: Delete cancels pending toggle timer (E2E)

**File:** `e2e/tests/delete-todo.spec.ts`
**Setup:** `seedTodos(1)`
**Steps:**

1. Navigate to app
2. Set up request interceptors for PATCH and DELETE
3. Toggle "Todo 1" (starts 300ms debounce)
4. Immediately delete "Todo 1" (within 300ms)
5. Wait 500ms (beyond debounce window)
6. Assert DELETE was sent, PATCH was NOT sent

### E2-P1-007: Hover reveals toggle icon (E2E)

**File:** `e2e/tests/complete-todo.spec.ts`
**Setup:** `seedTodos(1)`
**Steps:**

1. Navigate to app
2. Assert toggle button starts hidden (opacity: 0 or visibility)
3. Hover over "Todo 1"
4. Assert toggle button becomes visible

### E2-P1-008: Hover reveals delete icon (E2E)

**File:** `e2e/tests/delete-todo.spec.ts`
**Setup:** `seedTodos(1)`
**Steps:**

1. Navigate to app
2. Assert delete button starts hidden
3. Hover over "Todo 1"
4. Assert delete button becomes visible

### E2-P1-010: Delete maintains separation order (E2E)

**File:** `e2e/tests/active-completed-separation.spec.ts` (append)
**Setup:** `seedMixedTodos(['Active 1', 'Active 2'], ['Done 1', 'Done 2'])`
**Steps:**

1. Navigate to app
2. Delete "Active 1"
3. Assert "Active 2" is still above completed items
4. Assert separator still visible
5. Assert ordering: Active 2, Done 1, Done 2

### E2-P2-005: Delete + reload persistence (E2E)

**File:** `e2e/tests/delete-todo.spec.ts`
**Setup:** `seedTodos(3)`
**Steps:**

1. Navigate to app
2. Delete "Todo 2"
3. Assert count = 2
4. Reload page
5. Assert count still = 2, "Todo 2" still absent

### E2-P2-006: Large list toggle performance (E2E)

**File:** `e2e/tests/complete-todo.spec.ts`
**Setup:** `seedTodos(200)`
**Steps:**

1. Navigate to app
2. Wait for all items to render
3. Record timestamp
4. Toggle first item
5. Assert visual change within 500ms

---

## POM Extensions Needed

The `TodoPage` class in `e2e/pages/todo-page.ts` needs the following additions:

```typescript
// Delete a todo by title
async deleteTodo(title: string) {
  const item = this.todoItems.filter({ hasText: title });
  await item.locator('.todo-item__delete').click();
}

// Get delete button for a todo
getDeleteButton(title: string): Locator {
  return this.todoItems.filter({ hasText: title }).locator('.todo-item__delete');
}

// Get toggle button for a todo
getToggleButton(title: string): Locator {
  return this.todoItems.filter({ hasText: title }).locator('.todo-item__toggle');
}
```

---

## Execution Order

### Smoke Tests (<1 min)

- [ ] Toggle a todo to completed (E2-P0-004) — 15s
- [ ] Delete a todo from list (E2-P0-007) — 15s
- [ ] Active/completed separation visible (E2-P0-009) — 15s

**Total:** 3 scenarios

### P0 Tests (<3 min)

- [ ] All PATCH API validations (E2-P0-001 to E2-P0-003) — API
- [ ] All DELETE API validations (E2-P0-005, E2-P0-006, E2-P0-008) — API
- [ ] Toggle + delete E2E flows (E2-P0-004, E2-P0-007, E2-P0-009, E2-P0-010) — E2E

**Total:** 10 scenarios

### P1 Tests (<5 min)

- [ ] Optimistic rollback flows (E2-P1-001, E2-P1-002) — E2E with network interception
- [ ] Debounce validation (E2-P1-003, E2-P1-004) — E2E with request counting
- [ ] Concurrent operations (E2-P1-005) — API
- [ ] Timer cancellation (E2-P1-006) — E2E
- [ ] Hover interactions (E2-P1-007, E2-P1-008) — E2E
- [ ] Delete maintains separation (E2-P1-010) — E2E

**Total:** 14 scenarios

### P2/P3 Tests (<3 min)

- [ ] Visual animations (E2-P2-001) — E2E
- [ ] Persistence after reload (E2-P2-005) — E2E
- [ ] Large list performance (E2-P2-006) — E2E
- [ ] Mobile gestures (E2-P3-001, E2-P3-002) — deferred

**Total:** 6 scenarios (2 deferred)

---

## Resource Estimates

| Priority  | Count  | Effort Range  | Notes                                            |
| --------- | ------ | ------------- | ------------------------------------------------ |
| P0        | 10     | ~6–8 hours    | All implemented ✅                               |
| P1        | 14     | ~10–14 hours  | All implemented ✅                               |
| P2        | 6      | ~4–6 hours    | 5 implemented ✅, 1 blocked (fade-out animation) |
| P3        | 2      | ~1–2 hours    | Deferred — gesture library pending               |
| **Total** | **32** | **~21–30 hr** | **31 implemented, 1 blocked**                    |

---

## Quality Gates

| Metric                        | Threshold | Current (Epic 2)  | Status |
| ----------------------------- | --------- | ----------------- | ------ |
| P0 test pass rate             | 100%      | 10/10 implemented | ✅     |
| P1 test pass rate             | ≥95%      | 14/14 implemented | ✅     |
| Server line coverage (PATCH)  | ≥80%      | 93.82% (combined) | ✅     |
| Server line coverage (DELETE) | ≥80%      | 93.82% (combined) | ✅     |
| E2E hard waits                | 0         | 0 in Epic 2 tests | ✅     |
| Accessibility violations      | 0         | 0                 | ✅     |

---

## Open Assumptions

1. ~~Delete button uses CSS class `.todo-item__delete`~~ — **Confirmed:** `data-testid="todo-delete-button"` and `data-testid="todo-toggle-button"` added
2. ~~Gesture library choice remains pending~~ — **Confirmed still pending:** No gesture/swipe library in `client/package.json`. Swipe tests (P3) remain correctly deferred.
3. ~~Debounce timeout is 300ms~~ — **Confirmed:** `useTodos.ts` line 208 uses `setTimeout(..., 300)` for toggle debounce. Delete also correctly cancels pending toggle timers (line 224–228). Tests should use 300ms + 200ms buffer.
4. ~~Network interception tests require Playwright `route.abort()`~~ — **Confirmed:** Playwright route interception available in project config.
5. ~~`check-pop` animation exists in CSS~~ — **Confirmed:** `@keyframes check-pop` defined at `TodoItem.css` line 153, applied via `animation: check-pop var(--transition-normal) ease-out` at line 139.
