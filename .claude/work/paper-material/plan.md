# Plan: Paper material in Cozy UI (one unified PR)

Slug paper-material. Binding: conviction.md (one PR: 2D + Spatial 3D + VR/AR + docs + registry + package + motions). BASE = feat/paper-kit @ 2da151f8. Prototype = `git show origin/feat/paper-material:prototypes/paper/<file>`. It is not on BASE, so there is nothing to remove; do not add it.

## Approach (what Glass does, and Paper copies)
Glass reaches the kit through: `src/styles/glass.css` (`@scope ([data-material="glass"]) to ([data-material="plastic"])`, inside `@layer components`), imported by `src/styles/index.css` and `src/lib.css`, concatenated into `public/r/cozy.css` by `scripts/build-tokens.mjs`, numbers in `src/tokens/tokens.json` `base.glass`, Spatial via `resolveSpatialMaterial` in `src/spatial/material.ts` + `theme.ts` + `input.tsx` (provider reads `[data-material]`), checks in `scripts/check-contrast.mjs`, `tests/kit-css.mjs`, `tests/spatial-material.test.mjs`, docs in `Materials.tsx`, home in `materials-data.ts`. Paper adds the same channels plus one thing Glass does not have: a canvas painter (JS). So Paper = CSS skin (works alone) + optional painter (richer) + Spatial re-skin wrapper.

## Decisions
1. **Painter lives in `src/paper/`** (new dir, dependency-free `.ts`, no three, no React except `react.tsx`). Public entry `@0xtrou/cozy-ui/paper` (new lib entry `paper/index`, explicit `./paper` export, listed before `./*`). Not re-exported from the root index (keeps 2D index minimal; `pack-assets` already forbids three there). SpatialPaper is exported from `@0xtrou/cozy-ui/spatial` (3D entry only).
2. **Enabling it**: explicit, never auto-init at import. Non-React: `initPaperPencil(root?, options?) => dispose`. React: `usePaperPencil(options?)` (effect only, so SSR/prerender safe; returns nothing). `<html data-material="paper">` alone gives the CSS-only look. Painter paints only elements whose nearest `[data-material]` is `paper`, so it can stay mounted while the user switches material. The docs mount it lazily (`PaperRuntime`, dynamic import) so it is not in the main bundle.
3. **paper.css**: `src/styles/paper.css`, imported in `index.css` and `lib.css` after glass.css, concatenated into `public/r/cozy.css` (build-tokens) and so into npm `styles.css`/`cozy.css`. No PNG assets: the prototype's `tex/crayon-*.png` do not exist on the branch; CSS-only mode uses gradient stand-ins, JS mode paints per-element canvases (kills backgrounds via `[data-paper-art]`).
4. **Motion API (proposal; PR lists it)**: default ON = `"cartoon"` (prototype behaviour; max 1.3 s, only `visibility`/Web Animations, never blocks, never sets `animation`/`transition`). Opt out/in, most specific wins: `data-pp-motion="cartoon|draw|none"` on element or ancestor > CSS `--pp-motion` > `initPaperPencil(root,{motion})` / `usePaperPencil({motion})`. Pencil sprite: `data-pp-pencil="show|none"` > `--pp-pencil` > `{pencil}`. Always off under `prefers-reduced-motion` and when `--cz-motion-base` is `0ms`. Spatial: `<SpatialPaper motion="cartoon|draw|none">`, per object `userData.ppMotion`.
5. **Spatial**: both. Theme branch: `CozySpatialMaterial = "plastic"|"glass"|"paper"`; `resolveSpatialMaterial` returns `requested:"paper"`, `effective:"plastic"`, `isGlass:false`, and new `isPaper:boolean`; `readDomMaterial` and `SpatialProvider.syncScoped` accept `"paper"`. Components keep drawing plastic (no per-component branch, so every Spatial component is covered by construction). Look: `<SpatialPaper>` (inside `<Canvas>`) re-skins the lit/painted materials with the prototype shader; `active` defaults to `colors.isPaper` and the group is keyed on it, so one wrapper serves all materials and toggling remounts to fresh materials. File `src/paper/spatial-paper.tsx` (NOT in `src/spatial/`: `spatial:collect` would add it to `spatial-core` and rewrite any `spatial-*` registry item). Registry items `paper` and `paper-spatial` (not `spatial-*`).
6. **Feature gates and reduced motion kept**, but as pure testable functions (`modes.ts`): `detectFeatures` (draw = SMIL + `color-mix` + `URL.createObjectURL`; sweep = `CSS.registerProperty`; land = `scale` + additive WAAPI; a missing feature drops only that piece, the art always paints), `resolveMotionMode`, `resolvePencilShown`, `kitMotionScale`. Reduced motion: painter `none`, CSS `[data-pp-wait]{visibility:visible}`, Spatial `motion` forced `none`. Label safety kept: 2D `labelSafe` (CTA 6:1 target), 3D clamp (6:1 solve, 5:1 floor); numbers come from tokens (Step 0).
7. **Tests** (all dependency-free, run in CI without node_modules): `paper-color`, `paper-contrast`, `paper-modes`, `paper-grain` (rng determinism, paper grain rank), `paper-css` (scope, `--cz-*` only, motion props, per-palette outline hex drift gate, coverage vs glass), `paper-package` (exports, no three in `src/paper` except `spatial-paper.tsx`, SSR import safe), `paper-spatial` (resolve + pure math), `home-materials` updated. `scripts/check-contrast.mjs` gains a Paper block. `pnpm xr` gains `XR_MATERIAL=paper`.
8. **Generated files have ONE owner: Opus at integration**: `public/r/*`, `src/styles/tokens.css`, `src/spatial/tokens.ts`, `packages/cozy-ui-mcp/data.json`, `src/spatial/index.ts` marker blocks, README marker blocks. Implementers revert them (`git checkout -- <file>`) if a command rewrote them.

## Architecture and exact public API (`src/paper/`)
`types.ts` (Step 0, final):
```ts
export type RGB = [number, number, number];
export type RGBA = [number, number, number, number];
export type PaperMotion = "cartoon" | "draw" | "none";
export type PaperOptions = { motion?: PaperMotion | boolean; pencil?: boolean };   // defaults: "cartoon", true. true = "cartoon", false = "none"
export type PaperFeatures = { draw: boolean; sweep: boolean; land: boolean };
export type FeatureEnv = { supports?: (prop: string, value: string) => boolean; smil?: boolean; objectUrl?: boolean; registerProperty?: boolean; additiveAnimation?: boolean };
```
`color.ts` (A): `clamp, rng(seed)=>()=>number, gauss(R), toRGB(css):RGBA, mix(a,b,t), shade(c,t), css(c,a?), jitterColor(c,dh?,ds?,dl?), PAPER: RGB`.
`contrast.ts` (A): `relL(c), contrast(a,b), CTA_CONTRAST=6, labelSafe(fill,label,target=CTA_CONTRAST):RGB`.
`grain.ts` (A): `Paper, Pencil, paintPencil(w,h,o), MOTION, motionFrame, paintWaxTile(o) => {canvas, coverage}` (port of prototype; `paintCrayonTile` dropped).
`modes.ts` (A, pure): `detectFeatures(env?)`, `resolveMotionMode({canDraw,reduced,kitScale,attr,cssVar,pageDefault}):PaperMotion`, `resolvePencilShown({attr,cssVar,pageDefault}):boolean`, `kitMotionScale(raw:string):number`, `durationFor(area,mode:"enter"|"redraw"):number`.
`motion.ts` (B): `motionSVG, makeMotion(parentOf), holdKit, releaseKit`. `painter.ts` (B): `TARGETS, initPaperPencil(root?: Document|Element, options?: PaperOptions): () => void` (no-op dispose when `document` is undefined), `replayPaper(root?)`. `react.tsx` (B): `usePaperPencil(options?: PaperOptions & { enabled?: boolean; root?: Document|Element|null }): void` (`"use client"`). `index.ts` (B): re-exports those + `PAPER_BOOT` (the `<head>` no-flash snippet string, like `PALETTE_BOOT`) + types.
`spatial-paper.tsx` (D): `SpatialPaper(props: SpatialPaperProps)`, `paperifyMaterial(m, wax, opts)`; `SpatialPaperProps = { scale?:number(3.6); ink?:number(1); tile?:object; tint?:string; tintAmount?:number(0.35); motion?:PaperMotion|boolean("cartoon"); duration?:number(1.2); speed?:number(1); progress?:number; active?:boolean; children }`. Pure helpers in `spatial-paper-math.ts` (D): `land(t)`, `lineColor(outline)`, `resolveStyle`.

## Streams (disjoint files; all start from BASE + Step 0)
- **A** painter core + pure logic + its tests (`src/paper/{color,contrast,grain,modes}.ts`, `tests/paper-{color,contrast,modes,grain}.test.mjs`). Port of paper-pencil.js 9-360 and 261-297, 436-470 logic.
- **B** painter binding, React, package, docs, home (`src/paper/{motion,painter,react,index}.ts(x)`, package wiring, docs Materials/PaperRuntime/App mount, materials-data flip, README/CONTRIBUTING, prerender text, package/ssr tests). Port of 361-617.
- **C** paper.css + tokens/build wiring + contrast script + CSS tests (`src/styles/paper.css`, `index.css`, `lib.css`, `build-tokens.mjs`, `check-contrast.mjs`, `tests/kit-css.mjs`, `tests/paper-css.test.mjs`). Port of cozy-paper.css, extended to glass coverage.
- **D** Spatial: theme branch, SpatialPaper, registry items, demo stage, xr (`src/spatial/{material,theme,input}.ts(x)`, `src/paper/spatial-paper*.ts(x)`, `src/docs/spatial/demo-stage.tsx`, `src/docs/examples/demo-pump-station.tsx`, `registry.json`, `scripts/xr-check.mjs`, spatial tests).

## Order and waits
Step 0 (Opus) -> create worktrees -> A, B, C, D run in parallel. **Wait 1**: Opus merges A+B+C+D, runs `pnpm tokens`, `pnpm spatial:collect`, `pnpm registry`, `pnpm test`, `pnpm contrast`, `pnpm typecheck`, `pnpm build`, `pnpm build:package`, `pnpm xr` (XR_MATERIAL=paper), reverts nothing generated but commits the regenerated ones once. B's `tests/paper-css.test.mjs` coverage checks and every screenshot script of B/C/D need merged CSS+painter: they are run at Wait 1 (the briefs say so). **Wait 2**: Sonnet reviewer, one fix pass. PR text lists the motion default.

## Step 0 (Opus, before worktrees; exact)
1. `src/tokens/tokens.json` `base.paper`: `{"cta-contrast":{"value":"6","note":"label on a pencilled CTA: WCAG ratio the painter solves for (AA is 4.5, specks lighten the face)"},"label-floor":{"value":"5","note":"3D: no texel under a label gets worse than this ratio"}}`. Run `node scripts/build-tokens.mjs`; keep regenerated tokens.css, spatial/tokens.ts, public/r/cozy.css.
2. Create `src/paper/types.ts` exactly as above.
3. Create signature stubs that `throw new Error("not ported")` (A replaces them) with the exact exports listed above in `color.ts`, `contrast.ts`, `grain.ts`, `modes.ts`; so B and D typecheck. Stub `paintPencil(w:number,h:number,o:Record<string,unknown>): {canvas:HTMLCanvasElement; pad:number; lift:number; motion:any}`; `MOTION = {outline:[0,.28],fill:[.28,.82],content:[.76,1],ramp:.035,fps:12} as const`; `paintWaxTile(o?:Record<string,number|number[]>): {canvas:HTMLCanvasElement; coverage:number}`.
4. Add `src/paper` to `tsconfig.lib.json` include is B's task, not Step 0.

## Repository rules and how they are met
`--cz-*`/`cz-*` only (paper-css test); motion only translate/scale/rotate/opacity (+ visibility/clip-path/color for the draw-on, as in the prototype: flagged in review); WCAG AA all palettes light + Lantern (check-contrast Paper block + labelSafe); keyboard/SR unchanged (no markup change; Spatial mirror untouched); reduced motion (above); prerender no hydration error (no DOM at import, effect-only init, painter attributes are applied post-hydrate); 2D free of three (pack-assets check + paper-package test); husky gates (contrast, test; typecheck, build:package); `pnpm build`, `spatial:check`, `pnpm xr`; PR template: tick Visual, Motion, New feature, Docs; screenshots 390/1280, village + Lantern. No new runtime dependency. Commit identity DEC-010 and no merge/release without owner.

## Risks and judgment calls
- Riskiest: the Spatial wrapper re-skins materials by `onBeforeCompile` scans (every 15 frames); materials Spatial recreates on state change are re-scanned; toggling away from paper relies on remount (`key`). Checked in prototype on three 0.159/0.187 only.
- CSS-only Paper looks poorer than painted (no PNGs). Accepted; open question.
- Coverage: Glass touches ~199 classes, prototype Paper ~47. C must cover every Glass component class or explicitly list it as "plastic with paper tokens"; the paper-css test enforces one or the other.
- Header: `setMaterial` here only toggles glass (the other branch generalises it); Paper is not switchable from the header until that branch merges. Not planned here.
- Prototype `:not(#_)` specificity hack is kept inside `@layer components`; it is a smell, review may replace it with `@scope` order.
- Haiku-hard files: `grain.ts` (dense), `spatial-paper.tsx` (GLSL). Briefs say port verbatim, only type it.

## Open questions (owner)
1. Motion default ON (proposed) or opt-in?
2. Ship four small crayon PNG tiles for the CSS-only look, or accept gradient stand-ins?
3. Version bump 0.13.0 at release time; export painter also from root index?

## Amendments (Opus, 2026-12-12, after the owner's answers)
- Owner decided: motion default ON ("cartoon"), as proposed (open question 1 closed).
- Owner decided: ship the four real crayon PNG tiles (open question 2 closed). Step 0 added them at `src/styles/paper-tex/crayon-{light,dark,fine,hatch}.png` (~180 KB total, generated by our own `scripts/gen-paper-tex.py`, also added in Step 0). C uses them in paper.css (`url("./paper-tex/crayon-*.png")`) and makes `build-tokens.mjs` copy the folder to `public/r/paper-tex/`; B makes the npm package ship them so `styles.css`/`cozy.css` resolve them (see brief amendments).
- The header material menu (PR #43) is merged into BASE: `setMaterial("paper")` works once Paper's status is "ready". The header risk is gone.
- Stream D waits: a running change (`feat/xr-emulator-ui`) edits `demo-stage.tsx`, `demo-pump-station.tsx` and `scripts/xr-check.mjs`. D starts from a BASE that includes it.
