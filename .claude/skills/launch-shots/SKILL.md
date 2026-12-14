---
name: launch-shots
description: Render launch, store and README images (Product Hunt gallery, Goozz Play capsules and heroes, README cards, the og.png social card) from the real Goozz UI components, games and films. Use when asked for new screenshots, gallery images, store art, launch slides or a social card. Mounts each scene alone in a dev harness and plays it; never screenshots the docs pages and never uses an image model.
---

# Launch shots

Marketing and store images are made by mounting the real components, games and apps ourselves, one scene at a time, and
composing slides around the screenshots. Do not screenshot the docs site (its chrome, scroll and fullscreen buttons get in the
way), and do not draw art with an image model: every picture is a real screenshot or a real film frame.

## Pieces

- `shots.html` (repo root, dev only): the harness page. Its boot script sets `data-palette`, `data-material` and `data-font`
  on `<html>` from the query and turns IWER's DevUI off, then loads `src/shots/main.tsx`. `vite build` takes only
  `index.html`, so the harness is never prerendered, in the sitemap, in `llms.txt` or in the agent-file audit.
- `src/shots/main.tsx`: mounts `#shot` at `?w` × `?h` (default 1180×760) on the page-sky gradient
  (`gz-glass-backdrop` under glass). Cutout scenes are transparent and shrink-wrapped. Under Paper it starts the
  pencil painter with `motion: "none"`. It sets `body[data-ready]` once fonts are in and the scene has settled
  (`?settle=` ms; 3500 for Paper, else 1200), and `body[data-target]` when the scene names a target.
- `src/shots/scenes.tsx`: the `SCENES` registry. Each scene is `{ about, kind: "stage" | "cutout", render, target? }`.
  - `stage`: a whole screen (HUD, character screen, shop, the materials and sound comparisons, install).
  - Store games (`tiny-farm`, `memory-match`, `bop-the-mole`): the same docs examples the store's player
    (`/play/<id>/play`) runs, on a card; target `[data-shot-target]`. `pump-station`: the 3D control room, target its
    `[data-slot=game-shell]` (the mode bar above is left out).
  - `cutout`: one floating piece on transparency (`card` with `?card=n`, `wallet` with `?coin=&gem=`, `gauge`, `score`
    with `?text=`, `tree`, `lantern`, `sun`).
  - Spatial scenes (`spatial-shop`, `spatial-map`, `spatial-panel`, `spatial-perks`) use target
    `[data-slot=spatial-stage]`, so only the 3D stage is captured, not the demo toolbar.
- `scripts/launch-shots.mjs`: starts Vite (port 5198, base `/`), opens Chromium with swiftshader for WebGL, mounts and plays
  each scene, shoots it at DSF 2 and composes the images (fonts: Goozz Sans Display and Text from `src/fonts`, CSS:
  `public/r/goozz.css`). Everything it writes on the way goes to `.launch-shots/` (gitignored): `raw/`, `html/`, `frames/`,
  `slides/`, `store/`, `readme/`.

## Modes

```bash
node scripts/launch-shots.mjs                        # gallery slides: .launch-shots/slides/*.png (2540x1520)
node scripts/launch-shots.mjs --only 04-vr           # one slide
node scripts/launch-shots.mjs --store                # Goozz Play art into public/play/art/ and src/play/art/manifest.json
node scripts/launch-shots.mjs --store --only pump    # one store item
node scripts/launch-shots.mjs --readme               # README images into .github/readme/
node scripts/launch-shots.mjs --og                   # public/og.png (1200x630, drawn at 2x and scaled down)
```

- **Gallery** (`SLIDES`): Paper first, then 2D, 3D, VR and AR, then the other materials. A slide is
  `{ id, title: [plain, highlighted], sub, scene, palette, material, size?, actions?, crop?, float }`, or
  `{ ..., tiles: [{ label, scene, size?, actions?, crop? }] }` for the 2×2 hero.
- **Store** (`STORE`): per item a capsule (616×353 CSS, written at 1x, 2x and 3x: 616, 1232 and 1848 px wide) in the slide
  style (headline with one highlighted phrase, the screenshot in a browser frame, a floating real kit piece, the tree and the
  village path), and for the featured items a hero backdrop (1920×620 at 1x and 2x) in `heroPalette`: scenery only, since
  the store's title card and capsule cover it. Options: `frames` (a film, below), `cover` + `shotBox` (crop a wide scene to
  its subject with CSS `object-view-box`), `maxH`, `float`, `alt` (goes into the manifest).
- **Films** use real frames, never drawn ones: `paper` is ffmpeg on `public/media/goozz-ui-paper.mp4`; `launch` is Remotion
  stills of `video/` (`GoozzLaunch`, muted; run `npm install` in `video/` first; the film itself is only on YouTube);
  `aegon` is the card of the owner's YouTube thumbnail, `public/play/art/aegon-film-poster.jpg`, which is also the film's
  poster and is never changed.
- **README** (`README`): the 2×2 hero (1640 px JPEG) and one capsule-style card per game or screen (1232 px JPEG).

## Actions

`actions` run in order before the capture: `{ click: "VR" }` clicks a text, `{ button: /^Start$/ }` presses a button by its
accessible name (forced, so floating ripe plots can be clicked), `{ radio: /Corn/ }` picks a toggle, `{ mouse: [x, y] }`
moves the pointer away, `{ bop: ms }` presses every mole that is up for that long, `{ until: selector, count }` waits until
that many elements match, `{ xr: pose }` poses the emulated headset and controllers, `{ wait: ms }`. `ACT` holds the store's
plays: Tiny Farm plants, sells and replants; Memory Match turns two pairs and one card (it deals with seed 7, so the script
knows the pairs); Bop the Mole plays a Hard round and waits for two moles; the pump waits for WebGL and takes the Front camera.
With Emulated Quest 3 on (the default), choosing VR or AR in a spatial demo enters the emulated session at once:
`[{ click: "VR" }, { wait: 8000 }, { xr: POSE }, { wait: 1500 }]`. Toasts and the emulated-session bar are hidden in the shot.

## Check every image

Contact-sheet the outputs (`montage` from ImageMagick) and look at each one before committing: a blank or grey 3D frame
means the wait was too short, a cut headline or frame means the scene size or `maxH` is off, and a game in its start state
means the actions did not run. Check the store at DSF 2 (`/play/`, `/play/<id>/`): the item page shows the capsule at about
940 CSS px, so it must load the 1848 px file. The kit illustrations inside the games (`public/art/<material>/`) are product
content: show them as the games do, do not replace them here.

## Adding a scene

1. Add an entry to `SCENES` in `src/shots/scenes.tsx`; import the component, game or docs example it shows.
2. Check it alone: `http://localhost:5198/shots.html?scene=<id>&palette=village&material=paper` (the script's server, or
   `pnpm dev` on its port).
3. Add or change an entry in `SLIDES`, `STORE` or `README` and render it with `--only`.

## Product Hunt

Upload each slide with `prepare_launch_asset` (kind `gallery`), then `update_launch` with `galleryAssetIds` in
slide order. A scheduled launch answers with a `needs_confirmation` preview: show it to the user and resend with
the `confirmation_token` only after they approve.
