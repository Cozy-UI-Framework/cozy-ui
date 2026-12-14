# How a Goozz Spatial component is built

A Goozz Spatial component is the 2D one of the kit drawn in depth: the same rules, the same tokens, the same
motions, on a real mesh with a canvas texture, so it renders in WebGL, VR and AR. This is the recipe the
components in `src/spatial/components/` are built by. Read it once, then copy the sample nearest to what you
are building:

| You are building | Copy |
| --- | --- |
| A floating board on a control (a popover, a menu, a select, a dialog, a sheet, a toast) | `spatial-tooltip.tsx`, `tooltip-state.ts`, `layer.tsx`, `layer-rule.ts` |
| A control composed from its rule (a bar, a tab, a chip, a slot) | `spatial-progress.tsx`, `progress-state.ts` |
| Their tests | `tests/spatial-tooltip.test.mjs`, `tests/spatial-progress.test.mjs`, `tests/kit-css.mjs` |
| Their pages | `src/docs/entries/spatial-tooltip.ts`, `src/docs/examples/spatial-tooltip-demo.tsx` |

## 1. The rule is the source

Every number, colour, shadow, radius and duration comes from the 2D rule of the component: `src/styles/components.css`
(`.gz-<name>`), `src/styles/glass.css` (the same under `data-material="glass"`), and `src/tokens/tokens.json`
behind them. Nothing is designed in 3D and nothing is retyped by hand. Start by reading the 2D component
(`src/components/ui/<name>.tsx`) and every rule whose selector starts with its class, in both stylesheets.

**In tests** the stylesheet is read as it is (`tests/kit-css.mjs`):

```js
import { glass, kitPlays, plastic, theme } from "./kit-css.mjs";

plastic.declares(".gz-tabs__trigger", "padding: var(--gz-space-2) var(--gz-space-3)", "border-radius: var(--gz-radius-md)");
glass.declares(".gz-tabs__trigger", "border-width: 0");                 // the same selector under Liquid Glass
const value = plastic.declaration(".gz-tabs__trigger", "box-shadow");    // one value, or null
const read = kitPlays("gz-pop-in var(--gz-motion-base) var(--gz-motion-ease-bounce)"); // what the kit makes of an animation
```

A declaration is whole: `"box-shadow: var(--gz-shadow-well), 0 0 0 3px …"` is not found in a rule that says only
`box-shadow: var(--gz-shadow-well)`. A selector is one of a rule's list, as the sheet writes it.

**At run time** the rule's words are kept once, as strings, in a state module or a rule table (`PROGRESS_PAINT`,
`PROGRESS_ANIMATION`, `LAYER_RULE`, `TOOLTIP`), and read through the theme:

```tsx
const { tokens, px, colors, read } = useGoozzSpatialTheme(material);

cssColor("color-mix(in srgb, var(--gz-text) 78%, transparent)", read)   // [r, g, b, a]
cssPx("calc(var(--lift) + 4px)", withVars(read, { "--lift": "6px" }))  // a number, or null
cssShadows(plastic's box-shadow, read)                                  // every entry, color-mix() and all
cssOuterShadows(…), cssInsetShadows(…), cssTextShadows(…), cssTextStroke(…)
cssGradient("linear-gradient(180deg, var(--gz-surface-top) 0%, …)", read)
```

- `withVars(read, { "--rarity": "…", "--kc": "…" })` gives the rule the properties it sets on its own element.
- `withContainer(read, width)` gives it the width its `cqw` are of.
- What cannot be read is `null` (or, for a painter, an error that names the text): never a guess.
- Paint a rule's `background` with `paintBackground(ctx, background, read, box, k)`: under the other material the
  same property may be a plain colour or several layers where it is a gradient here. `paintGradient(ctx, text, read, box, k)`
  is for a text that is one gradient (a sheen, a dome, a catchlight); handed a readable background it paints it as
  `paintBackground` does, but say which one you mean.

## 2. What a component may do, and may not

A component assembles surfaces, text and parts, and decides no look of its own. `tests/spatial-boundary.test.mjs`
fails a component that holds a colour literal (`"#…`", `rgba(`), makes a gradient, opens a canvas (`getContext(`),
builds a face shape or a three.js material, or imports from anywhere but React, three, fiber, `@/components/ui/*`,
a foundation module (`../<module>`) and a sibling component (`./spatial-<name>`).

So colours and painters live in `paint.ts`, `gradient.ts`, `material.ts` and `shadows.ts`. A painter a single
component needs goes in a module of its own (`<name>-paint.ts`), which is a foundation module too. Nothing in
`src/spatial` imports drei.

## 3. The parts

| You need | Use |
| --- | --- |
| A face with the kit's relief, border, wall, focus ring and press | `SpatialSurface` (`tone`, `finish`, `relief`, `radius`, `border`, `band`, `glassShade`, `invalid`, `paint`) |
| A control that takes the pointer, the keyboard and the mirror | `useSpatialControl` → `state`, `pointerHandlers`; give `state` and `handlers` to the surface, `focus={state.focused}` |
| A choice control, a group of them, a slider | `useSpatialToggle`, `useSpatialGroup`, `useSpatialSlider`; a knob is `useSpatialSlider` + `knobDragValue` |
| Text | `SpatialText` (`variant`, `tone`, `align`, `maxWidth`, `box` or `position`, `stroke` and `shadow` as the rule writes them) |
| A glyph of the kit | `SpatialGlyph glyph="chevron"` — every one of `components/ui/glyphs.tsx`: check, chevron, close, plus, search, rain, rice, info, spinner, arrow-up, dots, open, refresh, chevrons, filter, columns, drop, trash |
| An icon the app gives | `SpatialIcon icon={<LucideIcon />} size={16}` |
| An image | `SpatialImage` (`fit`, `radius`, `color`, `filter`) |
| A place in a board, in design px | `useSpatialFrame()` → `frame.place(box, lift)`, or `useSpatialPlacement(box, lift, position, px(1))` (`surface.tsx`) |
| Rows, columns, a grid | `layoutRow`, `layoutColumn`, `layoutGrid`, `autoFill`, `fitText`, `inset` (`layout.ts`, dependency-free) |
| A list of any length | `SpatialList` inside a `SpatialScroller` — from the first row, whatever its length |
| A floating board | `SpatialLayer kind=…`, anchored to the view or to a control's group |
| Something that opens on a control | `useSpatialTrigger()` and `SpatialTriggerContext` round the control, as `SpatialTooltip` does |
| A flat piece's outer shadow | `SpatialCast shadow="0 2px 0 rgb(255 250 240 / 0.7)"` |
| A piece the component paints once | `SpatialPaint size radius paint={(ctx, k) => …}` |
| Overflow hidden | `SpatialWindow` |
| A transition | `useSpatialTween(target, tokens.motion.slow, tokens.motion.easeBounce)` |

A part is imported from its module, as the built components do: `import { layoutRow } from "../layout"`,
`import { useSpatialFrame } from "../surface"`. `src/spatial/index.ts` is the entry apps import from: it re-exports
the components and part of the layout, not every function above.

**Where a piece of a board stands.** `frame.place(box)` returns the centre of `box`, measured from the centre of
the face of the nearest surface. A piece is placed by one frame, once (`frame.ts`, `tests/spatial-frame.test.mjs`):

- A row laid out from its own top-left corner (a head, a tools row): `<SpatialSurfaceFrameContext.Provider
  value={innerFrame(frame, box)}>`. Never a `<group position={frame.place(box)}>` round it: placed by the group
  and by the frame, each piece lands twice as far from the centre as it should.
- Pieces given in the board's own coordinates inside a group already put at a box: provide
  `offsetFrame(frame, frame.place(box))`.
- A piece inside a nested `SpatialSurface` gets that surface's frame: give it the surface's coordinates, or
  provide the board's frame again with `offsetFrame`.
- A text or an icon over a painted plane of the same face is `lift={1}` or more, or the plane hides it.
- A `SpatialCast` that belongs to a piece placed at `position={placed.at}` takes the same position.

## 4. Lists

Every list is a `SpatialList` in a `SpatialScroller`, from its first row: a menu, a table, a calendar's days, a
gallery, the options of a select. `items`, `itemSize` (one length or a function of the row), `overscan`, and
`children(item, index, box)`, which draws one row where it stands. A row is a control: it is built on
`useSpatialControl` and registers on the mirror with `list` (the row's `SpatialListRowContext` says where it
stands), so the keyboard steps through rows and a screen reader reads them in order. The scrollbar stands at the
window's inner edge, outside the rule's padding; `scrollbar="none"` only where the rule hides it (`.gz-tabs__list`).
A window that only cuts what it shows (`.gz-popover` shows all of what it holds) is `scrollable={false}`.

## 5. Floating layers

One board for every kind (`SpatialLayer`, `kind: "tooltip" | "popover" | "menu" | "dialog" | "sheet" | "toast"`):
its look, its place beside its anchor or along the frame, how it comes in and goes out, whether it is modal and
whether a press outside closes it are decided in `layer.tsx` and `layer-rule.ts`, from the rule. A component
gives `size` (`height: "auto"` grows with the content), `anchor`, `open`, `label` and its content in design px.

When it opens and closes is a pure module (`tooltip-state.ts`, `open-state.ts`): write the arithmetic of the 2D
component there (the delay of a hover, the outside press of a popover, the timer of a toast) and test it under
plain node. The control it hangs on is told for by `useSpatialTrigger()`: wrap the control in
`<SpatialTriggerContext.Provider value={trigger.context}>` and anchor the layer to the group round the control.
A new kind of layer is a row in `LAYER_RULE` and `LAYER_LOOK`, held to the rule by `tests/spatial-layer.test.mjs`.

A layer is a world of its own: it is placed in the world wherever it was declared, and no window of the scene
cuts its board (it may be declared inside a list row, as the inventory's item cards are). Content that is placed
with a `box` takes the frame of the board's content, from its top-left corner: a component that is a board of
its own is given that corner (`SpatialItemInfo` takes `box={{ x: 0, y: 0 }}`), never left at the origin.

## 6. Motion

An animation is one string: the rule's own `animation:` value. Never retype a keyframe or a timing.

```tsx
const open = useKitAnimation("gz-pop-in var(--gz-motion-base) var(--gz-motion-ease-bounce)"); // reads the rule a component names
const pose = useSpatialPose(open, take, when, extent);     // once, each time `take` changes
const loop = useSpatialLoop(useKitAnimation("gz-spin 0.8s linear infinite")); // for as long as `when`
<SpatialLoop animation={…} />  <SpatialPoseGroup pose={pose}>…</SpatialPoseGroup>
<SpatialFlow paint={…} … />    // a background layer a pose's flow slides (background-position)
```

A transition is a tween with the tokens the rule names (`transition: transform var(--gz-motion-slow) var(--gz-motion-ease-bounce)`).
`tests/spatial-keyframes.test.mjs` fails if a shorthand used in `src/spatial` is not one the kit plays, and what a
pose cannot carry is named in `unsupported`, never dropped in silence. Of the 138 shorthands the two stylesheets
play, five are not carried whole: `gz-unfold` and `gz-fold` (a height: `.gz-accordion__content`, whose opacity a
pose does carry), `gz-map-march` (a stroke's dash offset), and the `calc()` stagger delay of `gz-reward-pop` and
`gz-reward-glow` (give each piece its own `delayMs`; the glow's box-shadow is not carried either). `animation: none`
is no animation: never hand it to `kitAnimation`, which throws. Under `prefers-reduced-motion` nothing moves.

## 7. Liquid Glass

The material is decided once, from `data-material`, the `SpatialProvider` or the `material` prop; a component
passes `material` to its theme and its parts and decides nothing else. What changes under glass is written in
`glass.css`, and the component follows it where a prop stands for it (`border={0}`, a finish, a `glassShade`),
held by `glass.declares(selector, …)` in the test. A 3D scene has no backdrop to blur: the body of a glass piece
carries the frost (`material.ts`, `GLASS_MESH_OPACITY`).

## 8. The mirror

`SpatialA11yMirror` is what a keyboard and a screen reader reach: every control registers through
`useSpatialControl` (`id`, `label`, `role`, `checked`, `group`), every layer through `SpatialLayer`, a field
through `useSpatialField`. The node's role, its name and its state are the 2D component's. When a component needs
a mirror item of a new kind, the kind is added to `SpatialMirrorItem` in `input.tsx` and its node is drawn beside
the others (as `kind: "progress"` is), with a test on the node.

## 9. Tests run without node_modules

The pull request workflow's first job runs `node --test tests/*.test.mjs` **without** `pnpm install`. A test may
import a `.ts` module only if nothing it loads, all the way down, imports a package. That is why the painters
(`paint.ts`) are apart from `texture.ts` (three) and `fonts.ts` (react), and the canvas paths (`geometry.ts`)
from `shapes.ts` (three). `tests/dependency-free.test.mjs` walks every import and names the chain by which a
package is reached.

- Put arithmetic and the rule's words in a dependency-free module (`<name>-state.ts`): it imports nothing but
  other such modules and types.
- A test that must read what three makes loads three when it is installed and says it is skipped otherwise
  (`tests/spatial-geometry.test.mjs`): it never imports it at the top. A test that starts a program from
  `node_modules` (the registry build) is skipped the same way when it is not installed.
- Run one file: `node --import ./tests/resolve-ts.mjs --test tests/<file>.test.mjs`.
- To see what that job sees, run the suite in a clean checkout that was never installed, not in your worktree
  (where a test that starts a program from `node_modules` still finds it):
  `git worktree add --detach /tmp/goozz-ui-clean HEAD`, then in that directory
  `node --import ./tests/resolve-ts.mjs --test tests/*.test.mjs`, then `git worktree remove --force /tmp/goozz-ui-clean`.
  Do not go through `pnpm` there: pnpm installs the dependencies by itself when it finds none.

## 10. A component is four files and a collect

1. `src/spatial/components/spatial-<name>.tsx`, ending with `export { Spatial<Name> };`, and
   `src/spatial/<name>-state.ts` when there is arithmetic.
2. `src/docs/entries/spatial-<name>.ts` (`doc: ComponentDoc`: slug, title, file, section, order, short, card,
   dependencies, description, examples, usage, props, notes). Sections are `Components`, `Forms`,
   `Simulation & controls`, `Layout`, `Overlays`, `Feedback`, `Data display`, `Navigation`, `Game kit`, `Props & camera`.
3. `src/docs/examples/spatial-<name>-demo.tsx` (the default export; its id in the entry is `<file>-demo`), on
   `SpatialDemoFrame` with `GoozzConsole`. The frame is where the theme is: a hook that needs it
   (`useSpatialMeasure`, `useGoozzSpatialTheme`) runs in a child component inside the frame, not in the demo's
   own body. A `SpatialText` given only `position` is centred on it: place a name beside a control from its
   measured width and the rule's gap, as `WaterRow` does in the tooltip demo.
4. `tests/spatial-<name>.test.mjs`.
5. `pnpm -s spatial:collect` — it writes the component block of `src/spatial/index.ts`, `registry.json`,
   `public/r/*` and the READMEs. Never edit those by hand, and run it again after any change to a file in
   `src/spatial`.

## 11. Gates, in this order

```bash
pnpm -s spatial:collect     # after every change under src/spatial, in a docs entry or a demo
pnpm -s typecheck
pnpm -s test                # everything, including the boundary, the keyframes and the dependency-free tests
pnpm -s build               # before a pull request
```

The pre-commit hook runs the contrast check and the tests; it is never bypassed. No dependency is added. A demo
is checked on its docs page in plastic and under Liquid Glass (the "Material" choice of the frame) before it
is called done; what was not checked is said so in the report.

**How a demo frames what it shows.** A board (a bag, a table, a sheet) is framed by `fitStage(width, height)`
(`src/docs/spatial/stage-fit.ts`): it fills the stage across or from top to bottom, standing on the console's
wall, with the camera 1.3 to 2.2 m in front of it. A board is never shrunk and then looked at from far away: on
the stage its text reads at the size the row allows and no smaller. Loose pieces (a row of buttons, badges,
knobs) are placed by hand inside x from -1.0 to 1.0 m and y from -0.15 to 0.65 m, none over another, with the
camera about 1.5 m in front of the wall's centre. The desk stands in front of the wall below -0.21 m: nothing
that must be seen goes behind it. The stage is 910 x 514 on a desktop and 345 x 374 on a phone: what fits the
first at the demo's camera fits the second.

## 12. A component is done when

- Every declaration its look depends on is in a `plastic.declares` / `glass.declares` assertion, and every
  number the component keeps is held to the rule or to a token.
- Its arithmetic is in a pure module with tests; its animations are the rule's strings, read by `kitAnimation`.
- It is built from `SpatialSurface`, `SpatialText`, the layout functions and the parts above, and passes the
  boundary test.
- Every list in it is a `SpatialList` in a `SpatialScroller`.
- Its control is on the mirror with the 2D component's role, name and state, and it works by keyboard.
- Its page, its demo and its notes say what it does and what is still missing. The description is short: what
  the component is and what to look at, under 100 words as the first pages are; the rule's numbers stay in the
  tests and the prop table.
- Every piece of it is placed by one frame (section 3), and its demo frames it as section 11 says.
- The gates pass, with and without node_modules.

## 13. Parallel work

Work in your own worktree and your own branch. Prefer a module of your own (`<name>-state.ts`, `<name>-paint.ts`)
over a change to a shared one. When a shared module must change (`paint.ts`, `input.tsx`, `material.ts`,
`layer-rule.ts`), keep it additive, small and at the end of its section, and name it in the report. Collect,
typecheck and test again after a merge.

## 14. Not carried yet

Said plainly, so nothing is promised: `aria-describedby` between a trigger and its tooltip on the mirror; a real
backdrop blur under Liquid Glass; `mix-blend-mode`, `mask-image` and `clip-path` (paint such a layer in one canvas
of the piece, with the canvas's own `globalCompositeOperation`); `backdrop-filter`; a filter over a glyph other
than an image's (`SpatialImage filter`); `currentColor`, `light-dark()` and colour spaces outside srgb in the
reader. `prefers-reduced-motion` has not been exercised in a browser. A WebXR session is exercised on an emulated Meta Quest 3 (section 16), not on a real headset.

## 15. Props and cameras: pieces with no 2D rule

`SpatialTree` and `SpatialCameraPath` ("Props & camera") have no `.gz-*` rule to read. They stay in the kit's spirit by the same split section 2 asks for:

- **The rule is a table in a dependency-free module** (`treePaint` in `prop-look.ts`, `cameraAt`, `cameraShake` and `cameraFrame` in `camera-state.ts`) with unit tests that pin the numbers. A component never retypes one.
- **Colour is a palette role, read through the theme.** `prop-look.ts` turns the palette's roles into the strings a prop is drawn with; a component holds no colour literal.
- **Materials are the kit's** (`SpatialLitMaterial`, `SpatialUnlitMaterial`); a prop's shape is plain three.js geometry elements in the component.
- **Time** is `t` (seconds), else `<SpatialClock time>`, else the live clock, through `useSpatialTime`. React context does not cross an R3F `<Canvas>`, so a `GoozzFrame` outside the canvas cannot drive a piece inside it. Under `prefers-reduced-motion` a piece without `t` shows its settled state (`rest`).
- Pure modules import only `./timing` (a copy of `src/lib/timeline.ts`, held to it by `tests/spatial-timing.test.mjs`), never `@/lib` and never `../lib`: the registry installs foundation files into `spatial/`, where those paths do not exist.

## 16. Proving a WebXR session: `pnpm xr`

`pnpm xr` enters an immersive VR and an immersive AR session on the Spatial Button docs page, so "renders in VR and AR" is checked, not assumed.

```bash
pnpm build      # once: the check serves the prerendered dist/ and never builds
pnpm xr         # about 20 minutes for the whole docs (all stage pages; 30 s with XR_ONLY=spatial-button); screenshots in xr-shots/ (git-ignored)
```

What it does: serves `dist/`, opens `/docs/components/spatial-button/?xr=emulate` in the pre-installed headless Chromium on SwiftShader, where the docs install an emulated Meta Quest 3 from `@goozz-ui/xr-emulator` before React mounts, chooses VR, then AR, in the stage's mode switch (with the emulated headset on that enters the session at once; the "Enter WebXR" button then reads "Exit"), and writes `desktop.png`, `vr.png` and `ar.png`. It exits non-zero when a session does not start (`immersive-vr`, then `immersive-ar`), when the page throws or logs a console error, when a stage screenshot is blank (the scene must be in view at the headset's default pose), or when a second copy of three or the `@pmndrs/xr` emulator chunk is loaded (that pair threw `material.onBuild is not a function` on every frame). `XR_PORT` changes the port (default 4181).

What it does not prove: frame rate, real optics, multiview, controller or hand input on a headset, or anything a GPU does differently from SwiftShader. Look at the three screenshots after a change to a foundation module; a pass says the scene is drawn, not that it looks right.

The emulator is its own package, `packages/goozz-ui-xr-emulator` (`installXREmulator()`, built on IWER, depends on `iwer` alone). `@goozz-ui/ui` never imports it and `useGoozzXR` never starts an emulator (`tests/xr-emulator.test.mjs`). An app enables it in development only, behind `import.meta.env.DEV`; the package README shows how. The docs site opens it with `?xr=emulate`; without that flag nothing is loaded.

Where the user stands. In a session the user's feet are the XR origin, the world origin unless moved, so a scene modelled around the origin would surround them. Mount `<SpatialSessionOrigin session={xrState.sessionMode} aim={[x, 0, z]} />` inside `<XR>`: it puts the user 2 m (VR) or 1.8 m (AR) from the scene's aim point, facing it, and never moves the scene (`src/spatial/session-origin.ts`, with tests). The docs stages do this; `useGoozzXR` does not, so an app that wants it mounts the component.
