# Goozz UI

Playful 2D, 3D, VR & AR components for React and shadcn/ui.

Goozz UI is an open-source (MIT) UI kit of 148 chunky, toy-like React components across 2D apps, games, simulations, and 3D / VR / AR (Goozz Spatial on React Three Fiber and WebXR): buttons you can press, a built-in Game Kit (GameShell, inventory, character sheet, collectible cards, world map, shop, perks, skill tree, quests, farming, crafting, dialogue), simulation controls (Knob, Gauge, StatusIndicator, TimeSeriesChart), spatial controls (SpatialButton, SpatialLabel, SpatialPanel, SpatialGauge), procedural Web Audio UI sound, five palettes, three materials (Plastic, Liquid Glass, Paper), springy motion and a full data table. Built on Radix UI and Tailwind CSS v4, installed with npm or the shadcn GitHub Registry.

Facts:

- What it is: Goozz UI is an open-source UI kit of chunky, toy-like React components for 2D apps, web games, simulations and 3D / VR / AR (Goozz Spatial on React Three Fiber and WebXR), with the shadcn/ui API, built on Radix UI. Install it from npm or from the shadcn GitHub Registry, or use the CSS alone.
- Packages: [`@goozz-ui/ui`](https://www.npmjs.com/package/@goozz-ui/ui) 0.23.0 (components, Game Kit, simulation controls, UI sound, the `/spatial` entry for 3D / VR / AR and the `/paper` painter); [`@goozz-ui/icons`](https://www.npmjs.com/package/@goozz-ui/icons) 0.2.0 (Goozz Icons, drop-in for lucide-react); [`@goozz-ui/mcp`](https://www.npmjs.com/package/@goozz-ui/mcp) 0.2.8 (MCP server with these docs). Current versions, read from each package.json at build time.
- Size: 148 components (39 core UI and simulation, 34 Game Kit, 75 Goozz Spatial for 3D / VR / AR), 160 icons, 5 palettes (village, meadow, lotus, river, lantern), 3 materials (Plastic, Liquid Glass, Paper), 15 guide pages, 12 store items on 5 shelves.
- Requires: React 18 or 19. Tailwind CSS is not required (v4 for the shadcn registry path). Goozz Spatial needs the optional peers `three` (r159+), `@react-three/fiber` v9 and `@react-three/xr` v6.
- Install: `npm install @goozz-ui/ui`, then import `@goozz-ui/ui/fonts.css` and `@goozz-ui/ui/styles.css` once; the shadcn registry and CSS-only paths are in the [installation guide](https://www.goozz.io/docs/installation.md).
- License: MIT. The fonts (Goozz Sans, Goozz Paper) are under the SIL Open Font License 1.1.
- Key links: [docs](https://www.goozz.io/docs.md), [llms-full.txt](https://www.goozz.io/llms-full.txt), [store](https://www.goozz.io/play.md) (and its [catalog.json](https://www.goozz.io/play/catalog.json)), [registry](https://www.goozz.io/r/registry.json), [source](https://github.com/goozz-ui/goozz-ui).

## Where to go

- [Docs (introduction)](https://www.goozz.io/docs.md), [installation](https://www.goozz.io/docs/installation.md), [components](https://www.goozz.io/llms.txt) (every component, with its exports, in llms.txt) and [llms-full.txt](https://www.goozz.io/llms-full.txt) (every component with usage, props, an example and source).
- [Goozz Play](https://www.goozz.io/play.md): the store of finished games, apps, 3D scenes, films and artworks made with the kit.
- [Playground](https://www.goozz.io/playground.md) and [Library showcase](https://www.goozz.io/showcase.md).

## Questions

### What is Goozz UI?

Goozz UI is a free, MIT-licensed React UI kit for 2D web apps, games, simulations, and 3D / VR / AR scenes. Every control has a chunky, toy-like 3D look — a plastic face, a solid side wall and a soft contact shadow that sinks when pressed. It ships 148 components (core UI, Game Kit, simulation controls and Goozz Spatial controls on React Three Fiber + WebXR), procedural Web Audio sound, five palettes, three materials (Plastic, Liquid Glass and Paper) and a motion system.

### Does Goozz UI support 3D, VR, and AR?

Yes. Goozz Spatial ships inside @goozz-ui/ui/spatial with the exact same system version and design tokens — zero Three.js code is bundled into 2D apps. It is compatible with three.js r159+ through React Three Fiber v9 and @react-three/xr v6. Mount SpatialButton, SpatialGauge, SpatialLabel and SpatialPanel directly onto 3D objects in React Three Fiber + WebXR scenes with shared Desktop 3D, VR controller ray and AR placement input, real geometric occlusion and synchronized keyboard/screen-reader DOM mirrors.

### How do I install Goozz UI?

Either npm install @goozz-ui/ui and import "@goozz-ui/ui/styles.css" (add three, @react-three/fiber and @react-three/xr for 3D / VR / AR), or install directly from the shadcn GitHub Registry with zero components.json setup: npx shadcn@latest add goozz-ui/goozz-ui/goozz-theme goozz-ui/goozz-ui/button. Everything is documented in one unified Installation guide.

### Does it work with Next.js, Vite and Remix?

Yes. Any React 18 or 19 project set up for shadcn/ui with Tailwind CSS v4 works. The styles are plain CSS classes in one file (goozz.css), so they also work without Tailwind.

### Which materials does it have?

Three: Plastic (soft plastic, the default; the material picker on the home page labels it Original), Liquid Glass (clear capsules and frosted boards) and Paper (a coloured-pencil sketch; the draw-on animation is opt-in). Switch with data-material="plastic", "glass" or "paper" on the page or on one section; every component has all three looks, in 2D and in Goozz Spatial.

### Which icons does it use?

Goozz Icons (npm install @goozz-ui/icons, MIT): 160 original line icons on Lucide's grid with lucide-react names and props, so moving over is one import line. Goozz Icons draw a soft tint under the line by default; pass `tint={false}` (or set `--gz-icon-tint: 0`) for a plain line icon like Lucide. The tint has four colour roles (--gz-icon-primary, secondary, accent, soft) that follow your palette or take your own colours through the colors prop. Small details drop out below 20 px, and Goozz Spatial paints the same paths in 3D. Browse them at /docs/icons.

### Is there a dark mode?

Yes. The Lantern palette is dark and is used automatically when the system is in dark mode, unless you pin a palette with data-palette.

### Is it accessible?

2D components are built on Radix UI primitives with keyboard support and ARIA; 3D / VR / AR Spatial controls pair with SpatialA11yMirror for keyboard and screen-reader access. Every palette's text pairs pass WCAG AA (4.5:1), touch targets are at least 44 px, and all motion stops under prefers-reduced-motion.

### Is it made for games and simulations?

Yes. It ships a built-in Game Kit (GameShell with desktop/mobile layers and LIFO Escape focus return, inventory, item info, character sheet, collection gallery, collectible cards, world map, minimap, shop, perks, skill tree, buffs, quest log, achievements, daily rewards, farm plots, growth timers, day clock, dialogue, reward chest, pause menu, crafting, delivery orders, leaderboard), simulation controls (Knob, Gauge, StatusIndicator, TimeSeriesChart, SelectionProvider), procedural Web Audio sound, and 3D / VR / AR Spatial controls. Plain data in, events out. Tokens and class names also map to Unity UI Toolkit (USS).

Docs: https://www.goozz.io/
