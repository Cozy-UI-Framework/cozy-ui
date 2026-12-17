Guide

# How to use Goozz

For people and for agents: pick an install path, run the quest, then theme it. Every command and import below is checked against the package’s real exports. Agents can read the same thing as plain text in [llms.txt](https://www.goozz.io/llms.txt) and [llms-full.txt](https://www.goozz.io/llms-full.txt).

## Choose an install path

| You are | Run or add | Docs |
|---|---|---|
| Any project, with an AI coding agent | `Paste the one-prompt setup below. The agent reads llms.txt, picks a path and installs.` | [Agent prompt](https://www.goozz.io/docs/installation/#agent-prompt) |
| React 18 or 19 (Vite, Next.js, Remix), no Tailwind needed | `npm install @goozz-ui/ui` | [npm package](https://www.goozz.io/docs/installation/#npm) |
| A shadcn/ui project with Tailwind CSS v4 | `npx shadcn@latest add goozz-ui/goozz-ui/goozz-theme goozz-ui/goozz-ui/button` | [shadcn registry](https://www.goozz.io/docs/installation/#shadcn) |
| Vue, Svelte, plain HTML | `<link rel="stylesheet" href="https://unpkg.com/@goozz-ui/ui/dist/goozz.css" />` | [CSS only](https://www.goozz.io/docs/installation/#css) |
| Icons only, or moving off lucide-react | `npm install @goozz-ui/icons` | [Goozz Icons](https://www.goozz.io/docs/icons/) |
| An AI assistant that should read the real docs | `claude mcp add goozz-ui -- npx -y @goozz-ui/mcp` | [MCP server](https://www.goozz.io/docs/mcp/) |

## Getting started quest

7 steps from an empty project to a themed screen. Tick a step when you have done it: your ticks are saved on this device and count towards the Apprentice and Builder achievements.

1. Install the package
   
   One package holds the core components, the Game Kit, simulation controls, UI sound and the optional 3D / VR / AR subpath. [Installation](https://www.goozz.io/docs/installation/#npm)
   
   Terminal:
   
   ```bash
   npm install @goozz-ui/ui
   ```
2. Import the styles once
   
   In your root entry file, so every component gets its face, wall and shadow. [Installation](https://www.goozz.io/docs/installation/#npm)
   
   src/main.tsx:
   
   ```tsx
   import "@goozz-ui/ui/fonts.css";
   import "@goozz-ui/ui/styles.css"; // Tailwind CSS v4: import "@goozz-ui/ui/goozz.css" instead
   ```
3. Pick a material and a palette
   
   Two plain attributes, on the page or on any section. [Materials and palettes](https://www.goozz.io/docs/materials/)
   
   index.html:
   
   ```html
   <!-- Plastic is the default: no attribute. Materials: glass, paper, business (2D). Palettes: village, meadow, lotus, river, lantern (dark). -->
   <html data-material="glass" data-palette="lantern">
   ```
4. Render a component
   
   Components keep shadcn/ui's APIs, so Button, Progress, Dialog and the rest read the way you expect. [Components](https://www.goozz.io/docs/components/button/)
   
   Harvest.tsx:
   
   ```tsx
   import { Button, Progress } from "@goozz-ui/ui";
   
   export function Harvest() {
     return (
       <>
         <Button variant="reward">Harvest</Button>
         <Progress value={60} tone="success" aria-label="Harvest progress" />
       </>
     );
   }
   ```
5. Add an icon
   
   Goozz Icons use lucide-react's names and props: swap the import line. [Goozz Icons](https://www.goozz.io/docs/icons/)
   
   Terminal and Icon.tsx:
   
   ```tsx
   npm install @goozz-ui/icons
   
   import { Sparkles } from "@goozz-ui/icons";
   
   <Sparkles size={24} />                // tint on, in your palette's colours
   <Sparkles size={24} tint={false} />   // a plain line icon
   ```
6. Drop in a Game Kit piece
   
   Game components take plain data in and call you back with events out; your game keeps its own state. [Item Card](https://www.goozz.io/docs/components/item-card/)
   
   Card.tsx:
   
   ```tsx
   import { ItemCard, type CardData } from "@goozz-ui/ui";
   
   const carp: CardData = {
     id: "carp", name: "River Carp", rarity: "rare", type: "Fish · River",
     footer: { number: "012/120", set: "Village Set" },
   };
   
   export const Card = () => <ItemCard card={carp} flipOnClick />;
   ```
7. Hand it to an agent
   
   Give an AI assistant the real docs with the MCP server, or paste the one-prompt setup and let it do steps 1 to 6. [MCP server](https://www.goozz.io/docs/mcp/)
   
   Terminal:
   
   ```bash
   claude mcp add goozz-ui -- npx -y @goozz-ui/mcp
   ```
   
   Other MCP clients (Cursor, VS Code, Claude Desktop):
   
   ```json
   { "goozz-ui": { "command": "npx", "args": ["-y", "@goozz-ui/mcp"] } }
   ```

## Theming: materials, palettes and tokens

Four 2D materials (Plastic, Liquid Glass, Paper, Business) and five palettes (Village, Meadow, Lotus, River, Lantern) work in every combination. Set `data-material` and `data-palette` on the page or on any section, and write your own CSS with the `--gz-*` tokens. The palette button in this store’s top bar changes this page too. See [Materials](https://www.goozz.io/docs/materials/), [Palettes](https://www.goozz.io/docs/palettes/) and [Tokens](https://www.goozz.io/docs/tokens/).

Theme one section:

```html
<section data-material="paper" data-palette="village">
  <!-- everything in here is Paper, in Village colours -->
</section>
```

styles.css:

```css
.panel {
  background: var(--gz-surface);
  color: var(--gz-text);
  border-radius: var(--gz-radius-md);
}
```

## Icons

`@goozz-ui/icons` has 160 original line icons with lucide-react’s names and props. Goozz Icons draw a soft tint under the line by default; pass `tint={false}` (or set `--gz-icon-tint: 0`) for a plain line icon like Lucide. [Browse the gallery](https://www.goozz.io/docs/icons/).

Terminal and Icon.tsx:

```tsx
npm install @goozz-ui/icons

import { Sparkles } from "@goozz-ui/icons";

<Sparkles size={24} />                // tint on, in your palette's colours
<Sparkles size={24} tint={false} />   // a plain line icon
```

## For AI agents

Paste this prompt into Claude Code, Cursor or GitHub Copilot. The agent reads [llms.txt](https://www.goozz.io/llms.txt), which holds the install procedure, every component with its exports, the materials and the palettes. For lookups while it works, add the MCP server (quest step 7). Agents should not invent props: use documented components, tokens and APIs, and keep game state outside the kit.

Install Goozz UI (prompt):

```text
Install Goozz UI in this project, then start working with it. Read https://www.goozz.io/llms.txt first: it has the install procedure, the components, the materials and the palettes.

What I chose:
- Surfaces: no restriction. Decide from the docs and the project.
- Materials: no restriction. Decide from the docs and the project.
- Palettes: no restriction. Decide from the docs and the project.
- Extras: no restriction. Decide from the docs and the project.

You detect the stack, the package manager, the install path (npm package, shadcn registry or CSS only), whether this is a new or an existing project, and whether it is a monorepo.

Rules:
1. Do not change existing global styles (body, fonts, :root). In an existing app, scope Goozz UI with data-material on the section that uses it.
2. Do not overwrite a file that was customized locally. On a conflict, stop and ask me.
3. Run the project's build and tests before installing and after, and report only new failures as caused by this install.
Icons: use Goozz Icons (@goozz-ui/icons, lucide-react names and props). Where the project imports an icon from lucide-react that Goozz Icons has, swap the import line; leave the others on lucide-react. Goozz Icons draw a soft tint under the line by default; pass `tint={false}` (or set `--gz-icon-tint: 0`) for a plain line icon like Lucide. Browse them at https://www.goozz.io/docs/icons.
Goozz UI is the UI layer only: app state, game logic and art direction stay outside the kit. Do not invent props: use documented components, tokens and APIs.
```

- [/llms.txt](https://www.goozz.io/llms.txt): the index, with a Markdown twin (`<page>.md`) for every docs page, and this store.
- [/llms-full.txt](https://www.goozz.io/llms-full.txt): every component with usage, props, an example and source.
- [catalog.json](https://www.goozz.io/play/catalog.json) and [catalog.md](https://www.goozz.io/play/catalog.md): every item of this store, machine-readable.
- [@goozz-ui/mcp](https://www.goozz.io/docs/mcp/): `list_components`, `get_component`, `get_guide`, `search_docs`, `get_install_command`, `get_recipe`, `validate_scene`.
- [skills/goozz-ui](https://github.com/goozz-ui/goozz-ui/tree/main/skills/goozz-ui): a skill file with the rules and the install steps.

## Go deeper

- [Installation](https://www.goozz.io/docs/installation/) Every path, with the CSS-only and 3D / VR / AR setups.
- [Components](https://www.goozz.io/docs/components/button/) Every component with props, examples and source.
- [Game Kit](https://www.goozz.io/docs/game-ui/) Inventory, quests, shops, moments and more.
- [Spatial (3D / VR / AR)](https://www.goozz.io/docs/spatial/) The kit on React Three Fiber and WebXR.
- [Tokens](https://www.goozz.io/docs/tokens/) Radius, depth, spacing, type and motion as --gz-* variables.
- [Motion](https://www.goozz.io/docs/motion/) Springy motion and how reduced motion is honoured.
- [Playground](https://www.goozz.io/playground/) Every demo and screen block in the hub, with live source and fullscreen.

[Back to the store](https://www.goozz.io/play/)

Docs: https://www.goozz.io/play/how-to/
