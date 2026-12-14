# Goozz Icons (`@goozz-ui/icons`)

Goozz Icons draw a soft tint under the line by default; pass `tint={false}` (or set `--gz-icon-tint: 0`) for a plain line icon like Lucide.

Original line icons for [Goozz UI](https://www.goozz.io/), drawn on Lucide's grid so they swap in for `lucide-react`:
24 × 24, stroke 2, round caps and joins, `currentColor`, Lucide's kebab names and PascalCase exports, and the same
props. Under the line sits an optional tint layer in four colour roles you set.

<!-- icons:count:start -->160<!-- icons:count:end --> icons in nine groups (actions, arrows, status, files, people, commerce, media, world, and Goozz extras for games:
coin, chest, rice, seed, heart-half, skill-node, reward-star and more). Functional icons (x, check, chevrons, arrows,
menus) are plain; the others carry a small story and a tint. Browse them at <https://www.goozz.io/docs/icons>.

## Usage

```tsx
import { House, Search, XIcon } from "@goozz-ui/icons";

<House />                                        // tint on, natural colours
<House colors={{ primary: "#F0B48C" }} />        // this icon's colours
<House tint={false} />                           // line only
<Search size={16} strokeWidth={2.5} title="Search" />
```

```css
.my-app { --gz-icon-primary: #F0B48C; --gz-icon-soft: #BFE3EE; } /* every icon inside */
.toolbar { --gz-icon-tint: 0; }                                  /* plain line icons here */
```

## Props

| Prop | Default | |
|---|---|---|
| `size` | `24` | width and height; a number (or `"16px"`) below 20 leaves out the small details (see Small sizes) |
| `color` | `currentColor` | the line colour |
| `strokeWidth` | `2` | the line width, in grid units |
| `absoluteStrokeWidth` | `false` | keep the line `strokeWidth` px wide at any size (`strokeWidth * 24 / size`, as lucide-react) |
| `tint` | `true` | the tint layer under the line |
| `colors` | – | `{ primary?, secondary?, accent?, soft? }` for this icon |
| `title` | – | an accessible name (renders `role="img"` and a `<title>`) |
| `className`, any SVG prop, `ref` | | passed to the `<svg>` |

Every component is also exported with an `Icon` suffix (`XIcon`, as shadcn/ui imports from lucide-react), and under
Lucide's aliases (`Home` for `House`). `createIcon(name, line, tint)` makes an icon of your own on the same grid.

## Small sizes

A line or tint path can carry a `minSize`: it is drawn only when the icon renders at that many px or more. The coin's
star, the sun's and the cloud's faces, the mail's heart seal and other fine details carry `minSize: 20`, so at 16 px
they are left out instead of blurring into a blob; the shape that names the icon always stays. The rendered size is
`size` as a number (`16`, `"16px"`); a CSS size (`"1em"`, `"1.25rem"`) cannot be known before layout, so such an icon
keeps all its details. In your own icons, pass `[d, minSize]` for a detail line and a fourth `minSize` element for a
tint path to `createIcon`.

## Colour roles

Every tint path names one role: `primary` (the main body), `secondary` (the second part), `accent` (small highlights)
or `soft` (calm backgrounds). Its colour is, most specific first:

1. the `colors` prop of the icon;
2. the CSS variable `--gz-icon-primary`, `--gz-icon-secondary`, `--gz-icon-accent` or `--gz-icon-soft` on any ancestor;
3. the icon's own natural colour (the `var()` fallback).

`--gz-icon-tint` scales the whole tint layer: `1` by default, `0` hides it.

Goozz UI's five palettes set the four variables for you (Village, Meadow, Lotus and River warm, soft and light; Lantern
muted, so its light line still reads), each at 3:1 or more against `--gz-text`; `pnpm contrast` checks them.

## Materials

An icon has one shape and no `variant` prop. The material of the section around it (`data-material`) styles it from
outside: Plastic and Liquid Glass draw the line clean, Paper's filter wobbles the icon with its component.

## Accessibility

An icon is `aria-hidden="true"` and `focusable="false"` by default. With a `title`, an `aria-label` or any other
`aria-*` (but `aria-hidden`) or `role`, it renders `role="img"` (or the role given) and a `<title>`.

## Entry points

| Import | What |
|---|---|
| `@goozz-ui/icons`, `@goozz-ui/icons/react` | one React component per icon, ES modules, `sideEffects: false` |
| `@goozz-ui/icons/data` | the path arrays (line and tint, with roles), for Goozz Spatial |
| `@goozz-ui/icons/svg/<name>.svg`, `svg/line/<name>.svg` | raw SVG with and without the tint |

## Develop

From the repository root:

- `pnpm icons:generate`: write `src/react/icons/*`, `src/react/index.ts` and `src/data/index.ts` from the sources in `src/icons/`.
- `pnpm build:icons`: lint, then build `dist/`.
- `pnpm icons:sheet`: render the contact sheets (Plastic, Glass, Paper; 16, 24 and 32 px; tint on and off; three colour presets).
- `pnpm test`: the lint, the anti-copy guard against Lucide (a devDependency; no Lucide path data is kept here), the
  render and a11y tests, the bundle size (one icon under 1.5 KB min+gzip) and the documented default.

`inventory.md` lists every icon the kit uses today, and the checks against lucide-react and shadcn/ui.

## Licence

MIT, as Goozz UI. The drawings are original: Lucide is a reference only for which icons exist, their names and the grid
rules.
