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

`GoozzPaper`: a 40 s video of the Paper material, drawn at 960×540 and rendered at `--scale 2` (1920×1080), so the pencil is drawn at 2x like on a retina screen. Every piece is the kit's real painter (`src/paper`): `src/paper/draw.tsx` measures each component with `paperDrawOptions`, draws it with `paintPencil` and steps the drawing through `motionFrame` at the video's frame, so the outline is sketched, the colour hatched in and the label written exactly as on the site, and every render is the same. Every sound is synthesized in code (no samples, no MIDI): the paper and pencil effects by `scripts/make-paper-audio.mjs` (then softened), and the music as ONE song by the `marketing-audio` skill's `song.py`, laid on the scene timeline in `audio/form.json` (hooks anchored on the cuts at 15 s and 28 s, about 110 bpm, D major) by `scripts/make-paper-music.sh`. After the render, `scripts/finish-paper.sh` sets the sound to -16 LUFS (two-pass loudnorm). Change a scene length and you must update `audio/form.json`.

```bash
cd video
npm install
# the song needs python3 with numpy, scipy and soundfile (a venv is fine) and ffmpeg
PYTHON=/path/to/venv/bin/python npm run render:paper   # sounds + song, render, -16 LUFS: writes out/goozz-ui-paper.mp4
# home page copy: ffmpeg -i out/goozz-ui-paper.mp4 -vf scale=1280:720 -c:v libx264 -crf 26 -c:a aac -b:a 128k -movflags +faststart ../public/media/goozz-ui-paper.mp4
```
