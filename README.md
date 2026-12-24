# Portfolio website

## Run it on your computer
Install Node.js 22, open a terminal in this folder, then:

    npm ci
    npm run dev

Open http://localhost:3000. `npm test` checks for private details and unsupported claims; `npm run build` writes the site to `out/`.

## Change the words
Edit `src/content.ts`. The CV is `public/Rajul_Gupta_CV.pdf`: export it from the Word resume with the phone number removed, then run `npm test`.

## Publish
The `main` branch holds the built site. Run `npm test` and `npm run build`, then copy `out/` to `main`, keeping the empty `.nojekyll` file. The previous site is on the `old-site` branch.

## Tested (Linux, headless Chromium, 24 December 2026)
Production build; desktop 1280px and phone 375px layouts; no sideways scrolling; axe accessibility scan with no violations; reduced motion shows the flat diagram; query threshold; terminal treats input as text only; Sound panel starts with everything off and closes with Escape; no requests to other sites; no console errors.

## Not tested
Real phones; Safari, Firefox and Edge; screen reader; whether the sound and voice are audible; frame rate on real hardware.

## Differs from the plan
shadcn/ui, Motion, Drei and a Blender model are not used: the 3D shapes and labels are built in code and CSS covers the rest. No sound-reactive visuals. TypeScript is version 5, not 7.
