---
title: 'TEA Test Design → BMAD Handoff Document'
version: '1.0'
workflowType: 'testarch-test-design-handoff'
inputDocuments:
  - '_bmad-output/test-artifacts/test-design/test-design-architecture.md'
  - '_bmad-output/test-artifacts/test-design/test-design-qa.md'
sourceWorkflow: 'testarch-test-design'
generatedBy: 'TEA Master Test Architect'
generatedAt: '2026-04-18'
projectName: 'bmad-todo'
---

# TEA → BMAD Integration Handoff

## Purpose

This document bridges TEA's test design outputs with BMAD's epic/story decomposition workflow. It provides structured integration guidance so that quality requirements, risk assessments, and test strategies flow into implementation planning.

## TEA Artifacts Inventory

| Artifact                 | Path                                                                  | BMAD Integration Point                          |
| ------------------------ | --------------------------------------------------------------------- | ----------------------------------------------- |
| Architecture Test Design | `_bmad-output/test-artifacts/test-design/test-design-architecture.md` | Epic quality requirements, testability blockers |
| QA Test Design           | `_bmad-output/test-artifacts/test-design/test-design-qa.md`           | Story acceptance criteria, coverage matrix      |
| Test Review              | `_bmad-output/test-artifacts/test-review.md`                          | Current test quality baseline                   |
| Risk Assessment          | (embedded in architecture doc)                                        | Epic risk classification, story priority        |

## Epic-Level Integration Guidance

### Risk References

| Epic               | High Risks (≥6)                                            | Quality Gate Impact                            |
| ------------------ | ---------------------------------------------------------- | ---------------------------------------------- |
| Epic 1 (hardening) | R-01: Error handler gaps (6)                               | Must hit ≥80% coverage before Epic 2 starts    |
| Epic 2             | R-02: Idempotent DELETE (6), R-03: Optimistic rollback (6) | PATCH/DELETE API tests + rollback E2E required |
| Epic 3             | None ≥6                                                    | Standard quality gates apply                   |

### Quality Gates

| Epic             | Gate Criteria                                                                                    |
| ---------------- | ------------------------------------------------------------------------------------------------ |
| Epic 1 → Epic 2  | P0 tests 100% pass, Jest branch coverage ≥70%, error handler tests added, CSS selectors migrated |
| Epic 2 → Epic 3  | All P0+P1 Epic 2 tests pass, idempotent delete verified, optimistic rollback tests green         |
| Epic 3 → Release | All P0+P1 pass (100%/95%), performance NFR validated, accessibility 0 violations                 |

## Story-Level Integration Guidance

### P0/P1 Test Scenarios → Story Acceptance Criteria

| Story           | Must-Have Test Coverage                                                                                                      | Priority |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------- | -------- |
| 2.1 Complete    | Toggle via PATCH API (P0), optimistic rollback on failure (P1), rapid toggle debounce (P1), swipe right mobile (P1)          | P0+P1    |
| 2.2 Delete      | Delete via API (P0), idempotent delete (P1), optimistic rollback (P1), swipe left mobile (P1), concurrent modify safety (P1) | P0+P1    |
| 2.3 Separation  | Active on top / completed on bottom (P1), completed don't bury active (P2)                                                   | P1+P2    |
| 3.1 Bulk Delete | Confirmation flow (P2), batch API endpoint (P2), icon visibility rules (P2)                                                  | P2       |
| 3.3 Performance | 200+ items performant (P2), refresh mid-action recovery (P2)                                                                 | P2       |

### Data-TestId Requirements

Stories MUST add these `data-testid` attributes for E2E testability:

| Story               | Required data-testid Attributes                                              |
| ------------------- | ---------------------------------------------------------------------------- |
| 1.x (existing, fix) | `empty-state-message`, `empty-state-hint`, `error-state`, `validation-error` |
| 2.1                 | `todo-checkbox`, `todo-completed-indicator`                                  |
| 2.2                 | `todo-delete-button`                                                         |
| 2.3                 | `active-todos-section`, `completed-todos-section`                            |
| 3.1                 | `bulk-delete-button`, `bulk-delete-confirmation`, `bulk-delete-cancel`       |

## Risk-to-Story Mapping

| Risk ID | Category | P×I   | Recommended Story/Epic                      | Test Level |
| ------- | -------- | ----- | ------------------------------------------- | ---------- |
| R-01    | TECH     | 3×2=6 | Epic 1 hardening (before Epic 2)            | API        |
| R-02    | DATA     | 2×3=6 | Story 2.2 (Delete a Todo)                   | API        |
| R-03    | BUS      | 2×3=6 | Stories 2.1, 2.2 (toggle + delete rollback) | E2E        |
| R-04    | TECH     | 3×1=3 | Epic 1 hardening (immediate fix)            | E2E        |
| R-05    | TECH     | 2×2=4 | Epic 1 hardening (before Epic 2)            | E2E        |
| R-06    | PERF     | 2×2=4 | Story 3.3 (Performance)                     | E2E        |
| R-07    | TECH     | 2×2=4 | Epic 1 hardening (immediate fix)            | Config     |
| R-08    | SEC      | 1×3=3 | v1.1 consideration                          | API        |

## Recommended BMAD → TEA Workflow Sequence

1. **TEA Test Design** (`TD`) → produces this handoff document ✅ DONE
2. **BMAD Create Epics & Stories** → consumes this handoff, embeds quality requirements
3. **TEA ATDD** (`AT`) → generates acceptance tests per story (Epic 2 stories next)
4. **BMAD Implementation** → developers implement with test-first guidance
5. **TEA Automate** (`TA`) → generates full test suite
6. **TEA Trace** (`TR`) → validates coverage completeness

## Phase Transition Quality Gates

| From Phase       | To Phase         | Gate Criteria                                                        |
| ---------------- | ---------------- | -------------------------------------------------------------------- |
| Test Design      | Epic 1 Hardening | All P0 risks have mitigation strategy ✅                             |
| Epic 1 Hardening | Epic 2 Dev       | Error handler ≥90% coverage, CSS selectors migrated, hard wait fixed |
| Epic 2 Dev       | ATDD             | Stories have acceptance criteria from test design                    |
| ATDD             | Implementation   | Failing acceptance tests exist for all P0/P1 scenarios               |
| Implementation   | Test Automation  | All acceptance tests pass                                            |
| Test Automation  | Release          | Trace matrix shows ≥80% coverage of P0/P1 requirements               |
