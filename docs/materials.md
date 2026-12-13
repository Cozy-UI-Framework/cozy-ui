# Materials

Three materials: soft plastic (default), Liquid Glass and Paper, a coloured-pencil look. Every component has a glass version: controls become clear capsules, panels and boards become regular glass, after Apple's Liquid Glass guidance. Glass looks best over colour or a picture. Paper draws every component like a pencil sketch. All three work with every palette.

## Turn it on

For the whole app, or one section such as a game HUD or a hero:

```html
<html data-material="glass" data-palette="lotus">

<!-- or one section, with a warm backdrop so the glass has something to show -->
<section data-material="glass" class="cz-glass-backdrop">…</section>
```

Inside a glass page, `data-material="plastic"` turns one area back to plastic.

Glass reads best over colour or a picture. `cz-glass-backdrop` paints soft palette-coloured light; any image or scene behind works too.

## What changes

| Part | Plastic | Glass | Paper |
|---|---|---|---|
| Controls | Raised blocks with a wall | Clear glass capsules: a light blur, a thin bright rim and a soft floating shadow (buttons, select, tabs, toggles, checkbox, radio, calendar days) | Pastel sheet in crayon with a pencil outline and a clay wall |
| Prominent actions | Coloured plastic | Tinted glass (primary, success, destructive, reward, secondary), and tinted glass badges | Crayon-filled blocks with a dark pencil outline |
| Panels and boards | Plastic boards | Regular glass: stronger blur and luminosity so text reads (cards, alerts, accordions, tables, calendar, dialogs, sheets, menus, popovers, toasts) | Pale paper sheet with pencil hatching |
| Fields | Sunken wells | Clear wells with a soft inner shadow (inputs, search, facets) | Sunken sketched wells |
| Press | Sinks into its wall | Swells and brightens, like a drop | Pencil-drawn block presses to its wall, no gloss |
| 3D / VR / AR Spatial | Extruded plastic meshes & solid bezels | Glossy MeshPhysicalMaterial capsules, frosted panels with depth occlusion, glass pill labels and watch-crystal gauge lenses (WebXR-safe, no double-pass transmission) | Matte pencil-on-paper shader over every Spatial surface, drawn on when it appears |

## 3D, VR & AR (Cozy Spatial)

[Cozy Spatial](https://framework.solo.engineer/cozy-ui/docs/spatial/) reads `data-material="glass"` automatically (or accepts a `material="glass"` prop on `SpatialProvider` or any individual `SpatialButton`, `SpatialLabel`, `SpatialPanel` or `SpatialGauge`). 3D buttons shift into translucent capsules that swell on press, panels become frosted slabs with real depth occlusion, and gauges gain a glossy watch-crystal lens — tuned for stereo VR/AR frame rates and automatically falling back to solid surfaces under `prefers-reduced-transparency: reduce`. Try it live in the [Pump Station (3D / VR / AR)](https://framework.solo.engineer/cozy-ui/demos/pump-station/) playground.

## Paper (coloured pencil)

Paper draws each component as a sheet of coloured pencil: a clay wall, a crayon fill in slightly different shades, a pencil outline and paper grain. On its own it is a CSS skin: `data-material="paper"` on `<html>` gives the look with gradient stand-ins. Add the painter (`@0xtrou/cozy-ui/paper`) and each component is painted at once. The draw-on animation is opt-in (see Motion below).

CSS only:

```html
<html data-material="paper" data-palette="village">
```

With the painter, opt in once, in the browser. Nothing paints on the server, and the import is safe to prerender:

React:

```tsx
import "@0xtrou/cozy-ui/paper.css"; // with styles.css (cozy.css already includes Paper)
import { PAPER_BOOT, usePaperPencil } from "@0xtrou/cozy-ui/paper";

// in a component under the app root: everything is drawn at once
usePaperPencil();                  // or usePaperPencil({ motion: "draw", pencil: false }) to draw it on

// only with motion on: an inline script in <head>, so a piece can wait for its drawing before first paint
<script dangerouslySetInnerHTML={{ __html: PAPER_BOOT }} />
```

Without React:

```tsx
import { initPaperPencil } from "@0xtrou/cozy-ui/paper";

const dispose = initPaperPencil(document, { motion: "cartoon", pencil: true });   // motion is off unless you ask for it
```

The painter only paints components whose nearest `data-material` is `paper`, so it can stay mounted while the page switches material.

### Motion

Motion is off by default: every component is drawn at once. Opt in and the drawing plays: on twos, a pencil traces the outline and colours the fill, then the piece lands with a small squash. It takes about 1.3 seconds at most, and never blocks the page. Turn it on or change it where you need it. The most specific setting wins:

| Setting | Values | Scope |
|---|---|---|
| `data-pp-motion` | `cartoon`, `draw`, `none` (the default when nothing is set) | On an element or an ancestor. Most specific |
| `--pp-motion` | the same values | CSS, inherited |
| `initPaperPencil(root, { motion })` | `"none"` (default), `"draw"`, `"cartoon"`, or `true` (cartoon) / `false` | The page default |
| `data-pp-pencil`, `--pp-pencil` | `show` (default), `none` | Only when a motion plays: hides the pencil; the drawing plays the same |
| `{ pencil }` | `true` (default), `false` | The page default for the pencil |
| `--pp-speed` | a number; `2` is twice as slow | CSS, for reviewing the motion |
| `--pp-ink`, `--pp-random` | ink 0.1 to 1; random 0 (no colour or angle variation) to 1 (default) | CSS, the pencil's strength and variation |

Opt in:

```text
initPaperPencil(document, { motion: "draw" });                   // drawn on, no pencil sprite
initPaperPencil(document, { motion: "cartoon", pencil: true });   // drawn on by a pencil

<!-- or one area, whatever the page default is -->
<section data-material="paper" data-pp-motion="cartoon">…</section>
```

The motion is always off under `prefers-reduced-motion: reduce`, and when the kit's own motion is switched off with `--cz-motion-base: 0ms`. The kit's motion speed also scales the drawing.

### 3D, VR & AR (Spatial Paper)

`SpatialPaper` re-skins every Spatial surface inside it with the pencil shader, from `@0xtrou/cozy-ui/spatial`. It reads `data-material="paper"` on its own, so the same scene switches material without changes. Put it inside `<Canvas>`:

React Three Fiber:

```tsx
import { Canvas } from "@react-three/fiber";
import { SpatialPaper } from "@0xtrou/cozy-ui/spatial";

<Canvas>
  <SpatialPaper motion="cartoon">
    {/* your Spatial scene */}
  </SpatialPaper>
</Canvas>
```

`motion` takes the same values as above, and a single object can opt out with `userData.ppMotion = "none"`. Reduced motion turns it off. `active` follows the material by default, so toggling back to plastic or glass restores the solid look.

## Readable by default

- Tinted glass with light text is deepened first, dark palettes dim the glass instead of lightening it, and boards keep 72% of their colour, so every text pair passes WCAG AA in all five palettes, over the page and over the backdrop's colour pools (checked by `pnpm contrast`).
- Paper button and badge labels are solved to a 6:1 contrast target on the average face (WCAG AA is 4.5:1); body text on cards and sheets is not solved but measured: dark palettes are drawn on a dark sheet so the grain never lights up under pale text, and `pnpm contrast` renders the real pixels and fails if the 5th percentile under any text drops below 4.5:1. In 3D, labels are clamped so that no texel under a label falls below 5:1.
- With `prefers-reduced-transparency` or `prefers-contrast: more`, glass turns solid and the blur is off.

## Tune it

CSS:

```css
[data-material="glass"] {
  --cz-glass-fill: light-dark(rgb(255 255 255 / 0.2), rgb(12 10 20 / 0.28));
  --cz-glass-tint: 82%;   /* colour kept on tinted (prominent) glass */
  --cz-glass-board: 72%;  /* surface colour kept on dialogs, menus, sheets */
  --cz-glass-control-filter: blur(3px) saturate(1.8) brightness(1.06);
  --cz-glass-board-filter: blur(22px) saturate(1.8) brightness(1.04);
}
```

Lower values make the glass clearer but can drop text contrast; run your colours through a contrast check if you change them.

- ## Customize it for your brand Your colours, type, material and the components your product needs, tuned and contrast-checked.: [DM @_solo_engineer on X](https://x.com/_solo_engineer)

Docs: https://framework.solo.engineer/cozy-ui/docs/materials/
