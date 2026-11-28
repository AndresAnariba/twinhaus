# The app harness: Clean Architecture KMP/CMP with Claude Code

Turns what you want (worked out together into OpenSpec specs) and claude-design boards
into a Compose Multiplatform app for Android and iOS, built with **Clean Architecture**
and the standard KMP/CMP architecture (`docs/architecture.md`). Runs in Claude Code.

You do not type commands. You talk to one **orchestrator** agent ("where are we?",
"let's start with phase 1", "continue", "approve the login plan"). It decodes the state
from the `delivery/` folder and dispatches subagents. Every architecture rule is a
Konsist test with a rule ID, and nothing counts as done without a line in the unit's
`evidence.log`.

- [What is in this folder](#what-is-in-this-folder)
- [Setup in twinhaus](#setup-in-twinhaus)
- [How it works](#how-it-works)
- [Architecture and rules](#architecture-and-rules)
- [Working on the harness](#working-on-the-harness)

---

## What is in this folder

| Path | What it is |
|---|---|
| `CLAUDE.md` | Rules for every agent; imports `PROJECT.md` |
| `PROJECT.md` | Template for the project's facts (what the app is, namespace, database, variants, constraints) |
| `.claude/agents/` | orchestrator, spec-writer, designer, design-reviewer, architect, implementer, reviewer |
| `.claude/skills/` | workflow, phase-1-spec, phase-2-design, phase-3-plan, phase-4-build, change-request, clean-patterns, project-setup; vendored references, pinned and opt-in (see each `SOURCE.md`): taste `frontend-design` (Anthropic) and `unslop` (heydamir); Android `adaptive`, `edge-to-edge`, `jetpack-compose-performance` (Google) |
| `.claude/settings.json` | Main agent (orchestrator), the session-start status hook, permissions (`git push` denied) |
| `docs/architecture.md` | The architecture: modules, layers, models, state, navigation, DI, tests, and the rule table (section 12) |
| `konsist/` | JVM module with the Konsist tests: one test per rule of section 12 |
| `scripts/` | status, doctor, approve, progress, verify, ac-coverage, smoke, new-screen, ds-inventory, design-export, visual-diff |
| `harness/` | `verify.conf.example` (Gradle tasks, design render, smoke device), `eval.md`, `measurements.md`, `konsist-selftest/` |
| `delivery/` | Empty phase folders and the notes format |
| `config/detekt/detekt.yml`, `.editorconfig` | detekt and ktlint settings |

---

## Setup in twinhaus

The harness was moved here from the owner's generic copy on 2026-11-28 and adapted:

| Change | Why |
|---|---|
| `artifacts/` renamed to `delivery/` | In this repository "artifacts" are the private 3D files of a home |
| The app module is `shared` (was `composeApp`) | The current JetBrains wizard layout: a `shared` KMP library, `androidApp`, `iosApp` |
| Agent models: orchestrator, spec-writer, implementer, reviewer `opus`; designer, design-reviewer, architect `fable` | The owner's choice |
| A design-reviewer audits the boards for the generic AI look after `foundation` and every draw; the designer reads two vendored taste references (2026-11-28) | The owner does not want a typical AI-generated design |
| The designer creates the design folder (phase 2 mode `foundation`), with rules that keep it agent-friendly and a script that checks them | There is no Claude Design handoff to start from; agents read and change the folder more often than people |
| `core:houseviewer` and the slot rule for the 3D view | `docs/architecture.md`, section 14 |
| Privacy rules in `CLAUDE.md`; no picture is committed (the design is text, renders and captures are git-ignored) | The repository is public, the home is private; a check cannot see what a picture shows |
| `.claude/settings.json` merged with the repository's git guard | The guard blocks unsafe commits for every agent |

Done:
1. Files in place; `settings.gradle.kts` includes `:konsist`; `konsist/build.gradle.kts`
   has `appNamespace = com.twinhaus`. `./gradlew :konsist:test`: 46 rules, all pass.
2. `.gitignore` extended; line endings are LF through the root `.gitattributes`.
3. OpenSpec 1.17 initialised in `delivery/Phase_1_Spec/`, with the `spec-only` schema
   (proposal and specs) and a privacy note in its `config.yaml`.
4. `PROJECT.md` filled in. `scripts/doctor.sh` reports ready.
5. The scripts are marked executable in git (`git update-index --chmod=+x`).

Open:
1. `harness/verify.conf`: written by the foundation's first task (F0), then the owner's.
2. The design folder, its render tool and `DESIGN_RENDER`: the designer, phase 2.
3. iOS: skipped until a Mac is available.

Requirements on a new computer: `git` and Git Bash, JDK 17+ (Android Studio brings one),
Python 3 with `pillow` and `numpy`, Node 22.20+ with OpenSpec, and the Android CLI for the smoke
check on an emulator or phone. How to install OpenSpec and the Android CLI on Windows, macOS and
Linux: the root [README](../../README.md), section "Installation".

### The harness in other projects
This copy is adapted to twinhaus. The generic version stays the owner's; in another project,
copy it from there, not from here.

---

## How it works

### The four phases

| Phase | What happens | Artifacts |
|---|---|---|
| 1 Spec | Worked out with you in conversation: the orchestrator asks, records your answers as notes, the spec-writer writes the feature map and one OpenSpec spec per feature | `delivery/Phase_1_Spec/` (notes, `openspec/`) |
| 2 Design | The designer maps the claude-design tokens and components to the design system, draws boards for features that have none, maps each feature's boards to code and to reference images for the pixel check | `claude-design/` (boards it draws), `delivery/Phase_2_Design/` (mappings, `.visual.json`, `ref/`) |
| 3 Plan | The architect plans the architecture and everything the build needs: contracts per layer, tasks with exact files, the test plan (tier per scenario, end-to-end device checks), Mermaid class diagrams, ADRs, and an overview with consistency findings | `delivery/Phase_3_Plan/` |
| 4 Build | Per unit: implement task by task, verify (compile, Konsist, lint, tests, coverage of scenario ids), smoke check on a device, polish against the boards, review | `delivery/Phase_4_Build/<unit>/` |

Phases 1 to 3 run once for the whole app. Phase 4 runs per unit: `_foundation` first
(its first task turns the wizard project into the module layout), then each feature in
build order. Change requests and small fixes live in `delivery/Changes/`.

### Draft and Approved
Every artifact is written as `<name>_Draft.md`. Nothing that depends on it starts until
it is `<name>_Approved.md`. You approve by renaming the file, or by telling the
orchestrator ("approve the login spec"), which runs `scripts/approve.sh`. Approval is
refused while the file has open questions tagged `[blocking]`. For a feature spec and a
change request, approval also archives the OpenSpec change, which merges it into
`openspec/specs/`. `scripts/status.sh` prints the whole state at any time.

### Agents

| Agent | Model | Does |
|---|---|---|
| orchestrator | opus | Talks to you, decodes the state, dispatches; writes no specs, plans or code |
| spec-writer | opus | Feature map and OpenSpec specs from your notes |
| designer | fable | Creates the design folder (tokens, components, boards, render tool), design system mapping, visual check config |
| design-reviewer | fable | Audits the boards for the generic AI look and for craft; writes findings, never edits |
| architect | fable | Plans, contracts, diagrams, ADRs |
| implementer | opus | One task, one fix list, or the smoke check |
| reviewer | opus | Acceptance criteria, code quality, architecture conformance |

### Evidence
Every verify and smoke result is appended, with the commit, to
`delivery/Phase_4_Build/<unit>/evidence.log`; device captures go to `smoke/`. The
reviewer accepts only what is there.

### Small fixes, change requests, spec gaps
Tell the orchestrator what is wrong. It decides: the app breaks an approved scenario ->
**FIX-n** (failing test first, fix, short review); you want different behaviour ->
**CR-n** (OpenSpec delta, plan delta, build); the spec does not say -> it asks you one
question, and your answer becomes a CR.

### What is not enforced mechanically
This harness has no write guard, commit gate or stop hook. The rules that protect
approved artifacts, Konsist, scripts and docs are in `CLAUDE.md` (rule 10), and the
reviewer treats any change to those files as a blocker. `git push` is denied in
`.claude/settings.json`. Read `review_Draft.md` and the diff before approving a unit.

---

## Architecture and rules

`docs/architecture.md` is binding for every agent:
- **Modules**: `shared` (the app, navigation host, DI), thin `androidApp` / `iosApp`
  hosts, `core/<name>` modules (common, domain, data, network, database, datastore,
  designsystem, ui) and `feature/<name>` modules that never depend on each other.
- **Layers inside a feature**: `domain/` (models, repository interfaces, use cases; pure
  Kotlin), `data/` (DTOs, data sources, mappers, repository implementations; internal),
  `presentation/` (UI models, `UiState`, `Action`, `Event`, ViewModel, Screen, Content),
  plus `navigation/` (type-safe routes, graph function) and `di/` (Koin module).
- **Stack**: Compose Multiplatform, Koin, Ktor, Navigation Compose, Room or SQLDelight,
  DataStore, kotlinx.serialization; tests with Mokkery, Turbine, Ktor MockEngine,
  Robolectric and Roborazzi.

The rules of section 12 are Konsist tests in `konsist/src/test/kotlin/architecture/`,
each named after its rule ID:

| Group | Rules | Test class |
|---|---|---|
| Modules (build files) | MOD-01..05 | `ModuleRulesTest` |
| Layer direction | MOD-01 (imports), LAY-01..04 | `LayerRulesTest` |
| Models and mappers | MDL-01..06 | `ModelRulesTest` |
| Use cases, repositories, errors | UC-01..03, REP-01..02, ERR-01..02 | `DomainRulesTest` |
| ViewModel and screens | VM-01..05, UI-01..03 | `PresentationRulesTest` |
| Navigation | NAV-01..04 | `NavigationRulesTest` |
| DI and visibility | DI-01..03, VIS-01..02 | `DiRulesTest` |
| Tests and hygiene | TST-01..03, GEN-01..03 | `TestAndGeneralRulesTest` |

`scripts/verify.sh` runs them in every mode and prints each violation as
`<RULE-ID> violated` plus one line per file. ktlint (via `.editorconfig`) and detekt run
in `verify.sh full`.

---

## Working on the harness

- **Konsist rules**: after changing anything in `konsist/`, run
  `harness/konsist-selftest/run.sh <dir with a Gradle wrapper>`. It builds a compliant
  sample project (every rule must pass) and one with a planted violation of every rule
  (every rule must fail). A new rule needs a planted violation in `plant-violations.sh`
  and, if the compliant sample does not exercise it, a line in `make-compliant.sh`.
- **Evaluate** agent, skill or rule changes with the tasks in `harness/eval.md`, and log
  tokens per phase in `harness/measurements.md`.
- **Scripts** stay LF and POSIX-friendly enough for Git Bash, macOS and Linux. Check with
  `bash -n scripts/*.sh harness/konsist-selftest/*.sh`.

### Tested and not tested
- **Tested**: every Konsist rule, compiled against Konsist 0.18.1 and run by the
  self-test (46 rule tests pass on the compliant sample; each fails on its planted
  violation). All scripts pass `bash -n`.
- **Not run against a real app yet**: `verify.sh`, `smoke.sh`, `doctor.sh` and the
  pattern skeletons in `clean-patterns`. Fix imports at the first compile and correct
  the skeleton, then name the first approved feature as the reference in `PROJECT.md`.
