---
name: web-audio-experience-builder
description: Use for ambience, interface sounds or narration.
---

# Web audio experience builder

## Purpose and when to use
Use for ambience, interface sounds or narration.

## Workflow
1. Edit `src/components/Sound.tsx` and `narrations` in `src/content.ts`.
2. Create sounds with oscillators, not files.
3. Test every control, then Stop all.

## Standards
- Content lives in `src/content.ts`. Never add a claim, number or result without evidence.
- Off by default and never autoplay.
- No microphone, recording or paid voice service.
- Each narration has a visible transcript.

## Output
Audio that starts only from a click.

## Review
- Does Mute silence speech too?
- Does hiding the tab stop it?
