# Conviction: Paper, the third material of Cozy UI

_Slug: paper-material · Opened: 2026-12-12 · Owner confirmed: pending_

## Goal
- In the owner's words: "sau khi xong thì bắt đầu plan full paper (đi theo workflow nhé)" · "bắt đầu plan paper material theo workflow đi em, confirm lại workflow nhé".
- Restated: bring the Paper material (coloured pencil on paper) from the prototype on branch `feat/paper-material` (`prototypes/paper/`) into the kit as a first-class material next to Original (plastic) and Liquid Glass: `data-material="paper"` in 2D, Paper in Cozy Spatial (3D, VR, AR), the cartoon draw-on motion, docs, registry, package, tests, and the home turned from "Soon" to live.

## Why it matters
Paper is the release the marketing home (PRs #39, #41) was rebuilt for. It is the kit's most distinctive look: hand-drawn, warm, tactile. It must feel as finished as Liquid Glass on every surface the kit supports, or it hurts the brand.

## What exists (prototype, verified earlier in this work)
- `paper-pencil.js` (617 lines): the 2D painter (paper grain, wax pencil, outline pencil, CTA contrast solve) and the draw-on motion (`initPaperPencil(root, { motion, pencil })`, `replayPaper`, feature-gated fallbacks).
- `cozy-paper.css` (212 lines): the `data-material="paper"` skin, motion states, opt-in/out (`data-pp-motion`, `--pp-motion`, `data-pp-pencil`, `--pp-pencil`).
- `cozy-paper-spatial.jsx` (185 lines): `<SpatialPaper>`, a three.js shader re-skin with outline pencil, label-contrast clamp and 3D draw-on; checked on three 0.159 and 0.187 and in VR/AR through IWER.
- Demos, test pages and the published guideline (artifact WhNCFSsrcZC23QCjzbqBep).

## Taste and principles (shown by the owner across this work)
- Cozy, toy-like, tactile; the pencil look is drawn, not filtered; motion is a cartoon draw-on, never slow or blocking.
- Same components, same API: switching material changes the skin, never the markup or props (like Liquid Glass).
- Opt-in and opt-out of motion and of the pencil outline, by attribute and by CSS variable.
- Readability first: labels always meet contrast (the CTA solve and the 3D label clamp stay).

## Non-negotiables
- Every kit rule: `--cz-*` variables and `cz-*` classes, translate/scale/rotate/opacity motion, WCAG AA in every palette in light and Lantern, keyboard and screen reader, motion stops under `prefers-reduced-motion`, prerender with no hydration error, 2D pages free of three.js.
- Repo gates: husky pre-commit (`pnpm contrast`, `pnpm test`) and pre-push (`pnpm typecheck`, `pnpm build:package`), `pnpm build`, `pnpm spatial:check`, `pnpm xr` (IWER emulator, PR #40) for VR/AR, PR template and `scripts/check-pr.mjs`.
- No new runtime dependency for consumers unless the plan shows it is needed and the owner agrees.
- Commit identity DEC-010; nothing merged, deployed or released (npm) without the owner's yes.

## Done means
- [ ] `data-material="paper"` works on every 2D component the kit ships (same coverage as glass), with the pencil painter and draw-on motion, opt-in/out as in the prototype.
- [ ] Cozy Spatial: Paper on every spatial component, in 3D and in VR/AR (`pnpm xr` passes with Paper on).
- [ ] Shipped through every channel the kit uses: npm package, shadcn registry items, plain CSS; the MCP data and docs updated.
- [ ] Docs: the Materials page covers Paper; the home and the header menu flip Paper to "ready" (one status change).
- [ ] Tests: unit tests for the painter's logic (contrast solve, feature gates, motion modes), boundary tests as for glass, screenshots at 390 and 1280 px, light and Lantern, 2D and 3D/XR.
- [ ] All gates pass; `prototypes/paper/` is removed once its content lives in the kit.
- [ ] A PR with the template filled in; release (version bump, npm) only on the owner's yes.

## Out of scope
- New components; a fourth material; changes to plastic or glass beyond what Paper needs.

## Open questions (for the owner)
1. ~~Release shape~~: decided, one unified PR (see Decisions).
2. ~~Motion default~~: decided, on by default (see Decisions).
3. Version: minor bump (0.13.0)? Decided at release time; not needed to build.

## Decisions
- 2026-12-12: one unified, large PR that includes the whole Paper material (2D, Spatial 3D, VR/AR, docs, registry, package) and the Paper motions (owner: "1 unififed pr lớn, include toàn bộ paper material em nhé, và cả paper motions nữa").

- 2026-12-12: Paper motion (cartoon draw-on) is ON by default, opt-out by attribute, CSS variable or option, always off under reduced motion; ship the four real crayon PNG tiles (owner: "đồng ý cả 2, làm luôn đi em").

## Outcome
_pending_
