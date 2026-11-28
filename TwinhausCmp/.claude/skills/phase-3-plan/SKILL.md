---
name: phase-3-plan
description: Phase 3. Create the technical plan following Clean Architecture (docs/architecture.md), with contracts per layer, tasks, a test plan, Mermaid class diagrams and ADRs, for the shared foundation, one feature, or the app overview. Use when the orchestrator dispatches phase 3 work.
---

# Phase 3: Plan (agent: architect)

All output goes to `delivery/Phase_3_Plan/`. `docs/architecture.md` is binding; read
the sections you need (03 modules, 05 models, 06 ViewModel, 07 navigation, 12 rules).
Read only `_Approved` artifacts of phases 1 and 2. Do not read source code.

A plan answers five things, so the build phase never has to decide anything:
1. **Architecture**: which modules and layers the unit touches, and what moves to core.
2. **Contracts**: every type and signature that crosses a file boundary (models, repository
   interfaces, use cases, UI state, actions, events, routes, graph lambdas, Koin bindings).
3. **Tasks**: small, ordered units of work, each naming its exact files.
4. **Test plan**: which test tier proves which scenario, and the end-to-end device checks.
5. **Decisions**: ADRs and open architecture questions for the human.

## Mode `_foundation`
Preconditions: `_app_Approved.md` (phase 1) and `_system_Approved.md` (phase 2).
Write `_foundation_Draft.md` from `plan-foundation-template.md`. It covers everything
that exists before the first feature:
1. The module layout and build-logic convention plugins (task F0 follows
   `.claude/skills/project-setup/SKILL.md`), which core modules the app needs, the
   database choice (Room, SQLDelight or none, recorded in `PROJECT.md`), the test
   infrastructure (Mokkery, Turbine, Ktor MockEngine, Robolectric, Roborazzi, Kover) and
   `testTagsAsResourceId` on the app root.
2. `core:common` (`AppResult`, `AppError`, dispatcher provider), `core:network`
   (`HttpClient`, `safeCall`), `core:database` (database, entities and DAOs two or more
   features need), `core:datastore`, `core:designsystem` (theme, tokens, `App*`
   components from the design system mapping), `core:ui` (`UiText`, `ObserveAsEvents`).
3. `core:domain` / `core:data`: only the models, repositories and use cases two or more
   features need.
4. `shared`: `App()`, `AppNavHost` (start destination, bottom bar, login gate),
   `initKoin()`, platform entry points.
Rule of two: anything is planned here only if two or more features need it. Everything
else is planned with the feature that needs it.

## Mode `<feature>`
Preconditions: approved spec (`delivery/Phase_1_Spec/openspec/specs/<feature>/spec.md`
and `<feature>_Approved.md`) and approved design.
1. Read the Contracts sections of `_foundation` and of the plans of the features this
   one depends on (see the feature map). Drafts are fine as input, since all plans are
   reviewed together. Reference their types by name; never redefine them.
2. Write `<feature>_Draft.md` from `plan-template.md`. For every screen define the full
   chain: DTO (and entity, if stored) -> domain model -> repository interface -> use
   cases -> UI model -> `UiState`, `Action`, `Event` -> routes and graph lambdas.
3. Apply the architecture without exceptions: every layer, a mapper file per model pair,
   one `onAction`, `AppResult` across layers, routing through lambdas. Name the state
   shape per screen (fields or sealed interface) and the reload policy
   (`WhileSubscribed(5_000)` or `Lazily`). If the architecture cannot express a
   requirement, add an architecture question tagged blocking; never work around it.
4. A feature never imports another feature. If this feature needs a type from another
   one, plan it in a core module and say so under "Changes outside the feature module".
5. Anything the architecture asks an ADR for (a new core module, a new
   `core:designsystem` component, a library that replaces part of the stack) gets
   `ADR-<n>-<slug>_Draft.md` from `adr-template.md`.
6. Every scenario id (R-<n>.<m>) of the spec appears in the coverage matrix with a task
   and a test tier. An id without a task is an error.
7. Draw the Mermaid class diagram from the Contracts section, after writing it. Same
   types, same members, nothing extra.
8. Fill the End-to-end check table: one row per user flow worth checking on a device (at
   least the main path of each screen), with the steps as selectors (prefer
   `id=<test tag>`, then `text=`), the mock data that must exist, and the expected result.
   Every test tag used there is listed in the screen's contract.
9. Before naming a library API or version you are not sure of, check it in the official
   documentation. Never plan against an API from memory alone.

## Mode `_overview` (after all plans are written)
Read only the Contracts sections and dependency lines of all plans. Write
`_overview_Draft.md` from `overview-template.md`: the module diagram, the shared types
and who uses them, and the consistency findings (duplicate or conflicting types, two
features claiming the same route, a feature depending on another feature, core growth
without the rule of two or an ADR, build-order violations). Do not fix anything.

## Change requests
See `.claude/skills/change-request/SKILL.md`: fill only the Impact and Tasks sections
of the CR file; do not create a plan file.

## All modes
- Maximum 220 lines per plan including diagrams. Signatures only, no function bodies.
- Mermaid goes in fenced code blocks marked `mermaid`.
- Report in 5 lines or fewer: file written, number of tasks, ADRs written, open
  architecture questions, ids not covered (must be zero).
