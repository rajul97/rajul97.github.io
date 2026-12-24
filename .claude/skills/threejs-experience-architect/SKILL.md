---
name: threejs-experience-architect
description: Use for React Three Fiber scenes, shaders, cameras or picking.
---

# Threejs experience architect

## Purpose and when to use
Use for React Three Fiber scenes, shaders, cameras or picking.

## Workflow
1. Wrap every canvas in `Stage` from `src/lib/three.tsx`.
2. Provide a still image fallback and an HTML control for each 3D action.
3. Dispose of geometry and materials created in code.

## Standards
- Content lives in `src/content.ts`. Never add a claim, number or result without evidence.
- No scroll locking.
- Canvases run only while visible.

## Output
A scene that works, pauses and falls back.

## Review
- Any console errors?
- Does reduced motion show the still?
