# Conviction: Product Hunt gallery, rebuilt for Goozz UI

## Goal
Owner (2026-12-13): "không không, em render component rồi làm nhé check các screenshots hiện tại cho đúng, dùng skill em nhé" and earlier "gen lại các screenshot theo tên và font mới luôn em nhé".
In plain words: rebuild the 9 Product Hunt gallery images and the thumbnail in the SAME design as the live gallery (reference: /tmp/claude-0/s/489043023506/scratchpad/ph-old/01.img … 09.img, thumbnail 10.img), by rendering the real components, so every image shows the new name, the new font and the goose logo.

## Why
The launch is 2026-12-15 00:01 PT. The live images still say Cozy (cozy-ui URL in the browser bar, "Cozy Spatial", "143 cozy React components", `npm install @0xtrou/cozy-ui`, "Install Cozy UI", the old font).

## Taste (copy the live gallery)
- 2540x1520, cream sky gradient, a brown dirt path/hill across, round trees left, red lanterns right, dotted path line.
- Bold headline at top with a highlighted phrase (mustard underline-bar), a short grey subline.
- A browser frame (traffic lights, URL bar) holding real rendered components in the Paper material, plus one floating tilted Paper item card on the right.
- Same 9 slides, same order and same headlines, with words fixed for the rename:
  1 One kit for 2D, 3D, VR and AR. (2x2 grid 2D/3D/VR/AR)  2 2D, drawn in coloured pencil.  3 The same UI, now in 3D.  4 Step inside with VR.  5 Put it in your room with AR.  6 Your in-game shop, done.  7 Sounds like it looks.  8 More materials: Plastic and Liquid Glass.  9 One prompt. Fully installed.
- Thumbnail 480x480: the goose mark (governance brand assets / public/logo-badge.svg in the repo).

## Non-negotiables
- No "cozy"/"Cozy" anywhere in an image as the product name. Adjective use is replaced too ("143 playful React components"). "Cozy Spatial" → "Goozz Spatial".
- URL bar: framework.solo.engineer/goozz-ui. npm: `npm install @goozz-ui/ui`. shadcn line uses the goozz-ui registry as the docs show it now.
- Font: Goozz Paper (the repo's current src/fonts, the wider one) for headline and UI.
- Real components rendered from this checkout's build, not drawn mock-ups. No made-up numbers or features.
- No commits, no pushes, no publishing, no Product Hunt calls.

## Done means
- 9 PNGs (2540x1520) + thumbnail PNG (480x480) in /tmp/claude-0/s/489043023506/scratchpad/ph-new/.
- A side-by-side contact sheet old vs new.
- The generator script lives in the repo at scripts/ph-gallery/ (re-runnable with one command), uncommitted.
- Each image checked by eye at full size: no Cozy, no clipped text, no blank 3D canvas.

## Out of scope
Video, PH text fields, merges, deploys.

## Decisions
- 2026-12-13: launch date kept 15/12 (owner: "Giữ 15/12").
