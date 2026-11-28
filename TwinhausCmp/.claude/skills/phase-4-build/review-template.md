# Review: <unit>
Verdict: approve | changes requested
Scenarios fulfilled: <n> of <total>   Findings: <n> blocker, <n> major, <n> minor

## 1. Acceptance criteria
| Scenario | Verdict | Code | Test | Note |
|---|---|---|---|---|
| R-1.1 | fulfilled | OrdersViewModel.kt:40 | OrdersViewModelTest R_1_1_..., smoke E2 | |
| R-1.2 | partly | OrdersContent.kt:22 | none asserts the message | empty text missing |
(one row per scenario; verdicts: fulfilled, partly, not fulfilled, not verifiable)

Screen states against the design: <loading, empty, error, content: ok or what is missing>

## 2. Code quality findings
(one line each: severity, type, path:line, failure mode, suggested fix; type is code, spec gap or plan gap)
- [blocker][code] feature/orders/.../OrdersViewModel.kt:42, when delete fails the spinner never stops, reset isActionLoading in the error branch
- [major][spec gap] R-2.3 does not say what happens when the list is empty after a delete
- [major] ...
- [minor] ...

## 3. Architecture findings
(one line each: severity, path:line, rule or section, problem, suggested fix)
- [major][code] feature/orders/.../GetDashboardUseCase.kt:18, section 08, second repository call runs after the first failed, return at the first AppResult.Failure

## Deviations from the plan
- <what, and the reason if visible in the commits>

## Not checked
- iOS rendering, <anything else a human must look at>

---

# Merge request text

## What
<2-3 sentences: what the unit does for the user>

## Requirements
Spec: <path>   Plan: <path>   Notes: delivery/Phase_1_Spec/notes/<feature>.md
Fulfilled: R-1.1 .. R-4.1   Open: <id: reason>

## Changes
<one line per module: the feature, core modules, `shared`>

## Verification
verify full: PASS   Konsist: PASS   ac-coverage: PASS   smoke: <n>/<n> rows   visual check: PASS | skipped
Evidence: delivery/Phase_4_Build/<unit>/evidence.log

## Screens
<screenshot paths and the design board refs>

## Notes for the reviewer
<deviations, open questions, anything not checked>
