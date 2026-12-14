# Goozz Play: catalog

A game-store style showcase of finished things made with Goozz UI: 12 games, apps, 3D scenes, films and artworks, all free and open source. Play them, collect them, learn how to use Goozz UI yourself.

Store: https://www.goozz.io/play/
How to use Goozz: https://www.goozz.io/play/how-to/
Machine-readable: https://www.goozz.io/play/catalog.json

## Games

Small games you can play right now, built only from kit parts.

### Tiny Farm

A small idle farming game built only from Goozz UI: plant, wait, harvest, buy upgrades in a sheet and pick a reward card when you level up.

- Store page: https://www.goozz.io/play/tiny-farm/
- Play: https://www.goozz.io/demos/tiny-farm/
- Source: https://github.com/goozz-ui/goozz-ui/blob/main/src/docs/examples/demo-farm.tsx
- Shelf: Games
- Tags: game, idle, 2D
- License: MIT

#### What is inside

- Plant, wait, harvest
- Upgrades in a sheet
- A pick-a-reward card when you level up

#### Get it

Install:

```bash
npm install @goozz-ui/ui
```

Parts this one is built from:

```tsx
import { Button, Progress, Sheet, Dialog, ToggleGroup } from "@goozz-ui/ui";
```

The full source of this scene is the file below: read it, copy it, change it.

### Memory Match

Flip cards to find the pairs. Cards flip in 3D, matches wobble, and a dialog scores you with stars.

- Store page: https://www.goozz.io/play/memory-match/
- Play: https://www.goozz.io/demos/memory-match/
- Source: https://github.com/goozz-ui/goozz-ui/blob/main/src/docs/examples/demo-memory.tsx
- Shelf: Games
- Tags: game, cards, 2D
- License: MIT

#### What is inside

- Cards flip in 3D
- Matches wobble
- A dialog scores you with stars

#### Get it

Install:

```bash
npm install @goozz-ui/ui
```

Parts this one is built from:

```tsx
import { Button, Dialog, Select, Badge } from "@goozz-ui/ui";
```

The full source of this scene is the file below: read it, copy it, change it.

### Bop the Mole

Tap the moles before they hide: 30 seconds a round, three difficulties, a timer bar and a score dialog.

- Store page: https://www.goozz.io/play/bop-the-mole/
- Play: https://www.goozz.io/demos/bop-the-mole/
- Source: https://github.com/goozz-ui/goozz-ui/blob/main/src/docs/examples/demo-mole.tsx
- Shelf: Games
- Tags: game, arcade, 2D
- License: MIT

#### What is inside

- 30 seconds a round
- Three difficulties
- A timer bar and a score dialog

#### Get it

Install:

```bash
npm install @goozz-ui/ui
```

Parts this one is built from:

```tsx
import { Button, Progress, Dialog, ToggleGroup } from "@goozz-ui/ui";
```

The full source of this scene is the file below: read it, copy it, change it.

## Apps and HUDs

Full game screens and a 3D control room: open them, read them, copy them.

### Pump Station

Interactive 3D pump station combining GameShell, synced 2D/3D valve selection, 3D SpatialButton & SpatialGauge mounted on the pump body, live TimeSeriesChart, GoozzSound feedback, geometric occlusion and Desktop 3D / VR / AR modes.

- Store page: https://www.goozz.io/play/pump-station/
- Launch: https://www.goozz.io/demos/pump-station/
- Source: https://github.com/goozz-ui/goozz-ui/blob/main/src/docs/examples/demo-pump-station.tsx
- Shelf: Apps and HUDs
- Tags: 3D, VR, AR, simulation
- License: MIT

#### What is inside

- Synced 2D and 3D valve selection
- 3D buttons and gauges mounted on the pump body
- A live time-series chart
- Desktop 3D, VR and AR modes

#### Get it

Install:

```bash
npm install @goozz-ui/ui three @react-three/fiber @react-three/xr
```

Parts this one is built from:

```tsx
import { Knob, Gauge, StatusIndicator, GoozzSoundProvider } from "@goozz-ui/ui";
import { SpatialProvider, SpatialA11yMirror } from "@goozz-ui/ui/spatial";
```

The full source of this scene is the file below: read it, copy it, change it.

### Village Shop

An in-game store from Goozz UI parts: a wallet with animated amounts, shelves with tabs, deals, stock and gem packs, and a purchase dialog with quantity, balances and "get more" when the player is short.

- Store page: https://www.goozz.io/play/village-shop/
- Play: https://www.goozz.io/blocks/village-shop/
- Source: https://github.com/goozz-ui/goozz-ui/blob/main/src/docs/examples/block-village-shop.tsx
- Shelf: Apps and HUDs
- Tags: screen, economy
- License: MIT

#### What is inside

- A wallet with animated amounts
- Shelves with tabs, deals and stock
- Gem packs and a purchase dialog with quantity

#### Get it

Install:

```bash
npm install @goozz-ui/ui
```

Parts this one is built from:

```tsx
import { Shop, PurchaseDialog, CurrencyBar } from "@goozz-ui/ui";
```

The full source of this scene is the file below: read it, copy it, change it.

### Character Screen

A full game character screen from Goozz UI parts: character sheet with equipment, a drag-and-drop backpack, item details with equip and sell, and a collection tab.

- Store page: https://www.goozz.io/play/character-screen/
- Play: https://www.goozz.io/blocks/character-screen/
- Source: https://github.com/goozz-ui/goozz-ui/blob/main/src/docs/examples/block-character-screen.tsx
- Shelf: Apps and HUDs
- Tags: screen, inventory
- License: MIT

#### What is inside

- A character sheet with equipment
- A drag-and-drop backpack
- Item details with equip and sell
- A collection tab

#### Get it

Install:

```bash
npm install @goozz-ui/ui
```

Parts this one is built from:

```tsx
import { CharacterInfo, Inventory, ItemInfo, Gallery } from "@goozz-ui/ui";
```

The full source of this scene is the file below: read it, copy it, change it.

### Village HUD

A game HUD over a little village scene built only from Goozz UI parts: resource chips, a minimap that opens the village map, a floating harvest button and a pick-one-of-three level-up sheet. Tap Harvest, then pick a card.

- Store page: https://www.goozz.io/play/village-hud/
- Play: https://www.goozz.io/blocks/village-hud/
- Source: https://github.com/goozz-ui/goozz-ui/blob/main/src/docs/examples/block-village-hud.tsx
- Shelf: Apps and HUDs
- Tags: screen, HUD
- License: MIT

#### What is inside

- Resource chips
- A minimap that opens the village map
- A floating harvest button
- A pick-one-of-three level-up sheet

#### Get it

Install:

```bash
npm install @goozz-ui/ui
```

Parts this one is built from:

```tsx
import { GameMap, MiniMap, Progress, Dialog } from "@goozz-ui/ui";
```

The full source of this scene is the file below: read it, copy it, change it.

## 3D and Parallax

Scenes with depth: a camera over layered paper, and the same village in 3D, VR and AR.

### Parallax

An original layered village under one camera: drag to pan, scroll to zoom, sliders for depth, tilt and shake, a keyframed camera path with a cut and an impact shake, and a Next scene button that tears the paper.

- Store page: https://www.goozz.io/play/parallax/
- Play: https://www.goozz.io/demos/parallax/
- Source: https://github.com/goozz-ui/goozz-ui/blob/main/src/docs/examples/demo-parallax.tsx
- Shelf: 3D and Parallax
- Tags: 2D, camera, parallax
- License: MIT

#### What is inside

- A layered village under one camera
- Drag to pan, scroll to zoom
- A keyframed camera path with a cut and an impact shake
- A Next scene button that tears the paper

#### Get it

Install:

```bash
npm install @goozz-ui/ui
```

Parts this one is built from:

```tsx
import { ParallaxScene, ParallaxLayer, PaperTear, Slider } from "@goozz-ui/ui";
```

The full source of this scene is the file below: read it, copy it, change it.

### Spatial Parallax

The same village as layers at real depths in 3D, VR and AR: a camera path with a cut and an impact shake, hand-held drift and tilt, and a sheet of paper that rips away to reveal it. Orbit the diorama while it plays.

- Store page: https://www.goozz.io/play/spatial-parallax/
- Launch: https://www.goozz.io/demos/spatial-parallax/
- Source: https://github.com/goozz-ui/goozz-ui/blob/main/src/docs/examples/demo-spatial-parallax.tsx
- Shelf: 3D and Parallax
- Tags: 3D, VR, AR, camera
- License: MIT

#### What is inside

- The same village as layers at real depths
- A camera path with a cut and an impact shake
- Hand-held drift and tilt
- Orbit the diorama while it plays

#### Get it

Install:

```bash
npm install @goozz-ui/ui three @react-three/fiber @react-three/xr
```

Parts this one is built from:

```tsx
import { SpatialParallax, SpatialPaperTear, SpatialClock } from "@goozz-ui/ui/spatial";
```

The full source of this scene is the file below: read it, copy it, change it.

## Films

Films made with the kit itself, frame by frame.

### Goozz UI launch video

The launch film, rendered frame by frame from the kit's real CSS. Loads from YouTube only when you press play.

A 37-second, 1920 by 1080 launch film. Every component on screen is the real kit CSS (public/r/goozz.css), driven frame by frame with Remotion, and every sound is synthesized in code, so there are no samples or music licences. Source: video/ (the GoozzLaunch composition).

- Store page: https://www.goozz.io/play/launch-film/
- Watch: https://www.goozz.io/play/launch-film/
- Source: https://github.com/goozz-ui/goozz-ui/blob/main/video/src/GoozzLaunch.tsx
- On YouTube: https://youtu.be/eufvzhyC2jE
- Shelf: Films
- Tags: film, Remotion, 1080p
- License: MIT

#### What is inside

- 37 seconds, 1920 by 1080
- Every component is the real kit CSS
- Every sound synthesized in code

#### Get it

A film, not a package: the composition that renders it is in video/ and uses the same CSS as the kit.

### Goozz Paper video

The Paper material in motion, drawn by the kit's own pencil painter. Served from this site, no third party.

A 40-second tour of the Paper material: the three ways components appear (at once, drawn in, drawn in with the pencil), switching material and palette, pressing buttons and toasts. Every piece is the kit's real painter (src/paper), rendered at 2x from video/ (the GoozzPaper composition). Served from this site, no third party.

- Store page: https://www.goozz.io/play/paper-film/
- Watch: https://www.goozz.io/play/paper-film/
- About Paper: https://www.goozz.io/docs/materials/
- Source: https://github.com/goozz-ui/goozz-ui/tree/main/video/src/paper
- Shelf: Films
- Tags: film, Paper, pencil
- License: MIT

#### What is inside

- 40 seconds, rendered at 2x
- Three ways components appear
- Switching material and palette

#### Get it

index.html:

```html
<!-- Plastic is the default: no attribute. Materials: glass, paper. Palettes: village, meadow, lotus, river, lantern (dark). -->
<html data-material="glass" data-palette="lantern">
```

The painter in this film is the one the Paper material ships.

## Artworks

Finished pictures drawn for the kit, in all three materials.

### Village scene

The kit's illustrated village scene, 1600 by 900, painted once for each material: Plastic, Glass and Paper.

A finished illustration drawn for Goozz UI: a toy village under one light, painted in all three materials. It is the home picture of the Spatial world-map demo, and ships in the repository as WebP files you can open, reuse and restyle (MIT, like the rest of the kit).

- Store page: https://www.goozz.io/play/village-scene/
- View: https://www.goozz.io/play/village-scene/
- Source: https://github.com/goozz-ui/goozz-ui/tree/main/public/art
- Shelf: Artworks
- Tags: illustration, WebP, MIT
- License: MIT

#### What is inside

- 1600 by 900 pixels
- One file per material: plastic, glass and paper
- Served from this site at /art/<material>/village-scene.webp

#### Get it

Nothing to install: the pictures are plain files in public/art/<material>/. Copy them from the repository.
