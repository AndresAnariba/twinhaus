---
type: guide
title: Home Assistant setup checklist
description: The ordered steps to bring up the Home Assistant backend, its integrations, remote access and the app token.
tags: [home-assistant, setup, checklist]
status: draft
sources:
  - resource: /decisions/0001-backend-home-assistant-os.md
  - resource: /decisions/0002-remote-access-tailscale.md
  - resource: /decisions/0003-app-home-assistant-api.md
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-28T12:22:00Z'
---

# Home Assistant setup checklist

Not started. The owner asked on 2026-11-28 to do this together; where it stands among the
other work is in the [roadmap](/concepts/roadmap.md).

Draft: derived from the accepted decisions, not yet walked through on real hardware. Update
it with what actually happens during setup, and record every resulting value (URL, entity
IDs, area names) in `wiki/private/`, never here.

## 1. Install

- [ ] Flash Home Assistant OS (64-bit, Raspberry Pi 3 image) to an SD card and boot the Pi
      on wired Ethernet ([backend decision](/decisions/0001-backend-home-assistant-os.md)).
- [ ] Complete onboarding, create the owner account, enable automatic backups.

## 2. Areas

- [ ] Create one area per room. The area names become `haArea` in `house.json`.

## 3. Integrations

- [ ] [Philips Hue](/components/philips-hue.md): add the integration, press the bridge button.
- [ ] [Sonos](/components/sonos.md): add the integration (auto-discovered).
- [ ] [Homematic IP](/components/homematic-ip.md): add Homematic IP Cloud with the Access Point ID.
- [ ] Install HACS, then Xiaomi Home or Dreame Vacuum for the
      [robot vacuum](/components/xiaomi-robot-vacuum-x10.md).
- [ ] Assign every device to its area. Note each entity ID in `wiki/private/`.

## 4. Remote access

- [ ] Install the [Tailscale](/components/tailscale.md) add-on and sign in
      ([remote access decision](/decisions/0002-remote-access-tailscale.md)).
- [ ] Disable key expiry for the Home Assistant node in the Tailscale admin console.
- [ ] Optional: enable HTTPS for the MagicDNS name.
- [ ] Install Tailscale on the phone and confirm Home Assistant opens over the tailnet.

## 5. Token for the app

- [ ] Create a long-lived access token in the user profile
      ([API decision](/decisions/0003-app-home-assistant-api.md)).
- [ ] Enter it only in the app (platform keystore). Do not save it in a file in this repo.

## 6. Later

- [ ] When the app is connected: pick up the parked idea of
      [day and night with the real sun](/concepts/day-night-lighting.md). It uses the
      `sun.sun` entity.
- [ ] Optional migration to Home Assistant Green: full backup, restore on the new device,
      re-check the Tailscale node and key expiry.
