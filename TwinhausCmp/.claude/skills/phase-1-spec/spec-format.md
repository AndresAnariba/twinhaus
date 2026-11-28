# Spec format (OpenSpec, plus this project's id convention)

OpenSpec specifies behaviour only: what the app must do. No architecture, no UI layout,
no tasks. One capability per feature, named with the feature slug.

## Delta spec (in a change): `openspec/changes/<feature>/specs/<feature>/spec.md`

```markdown
## ADDED Requirements

### Requirement: R-1 Credential validation
The system SHALL reject a sign-in attempt with an empty password.

#### Scenario: R-1.1 Empty password
- **WHEN** the user submits the form without a password
- **THEN** an inline error is shown and no request is sent

#### Scenario: R-1.2 Wrong password
- **WHEN** the server rejects the credentials
- **THEN** the error message from BR "invalid credentials" is shown
```

For change requests use `## MODIFIED Requirements` (repeat the complete updated
requirement) and `## REMOVED Requirements` as well.

## Rules
- Requirement text uses SHALL or MUST. Avoid should and may.
- Every requirement has at least one `#### Scenario:` (four hashes).
- Ids: requirement `R-<n>`, scenario `R-<n>.<m>`, written at the start of the title.
  Ids are per feature, start at 1 and are never reused or renumbered.
- One behaviour per scenario. Cover the unhappy paths: validation errors, empty states,
  network errors, permission denied.
- A scenario that cannot be tested automatically gets `(manual)` at the end of its title.
- Keep the documentation's wording for business and validation rules.
- After approval the CLI merges the delta into `openspec/specs/<feature>/spec.md`. That
  file is the approved spec and is read-only for agents.

## Proposal (`proposal.md` in the change)
Keep it short: why the feature exists, what it covers, what is out of scope.
