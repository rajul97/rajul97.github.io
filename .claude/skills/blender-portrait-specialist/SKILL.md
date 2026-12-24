---
name: blender-portrait-specialist
description: Use when the portrait photo, cutout, depth map or code projection changes.
---

# Blender portrait specialist

## Purpose and when to use
Use when the portrait photo, cutout, depth map or code projection changes.

## Workflow
1. Prepare the cutout and depth map with `blender/scripts/portrait_cutout.py`.
2. Run `blender/scripts/portrait.py`, open both renders and compare them with the photo.
3. Export WebP files to `public/portrait`.

## Standards
- Content lives in `src/content.ts`. Never add a claim, number or result without evidence.
- Never reshape, retouch or generate facial features.
- Code must not cover the eyes or mouth.

## Output
`base.webp`, `still.webp` and `depth.webp`.

## Review
- Does it still look exactly like the photo?
- Are cutout edges clean on a dark background?
