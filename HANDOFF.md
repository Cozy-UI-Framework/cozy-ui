# Handoff: Goozz Spatial on `feat/enhancement`

A note for whoever picks this branch up. It belongs to this branch: delete it, with `.claude/work/`, when the branch
is merged. Rewritten 2026-12-12 (evening) after the cloud session that finished the previous note's list and took the
kit to parity. Everything below was read from the tree, the tests or the browser that day.

## Where it stands

- **Draft PR #38** (`feat/enhancement` → `main`): https://github.com/goozz-ui/goozz-ui/pull/38. It replaces
  draft #37, whose content (`.claude/settings.json` turning on the `conviction-workflow` plugin, the WebXR emulator plan
  in `.claude/work/xr-emulator/`) was merged into this branch. Nothing is merged into `main`; the owner merges.
- **72 spatial twins**, every docs page of `COMPONENT_SECTIONS` and `GAME_SECTIONS` in `src/docs/content.ts` (card is
  `SpatialPanel` with `interactive`, toast is `SpatialToaster`). New in this session: the 19 Game kit pieces, the nine
  Moments pages, display-text and goozz-frame (section "Motion & video"), the interactive card, and the game map's view,
  zoom, wheel, drag pan, locate, search, legend, marker actions and cluster zoom.
- The recipe is still `src/spatial/PLAYBOOK.md`. The plans, reviews and decisions of this session are in
  `.claude/work/feat-enhancement-handoff/` and `.claude/work/spatial-kit-parity/` (each `conviction.md` has the
  owner's decisions, dated).

## The previous note's list, and what happened

1. **Proof by pointer events: done.** `pnpm spatial:pointer` (`scripts/spatial-pointer-proof.mjs` and
   `scripts/spatial-pointer/`) starts its own vite (no watch, no hot reload; `SPATIAL_POINTER_PORT`, default 4185),
   installs a minimal React devtools hook before the app loads (@react-three/fiber injects its reconciler there, and its
   container is the zustand store, so the live store is read without any hook in `src/`), finds a control's mesh by its
   `label` (or `marker`) prop, projects it with the store's camera and presses it with Playwright's real mouse, so the
   press goes through R3F's own raycaster. 93 proofs; the implementers ran a negative (a broken handler or label
   that makes the proof fail) for each task, not for every single proof. It found
   four real faults, fixed: the facet counted by the wrong index and stacked its rows; a scrim's raycast asked itself
   without end on the map; a place without a second line blanked the page.
2. **`__dbgScenes`: never pushed.** `git grep -nI "DBG\|__dbg"` matches only this note's history and `.claude/work`.
3. **Gates:** `pnpm build` (it was failing: `workers/site-stats/catalogue.json` lacked the spatial pages; regenerated),
   `packages/goozz-ui-mcp/data.json` committed, `pnpm contrast`, `pnpm typecheck`, `pnpm test`, the suite with no
   `node_modules`. See "Verified" for the last numbers.
4. **PR A: opened as draft #38**, body per `scripts/check-pr.mjs`, screenshots in `.github/readme/spatial-mirror-*.jpg`.
   The body asks the owner to name the test pins changed on his behalf and the workflow-fixer commits that were kept:
   this session could not identify them from the history.
5. **Cleanup on the owner's Mac: not reachable from a cloud session.** Still to do by the owner: the dev servers on
   ports 4183 and 4184, `/private/tmp/goozz-ui-wt-spatial-components` and `/private/tmp/goozz-ui-wt-look`, the scratch
   folders (`.tmp/goozz-ui-qa-shots/`, `/tmp/goozz-ui-mut/`, `/tmp/goozz-ui-commit-group.sh`), and the in-app browser tab.
6. **The twins of the rest of the kit: done** (above), in four parallel streams, then one review and one fix pass.

## Mirror gaps of the previous note: closed

`aria-controls` (a layer's node has an id), `aria-posinset`/`aria-setsize` counting options only, ArrowDown/Enter/Space
on a menu trigger, ArrowRight/ArrowLeft on sub-menus (a sub-menu could not open at all before; fixed), select groups as
`role="group"`, the pager and breadcrumb as a `navigation` landmark, `gridcell` in grid rows, a tooltip's trigger
`aria-describedby`, the inventory's group. The layer bands were compared with 2D and pinned by a test.

## Known gaps, not fixed

- **Daily reward:** the stacked reward chip's icon touches its amount (`src/spatial/reward-chip.tsx` stack layout; a
  working prototype diff was kept out because it broke a pin).
- **Skill tree:** the demo's link to Gust reaches the stage edge at the 2D minimum fit (0.8). **Plot grid:** the growth
  ring is not drawn (a percentage caption sits under the seedling instead).
- **Game map:** `renderDetails` is not drawn (a DOM node cannot be drawn on a WebGL face); the ferry route lies under the
  place sheet until it closes; the sheet is always the narrow one; the search field's text is clipped at its top edge
  (`SpatialInput`); at 390 px the board is small.
- **Phone width (390 px):** crafting, skill-tree, quest-log and dialogue-box boards are wider than the stage allows
  (`fitStage` caps the camera at 2.2 m), so their text is small; skill-tree can be zoomed.
- **Departures named on each page** (each entry's notes): e.g. plot-grid's growth ring, perk-picker's reveal pop, the
  game menu's two-column row, the reward reveal's chest and rays, the daily reward's flame, crafting's tab icons,
  achievements' unlock toast. Pieces that are a fixed set rather than a list name that exception in their entry.
- `data-table-facet` can fail in a long full pointer run on a loaded machine and passes alone.
- Never exercised: `prefers-reduced-motion` in a browser (state modules take a `reduced` flag and are unit-tested), a
  real WebXR session, a screen reader. Default sizes under kit size (panel, gauge) remain the owner's decision.

## Verified

`pnpm build` (163 pages prerendered) and the pre-commit suite pass on the release commit; every fix was checked with
its own tests and pointer proofs (targeted, as the owner asked); the release ran `pnpm release` (contrast, test, build). The map's 15 pointer proofs
passed three runs in a row, the last on a quiet machine (load 2.7 on 4 cores).

## Rules from the owner that stand

- He merges; nobody else touches `main`. Answer in Vietnamese, short and concrete.
- No self-invented design values; everything from `src/tokens/tokens.json` and the 2D kit CSS, held by tests. Zero drei.
- A component file writes no colour, gradient, shape, material or canvas (`tests/spatial-boundary.test.mjs`); tests run
  with nothing installed. Commits carry the regenerated `public/r/*` and `registry.json`; hooks are never bypassed.
- Workflow (solo-engineer-hq PR #4, DEC-012): one planner, about 45 minutes, by reading the code; the work split into a
  few self-contained Haiku briefs run at once in their own worktrees; one review and one fix pass at the end; agents run
  targeted tests only.
