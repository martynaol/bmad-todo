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
  - '_bmad-output/planning-artifacts/ux-design-specification.md'
  - '_bmad-output/planning-artifacts/epics/epic-01-create-and-view-todos.md'
  - '_bmad-output/planning-artifacts/epics/epic-02-complete-and-delete-todos.md'
  - '_bmad-output/planning-artifacts/epics/epic-03-manage-and-organize-todos.md'
  - 'project-context.md'
  - 'server/coverage/lcov.info'
  - '_bmad-output/test-artifacts/test-review.md'
---

# Test Design for Architecture: bmad-todo

**Purpose:** Architectural concerns, testability gaps, and NFR requirements for review by Architecture/Dev teams. Serves as a contract between QA and Engineering on what must be addressed before test development begins.

**Date:** 2026-04-18
**Author:** TEA (Murat)
**Status:** Architecture Review Pending
**Project:** bmad-todo
**PRD Reference:** `_bmad-output/planning-artifacts/prd.md`
**ADR Reference:** `_bmad-output/planning-artifacts/architecture.md`

---

## Executive Summary

**Scope:** Full-system test design for bmad-todo — a fullstack TypeScript todo app (React SPA + Express REST API + SQLite).

**Business Context** (from PRD):

- **Problem:** Simple, trustworthy task management with a warm, inviting UX
- **Scope:** 3 epics — create/view, complete/delete, manage/organize

**Architecture** (from ADR):

- **Key Decision 1:** Embedded SQLite via better-sqlite3 (no external DB)
- **Key Decision 2:** Optimistic UI with explicit rollback on API failure
- **Key Decision 3:** Shared validation rules (FE + BE consume same source)
- **Key Decision 4:** Docker Compose with multi-stage builds, non-root user

**Expected Scale:** Single-user v1, hundreds of todos, local SQLite

**Risk Summary:**

- **Total risks**: 12
- **High-priority (≥6)**: 3 risks requiring immediate mitigation
- **Test effort**: ~50–70 tests (~2–3 weeks for 1 QA)

---

## Quick Guide

### 🚨 BLOCKERS - Team Must Decide (Can't Proceed Without)

**Pre-Implementation Critical Path** — These MUST be resolved before Epic 2/3 QA can write tests:

1. **B-01: PATCH/DELETE API endpoints** — Stories 2.1, 2.2, 3.1 require `PATCH /api/todos/:id`, `DELETE /api/todos/:id`, `DELETE /api/todos/completed`. These don't exist yet. (Owner: Dev)
2. **B-02: Swipe gesture implementation** — Story 2.1/2.2 acceptance criteria require swipe-right-to-complete and swipe-left-to-delete on mobile. Gesture library decision needed. E2E tests need `data-testid` attributes on swipeable areas. (Owner: Dev + UX)

**What we need from team:** Implement B-01 (API endpoints) with Epic 2 stories. Confirm gesture library choice for B-02 so QA can plan touch event simulation.

---

### ⚠️ HIGH PRIORITY - Team Should Validate (We Provide Recommendation, You Approve)

1. **R-01: Error handler coverage** — Current 47% branch coverage on error-handler.ts. Recommend adding tests before Epic 2 lands more error paths. (Owner: Dev)
2. **R-05: CSS class selectors in POM** — 5/12 locators use brittle CSS classes. Switch to `data-testid` before adding more test files. (Owner: QA + Dev)
3. **R-08: No rate limiting** — PRD requires debounce/throttle + "no accidental duplicates." Client-side only. No server-side protection. (Owner: Dev)

**What we need from team:** Review and approve migration to `data-testid` attributes (Dev adds them, QA updates POM). Assess rate limiting needs.

---

### 📋 INFO ONLY - Solutions Provided (Review, No Decisions Needed)

1. **Test strategy**: Unit (Jest) + API Integration (supertest) + E2E (Playwright) — 3-layer pyramid
2. **Tooling**: Jest for API tests, Playwright for E2E, axe-core for accessibility
3. **CI/CD**: PR-level execution, all tests <10 min target
4. **Coverage**: ~50–70 test scenarios prioritized P0-P3 with risk-based classification
5. **Quality gates**: P0 100% pass, P1 ≥95% pass, ≥80% line coverage

**What we need from team:** Just review and acknowledge.

---

## For Architects and Devs - Open Topics 👷

### Risk Assessment

**Total risks identified**: 12 (3 high-priority score ≥6, 5 medium, 4 low)

#### High-Priority Risks (Score ≥6) - IMMEDIATE ATTENTION

| Risk ID  | Category | Description                                                                                                                                | Probability | Impact | Score | Mitigation                                                         | Owner | Timeline         |
| -------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ----------- | ------ | ----- | ------------------------------------------------------------------ | ----- | ---------------- |
| **R-01** | **TECH** | Error handler has 47% branch coverage — untested paths for malformed JSON, oversized payloads, generic 500                                 | 3           | 2      | **6** | Add 3 integration tests for uncovered branches                     | Dev   | Epic 1 hardening |
| **R-02** | **DATA** | No idempotency on DELETE — deleting already-deleted todo behavior undefined at API level (NFR11)                                           | 2           | 3      | **6** | Implement idempotent DELETE returning 200/204 for missing resource | Dev   | Epic 2           |
| **R-03** | **BUS**  | Optimistic UI rollback logic untested for concurrent failures — multiple rapid toggles + API failures could leave UI in inconsistent state | 2           | 3      | **6** | E2E tests for concurrent toggle + network failure combinations     | QA    | Epic 2           |

#### Medium-Priority Risks (Score 3-5)

| Risk ID | Category | Description                                                                      | Probability | Impact | Score | Mitigation                                                 | Owner    |
| ------- | -------- | -------------------------------------------------------------------------------- | ----------- | ------ | ----- | ---------------------------------------------------------- | -------- |
| R-04    | TECH     | Hard wait in duplicate submission E2E test (flake risk in CI)                    | 3           | 1      | 3     | Replace with deterministic wait                            | QA       |
| R-05    | TECH     | 42% of POM locators use CSS classes (maintenance fragility)                      | 2           | 2      | 4     | Migrate to data-testid attributes                          | QA + Dev |
| R-06    | PERF     | No load testing — "hundreds of items" NFR6 validated only with basic render test | 2           | 2      | 4     | Add performance threshold assertions                       | QA       |
| R-07    | TECH     | Playwright trace/retry config mismatch — zero debug artifacts on failure         | 2           | 2      | 4     | Fix config: screenshot on-failure, trace retain-on-failure | QA       |
| R-08    | SEC      | No server-side rate limiting — client-side debounce only (NFR7, NFR8)            | 1           | 3      | 3     | Consider express-rate-limit for v1.1                       | Dev      |

#### Low-Priority Risks (Score 1-2)

| Risk ID | Category | Description                                      | Probability | Impact | Score | Action  |
| ------- | -------- | ------------------------------------------------ | ----------- | ------ | ----- | ------- |
| R-09    | TECH     | No coverage thresholds in Jest config            | 1           | 1      | 1     | Monitor |
| R-10    | OPS      | Health endpoint `/health` untested               | 1           | 1      | 1     | Monitor |
| R-11    | DATA     | Multi-tab stale data (NFR4) — deferred to Epic 3 | 1           | 2      | 2     | Monitor |
| R-12    | TECH     | Direct DB seeding in E2E creates schema coupling | 1           | 2      | 2     | Monitor |

---

### Testability Concerns and Architectural Gaps

#### 1. Blockers to Fast Feedback (WHAT WE NEED FROM ARCHITECTURE)

| Concern                                    | Impact                            | What Architecture Must Provide                                                    | Owner | Timeline          |
| ------------------------------------------ | --------------------------------- | --------------------------------------------------------------------------------- | ----- | ----------------- |
| **No PATCH/DELETE endpoints**              | Cannot test complete/delete flows | Implement `PATCH /api/todos/:id` and `DELETE /api/todos/:id` per stories 2.1, 2.2 | Dev   | Epic 2 start      |
| **No batch delete endpoint**               | Cannot test bulk delete           | Implement `DELETE /api/todos/completed` per story 3.1                             | Dev   | Epic 3 start      |
| **No data-testid on interactive elements** | CSS selectors break on refactors  | Add `data-testid` to: empty-state, error-state, validation-error, swipe targets   | Dev   | Before Epic 2 E2E |

#### 2. Architectural Improvements Needed

1. **Test data isolation for parallel E2E**
   - **Current problem**: Shared SQLite file with `clearTodos()` in beforeEach — tests cannot run in parallel
   - **Required change**: Per-worker DB isolation OR API-based seeding
   - **Impact if not fixed**: E2E test suite scalability bottleneck
   - **Owner**: Dev + QA
   - **Timeline**: Before Epic 3 (when test count makes serial execution painful)

2. **Gesture testability hooks**
   - **Current problem**: No touch event infrastructure for swipe-to-complete/delete
   - **Required change**: Accessible gesture alternatives (aria-actions) or data-testid on swipe targets for Playwright `page.dispatchEvent`
   - **Impact if not fixed**: Mobile interaction flows untestable via automation
   - **Owner**: Dev
   - **Timeline**: Epic 2

---

### Testability Assessment Summary

#### What Works Well

- ✅ **API-first design** — Express routes are testable in isolation with supertest + in-memory SQLite
- ✅ **Dependency injection** — `createApp(db)` pattern allows injecting test databases
- ✅ **Shared validation** — Single source of truth in `shared/validators.ts` prevents drift between FE/BE
- ✅ **Co-located tests** — API tests live alongside routes (project-context convention)
- ✅ **POM pattern** — E2E tests use Page Object Model with lean action methods
- ✅ **Accessibility testing** — axe-core integrated from Epic 1 (rare and valuable)
- ✅ **Docker health check** — `/health` endpoint exists for container orchestration

#### Accepted Trade-offs (No Action Required)

For bmad-todo v1, the following are acceptable:

- **No multi-user auth** — `user_id` field exists as future scaffold; single-user mode sufficient for v1
- **Last-write-wins concurrency** — No ETags/optimistic locking needed at this scale
- **SQLite embedded DB** — No separate DB container overhead; acceptable for single-user app
- **No server-side rate limiting** — Client-side debounce sufficient for single-user; add express-rate-limit in v1.1

---

### Risk Mitigation Plans (High-Priority Risks ≥6)

#### R-01: Error Handler Coverage Gap (Score: 6) - HIGH

**Mitigation Strategy:**

1. Add integration test: POST with body >1KB → expect 400 "Request payload too large"
2. Add integration test: POST with malformed JSON → expect 400 "Invalid JSON in request body"
3. Add integration test: Force internal error → expect 500 "Internal server error"

**Owner:** Dev
**Timeline:** Before Epic 2 starts
**Status:** Planned
**Verification:** Jest coverage report shows error-handler.ts at ≥90% branch coverage

#### R-02: Idempotent DELETE (Score: 6) - HIGH

**Mitigation Strategy:**

1. Implement `DELETE /api/todos/:id` returning 200 for existing todos, 200/204 for already-deleted
2. Add API tests: delete existing → 200, delete already-deleted → 200/204 (not 404)
3. Add E2E test: stale tab delete attempt → no error shown

**Owner:** Dev
**Timeline:** Epic 2, Story 2.2
**Status:** Planned
**Verification:** API tests pass for both existing and non-existing delete targets

#### R-03: Optimistic UI Rollback Under Concurrent Failures (Score: 6) - HIGH

**Mitigation Strategy:**

1. E2E test: Toggle todo → intercept API → fail → verify UI reverts
2. E2E test: Delete todo → intercept API → fail → verify todo reappears
3. E2E test: Rapid toggle (3x) → fail final API → verify correct final state

**Owner:** QA
**Timeline:** Epic 2
**Status:** Planned
**Verification:** All 3 E2E scenarios pass deterministically (no hard waits)

---

### Assumptions and Dependencies

#### Assumptions

1. SQLite remains the database for v1 (no migration to Postgres needed)
2. Single-user mode — no auth testing required in v1
3. Gesture library (touch events) will be chosen before Epic 2 implementation
4. Drag-and-drop (Story 3.2) may be deferred to v1.1

#### Dependencies

1. Epic 2 API endpoints must be implemented before E2E tests can be written
2. Dev must add `data-testid` attributes as part of component implementation (not QA responsibility)
3. Gesture library decision affects E2E testing approach for mobile flows
