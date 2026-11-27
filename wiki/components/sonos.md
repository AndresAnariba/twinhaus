---
type: component
title: Sonos (audio)
description: Sonos speakers, discovered and controlled locally and exposed in Home Assistant as media_player entities.
tags: [sonos, audio, media-player, device]
status: stable
resource: https://www.home-assistant.io/integrations/sonos/
sources:
  - resource: /sources/planning-brief.md
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-27T17:00:00Z'
---

# Sonos (audio)

## Connection

- Speakers are on the home network. [Home Assistant](/components/home-assistant.md) uses the
  **Sonos** integration, which discovers and controls them **locally**
  ([backend decision](/decisions/0001-backend-home-assistant-os.md)).

## In Home Assistant

- Each speaker is a `media_player` entity.
- Relevant state: `playing` / `paused` / `idle`, `volume_level`, `is_volume_muted`,
  `media_title`, `media_artist`, `media_album_name`, `entity_picture` (cover art), and
  `group_members` for grouped speakers.
- Relevant services: play, pause, next/previous track, set volume, mute.

## In twinhaus

- Device `type`: `media_player`. Example entity ID in public files: `media_player.example_speaker`.
- The [product vision](/concepts/product-vision.md) requires that speakers show what is
  playing, control volume and playback, look like the real speakers, and are subtly
  highlighted while playing.
- Cover art and titles are native UI in the control sheet, never rendered inside the 3D scene.
- Each speaker model in use gets its own device model
  ([3D pipeline](/decisions/0004-3d-pipeline.md)).

The real speakers, their rooms and entity IDs are listed in `wiki/private/`.
