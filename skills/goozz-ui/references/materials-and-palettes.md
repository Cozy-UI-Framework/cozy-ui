# Materials and palettes

Source: https://www.goozz.io/docs/materials/ and /docs/palettes/, and `src/styles` in the repo.

## Materials

Three, one set of components, all working with every palette. A page can mix them by section.

| Material | Attribute | Notes |
|---|---|---|
| Plastic | none (default), or `data-material="plastic"` to go back inside a glass or paper area | soft, tactile, lit from above |
| Liquid Glass | `data-material="glass"` | clear capsules and frosted boards; give it a colourful backdrop (class `gz-glass-backdrop` on the section) |
| Business | `data-material="business"` | compact 2D tables, dashboards and forms |
| Paper | `data-material="paper"` | coloured pencil on paper; CSS skin by itself |

```
<html data-material="glass" data-palette="lotus">
<!-- or one section: a game HUD, a hero, a journal -->
<section data-material="paper">...</section>
```

Paper's optional painter (`usePaperPencil` or `initPaperPencil` from `@goozz-ui/ui/paper`, npm package only)
draws each component; it paints only what sits inside `data-material="paper"`. Motion is off unless you opt in
(`{ motion: "draw" | "cartoon" }`, or `data-pp-motion` on an area). Paper's CSS is in `goozz.css`; with `styles.css`
import `@goozz-ui/ui/paper.css`.

Glass honours `prefers-reduced-transparency`; motion respects `prefers-reduced-motion`.
Goozz Spatial reads `data-material` automatically, or takes a `material` prop on `SpatialProvider` or a single piece.

Type follows the material: Goozz Sans by default (Plastic, Glass), Goozz Sans Display for headings of 24px and up
(`--gz-font-family-display`), and Goozz Paper in the Paper material. `data-font="sans"` or `data-font="paper"` on `<html>`
or a section picks one over the material (the nearest wins); Goozz Spatial follows `data-font` on `<html>`.

## Palettes

Five share one set of colour roles: `village`, `meadow`, `lotus`, `river`, `lantern` (dark). Set `data-palette` on
`<html>` or on one section; the CSS rule is `[data-palette="..."]`, a plain attribute selector, so it works on any
element. With no attribute the page follows the system: Village in light mode, Lantern in dark mode (that default is
defined on `:root` only).

## Tokens

Use `var(--gz-*)` custom properties, never hard-coded colours: `--gz-page`, `--gz-surface`, `--gz-text`,
`--gz-text-muted`, `--gz-outline`, `--gz-primary`, `--gz-reward`, `--gz-success`, `--gz-danger`, `--gz-font-family`,
`--gz-font-family-display`.
The full list is the MCP resource `tokens.json` (also `@goozz-ui/ui/tokens.json`). Source of truth in the repo:
`src/tokens/tokens.json`; `public/r/goozz.css` is generated.
