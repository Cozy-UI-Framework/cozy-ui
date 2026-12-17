---
name: goozz-ui
description: Install and use Goozz UI (@goozz-ui/ui), the MIT React UI kit with shadcn/ui APIs for 2D apps, web games, simulations and 3D / VR / AR scenes (Goozz Spatial). Use when adding Goozz UI to a project, choosing a material (Plastic, Liquid Glass, Paper) or palette, building HUDs, menus or simulation controls with it, or wiring it to game or app state.
---

# Goozz UI

Docs: https://www.goozz.io/ (plain text: https://www.goozz.io/llms.txt).
Source: https://github.com/goozz-ui/goozz-ui.

## The one rule

Goozz UI is the UI layer only. It does not own game logic, game state or art direction. State lives in your app,
store, server or ECS; components take plain data in and call you back with events out (`onSelect`, `onPress`, `onBuy`).
Each game item, card, entry and marker has a `data` field typed by you, so your own object comes back in every event.
Never move game rules into a component, and never restyle the kit with ad-hoc colours: use `--gz-*` tokens.
See [references/architecture-rules.md](references/architecture-rules.md).

## Do not invent

Use only documented components, props, tokens and commands. Look them up before writing code:

- MCP server: `claude mcp add goozz-ui -- npx -y @goozz-ui/mcp` (other clients:
  `"goozz-ui": { "command": "npx", "args": ["-y", "@goozz-ui/mcp"] }`).
  Check tools/list first. When available use get_recipe({intent, budget:"compact"}) for one scene.
  Use search_docs({query, detail:"compact"}) and get_component({name, detail:"compact"}) for targeted lookups.
  Request one prop or detail:"usage" only when needed. Use get_install_command with method:"npm", detail:"compact".
  Pass only scene to validate_scene. Review changes before applying an opt-in repair. Keep source and full guides on demand.
  Older servers support list_components, get_component, get_guide, search_docs and get_install_command without detail. Resource: tokens.json.
- Without MCP: `llms.txt` above, or `https://www.goozz.io/docs/components/<slug>.md`.

## Install (summary)

Run the baseline first: the project's own `build`, `test` and type check scripts, only those that exist. Run them again
after, and report only new failures as yours. In a monorepo, install in the workspace package that owns the app.
Never overwrite a file that differs locally (no `--overwrite`); on a conflict, stop and ask.

| Path | When | Command |
|---|---|---|
| shadcn registry | `components.json` exists and Tailwind CSS v4 | `npx shadcn@latest add goozz-ui/goozz-ui/goozz-theme goozz-ui/goozz-ui/button`, then `npm i @goozz-ui/ui` (font files: Goozz Sans by default (Plastic, Glass); Goozz Paper in the Paper material) |
| npm package | any other React 18 or 19 | `@goozz-ui/ui`, then import `@goozz-ui/ui/fonts.css` and `styles.css` (or `goozz.css` on Tailwind v4) |
| CSS only | no React | `fonts.css` and `goozz.css` from `https://unpkg.com/@goozz-ui/ui/dist/` |

Details, the monorepo and Next.js App Router (`"use client"`) checks: [references/installation.md](references/installation.md).

## New or existing project

- New project: the kit owns the page: `body { background: var(--gz-page); color: var(--gz-text); font-family: var(--gz-font-family); }`.
- Existing project: do not touch body, global styles or fonts. Render Goozz UI inside one wrapper element and put
  `data-material` / `data-palette` on it. The app keeps its own design system.

## Materials and palettes

- Material, with `data-material` on `<html>` or on one section: Plastic is the default (no attribute),
  `data-material="glass"` is Liquid Glass, `data-material="paper"` is Paper.
- Palette, with `data-palette`: `village`, `meadow`, `lotus`, `river`, `lantern` (dark). No attribute: Village in light
  mode and Lantern in dark mode, following the system.

More in [references/materials-and-palettes.md](references/materials-and-palettes.md).

## Surfaces

- 2D and Game Kit: `import { Button, Card, GameShell, Inventory } from "@goozz-ui/ui"` (or the shadcn copies).
- Simulation: `Knob`, `Gauge`, `StatusIndicator`, `TimeSeriesChart`, `SelectionProvider`.
- 3D / VR / AR: `@goozz-ui/ui/spatial` (`SpatialProvider`, `SpatialButton`, `SpatialGauge`, `SpatialLabel`,
  `SpatialPanel`, `SpatialA11yMirror`) with the optional peers `three`, `@react-three/fiber` and `@react-three/xr`.
- Sound: wrap the app in `GoozzSoundProvider`; controls inside it play their cues, outside it they are silent.
- Toast: mount `<Toaster />` once. Tooltip: wrap the root in `<TooltipProvider>`.
- Icons (`@goozz-ui/icons`, <!-- icons:count:start -->160<!-- icons:count:end --> icons): lucide-react names and props on Lucide's grid; swap `lucide-react` for it in imports.
  The kit's `*Glyph` components are deprecated aliases of these icons. Gallery: https://www.goozz.io/docs/icons
  Goozz Icons draw a soft tint under the line by default; pass `tint={false}` (or set `--gz-icon-tint: 0`) for a plain line icon like Lucide.
  Tint colours: the `colors` prop, then `--gz-icon-primary|secondary|accent|soft` on an ancestor, then the icon's own.

## Verify

Add one `<Button variant="reward">Harvest</Button>` inside the wrapper, run the project's scripts, and report the path
you chose, the files you changed and the baseline versus after results.
