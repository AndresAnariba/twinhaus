---
type: decision
title: App talks to Home Assistant over REST and WebSocket with a long-lived token
description: The app uses Home Assistant's REST and WebSocket APIs with a long-lived access token kept in the platform keystore, and a configurable base URL.
tags: [home-assistant, api, app, security]
status: stable
decision_status: accepted
sources:
  - resource: /sources/planning-brief.md
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-27T17:00:00Z'
---

# 0003: App talks to Home Assistant over REST and WebSocket with a long-lived token

## Context

The [product vision](/concepts/product-vision.md) requires live state in the 3D model and
optimistic updates that are then confirmed by [Home Assistant](/components/home-assistant.md).
That needs both commands and a push channel for state changes.

## Decision

- **WebSocket API** for subscribing to state changes (`state_changed` events) and for
  calling services with low latency.
- **REST API** for simple requests: initial state, service calls where a socket is not
  needed, health checks.
- **Authentication:** a Home Assistant **long-lived access token**, created by the user in
  their Home Assistant profile.
- **Token storage:** the platform keystore (Android Keystore, iOS Keychain). Never in code,
  resources, logs or the repo.
- **Base URL:** user configuration, never hardcoded. It can be a LAN address or the tailnet
  address from [remote access](/decisions/0002-remote-access-tailscale.md).

## Alternatives considered

| Option | Pros | Cons |
|---|---|---|
| OAuth-style login flow (refresh tokens) | No manual token handling, tokens expire | More to build; not needed for a single-user app at this stage |
| REST polling only | Simple | No live updates, wasteful, breaks the "live" requirement |

## Consequences

- Devices in the 3D model are bound to Home Assistant by `entityId`, carried in
  `manifest.json` ([3D pipeline](/decisions/0004-3d-pipeline.md)).
- Real entity IDs are private and never appear in the repo
  ([security decision](/decisions/0006-security-and-privacy.md)).
- A leaked long-lived token gives full access until revoked. It must be revocable from the
  Home Assistant profile and must never be logged.
- The app architecture itself is not decided here; the owner sets it up later in `TwinhausCmp/`.
