# Architecture overview
Drawn from the Contracts sections of all plans. Maximum 120 lines.

## Modules and dependencies

```mermaid
flowchart LR
  androidApp --> shared
  iosApp --> shared
  shared --> orders[":feature:orders"]
  shared --> profile[":feature:profile"]
  shared --> coreData[":core:data"]
  orders --> coreDomain[":core:domain"]
  profile --> coreDomain
  orders --> coreUi[":core:ui"]
  profile --> coreUi
  coreData --> coreDomain
  coreDomain --> coreCommon[":core:common"]
```

## Build order
_foundation, then: <feature 1>, <feature 2>, ... with the reason for each dependency.

## Routes and navigation
| Route | Feature | Reached from (lambda in AppNavHost) |
|---|---|---|

## Shared types and who uses them

```mermaid
classDiagram
  direction LR
  class <Shared>Repository { <<interface>> }
  class <Shared>Ui { <<data class>> }
  class <Feature>UseCase
  class <Feature>ViewModel
  <Feature>UseCase --> <Shared>Repository
  <Feature>ViewModel ..> <Shared>Ui
```

## Consistency findings
| # | Kind | Files | Detail |
|---|---|---|---|
Kinds: duplicate type, conflicting type, route claimed twice, feature depends on feature,
core growth without rule of two or ADR, build order. Write "none" if there are no findings.

## Open points for the human
(each point carries one tag in square brackets: blocking or non-blocking; the human changes it to resolved)
- OP-1 [blocking | non-blocking]: ...
