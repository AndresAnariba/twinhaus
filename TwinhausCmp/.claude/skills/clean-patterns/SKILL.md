---
name: clean-patterns
description: Code skeletons for every layer of the Clean Architecture KMP/CMP app (domain models, use cases, repositories, data sources, mappers, ViewModel, screen, navigation, Koin, tests). Use when implementing or reviewing code for a task, until a reference feature exists in the project.
---

# Clean Architecture patterns

`docs/architecture.md` is the rule book. These files show what code that follows it
looks like. Read only the file for the layer of your task:

| Your task touches | Read |
|---|---|
| Domain model, repository interface, use case | `domain.md` |
| DTO, remote/local data source, mapper, repository implementation | `data.md` |
| Screen, Content, ViewModel, UiState, Action, Event, UI model | `presentation.md` |
| Routes, graph function, AppNavHost wiring, Koin modules | `navigation-di.md` |
| Any test: use case, repository, DAO, ViewModel, UI, screenshot, navigation | `tests.md` |
| `AppResult`, `AppError`, `safeCall`, `UiText`, `ObserveAsEvents` (built once in the foundation) | `core.md` |

Rules for using them:
1. If `PROJECT.md` names a reference feature, copy from that feature first; it has been
   compiled and reviewed. Use these skeletons only for what it does not show.
2. Replace `com.example.app` with the project's namespace and `Orders` / `Order` with
   your names. Keep the suffixes, file names and packages exactly; Konsist relies on them.
3. Explicit imports only. The skeletons list the library imports that are easy to get
   wrong; add the project-internal ones yourself.
4. Library APIs move. If an import or call does not compile, fix it against the version
   in `gradle/libs.versions.toml` and tell the orchestrator, so the skeleton gets corrected.
5. New screens start with `scripts/new-screen.sh <feature> <Screen> <namespace>`, which
   creates the screen file set (UiState, Action, Event, ViewModel, Screen, Content with
   preview, test and fixtures); then fill it in.
