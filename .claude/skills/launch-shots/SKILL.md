---
name: launch-shots
description: Render launch and marketing gallery images (Product Hunt, social, README) from the real Cozy UI components. Use when asked for new screenshots, gallery images or launch slides. Mounts each scene alone in a dev harness; never screenshots the docs pages.
---

# Launch shots

Gallery images are made by mounting components ourselves, one scene at a time, and composing slides around them.
Do not screenshot the docs site: its chrome, scroll and fullscreen buttons get in the way.

## Pieces

- `shots.html` (repo root, dev only): the harness page. Its boot script sets `data-palette` and `data-material`
  on `<html>` from the query, then loads `src/shots/main.tsx`.
- `src/shots/main.tsx`: mounts `#shot` at `?w` × `?h` (default 1180×760) on the page-sky gradient
  (`cz-glass-backdrop` under glass). Cutout scenes are transparent and shrink-wrapped. Under Paper it starts the
  pencil painter with `motion: "none"`. It sets `body[data-ready]` once fonts are in and the scene has settled
  (`?settle=` ms; 3500 for Paper, else 1200), and `body[data-target]` when the scene names a target.
- `src/shots/scenes.tsx`: the `SCENES` registry. Each scene is `{ about, kind: "stage" | "cutout", render, target? }`.
  - `stage`: a whole screen (HUD, character screen, shop, the materials and sound comparisons, install).
  - `cutout`: one floating piece on transparency (`card` with `?card=n`, `wallet`, `tree`, `lantern`).
  - Spatial scenes (`spatial-shop`, `spatial-map`, `spatial-panel`, `spatial-perks`) use `target`
    `[data-slot=spatial-stage]`, so only the 3D stage is captured, not the demo toolbar.
- `scripts/launch-shots.mjs`: starts Vite (port 5199, base `/cozy-ui/`), opens Chromium with swiftshader for WebGL,
  shoots each scene at DSF 2, then composes each slide (1270×760 CSS, 2540×1520 PNG): headline with an `<em>`
  highlight, subline, a browser frame holding the scene, a floating cutout, the village path, tree and lantern.

## Slides

`SLIDES` in the script is the gallery, in order. Paper is the main style; Plastic and Liquid Glass come late,
in the "more materials" slide. The story is 2D, 3D, VR and AR support.

A slide is `{ id, title: [plain, highlighted], sub, scene, palette, material, size?, actions?, float }`, or
`{ ..., tiles: [{ label, scene, size?, actions? }] }` for the 2×2 hero.

- `size` shrinks the scene's CSS box so it reads bigger in the frame.
- `actions` run before capture: `{ click: "VR" }` clicks a text, `{ button: "Name" }` presses a button by its
  accessible name, `{ wait: ms }`. With Emulated Quest 3 on (the default), choosing VR or AR in a spatial demo
  enters the emulated session at once, so the Quest controllers show in place: `[{ click: "VR" }, { wait: 8000 }]`.

## Run

```bash
node scripts/launch-shots.mjs
```

```bash
node scripts/launch-shots.mjs --only 04-vr
```

Output: `.launch-shots/raw/*.png` (each scene) and `.launch-shots/slides/*.png` (the gallery). `.launch-shots/` is
gitignored. Look at every slide before using it: a 3D scene that is blank or cut means the wait was too short or
the target missed.

## Adding a scene

1. Add an entry to `SCENES` in `src/shots/scenes.tsx`; import the component or docs example it shows.
2. Check it alone: open `http://localhost:5199/cozy-ui/shots.html?scene=<id>&palette=village&material=paper`
   (the script's server, or `pnpm dev`).
3. Add or change a slide in `SLIDES` and render it with `--only`.

## Product Hunt

Upload each slide with `prepare_launch_asset` (kind `gallery`), then `update_launch` with `galleryAssetIds` in
slide order. A scheduled launch answers with a `needs_confirmation` preview: show it to the user and resend with
the `confirmation_token` only after they approve.
