# Portfolio website

## Run it on your computer
Install Node.js 22, open a terminal in this folder, then:

    npm ci
    npm run dev

Open http://localhost:3000. `npm test` checks for private details and unsupported claims; `npm run build` writes the site to `out/`.

## Change the words
Edit `src/content.ts`. The CV is `public/Rajul_Gupta_CV.pdf`: export it from the Word resume with the phone number removed, then run `npm test`.

## Publish
The `main` branch of `rajul97.github.io` holds the built site. Run `npm test` and `npm run build`, then copy `out/` there and keep the empty `.nojekyll` file. Earlier sites are on the `old-site` and `site-v2` branches.

## More
`docs/` holds the story, design system, architecture, 3D pipeline, audio notes and testing report. `CLAUDE.md` and `.claude/skills/` guide Claude Code and Cursor.

Hosting is free on GitHub Pages. Vercel Hobby also works with a static export but needs your own account.
