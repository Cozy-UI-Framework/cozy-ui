# Review: feat/paper-kit (fast flow, one review of the finished change)

Verdict: CHANGES REQUIRED (2 blockers, 2 mediums, rest low). Reviewer: Sonnet. Evidence screenshots: scratchpad shots (not committed).

## Blockers
1. Lantern (dark) paper text is not readable. Measured on /docs/materials/ card, 1280px, text-free band of the card, vs --cz-text #f3e7c9: median contrast 2.70, 81.6% of pixels below 4.5, min 1.00 (muted #e3d6b9: median 2.31, 89.7% below AA). Light palette: min 10.98 (fine). Seen on Materials stage, Card page, Spatial page badges/cards, Pump Station outline buttons. scripts/check-contrast.mjs:~85-95 tests an invented speck set (sheet + 10% white, + 18% #fff7ee), not the painter's real specks (near-white), so the gate passes while the page fails. Fix: dark palettes need a darker/lower-ink sheet (pale ink ~0.25, or paint specks toward the sheet not toward white), and the contrast gate must measure real pixels (render a card, sample p5 contrast under text).
2. SpatialPaper loses its state when a mesh has an inline `userData={{...}}` prop: ppReveal becomes NaN and the surface stays blank paper (grey). src/paper/spatial-paper.tsx:232,249,254,260,262 store ppStart/ppStyle/ppRoot/ppLander on `o.userData`; R3F reassigns userData on re-render (pump-station-scene.tsx:161,167,172,185 pass `userData={{ spatialOccluder: true }}`). Probe on the Pump Station: ppReveal NaN on #c9a979 plinth, #e9c77e body, #b04a2c drum, others; 1.10 elsewhere. This is the flat grey body in xr-shots/pump-station-paper-vr.png. Fix: keep the per-piece state in a WeakMap<Object3D, {...}> (or on the material's ppU), and guard `Number.isFinite(start)`; add a test.

## Medium
3. Paper tokens leak into nested plastic/glass. paper.css:25-28 sets --cz-depth-lift, --cz-outline, --cz-shadow-specular/rim/bevel/plastic, and :42 --cz-text-muted on the paper element; custom properties inherit. Computed on /docs/materials/ with html=paper: nested glass stage gets shadow-plastic/specular = none and rim/bevel transparent (plastic stage is saved only by tokens.css:443); both get depth-lift 6px (7px), outline #976b48, and in Lantern text-muted #e3d6b9. Contradicts "nested data-material switches back". Fix: re-declare the plastic defaults in `[data-material="plastic"], [data-material="glass"]` after the paper block, or give the paper values only through the scoped rules.
4. Painter dispose/re-init: painter.ts:172 `if (!el.__pp)` keeps __pp true after dispose (:196), so a second init never re-observes the element (no ResizeObserver, stale __ppSchedule). motion.ts:193 disconnect() does not clear data-pp-wait on held-but-unpainted elements, so they stay visibility:hidden. Also the module-level motionCtl is shared: disposing one of two concurrent inits nulls it for the other. Hits usePaperPencil with changing options and StrictMode/HMR. (Read from code, not run.) Fix: per-init state (WeakSet per init), clear data-pp-wait and __pp in dispose.

## Low
5. Perf (SpatialPaper painted faces): 24 extra texture samples per fragment plus 3 triplanar reads, every frame, even after the draw-on is finished. Not a merge blocker for the docs (opt-in material, Spatial plastic unaffected: SpatialPaper inactive renders a plain group), but the Quest claim is unmeasured; do not call it Quest-ready. Follow-up: per-texture ink mask baked once and re-baked on map.version change; fewer ring taps; unroll with constant offsets; add a `quality` prop. Cheap now: make the ring loops conditional on `ppReveal < 1` is wrong (mask is needed after), so do the bake.
6. spatial-paper.tsx:214-215 `outline` memo has [] deps and `tone` only [tint]: a palette switch keeps the old outline/tint. Add the palette to deps.
7. Badge text on crayon fills (Lv 4, Rain, game-ui "Game Kit") has hatch/speck marks under white text; the label solve is only applied to kind "button" (painter.ts TARGETS). Apply the focus/labelSafe solve to .cz-badge (or lower ink).
8. Materials stages at 1280: three ~210px stages; "Rice field" and "Auto-harvest" wrap in plastic and paper, the lead text touches the stages (no gap). Readable, cramped. Use 2 columns with Paper spanning, or wider stages.
9. shadcn registry: cozy-theme ships cozy.css with url("./paper-tex/*.png") but registry:file cannot carry the PNGs, so shadcn installs get flat crayon (no error). Document it.
10. Tests: paper-grain.test.mjs asserts typeof/"is a class" only; no test covers painter.ts, motion.ts, paperifyMaterial or the SpatialPaper scan loop (hence #2, #4 shipped). Docs claim "labels solved to 6:1" which is false for body text in Lantern.
11. Components hidden by [data-pp-wait] stay invisible in full-page screenshots/print until they scroll into view (IntersectionObserver gating); by design, note only.

## Checks run
- Build was fresh (dist newer than src). vite preview on 4421, stopped (pid 31107).
- Screenshots home/materials/button/card/game-ui/spatial/pump at 1280 and 390, light and Lantern: viewed. Light is good; Lantern fails readability.
- Reduced motion (button page): 0 data-pp-wait, all painted; normal motion: below-the-fold wait until in view (ok).
- SSR: dist/paper/index.js imports in node, initPaperPencil() no-op; dist/paper has no three import; styles.css has 0 paper rules (360 KB), cozy.css 33; paper.css + 4 tiles in dist; exports ./paper, ./paper.css ok; registry files exist.
- Harness (esbuild + SwiftShader): paperifyMaterial renders red/gold/tan/blue boxes correctly in isolation, so shader math is fine; the grey body is the NaN reveal.
- Not run: pnpm xr, full gates (integrator ran them), real-GPU/Quest timing.
