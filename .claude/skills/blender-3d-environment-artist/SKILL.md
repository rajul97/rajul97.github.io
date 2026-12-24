---
name: blender-3d-environment-artist
description: Use when the 3D room or its objects change.
---

# Blender 3d environment artist

## Purpose and when to use
Use when the 3D room or its objects change.

## Workflow
1. Edit `blender/scripts/world.py`.
2. Render a still first and inspect it.
3. Bake, export, then check in the browser.

## Standards
- Content lives in `src/content.ts`. Never add a claim, number or result without evidence.
- Every object opens a part of the site.
- Lighting is baked; the site uses unlit materials.

## Output
`world.glb`, `room.webp`, `props.webp`, `world.webp`.

## Review
- Model under 3 MB?
- Do zone names match `ZONES` in `WorldScene.tsx`?
