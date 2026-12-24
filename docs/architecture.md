# Architecture

- `src/content.ts`: all profile text, projects, credentials, skills and narration
- `src/data/synthetic.ts`: invented sign-ins and incidents
- `src/components/`: Hero + PortraitScene (shader), World + WorldScene (baked GLB), Soc, Replay + Scene3D, Explorer, CodeLab, Terminal, Skills, Credentials, Sound
- `src/lib/three.tsx`: device check, lazy mounting, still-image fallback
- `blender/scripts/`: textures, portrait cutout, portrait render, room

One page rather than separate routes: recruiters can scan or search it in one go. shadcn/ui, Drei and Motion are left out because native elements, small helpers and CSS cover the need.
