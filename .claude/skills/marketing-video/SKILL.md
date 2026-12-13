---
name: marketing-video
description: Make a Goozz UI marketing or story video with Remotion — storyboard, narration-timed scenes, Paper-style art, real kit components animated frame by frame, 2.5D camera moves and parallax, paper-tear transitions, paged subtitles and the Goozz end card, rendered in 9:16 and 16:9. Use when asked for a promo, launch, explainer or story video built with Goozz UI, or to fix one.
---

# Marketing video

A Goozz video shows the **real kit** (its CSS, components and Paper painter) driven by the video's clock, so every
frame is reproducible. Sound comes from the **marketing-audio** skill. The repo's own launch videos live in
`video/` (see `video/README.md`); this skill is the workflow for new ones, in or outside the repo.

## Rules

- Original characters and story treatment only; for a fan summary of someone else's world, say so in an on-screen
  credit line. No real person's likeness or voice.
- Show a **10 s demo** (both formats) and get the user's OK on look, voice and sound before the full render.
- Brand: end on the Goozz end card (below). Text "Created with" + **Goozz UI**, URL
  `framework.solo.engineer/goozz-ui`. Mark: `governance/marketing/brand/goozz/mark.svg` in `0xtrou/solo-engineer-hq` (ink `#3a2e28`,
  cream `#f6ead2`, beak `#f08a5d`). Never recolour, stretch or animate the beak (no honk); a fade/scale-in of the
  whole lockup is fine. Wordmark and all video text in **Goozz Paper** (`GoozzPaper-*.woff2`, Bold 700 for the wordmark).
- Credit everything on the end card: voice source and licence, art model, "music and sound made in code".

## Stack

Remotion 4 (`bundle` + `renderMedia` from a small `render.mjs`), React 19, `@0xtrou/goozz-ui` with its `styles.css`,
`fonts.css`, `paper.css`. On `<html>`: `data-material="paper"` and a palette (e.g. `village`). Call
`initPaperPencil(document, { motion: "none" })` once, and wrap each frame in `<GoozzFrame time={t}>` so kit
animations follow the video clock instead of real time. Load Goozz Paper with `FontFace` + `staticFile` inside a
`delayRender`, and set `--gz-font-family` to it so every component uses it.

**Paper needs a settle step**: the painter draws asynchronously, so add a per-frame `delayRender` that waits until
a `MutationObserver` has been quiet ~90 ms and every SVG `<image>` has `decode()`d (cap ~4 s). Without it frames
come out half-drawn.

## Workflow

1. **Storyboard** (`STORYBOARD.md`): 8–10 beats, one narration line each, what is drawn, which kit component sits in
   the panel (Badge, Card, Gauge, Alert, Checkbox, Switch, VictoryBanner, Progress...), camera plan, SFX.
2. **Narration first, then timing**: make the voice lines (marketing-audio), measure them, and build
   `timeline.json` — scene start = previous end; scene length = lead-in + line + tail, with a minimum per scene.
   Animations are written in *nominal* seconds and stretched by `max(1, dur / nominal)` so they fill the line.
3. **Art** in the Paper style: `gpt-image-2` through the Solo Engineer LLM gateway
   (`$SOLO_ENGINEER_API_URL/images/edits`, model `codex/gpt-image-2`, key in `$SOLO_ENGINEER_API_KEY` — never print
   it). Always send a screenshot of the live Paper docs page as the style reference. Backdrops `background=opaque`
   (jpg); cut-outs `background=transparent`, then clean the alpha (threshold ~140, opening, drop specks < 2 % of
   the largest blob, dilate, soften edge, crop, ≤ 1400 px). Add foreground strips (grass, rocks, pines, dunes,
   pillars) and clouds for parallax.
4. **Scenes**: per scene `art` (SVG 1000×1000 viewBox), optional `back`/`mid`/`front` layers, `panel` (kit
   components), `overlay` and a `cam` plan. Drawing reveal: grey "sketch" filter + diagonal ragged clip, then colour
   fades in, with a pencil tip following the edge.
5. **Camera (2.5D)**: keyframes `{t, x, y, z, rx, ry, roll}` with log-zoom easing; a `cut` key jumps instantly
   (camera switch). Depth layers scale by `z^depth` (back 0.45, mid 0.7, art 1, front 1.7 + blur) for parallax;
   a CSS `perspective` tilt (`rotateX/rotateY`) on the art box; light handheld drift; `kick()` shakes on impacts.
6. **Transitions**: tear the outgoing scene away along a ragged edge (~0.6 s) with a paper-tear sound.
7. **Subtitles**: karaoke-style word reveal in a Card, **paged** — split each line into pages of ≤ ~78 characters
   at sentence/clause breaks and show only the current page (left-aligned). A whole long line overflows the box.
8. **Layouts**: 9:16 (1080×1920: art 1080² at y 250, panel, subtitles at the bottom) and 16:9 (1920×1080: art box
   left, chrome/panel/subtitles right). Check both — a panel that fits one can clip in the other.
9. **Render**: `CHROME=/opt/pw-browsers/chromium`, `chromiumOptions: { gl: "swangle" }`, concurrency 4, h264
   crf 20, `timeoutInMilliseconds: 120000` (≈ 11 min for 100 s at 1080×1920 on a cloud container). Run long
   renders in the background and kill/restart them yourself after a fix; public/ is copied at bundle time.
10. **Review**: render stills at key frames and a contact sheet (`ffmpeg -vf "fps=1/8,scale=216:-1,tile=7x2"`), and
    look for clipped titles, overflowing panels and late/early animations. Share copy:
    `ffmpeg -i in.mp4 -c:v libx264 -crf 24 -c:a aac -b:a 160k -movflags +faststart out-share.mp4` (~47 MB/100 s).

## Kit pitfalls seen in videos

- **Alert** is a 2-column grid (icon, text). Without an icon the description lands in a narrow second column —
  always give it an `<svg>` first child.
- **Card** lays children out in a column; for a row of Badges wrap them in a `div` with `flex-wrap: wrap`.
- **VictoryBanner** is wide: scale it (~0.75) so the title is not clipped by the art box.
- An SVG `<image>` needs `width`/`height` attributes, not `w`/`h` (spreading a `{x, y, w, h}` box silently fails).
- A greyscale "sketch" filter must map to light graphite (linear slope ~0.55, intercept ~0.42), not to black.
