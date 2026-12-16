# Introduction

Tactile, toy-like UI for 2D web apps, games, simulations, and 3D / VR / AR scenes. Every control has a plastic face, a solid wall and a soft shadow — 154 React components across core UI, Game Kit, simulation controls and Goozz Spatial (React Three Fiber + WebXR), built on Radix UI and Tailwind CSS v4, installable via npm or the zero-config shadcn GitHub Registry.

## What you get

**Blocks you can press**: Every control has depth. Hover lifts it, pressing sinks it into its wall with a little squash — and optional procedural Web Audio sound.

**3D, VR & AR (Goozz Spatial)**: Mount physical 3D buttons, gauges, labels and panels directly onto objects in WebGL, VR and AR scenes via `@goozz-ui/ui/spatial`, with zero Three.js footprint in 2D apps.

**Games & simulations**: A full 2D Game Kit (GameShell, inventory, cards, world map, shop, quests, crafting, farming) plus Knob, Gauge, StatusIndicator and TimeSeriesChart.

**Five palettes & four materials**: Village, Meadow, Lotus, River and Lantern (dark), plus four materials (Plastic, Liquid Glass, Paper and Business) and springy motion that respects reduced motion. All text pairs pass WCAG AA.

**Goozz Icons**: 160 cozy line icons in `@goozz-ui/icons`, with lucide-react names and props and a soft tint in your palette's colours. The kit draws its own icons with them. Goozz Icons draw a soft tint under the line by default; pass `tint={false}` (or set `--gz-icon-tint: 0`) for a plain line icon like Lucide. [Browse the gallery](https://www.goozz.io/docs/icons/).

## How it is built

- **Tokens** in one JSON file become CSS variables: base sizes, depth, motion, and colour roles per palette.
- **Type** is [Goozz Sans](https://www.goozz.io/docs/fonts/goozz-sans/) by default (Plastic, Glass) and [Goozz Paper](https://www.goozz.io/docs/fonts/goozz-paper/) in the Paper material; [`data-font`](https://www.goozz.io/docs/materials/#typeface) picks one over the material.
- **Skins** are plain classes (`gz-button`, `gz-card`) in one stylesheet, `goozz.css`. Tailwind is optional.
- **Components** follow shadcn/ui and Radix UI conventions, paired with optional procedural Web Audio cues via [GoozzSoundProvider](https://www.goozz.io/docs/sound/).
- **Icons** are [Goozz Icons](https://www.goozz.io/docs/icons/) (`@goozz-ui/icons`): the kit's components draw with them, and your app can too. They take lucide-react's names and props, so a shadcn/ui project swaps one import line.
- **Goozz Spatial** lives at `@goozz-ui/ui/spatial` on React Three Fiber and WebXR, sharing the exact same design tokens, version and callbacks across Desktop 3D, VR and AR.
- The class names map one-to-one to [Unity UI Toolkit (USS)](https://www.goozz.io/docs/unity/), for games that share the look across web and native engines.

Goozz UI is open source under the MIT license: use it in any project, commercial or not.

Docs: https://www.goozz.io/docs/
