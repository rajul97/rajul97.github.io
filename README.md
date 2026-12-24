# Rajul Gupta portfolio

A one-page site: who I am, three projects, certifications, experience and contact.

## Run it
Install Node.js 22, then `npm ci` and `npm run dev`. Open http://localhost:3000.

## Change the words
Edit `src/content.ts`. The CV is `public/Rajul_Gupta_CV.pdf`; keep the phone number out of it.

## Publish
Run `npm test`, `npm run build` and `python3 tools/check.py`, then copy `out/` to the `main` branch and keep the empty `.nojekyll` file.

## 3D room
Modelled and lit in Blender with `blender/scripts/world.py`, shown with Three.js. Visitors who prefer reduced motion get a still image.

## Not tested
Real phones, Safari, Firefox, Edge, screen readers and frame rate on real graphics hardware.
