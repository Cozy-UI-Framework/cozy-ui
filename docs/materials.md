# Materials

Four materials, one set of components: soft Plastic (the default), Liquid Glass, coloured-pencil Paper and Business for 2D applications. Each one has its own design language: how a piece is lit, where its edge is, how deep it sits and what a press feels like. All four work with every palette, and a page can mix them by section.

[**Plastic**: Toys you can press.](https://www.goozz.io/docs/materials/#plastic)[**Liquid Glass**: Clear glass that floats above your content, after Apple's Liquid Glass.](https://www.goozz.io/docs/materials/#glass)[**Paper**: Coloured pencil on paper.](https://www.goozz.io/docs/materials/#paper)[**Business**: Compact controls for data-heavy 2D apps.](https://www.goozz.io/docs/materials/#business)

## Turn it on

Set `data-material` on the page or on one section. Plastic needs nothing: it is what you get without the attribute.

```html
<html data-material="glass" data-palette="lotus">

<!-- or one section: a game HUD, a hero, a journal -->
<section data-material="paper">…</section>

<!-- inside a glass or paper page, back to plastic -->
<div data-material="plastic">…</div>
```

## Plastic

Toys you can press. Every control is a small, soft object with a face, a wall and a weight.

Default

### Design language

1. **An object, not a picture.** Every control is a face standing on a solid wall. The wall's height (`--gz-depth-lift`, 7px) says how far the piece can travel when you press it.
2. **The press is physical.** Hover lifts the face (`--gz-depth-lift-hover`). A press pushes it down into its wall until only `--gz-depth-press` is left, with a slight squash, like soft plastic under a thumb.
3. **Soft light from above.** A satin dome on the face, a rim light and a bevel lip (`--gz-shadow-plastic`, `--gz-shadow-specular`, `--gz-shadow-rim`, `--gz-shadow-bevel`). Light always comes from the top.
4. **Chunky and rounded.** Thick outlines in the palette's own ink (`--gz-outline`, never black), generous radii and big hit areas. Nothing is thin or sharp.
5. **Springy motion.** Things arrive with a little overshoot (`--gz-motion-ease-bounce`): popovers pop, dialogs bounce in, toasts land.

### Anatomy

| Face | Solid palette colour with a satin dome |
|---|---|
| Edge | A thick outline in the palette's ink |
| Depth | A solid side wall under every raised piece; fields are sunken wells |
| Light | From the top: specular, rim light and a bevel lip |
| Press | Sinks into its wall, with a small squash |
| Motion | Pop, bounce and wiggle, on an overshooting ease |

#### Use it for

- Games and game HUDs
- Consumer and kids' apps
- Dashboards that should feel friendly
- Anywhere a press should feel satisfying

#### Think twice

- Very dense screens where every row would get a wall: use the flat variants (ghost, outline) or lower --gz-depth-lift

### Tune it

CSS:

```css
:root {
  --gz-depth-lift: 7px;        /* wall height of a raised piece */
  --gz-depth-lift-hover: 9px;  /* how far it rises on hover */
  --gz-depth-press: 1px;       /* what is left of the wall when pressed */
}
```

## Liquid Glass

Clear glass that floats above your content, after Apple's Liquid Glass. The colour comes from what is behind it.

data-material="glass"

### Design language

1. **Content first.** Glass floats above the content and lets it show through. Controls are clear capsules; nothing covers more than it has to.
2. **Two kinds of glass.** Controls are clear glass with a light blur (`--gz-glass-control-filter`). Panels, dialogs, menus and toasts are regular glass: a stronger blur and more of the surface colour (`--gz-glass-board`, 72%), so text on them reads.
3. **Colour from behind.** Only prominent actions are tinted (`--gz-glass-tint`, 82% of their colour). Everything else takes its colour from the page under it, so glass needs colour or a picture behind it: `gz-glass-backdrop` paints soft pools of the palette's light.
4. **Edges of light, not ink.** No outlines: a thin bright rim (`--gz-glass-rim`), a sheen at the top and a soft floating shadow (`--gz-glass-float`).
5. **The press is a drop.** Pressed glass swells (`--gz-glass-press-scale`, 1.06) and brightens, like a drop of water, instead of sinking.

### Anatomy

| Face | Clear or tinted glass, blurred and saturated |
|---|---|
| Edge | A thin bright rim, no outline |
| Depth | Floats on a soft shadow; fields are clear wells with an inner shadow |
| Light | A sheen at the top, the backdrop's colour through the glass |
| Press | Swells and brightens |
| Motion | The kit's motion, on glass |

#### Use it for

- Over photos, video, maps or a 3D scene
- Heroes and landing pages
- HUDs over a game world, AR

#### Think twice

- Flat, plain backgrounds: there is nothing for the glass to show, so it reads as grey. Add gz-glass-backdrop or an image

### Turn it on

```html
<html data-material="glass" data-palette="lotus">

<!-- or one section, with a warm backdrop so the glass has something to show -->
<section data-material="glass" class="gz-glass-backdrop">…</section>
```

Inside a glass page, `data-material="plastic"` turns one area back to plastic.

Glass reads best over colour or a picture. `gz-glass-backdrop` paints soft palette-coloured light; any image or scene behind works too.

### Tune it

CSS:

```css
[data-material="glass"] {
  --gz-glass-fill: light-dark(rgb(255 255 255 / 0.2), rgb(12 10 20 / 0.28));
  --gz-glass-tint: 82%;   /* colour kept on tinted (prominent) glass */
  --gz-glass-board: 72%;  /* surface colour kept on dialogs, menus, sheets */
  --gz-glass-control-filter: blur(3px) saturate(1.8) brightness(1.06);
  --gz-glass-board-filter: blur(22px) saturate(1.8) brightness(1.04);
}
```

Lower values make the glass clearer but can drop text contrast; run your colours through a contrast check if you change them.

### 3D, VR & AR (Goozz Spatial)

[Goozz Spatial](https://www.goozz.io/docs/spatial/) reads `data-material="glass"` automatically (or accepts a `material="glass"` prop on `SpatialProvider` or any individual `SpatialButton`, `SpatialLabel`, `SpatialPanel` or `SpatialGauge`). 3D buttons shift into translucent capsules that swell on press, panels become frosted slabs with real depth occlusion, and gauges gain a glossy watch-crystal lens — tuned for stereo VR/AR frame rates and automatically falling back to solid surfaces under `prefers-reduced-transparency: reduce`. Try it live in the [Pump Station (3D / VR / AR)](https://www.goozz.io/demos/pump-station/) playground.

## Paper

Coloured pencil on paper. Every component is drawn by hand, and no two are drawn the same.

data-material="paper"

### Design language

1. **Drawn, not rendered.** Each component is a sheet coloured in pencil: a sketched outline, crayon hatching in the component's own colour, a clay wall under it and the tooth of the paper showing through.
2. **A hand is never twice the same.** Each piece picks its own pencil, a slightly different hue, pressure and stroke angle, from its place in four co-prime cycles, so neighbours never look alike (`--pp-random`; `--pp-seed` reshuffles).
3. **One family of colour.** The outline is the palette's ink mixed with the wall, never black. A strong colour (a button, a badge) gets a darker line in its own hue.
4. **No gloss.** Paper turns off the plastic's dome, glint, rim light and bevel. Depth is a clay wall and a pencil line, nothing shines.
5. **Labels stay readable.** Where the label sits, the pencil presses harder and the colour is solved to a 6:1 contrast target, so a drawn button reads like a solid one.
6. **Drawing is optional motion.** By default everything is drawn at once. A page, a section or one piece can have it drawn in front of you, with or without the pencil (see [Motion](https://www.goozz.io/docs/materials/#paper-motion)).

### Anatomy

| Face | Crayon hatching in the component's colour, paper grain showing |
|---|---|
| Edge | A doubled, slightly wobbly pencil outline |
| Depth | A clay wall under the sheet, hatched where it shows |
| Light | None: matte, no sheen, no highlight |
| Press | The drawn block presses to its wall |
| Motion | Optional: sketched outline, then the colouring, then the label, on twos |

#### Use it for

- Goozz and story games
- Education and children's apps
- Journals, onboarding and marketing pages
- Anywhere warmth matters more than precision

#### Think twice

- Pieces that change size many times a second: a drawing is redrawn once its size settles, so a constantly resizing area keeps the painter busy

### Turn it on

On its own Paper is a CSS skin: `data-material="paper"` gives the look with gradient stand-ins. Add the painter (`@goozz-ui/ui/paper`) and each component is drawn for real, at once by default.

CSS only:

```html
<html data-material="paper" data-palette="village">
```

With the painter, opt in once, in the browser. Nothing paints on the server, and the import is safe to prerender:

React:

```tsx
import "@goozz-ui/ui/paper.css"; // with styles.css (goozz.css already includes Paper)
import { PAPER_BOOT, usePaperPencil } from "@goozz-ui/ui/paper";

// in a component under the app root: everything is drawn at once
usePaperPencil();                  // or usePaperPencil({ motion: "draw", pencil: false }) to draw it on

// only with motion on: an inline script in <head>, so a piece can wait for its drawing before first paint
<script dangerouslySetInnerHTML={{ __html: PAPER_BOOT }} />
```

Without React:

```tsx
import { initPaperPencil } from "@goozz-ui/ui/paper";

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

The motion is always off under `prefers-reduced-motion: reduce`, and when the kit's own motion is switched off with `--gz-motion-base: 0ms`. The kit's motion speed also scales the drawing.

### 3D, VR & AR (Spatial Paper)

`SpatialPaper` re-skins every Spatial surface inside it with the pencil shader, from `@goozz-ui/ui/spatial`. It reads `data-material="paper"` on its own, so the same scene switches material without changes. Put it inside `<Canvas>`:

React Three Fiber:

```tsx
import { Canvas } from "@react-three/fiber";
import { SpatialPaper } from "@goozz-ui/ui/spatial";

<Canvas>
  <SpatialPaper motion="cartoon">
    {/* your Spatial scene */}
  </SpatialPaper>
</Canvas>
```

`motion` takes the same values as above, and a single object can opt out with `userData.ppMotion = "none"`. Reduced motion turns it off. `active` follows the material by default, so toggling back to plastic or glass restores the solid look.

## Typeface

Goozz UI is set in [Goozz Sans](https://www.goozz.io/docs/fonts/goozz-sans/) by default, in Plastic and Liquid Glass: Goozz Sans Text for text and Goozz Sans Display (`--gz-font-family-display`) for headings of 24px and up. Under the Paper material it is set in [Goozz Paper](https://www.goozz.io/docs/fonts/goozz-paper/). Both come with `@goozz-ui/ui/fonts.css`.

To pick the face yourself, whatever the material, set `data-font` on the page or on one section, like `data-material`. Without it, the face follows the material. The nearest `data-font` wins; Goozz Spatial follows `data-font` on `<html>`.

```html
<!-- Plastic, set in Goozz Paper -->
<html data-font="paper">

<!-- Paper, set in Goozz Sans -->
<section data-material="paper" data-font="sans">…</section>
```

| Attribute | Face | Tokens |
|---|---|---|
| none (the default) | The material's: Goozz Sans, or Goozz Paper under Paper | `--gz-font-family`, `--gz-font-family-display` |
| `data-font="sans"` | Goozz Sans Text and Display |
| `data-font="paper"` | Goozz Paper |

## Business

Compact controls for data-heavy 2D apps. Add a customer, then search or sort the accounts below.

data-material="business"

### Design language

1. **Stable controls.** Buttons stay in place when pressed so repeated actions hit the same target.
2. **Readable numbers.** Tabular digits and right-aligned amounts make columns easier to compare.
3. **Clear hierarchy.** Thin dividers separate records. Floating menus and dialogs cast a deeper shadow.

### Anatomy

| Fields | 6px corners and a visible focus ring |
|---|---|
| Rows | 40px minimum for data cells |
| Actions | Solid palette colours without gloss |

#### Use it for

- CRM and operations dashboards
- Forms and account settings

#### Think twice

- 3D scenes and game HUDs that rely on depth cues

```html
<section data-material="business" data-palette="river">…</section>
```

Included in styles.css and goozz.css. Menus and dialogs follow the Business section that opens them, including its palette. Demo records reset on reload.

## Side by side

The same part, in each material:

| Part | Plastic | Glass | Paper | Business |
|---|---|---|---|---|
| Controls | Raised blocks with a wall | Clear glass capsules: a light blur, a thin bright rim and a soft floating shadow (buttons, select, tabs, toggles, checkbox, radio, calendar days) | Pastel sheet in crayon with a pencil outline and a clay wall | Compact, flat controls |
| Prominent actions | Coloured plastic | Tinted glass (primary, success, destructive, reward, secondary), and tinted glass badges | Crayon-filled blocks with a dark pencil outline | Solid palette colours |
| Panels and boards | Plastic boards | Regular glass: stronger blur and luminosity so text reads (cards, alerts, accordions, tables, calendar, dialogs, sheets, menus, popovers, toasts) | Pale paper sheet with pencil hatching | Thin borders and subtle shadows |
| Fields | Sunken wells | Clear wells with a soft inner shadow (inputs, search, facets) | Sunken sketched wells | Flat fields with focus rings |
| Typeface | Goozz Sans (Text, and Display for headings of 24px and up) | Goozz Sans, as Plastic | Goozz Paper | Goozz Sans with tabular figures |
| Press | Sinks into its wall | Swells and brightens, like a drop | Pencil-drawn block presses to its wall, no gloss | Brightness changes in place |
| 3D / VR / AR Spatial | Extruded plastic meshes & solid bezels | Glossy MeshPhysicalMaterial capsules, frosted panels with depth occlusion, glass pill labels and watch-crystal gauge lenses (WebXR-safe, no double-pass transmission) | Matte pencil-on-paper shader over every Spatial surface, drawn on when it appears | 2D only |

## Readable by default

- Tinted glass with light text is deepened first, dark palettes dim the glass instead of lightening it, and boards keep 72% of their colour, so every text pair passes WCAG AA in all five palettes, over the page and over the backdrop's colour pools (checked by `pnpm contrast`).
- Paper button and badge labels are solved to a 6:1 contrast target on the average face (WCAG AA is 4.5:1); body text on cards and sheets is not solved but measured: dark palettes are drawn on a dark sheet so the grain never lights up under pale text, and `pnpm contrast` renders the real pixels and fails if the 5th percentile under any text drops below 4.5:1. In 3D, labels are clamped so that no texel under a label falls below 5:1.
- With `prefers-reduced-transparency` or `prefers-contrast: more`, glass turns solid and the blur is off.

## Customize it for your brand

Your colours, type, material and the components your product needs, tuned and contrast-checked.

[DM @_solo_engineer on X](https://x.com/_solo_engineer)

Docs: https://www.goozz.io/docs/materials/
