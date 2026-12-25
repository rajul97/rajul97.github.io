# Rajul Gupta portfolio

A one-page site: projects, skills, certifications, experience and contact. The 3D model is my home lab, built in code with Three.js.

## Run it
Install Node.js 22 or newer, then `npm ci` and `npm run dev`. Open http://localhost:3000.

## Change the words
Edit `src/content.ts`. Project stories are in `src/app/page.tsx`. The CV is `public/Rajul_Gupta_CV.pdf`; keep the phone number out of it. To show a photo, put it in `public/` and set `photo` in `src/content.ts`.

## Check it
Run `npm test` and `npm run build`. Serve `out/` on port 4181, then run `node tools/check.mjs desktop`, `mobile` and `still3d`. After changing the 3D model, run `stills` and `og`, then build again.

## Publish
Copy `out/` to the `main` branch and keep the empty `.nojekyll` file.

## 3D model
Visitors who prefer reduced motion, save data or have no WebGL 2 get a still image. The animation can be paused.

## Not tested
Real phones, Safari, Firefox and screen readers.