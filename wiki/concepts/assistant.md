---
type: concept
title: Assistant: chat and voice (proposal)
description: Proposal for the app's assistant, a chat with voice input that can do everything the app can do, built on Firebase AI Logic, with what was checked and what it means for privacy.
tags: [app, assistant, chat, voice, firebase, gemini, privacy, proposal]
status: draft
sources:
  - resource: /sources/app-design-brief.md
  - resource: https://firebase.google.com/docs/ai-logic/live-api
  - resource: https://developer.android.com/ai/gemini/live
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-28T12:22:00Z'
---

# Assistant: chat and voice (proposal)

**Not decided.** Part of the [app design](/concepts/app-design.md).

## What the owner wants

- A chat in which the owner can ask for anything the app can do: "turn all lights off",
  "create an automation", "make a scene that looks like a sunset". The assistant has full
  control of the app.
- A floating microphone button on the home screen. The owner speaks, sees the transcript,
  and gets an answer.
- Built with Firebase AI Logic.

## How it can work

- **The assistant gets the app's own actions as tools.** Every action of the app (switch a
  device, apply a scene, create an automation, open a room) is offered to the model as a
  function it may call. The assistant then uses the same code as the buttons do, so it can
  do exactly what the app can do and nothing else.
- **Voice:** the recorded audio goes to the model, which returns the transcript and the
  answer. For a spoken conversation there is a streaming interface (the Gemini Live API).
- **The 3D view answers too:** when the assistant switches something, the model shows it, and
  the camera can go to the room it is about.

## What was checked (2026-11-28)

| Question | Answer |
|---|---|
| Audio as input | Yes. The Firebase documentation describes text and audio input, and streaming audio in both directions with the Live API |
| Calling the app's functions | Yes. Functions are declared and given to the model as tools |
| Without an own server | Yes. The app calls the service directly through the Firebase SDK |
| Android and iOS | Yes, with separate SDKs: Kotlin for Android, Swift for iOS |
| Kotlin Multiplatform | **Not found.** No Kotlin Multiplatform SDK was found in the documentation. The shared code would need a small interface with one implementation per platform. This is an architecture question for the owner |
| App Check | The Android documentation says that from July 2026 new setups enforce Firebase App Check for this service |

## Privacy: this needs a decision

The home is private ([security and privacy](/decisions/0006-security-and-privacy.md)). An
assistant in the cloud sees what it is told and what it needs to act: the spoken words, room
and device names, and device states. That leaves the home network and goes to Google.

- It has to be switched on by the owner, not on by default.
- The project's Firebase configuration files stay out of the repository, as the rules
  already say. Everyone who builds the open-source app uses a Firebase project of their own.
- **Alternative that stays at home:** Home Assistant has its own assistant (Assist) with a
  conversation interface. It can run with local speech recognition or with a model the owner
  chooses. It knows Home Assistant's devices, but not the app's own features such as the
  3D view. Both could be offered: the choice is the owner's.

## Safety

- Actions that are hard to undo (delete an automation, rename devices) ask before acting.
- Every action the assistant took is listed in the chat, with an undo where possible.

## Open questions

1. Cloud assistant, Home Assistant's own, or both with a switch?
2. One-shot voice (record, send, answer) or a running spoken conversation?
3. Should the assistant speak its answers or only write them?
4. Who pays for the model calls when others use the open-source app: each user's own project.
