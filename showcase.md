# Library showcase

The parts of Goozz UI that games and apps are made from: the Game Kit, Spatial, materials and palettes, fonts, icons, sound and the tools for AI agents, each with its docs page and its source. The complete games, apps and films made with them are in the [Made with Goozz store](https://www.goozz.io/play/); every demo, 3D scene, game screen and illustration is in the [Playground](https://www.goozz.io/playground/).

[Open Made with Goozz](https://www.goozz.io/play/) [Open the Playground](https://www.goozz.io/playground/)

## Kits and engines

The collections and engine guides behind the games and apps.

- ### Game Kit
   
   34 game components
   
   34 components made for games, from inventory and item cards to shops, quests and victory banners.
   
   [See the Game Kit](https://www.goozz.io/docs/game-ui/)[Source `src/components/ui`](https://github.com/goozz-ui/goozz-ui/tree/main/src/components/ui)
- ### Goozz Spatial
   
   76 controls in 3D
   
   The kit as real meshes for 3D, VR and AR: 76 spatial twins of the 2D components.
   
   [Explore Spatial](https://www.goozz.io/docs/spatial/)[Source `src/spatial`](https://github.com/goozz-ui/goozz-ui/tree/main/src/spatial)
- ### Unity UI Toolkit
   
   Tokens and classes in USS
   
   How the kit's tokens and class names map to Unity UI Toolkit (USS), so a Unity game can wear the same look.
   
   [Read the guide](https://www.goozz.io/docs/unity/)[Source `src/docs/pages/Unity.tsx`](https://github.com/goozz-ui/goozz-ui/blob/main/src/docs/pages/Unity.tsx)
- ### Playground
   
   Every demo in one place
   
   The hub of every playable game, 3D / VR / AR scene, game screen and illustration, each with live source and a fullscreen toggle.
   
   [Open the Playground](https://www.goozz.io/playground/)[Source `src/docs/pages/Playground.tsx`](https://github.com/goozz-ui/goozz-ui/blob/main/src/docs/pages/Playground.tsx)

## Look and feel

Materials, palettes, fonts, icons and sound, all made for the kit.

- ### Materials
   
   Plastic, Glass, Paper
   
   3 materials for every component: soft Plastic, Liquid Glass and Paper, a coloured-pencil look.
   
   [Try materials](https://www.goozz.io/docs/materials/)[Source `src/styles/paper.css`](https://github.com/goozz-ui/goozz-ui/blob/main/src/styles/paper.css)
- ### Palettes
   
   5 palettes, one dark
   
   5 colour palettes (Village, Meadow, Lotus, River and the dark Lantern) on one set of colour roles.
   
   [Try palettes](https://www.goozz.io/docs/palettes/)[Source `src/tokens/tokens.json`](https://github.com/goozz-ui/goozz-ui/blob/main/src/tokens/tokens.json)
- ### Goozz Sans
   
   UI sans, Text and Display
   
   A soft, round UI sans. It is the font Goozz UI is set in by default, in the Plastic and Liquid Glass materials.
   
   [Type tester](https://www.goozz.io/docs/fonts/goozz-sans/)[Source `public/fonts/goozz-sans`](https://github.com/goozz-ui/goozz-ui/tree/main/public/fonts/goozz-sans)
- ### Goozz Paper
   
   Rounded UI sans
   
   An original rounded UI sans drawn by Goozz. It is the font Goozz UI is set in under the Paper material.
   
   [Type tester](https://www.goozz.io/docs/fonts/goozz-paper/)[Source `public/fonts/goozz-paper`](https://github.com/goozz-ui/goozz-ui/tree/main/public/fonts/goozz-paper)
- ### Goozz Icons
   
   160 line icons
   
   160 original line icons on Lucide's grid with lucide-react names and props, and a soft tint under the line. Goozz Icons draw a soft tint under the line by default; pass `tint={false}` (or set `--gz-icon-tint: 0`) for a plain line icon like Lucide.
   
   [Browse the gallery](https://www.goozz.io/docs/icons/)[Source `packages/goozz-ui-icons`](https://github.com/goozz-ui/goozz-ui/tree/main/packages/goozz-ui-icons)
- ### UI Sound
   
   Procedural Web Audio
   
   Optional tactile cues (press, panel, drag, tick, success, error) synthesized with Web Audio: no sound files.
   
   [Hear it](https://www.goozz.io/docs/sound/)[Source `src/components/ui/sound.tsx`](https://github.com/goozz-ui/goozz-ui/blob/main/src/components/ui/sound.tsx)

## Made for AI agents

The tools an AI coding agent uses to install and write Goozz UI.

- ### MCP server
   
   @goozz-ui/mcp
   
   Gives an AI assistant the real docs: components, props, install commands and tokens, for Claude, Cursor, VS Code and other MCP clients.
   
   [Set it up](https://www.goozz.io/docs/mcp/)[Source `packages/goozz-ui-mcp`](https://github.com/goozz-ui/goozz-ui/tree/main/packages/goozz-ui-mcp)
- ### Agent skill
   
   skills/goozz-ui
   
   A skill file that teaches an agent the one rule (the kit is the UI layer only), how to install it and how to look things up.
   
   [Install prompt](https://www.goozz.io/docs/installation/#agent-prompt)[Source `skills/goozz-ui`](https://github.com/goozz-ui/goozz-ui/tree/main/skills/goozz-ui)
- ### One-prompt setup
   
   Paste, then build
   
   One prompt that sends an agent to llms.txt, where it detects your stack, picks the npm, shadcn or CSS path, installs and verifies.
   
   [Copy the prompt](https://www.goozz.io/docs/installation/#agent-prompt)[Source `src/docs/agent-prompt.ts`](https://github.com/goozz-ui/goozz-ui/blob/main/src/docs/agent-prompt.ts)

## Made something with it?

The store lists only what lives in this repository. If you built a game, app or film with Goozz UI, tell us on [GitHub](https://github.com/goozz-ui/goozz-ui/issues/new/choose); the store is at [/play](https://www.goozz.io/play/).

Docs: https://www.goozz.io/showcase/
