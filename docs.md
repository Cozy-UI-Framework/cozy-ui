# Introduction

Tactile, toy-like UI for 2D web apps, games, simulations, and 3D / VR / AR scenes. Every control has a plastic face, a solid wall and a soft shadow — 143 React components across core UI, Game Kit, simulation controls and Cozy Spatial (React Three Fiber + WebXR), built on Radix UI and Tailwind CSS v4, installable via npm or the zero-config shadcn GitHub Registry.

## What you get

**Blocks you can press**: Every control has depth. Hover lifts it, pressing sinks it into its wall with a little squash — and optional procedural Web Audio sound.

**3D, VR & AR (Cozy Spatial)**: Mount physical 3D buttons, gauges, labels and panels directly onto objects in WebGL, VR and AR scenes via `@0xtrou/cozy-ui/spatial`, with zero Three.js footprint in 2D apps.

**Games & simulations**: A full 2D Game Kit (GameShell, inventory, cards, world map, shop, quests, crafting, farming) plus Knob, Gauge, StatusIndicator and TimeSeriesChart.

**Five palettes & three materials**: Village, Meadow, Lotus, River and Lantern (dark), plus three materials (Plastic, Liquid Glass and Paper) and springy motion that respects reduced motion. All text pairs pass WCAG AA.

## How it is built

- **Tokens** in one JSON file become CSS variables: base sizes, depth, motion, and colour roles per palette.
- **Skins** are plain classes (`cz-button`, `cz-card`) in one stylesheet, `cozy.css`. Tailwind is optional.
- **Components** follow shadcn/ui and Radix UI conventions, paired with optional procedural Web Audio cues via [CozySoundProvider](https://framework.solo.engineer/cozy-ui/docs/sound/).
- **Cozy Spatial** lives at `@0xtrou/cozy-ui/spatial` on React Three Fiber and WebXR, sharing the exact same design tokens, version and callbacks across Desktop 3D, VR and AR.
- The class names map one-to-one to [Unity UI Toolkit (USS)](https://framework.solo.engineer/cozy-ui/docs/unity/), for games that share the look across web and native engines.

Cozy UI is open source under the MIT license: use it in any project, commercial or not.

Docs: https://framework.solo.engineer/cozy-ui/docs/
