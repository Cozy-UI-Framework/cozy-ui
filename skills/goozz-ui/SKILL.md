---
name: goozz-ui
description: Install and use Goozz UI (@0xtrou/goozz-ui), the MIT React UI kit with shadcn/ui APIs for 2D apps, web games, simulations and 3D / VR / AR scenes (Goozz Spatial). Use when adding Goozz UI to a project, choosing a material (Plastic, Liquid Glass, Paper) or palette, building HUDs, menus or simulation controls with it, or wiring it to game or app state.
---

# Goozz UI

Docs: https://framework.solo.engineer/goozz-ui/ (plain text: https://framework.solo.engineer/goozz-ui/llms.txt).
Source: https://github.com/goozz-ui/goozz-ui.

## The one rule

Goozz UI is the UI layer only. It does not own game logic, game state or art direction. State lives in your app,
store, server or ECS; components take plain data in and call you back with events out (`onSelect`, `onPress`, `onBuy`).
Each game item, card, entry and marker has a `data` field typed by you, so your own object comes back in every event.
Never move game rules into a component, and never restyle the kit with ad-hoc colours: use `--gz-*` tokens.
See [references/architecture-rules.md](references/architecture-rules.md).

## Do not invent

Use only documented components, props, tokens and commands. Look them up before writing code:

- MCP server: `claude mcp add goozz-ui -- npx -y @0xtrou/goozz-ui-mcp` (other clients:
  `"goozz-ui": { "command": "npx", "args": ["-y", "@0xtrou/goozz-ui-mcp"] }`).
  Tools: `list_components`, `get_component`, `get_guide`, `search_docs`, `get_install_command`. Resource: `tokens.json`.
- Without MCP: `llms.txt` above, or `https://framework.solo.engineer/goozz-ui/docs/components/<slug>.md`.

## Install (summary)

Run the baseline first: the project's own `build`, `test` and type check scripts, only those that exist. Run them again
after, and report only new failures as yours. In a monorepo, install in the workspace package that owns the app.
Never overwrite a file that differs locally (no `--overwrite`); on a conflict, stop and ask.

| Path | When | Command |
|---|---|---|
| shadcn registry | `components.json` exists and Tailwind CSS v4 | `npx shadcn@latest add goozz-ui/goozz-ui/goozz-theme goozz-ui/goozz-ui/button`, then `npm i @0xtrou/goozz-ui` (Goozz Paper font files) |
| npm package | any other React 18 or 19 | `@0xtrou/goozz-ui`, then import `@0xtrou/goozz-ui/fonts.css` and `styles.css` (or `goozz.css` on Tailwind v4) |
| CSS only | no React | `fonts.css` and `goozz.css` from `https://unpkg.com/@0xtrou/goozz-ui/dist/` |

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

- 2D and Game Kit: `import { Button, Card, GameShell, Inventory } from "@0xtrou/goozz-ui"` (or the shadcn copies).
- Simulation: `Knob`, `Gauge`, `StatusIndicator`, `TimeSeriesChart`, `SelectionProvider`.
- 3D / VR / AR: `@0xtrou/goozz-ui/spatial` (`SpatialProvider`, `SpatialButton`, `SpatialGauge`, `SpatialLabel`,
  `SpatialPanel`, `SpatialA11yMirror`) with the optional peers `three`, `@react-three/fiber` and `@react-three/xr`.
- Sound: wrap the app in `GoozzSoundProvider`; controls inside it play their cues, outside it they are silent.
- Toast: mount `<Toaster />` once. Tooltip: wrap the root in `<TooltipProvider>`.

## Verify

Add one `<Button variant="reward">Harvest</Button>` inside the wrapper, run the project's scripts, and report the path
you chose, the files you changed and the baseline versus after results.
