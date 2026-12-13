# Goozz UI launch video

A 37 s, 1920×1080 video for X, made with [Remotion](https://www.remotion.dev) (free for individuals; companies above 3 people need a Remotion licence). Every component on screen is the real kit CSS (`public/r/goozz.css`), driven frame by frame; every sound is synthesized by `scripts/make-audio.mjs`, so there are no samples or music licences.

```bash
cd video
npm install
npm run render   # writes out/goozz-ui.mp4 (H.264 + AAC)
npm run studio   # preview and edit
```

Run `pnpm build` in the repo root first so `public/r/goozz.css` is current.

## Paper video

`GoozzPaper`: a 40 s video of the Paper material, drawn at 960×540 and rendered at `--scale 2` (1920×1080), so the pencil is drawn at 2x like on a retina screen. Every piece is the kit's real painter (`src/paper`): `src/paper/draw.tsx` measures each component with `paperDrawOptions`, draws it with `paintPencil` and steps the drawing through `motionFrame` at the video's frame, so the outline is sketched, the colour hatched in and the label written exactly as on the site, and every render is the same. Every sound, the music included, is synthesized sample by sample by `scripts/make-paper-audio.mjs` (no samples, no MIDI).

```bash
cd video
npm install
npm run render:paper   # writes out/goozz-ui-paper.mp4; copy it to public/media/ for the home page
```
