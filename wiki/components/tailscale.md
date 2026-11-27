---
type: component
title: Tailscale
description: A WireGuard-based mesh VPN used to reach Home Assistant from outside the home network without opening ports.
tags: [tailscale, networking, remote-access, vpn]
status: stable
resource: https://tailscale.com/
sources:
  - resource: /sources/planning-brief.md
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-27T17:00:00Z'
---

# Tailscale

Tailscale connects devices into a private network (a "tailnet") over WireGuard. Devices
reach each other directly with end-to-end encryption; no port is opened on the router.

## Use in twinhaus

- Runs as an add-on on [Home Assistant](/components/home-assistant.md) and as an app on the phone.
- Chosen in the [remote access decision](/decisions/0002-remote-access-tailscale.md).
- Free plan.

## Settings that matter

| Setting | Value | Why |
|---|---|---|
| Key expiry for the Home Assistant node | Disabled | Otherwise the node drops off the tailnet when its key expires and remote access silently stops |
| MagicDNS | On | Gives the node a stable name under `*.ts.net` |
| HTTPS certificate | Optional | Lets the app use `https://` with a valid certificate for the MagicDNS name |

## Privacy

The tailnet name, the node's MagicDNS hostname and its tailnet IP identify the installation.
They are stored in `wiki/private/` and in the app's local settings only. gitleaks blocks
`*.ts.net` hostnames and Tailscale keys
([security decision](/decisions/0006-security-and-privacy.md)).
