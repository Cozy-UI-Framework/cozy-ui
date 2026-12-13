# Materials and palettes

Source: https://framework.solo.engineer/cozy-ui/docs/materials/ and /docs/palettes/, and `src/styles` in the repo.

## Materials

Three, one set of components, all working with every palette. A page can mix them by section.

| Material | Attribute | Notes |
|---|---|---|
| Plastic | none (default), or `data-material="plastic"` to go back inside a glass or paper area | soft, tactile, lit from above |
| Liquid Glass | `data-material="glass"` | clear capsules and frosted boards; give it a colourful backdrop (class `cz-glass-backdrop` on the section) |
| Paper | `data-material="paper"` | coloured pencil on paper; CSS skin by itself |

```
<html data-material="glass" data-palette="lotus">
<!-- or one section: a game HUD, a hero, a journal -->
<section data-material="paper">...</section>
```

Paper's optional painter (`usePaperPencil` or `initPaperPencil` from `@0xtrou/cozy-ui/paper`, npm package only)
draws each component; it paints only what sits inside `data-material="paper"`. Motion is off unless you opt in
(`{ motion: "draw" | "cartoon" }`, or `data-pp-motion` on an area). Paper's CSS is in `cozy.css`; with `styles.css`
import `@0xtrou/cozy-ui/paper.css`.

Glass honours `prefers-reduced-transparency`; motion respects `prefers-reduced-motion`.
Cozy Spatial reads `data-material` automatically, or takes a `material` prop on `SpatialProvider` or a single piece.

## Palettes

Five share one set of colour roles: `village`, `meadow`, `lotus`, `river`, `lantern` (dark). Set `data-palette` on
`<html>` or on one section; the CSS rule is `[data-palette="..."]`, a plain attribute selector, so it works on any
element. With no attribute the page follows the system: Village in light mode, Lantern in dark mode (that default is
defined on `:root` only).

## Tokens

Use `var(--cz-*)` custom properties, never hard-coded colours: `--cz-page`, `--cz-surface`, `--cz-text`,
`--cz-text-muted`, `--cz-outline`, `--cz-primary`, `--cz-reward`, `--cz-success`, `--cz-danger`, `--cz-font-family`.
The full list is the MCP resource `tokens.json` (also `@0xtrou/cozy-ui/tokens.json`). Source of truth in the repo:
`src/tokens/tokens.json`; `public/r/cozy.css` is generated.
