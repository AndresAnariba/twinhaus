---
type: decision
title: Remote access with Tailscale
description: The app reaches Home Assistant from outside the home network through the free Tailscale add-on, without opening ports.
tags: [home-assistant, networking, remote-access, tailscale]
status: stable
decision_status: accepted
sources:
  - resource: /sources/planning-brief.md
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-27T17:00:00Z'
---

# 0002: Remote access with Tailscale

## Context

The app must control the home from anywhere. [Home Assistant](/components/home-assistant.md)
runs on the home network ([backend decision](/decisions/0001-backend-home-assistant-os.md))
and must not be exposed to the open internet.

## Decision

Use the [Tailscale](/components/tailscale.md) add-on for Home Assistant, on the free plan.

- **Key expiry is disabled** for the Home Assistant node, so the connection does not drop
  after the default expiry period.
- **HTTPS is optional**, using a Tailscale-issued certificate for the node's MagicDNS name
  under `*.ts.net`.
- The phone runs the Tailscale app and joins the same tailnet.
- The app's Home Assistant base URL is configurable
  ([API decision](/decisions/0003-app-home-assistant-api.md)), so the same build works with a
  LAN address or a tailnet address.

## Alternatives considered

| Option | Pros | Cons | Result |
|---|---|---|---|
| Nabu Casa (Home Assistant Cloud) | Easiest, supports the project | Paid subscription | Not chosen |
| Cloudflare Tunnel | Free, public HTTPS URL | Needs a domain, exposes a public endpoint, more to configure | Not chosen |
| Fritz!Box WireGuard | Free, no third party | Router-specific, manual VPN toggling on the phone | Not chosen |
| Port forwarding | Simple | Exposes Home Assistant directly to the internet | **Rejected** |

## Consequences

- The tailnet name and node hostname are private. They are stored in `wiki/private/` and in
  the app's local settings, never in the repo. gitleaks has a rule for `*.ts.net` hostnames
  ([security decision](/decisions/0006-security-and-privacy.md)).
- The phone needs the Tailscale app connected for remote use.
- Tailscale is a third-party coordination service; traffic itself is end-to-end encrypted
  between the devices.
