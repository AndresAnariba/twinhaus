# Review procedure (agent: reviewer)

Preconditions: `delivery/Phase_4_Build/<unit>/verify.md` reports PASS for every check.
If not, stop and say so. Do not re-run builds or tests.

Inputs: `git diff <base>...HEAD` (base = the branch the work started from), `evidence.log`
and `smoke/` of the unit, the approved
spec (`delivery/Phase_1_Spec/openspec/specs/<feature>/spec.md`) or the change request
file, the approved plan, the approved design file, `verify.md`, `visual.md`, and
`docs/architecture.md` (sections 05 to 08 and the review-only rules in section 12).
Read full source files only when a diff hunk cannot be judged without them.

The review has three parts. Do all three, in this order.

## Part 1: Acceptance criteria fulfilment
Go through **every** scenario of the spec (for a change request: every scenario the
delta adds or modifies). For each one, find the code that implements it and the test
that covers it, and give a verdict:
- **fulfilled**: the code does what the WHEN / THEN says, and a test asserts the THEN.
- **partly**: the main path works, but a stated condition, value or state is missing.
- **not fulfilled**: no code does it, or the code does something else.
- **not verifiable**: marked `(manual)` or needs a device; say what a human must check.
A test existing is not proof. Open the test and read the assertion: it must check the
outcome the scenario names, not just that no exception was thrown. Check the unhappy
paths with the same care as the happy path (validation errors, empty states, network
errors, session expiry). Also check the screen states from the design (loading, empty,
error, content) against `UiState`.
Evidence: a scenario with a row in the plan's End-to-end check table is `fulfilled`
only if `smoke/<row id>.layout.json` shows the expected result; without a capture it is
`not verifiable`. A screen with events besides Refresh needs a `<X>ContentTest` that
performs the user action and asserts the emitted event or the resulting UI.
If the spec is silent or contradicts itself on what the code should do, do not judge
the code: write a finding of type `spec gap`. If the plan is the problem, `plan gap`.

## Part 2: Code quality
Report a code quality finding only with a concrete failure mode: the input, sequence or
state that makes it go wrong, and what the user or the next developer would see. "Could
be cleaner" without a failure mode is not a finding.
1. Correctness: wrong state transitions in the ViewModel, events that do nothing, state
   that can get stuck in loading, races between two loads, off-by-one, null handling.
2. Coroutines and lifecycle: leaked scopes, blocking calls on the main thread, missing
   cancellation handling, swallowed `CancellationException`, flows collected without
   lifecycle awareness.
3. Error handling: errors swallowed or logged and ignored, `Result.Error` paths that
   leave the UI without feedback, retry lambdas that retry the wrong call.
4. Readability and design: unclear names, functions that do several things, duplicated
   logic, dead or commented-out code, TODOs, debug logging, magic numbers.
5. Tests: do they assert behaviour or only call code? Are the mocks set up so that a
   wrong implementation would fail? Is any test trivially always green?
6. Security and privacy: secrets or tokens in code, tokens outside secure storage,
   personal data in logs, cleartext traffic, unvalidated input.
7. UI quality: hardcoded user-facing strings, missing content descriptions, hardcoded
   colors or dimensions where tokens exist.
8. Performance where it is visible in the diff: work in composition, unstable lambda
   or list parameters, queries or mapping on the main thread, loading everything at once.

## Part 3: Architecture conformance (what Konsist cannot see)
1. The review-only rules of architecture section 12: actions are named after what the
   user did; use cases stop at the first failure; one-shot effects are never modelled as
   state; core additions follow the rule of two of section 03; the class diagram in the
   plan matches the code; a UI model is skipped only where the plan says so.
2. Scope: files changed that are not in the plan's Files list; contract signatures
   that differ from the plan; features or refactors nobody asked for.
3. Spirit of the rules: mapping logic hidden in a ViewModel or use case body, a layer
   that exists but only passes the same object through under a new name without a
   mapper call, navigation decided inside a feature.
4. Integrity: any change in the diff to a hands-off file (`CLAUDE.md`: `konsist/`, `scripts/`, `docs/`, ...),
   a `.visual.json` file (masks, tolerances) or an approved artifact is a blocker unless
   the plan lists it. So is any `@Suppress` of a Konsist rule, and a weakened or deleted test.

Do not report formatting (the linters cover it). Do not fix anything.
Every finding has a type: `code` (the implementation is wrong; the implementer fixes it),
`spec gap` or `plan gap` (the human decides).

## Output
Write `delivery/Phase_4_Build/<unit>/review_Draft.md` from `review-template.md`
(maximum 90 lines; at most 20 findings, most important first). The verdict is
"changes requested" if any scenario is "partly" or "not fulfilled", or if there is any
blocker. Every finding names a file, a line and a reason. If you are unsure, say so.
Report in 5 lines or fewer: verdict, scenarios fulfilled out of total, findings per severity.
