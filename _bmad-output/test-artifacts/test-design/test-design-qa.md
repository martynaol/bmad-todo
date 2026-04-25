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
workflowType: 'testarch-test-design'
inputDocuments:
  - '_bmad-output/planning-artifacts/prd.md'
  - '_bmad-output/planning-artifacts/architecture.md'
  - '_bmad-output/planning-artifacts/epics.md'
  - '_bmad-output/planning-artifacts/epics/epic-01-create-and-view-todos.md'
  - '_bmad-output/planning-artifacts/epics/epic-02-complete-and-delete-todos.md'
  - '_bmad-output/planning-artifacts/epics/epic-03-manage-and-organize-todos.md'
  - 'project-context.md'
  - '_bmad-output/test-artifacts/test-review.md'
---

# Test Design for QA: bmad-todo

**Purpose:** Test execution recipe for QA team. Defines what to test, how to test it, and what QA needs from other teams.

**Date:** 2026-04-18
**Author:** TEA (Murat)
**Status:** Draft
**Project:** bmad-todo

**Related:** See [test-design-architecture.md](test-design-architecture.md) for testability concerns and architectural blockers.

---

## Executive Summary

**Scope:** Full system — 3 epics, 10 stories, 16 FRs, 16 NFRs, 14 UX-DRs

**Risk Summary:**

- Total Risks: 12 (3 high-priority score ≥6, 5 medium, 4 low)
- Critical Categories: TECH (5), DATA (2), BUS (1)

**Coverage Summary:**

- P0 tests: ~14 (core CRUD, data integrity, error handling)
- P1 tests: ~22 (interaction flows, optimistic UI, validation edge cases)
- P2 tests: ~16 (UX polish, responsive, accessibility, performance)
- P3 tests: ~5 (exploratory, benchmarks)
- **Total**: ~57 tests (~2–3 weeks with 1 QA)

---

## Not in Scope

| Item                          | Reasoning                                          | Mitigation                         |
| ----------------------------- | -------------------------------------------------- | ---------------------------------- |
| **Multi-user auth**           | v1 is single-user; `user_id` scaffolded for future | Monitored via architecture doc     |
| **Drag-and-drop (Story 3.2)** | Deferrable to v1.1 per PRD                         | Test plan ready when feature ships |
| **Server-side rate limiting** | Client-side debounce sufficient for single-user    | Revisit in v1.1                    |
| **Multi-tab sync (NFR4)**     | Deferred to Epic 3, Story 3.3                      | Test plan included under P2        |

---

## Dependencies & Test Blockers

### Backend Dependencies (Pre-Implementation)

1. **PATCH /api/todos/:id** — Dev — Epic 2 start
   - QA needs this to test toggle complete (Story 2.1)
   - Blocks all E2E tests for complete flow

2. **DELETE /api/todos/:id** — Dev — Epic 2 start
   - QA needs this to test single delete (Story 2.2)
   - Blocks all E2E tests for delete flow

3. **DELETE /api/todos/completed** — Dev — Epic 3 start
   - QA needs this to test bulk delete (Story 3.1)

4. **data-testid attributes on new components** — Dev — Each story
   - Required: swipe targets, completed-item markers, drag handles, bulk-delete button, confirmation prompts

### QA Infrastructure Setup (Pre-Implementation)

1. **Fix Playwright config** — QA
   - Change `trace: 'retain-on-failure'`
   - Add `screenshot: 'only-on-failure'`

2. **Replace CSS class locators in POM** — QA + Dev
   - Migrate `.empty-state__message`, `.empty-state__hint`, `.error-state`, `.todo-input__error`, `.todo-item__title` to `data-testid`

3. **Create todo factory function** — QA
   - `createTodo(overrides)` returning full todo shape with defaults

---

## Risk Assessment

**Note:** Full risk details in [Architecture doc](test-design-architecture.md). This section summarizes risks relevant to QA test planning.

### High-Priority Risks (Score ≥6)

| Risk ID  | Category | Description                                   | Score | QA Test Coverage                                                 |
| -------- | -------- | --------------------------------------------- | ----- | ---------------------------------------------------------------- |
| **R-01** | TECH     | Error handler 47% branch coverage             | **6** | Add 3 API integration tests for untested error paths             |
| **R-02** | DATA     | Idempotent DELETE undefined                   | **6** | API test: delete non-existent → safe response                    |
| **R-03** | BUS      | Optimistic rollback under concurrent failures | **6** | 3 E2E tests with network interception for toggle/delete rollback |

### Medium/Low-Priority Risks

| Risk ID | Category | Description                  | Score | QA Test Coverage                                      |
| ------- | -------- | ---------------------------- | ----- | ----------------------------------------------------- |
| R-04    | TECH     | Hard wait flake risk         | 3     | Fix: replace `waitForTimeout` with deterministic wait |
| R-05    | TECH     | CSS class selectors fragile  | 4     | Fix: migrate POM to data-testid                       |
| R-06    | PERF     | No load test for large lists | 4     | Add P2 performance assertions                         |
| R-07    | TECH     | Trace/screenshot config gap  | 4     | Fix: update playwright.config.ts                      |

---

## Entry Criteria

- [x] All requirements agreed upon (PRD signed off)
- [x] Test environments provisioned (Docker Compose works)
- [ ] `data-testid` attributes added to all interactive elements
- [ ] API endpoints for current epic implemented
- [ ] Test data factories ready
- [ ] Pre-implementation blockers resolved (see Dependencies)

## Exit Criteria

- [ ] All P0 tests passing (100%)
- [ ] All P1 tests passing (≥95%)
- [ ] No open high-priority bugs
- [ ] Coverage ≥80% lines on server code
- [ ] Accessibility scan passing (axe-core, 0 violations)

---

## Test Coverage Plan

**IMPORTANT:** P0/P1/P2/P3 = **priority and risk level**, NOT execution timing. All tests run on every PR.

### P0 (Critical)

**Criteria:** Core data operations + High risk + No workaround + Affects all users

| Test ID    | Requirement                        | Test Level | Risk Link | Epic | Notes                                      |
| ---------- | ---------------------------------- | ---------- | --------- | ---- | ------------------------------------------ |
| **P0-001** | FR1: Create todo via API           | API        | —         | 1    | POST valid title → 201, correct shape      |
| **P0-002** | FR1: Create todo validation        | API        | —         | 1    | Empty/whitespace/too-short/too-long → 400  |
| **P0-003** | FR1: Create todo E2E               | E2E        | —         | 1    | ✅ Exists: submit → appears in list        |
| **P0-004** | FR3: Persistence survives refresh  | E2E        | —         | 1    | ✅ Exists: create → reload → still visible |
| **P0-005** | FR5: View all todos                | API+E2E    | —         | 1    | ✅ Exists: GET returns all, newest first   |
| **P0-006** | NFR12: Malformed payload rejection | API        | R-01      | 1    | ❌ MISSING: oversized body → 400           |
| **P0-007** | NFR12: Invalid JSON rejection      | API        | R-01      | 1    | ❌ MISSING: malformed JSON → 400           |
| **P0-008** | NFR13: Generic server error        | API        | R-01      | 1    | ❌ MISSING: internal error → 500           |
| **P0-009** | FR9: Toggle todo complete          | API+E2E    | R-03      | 2    | PATCH completed=true → 200                 |
| **P0-010** | FR12: Delete todo                  | API+E2E    | R-02      | 2    | DELETE → 200, idempotent for missing       |
| **P0-011** | FR11: Complete persisted           | API        | —         | 2    | Toggle → reload → state persisted          |
| **P0-012** | FR14: Delete persisted             | API        | —         | 2    | Delete → reload → item gone                |
| **P0-013** | NFR3: API unreachable error        | E2E        | —         | 1    | ✅ Exists: abort network → error state     |
| **P0-014** | NFR8: Prevent duplicate create     | E2E        | —         | 1    | ✅ Exists: rapid submit → 1 request        |

**Total P0:** ~14 tests (8 exist, 6 need creation)

---

### P1 (High)

**Criteria:** Core user journeys + Medium risk + Workaround exists but difficult

| Test ID    | Requirement                                 | Test Level | Risk Link | Epic | Notes                                       |
| ---------- | ------------------------------------------- | ---------- | --------- | ---- | ------------------------------------------- |
| **P1-001** | FR2: Optimistic UI on create                | E2E        | —         | 1    | ✅ Exists: item appears before API response |
| **P1-002** | FR2: Optimistic rollback on create failure  | E2E        | R-03      | 1    | ✅ Exists: API fail → item removed          |
| **P1-003** | FR9: Optimistic UI on toggle                | E2E        | R-03      | 2    | Toggle → immediate visual change            |
| **P1-004** | FR9: Optimistic rollback on toggle failure  | E2E        | R-03      | 2    | API fail → reverts to previous state        |
| **P1-005** | FR12: Optimistic UI on delete               | E2E        | R-03      | 2    | Delete → immediate fade-out                 |
| **P1-006** | FR12: Optimistic rollback on delete failure | E2E        | R-03      | 2    | API fail → item reappears                   |
| **P1-007** | NFR1: Validation error <2 chars             | E2E        | —         | 1    | ✅ Exists: friendly error message           |
| **P1-008** | NFR2: Validation error >100 chars           | E2E        | —         | 1    | ✅ Exists: friendly error message           |
| **P1-009** | NFR1: Empty/whitespace rejected silently    | E2E        | —         | 1    | ✅ Exists: no error, no submit              |
| **P1-010** | NFR7: Rapid toggle debounce                 | E2E        | —         | 2    | 3 rapid toggles → 1 final API call          |
| **P1-011** | NFR7: Rapid delete debounce                 | E2E        | —         | 2    | Rapid delete clicks → no duplicates         |
| **P1-012** | NFR10: Concurrent toggle+delete             | API        | R-02      | 2    | Last-write-wins, no corruption              |
| **P1-013** | NFR11: Delete already-deleted (idempotent)  | API        | R-02      | 2    | DELETE missing id → 200/204                 |
| **P1-014** | UX-DR5: Swipe right to complete (mobile)    | E2E        | —         | 2    | Touch event triggers toggle                 |
| **P1-015** | UX-DR5: Swipe left to delete (mobile)       | E2E        | —         | 2    | Touch event triggers delete                 |
| **P1-016** | UX-DR5: Hover reveals icons (desktop)       | E2E        | —         | 2    | Hover → checkbox + trash visible            |
| **P1-017** | UX-DR8: Completed items sink to bottom      | E2E        | —         | 2    | Active on top, completed below              |
| **P1-018** | FR8: Loading state shown                    | E2E        | —         | 1    | ✅ Exists: spinner during fetch             |
| **P1-019** | FR7: Empty state displayed                  | E2E        | —         | 1    | ✅ Exists: warm message when no todos       |
| **P1-020** | UX-DR3: Validation clears on typing         | E2E        | —         | 1    | ✅ Exists: error disappears on input        |
| **P1-021** | NFR16: Timestamps in UTC                    | API        | —         | 1    | ✅ Exists: ISO 8601 UTC format              |
| **P1-022** | Health endpoint                             | API        | R-10      | 1    | GET /health → 200 healthy                   |

**Total P1:** ~22 tests (10 exist, 12 need creation)

---

### P2 (Medium)

**Criteria:** Secondary features + Edge cases + Regression prevention

| Test ID    | Requirement                           | Test Level | Risk Link | Epic | Notes                                         |
| ---------- | ------------------------------------- | ---------- | --------- | ---- | --------------------------------------------- |
| **P2-001** | UX-DR1: Title always visible          | E2E        | —         | 1    | ✅ Exists                                     |
| **P2-002** | UX-DR4: Text wraps, no ellipsis       | E2E        | —         | 1    | ✅ Exists (refactor CSS assertion)            |
| **P2-003** | UX-DR9: Empty state centered          | E2E        | —         | 1    | ✅ Exists                                     |
| **P2-004** | UX-DR10: Check animation on complete  | E2E        | —         | 2    | Visual micro-interaction                      |
| **P2-005** | UX-DR10: Fade-out on delete           | E2E        | —         | 2    | Visual micro-interaction                      |
| **P2-006** | UX-DR10: Slide-in on new item         | E2E        | —         | 1    | Visual micro-interaction                      |
| **P2-007** | NFR6: Performant with 200 items       | E2E        | R-06      | 1    | ✅ Exists (add timing threshold)              |
| **P2-008** | NFR9: Completed don't bury active     | E2E        | —         | 2    | Many completed, few active → active prominent |
| **P2-009** | Responsive: mobile viewport           | E2E        | —         | 1    | ✅ Exists                                     |
| **P2-010** | Responsive: desktop viewport          | E2E        | —         | 1    | ✅ Exists                                     |
| **P2-011** | Accessibility scan                    | E2E        | —         | 1    | ✅ Exists: axe-core 0 violations              |
| **P2-012** | Story 3.1: Bulk delete — icon visible | E2E        | —         | 3    | Red trash when ≥1 completed                   |
| **P2-013** | Story 3.1: Bulk delete — confirmation | E2E        | —         | 3    | "Delete N completed items?" prompt            |
| **P2-014** | Story 3.1: Bulk delete — execute      | E2E+API    | —         | 3    | All completed removed from DB                 |
| **P2-015** | Story 3.1: Bulk delete — cancel       | E2E        | —         | 3    | Dismiss → no items deleted                    |
| **P2-016** | NFR5: Refresh mid-action recovery     | E2E        | —         | 3    | Reload during toggle → consistent state       |

**Total P2:** ~16 tests (7 exist, 9 need creation)

---

### P3 (Low)

**Criteria:** Nice-to-have + Exploratory + Benchmarks

| Test ID    | Requirement                         | Test Level | Notes                                      |
| ---------- | ----------------------------------- | ---------- | ------------------------------------------ |
| **P3-001** | NFR4: Multi-tab stale data          | E2E        | Modify in tab A → tab B handles gracefully |
| **P3-002** | Story 3.2: Drag-and-drop reorder    | E2E        | Deferrable to v1.1                         |
| **P3-003** | Performance: 500+ items render time | E2E        | Benchmark, no hard pass/fail               |
| **P3-004** | Health endpoint: unhealthy DB       | API        | GET /health with closed DB → 503           |
| **P3-005** | UX-DR12: Typography matches spec    | Manual     | Visual check against design spec           |

**Total P3:** ~5 tests (0 exist, all deferred)

---

## Execution Strategy

**Philosophy:** Run everything in PRs. This is a small app — total E2E + API suite should complete in <5 minutes.

### Every PR: All Tests (~3-5 min)

**All functional tests** (all priority levels):

- Jest API tests: ~20 tests, <10 seconds
- Playwright E2E tests: ~35 tests, Chromium only, ~3-5 minutes
- axe accessibility scan: included in E2E

**Why run in PRs:** Fast feedback. SQLite + small app = no infrastructure overhead.

### On Demand: Performance Benchmarks

- 500+ items render time (P3-003)
- Only triggered manually or when performance-related code changes

---

## QA Effort Estimate

| Priority  | Count | Effort Range   | Notes                                                            |
| --------- | ----- | -------------- | ---------------------------------------------------------------- |
| P0        | ~14   | ~3-4 days      | 8 exist, 6 new (API error paths + delete/toggle API)             |
| P1        | ~22   | ~5-7 days      | 10 exist, 12 new (optimistic rollback + gestures + debounce)     |
| P2        | ~16   | ~3-4 days      | 7 exist, 9 new (bulk delete, micro-interactions, perf threshold) |
| P3        | ~5    | ~1-2 days      | All new, can defer                                               |
| **Total** | ~57   | **~2-3 weeks** | **1 QA engineer, full-time**                                     |

**Assumptions:**

- Includes test design, implementation, debugging, CI integration
- Excludes ongoing maintenance (~10% effort)
- Assumes `data-testid` attributes added by dev (not QA responsibility)
- Epic 2 API endpoints ready before QA starts E2E for that epic

---

## Implementation Planning Handoff

| Work Item                                     | Owner    | Target        | Dependencies/Notes                             |
| --------------------------------------------- | -------- | ------------- | ---------------------------------------------- |
| Fix hard wait in create-todo.spec.ts          | QA       | Immediate     | 5-minute fix                                   |
| Replace CSS selectors in POM with data-testid | QA + Dev | Before Epic 2 | Dev adds attributes, QA updates POM            |
| Fix Playwright config (trace + screenshot)    | QA       | Immediate     | 5-minute fix                                   |
| Add error handler API tests (3 tests)         | Dev      | Before Epic 2 | P0-006, P0-007, P0-008                         |
| Add health endpoint API tests                 | Dev      | Before Epic 2 | P1-022, P3-004                                 |
| Add beforeEach cleanup to app-shell.spec.ts   | QA       | Immediate     | 2-minute fix                                   |
| Create todo factory function                  | QA       | Before Epic 2 | Shared by API + E2E tests                      |
| Add Jest coverage thresholds                  | Dev      | Before Epic 2 | `coverageThreshold: { global: { lines: 80 } }` |

---

## Quality Gates

| Metric                    | Threshold | Current             | Status                       |
| ------------------------- | --------- | ------------------- | ---------------------------- |
| P0 test pass rate         | 100%      | 8/8 existing pass   | ✅ (6 missing tests needed)  |
| P1 test pass rate         | ≥95%      | 10/10 existing pass | ✅ (12 missing tests needed) |
| Jest line coverage        | ≥80%      | 74.4%               | ⚠️ Below threshold           |
| Jest branch coverage      | ≥70%      | 50%                 | ❌ Below threshold           |
| Accessibility violations  | 0         | 0                   | ✅                           |
| E2E hard waits            | 0         | 1                   | ❌ Fix pending               |
| CSS class locators in POM | 0         | 5                   | ❌ Migration pending         |
