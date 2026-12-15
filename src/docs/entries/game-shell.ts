import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "game-shell",
  title: "Game Shell",
  file: "game-shell",
  extraFiles: ["button", "glyphs"],
  dependencies: [],
  description:
    "Desktop and mobile shell for games and simulations: a full-bleed stage, floating HUD slots that let clicks pass through, side panels that turn into touch bottom sheets on phones, and stacked overlays with LIFO Escape dismissal and focus restoration. On a phone it gives the screen to the game: a compact one-row HUD, one \"⋯\" pause menu for everything secondary, and a thumb-zone action bar.",
  examples: [
    {
      id: "game-shell-demo",
      description:
        "Open Inventory, pick an item to open Item Info on top, then press Escape once to close only Item Info and return focus to the item, and Escape again to return focus and input to the stage. Narrow the viewport below 768 px to see the mobile bottom sheet flow.",
    },
    {
      id: "game-shell-mobile",
      title: "Phone layout: compact HUD, ⋯ menu, action bar",
      description:
        "Below 768 px the screen is the game. `layout=\"fill\"` takes the parent's height, `GameShellHud compact docked` is one row that never wraps (safe areas kept, the top-left inset left free for iOS's fullscreen close), `GameShellMenu` is the \"⋯\" pause sheet for back, sound, settings and the rest, and `GameShellActionBar` holds the primary action and a `GameShellStrip` picker in the thumb zone. Open the menu and press Escape: it closes and focus returns to the button.",
    },
  ],
  usage: `import {
  GameShell,
  GameShellStage,
  GameShellHud,
  GameShellPanel,
  GameShellOverlay,
} from "@/components/ui/game-shell"

<GameShell onStageFocus={() => resumeSceneInput()}>
  <GameShellStage label="Village viewport">
    <YourGameOr3DScene />
  </GameShellStage>
  <GameShellHud position="top">
    <Button onClick={() => setBagOpen(true)}>Inventory</Button>
  </GameShellHud>
  <GameShellPanel open={bagOpen} onOpenChange={setBagOpen} title="Inventory">
    <Inventory items={bag} onItemSelect={(item) => setInspected(item)} />
  </GameShellPanel>
  <GameShellOverlay open={!!inspected} onOpenChange={(o) => !o && setInspected(null)} title="Item details">
    {inspected && <ItemInfo item={inspected} variant="panel" />}
  </GameShellOverlay>
</GameShell>

// A phone screen: the HUD is one row, everything secondary is in the "⋯" menu, the main action is under the thumb.
const phone = useGameShellMobile()
<GameShell layout={phone ? "fill" : "container"} topLeftInset={inFullscreen}>
  <GameShellHud position="top" compact docked>
    <CoinPill />
    <GameShellMenu title="Tiny Farm">
      <GameShellMenuItem icon={<ShoppingBasket />} onClick={openShop}>Shop</GameShellMenuItem>
      <GameShellMenuItem icon={<Volume2 />} pressed={!muted} detail={muted ? "Off" : "On"} onClick={toggleSound}>Sound</GameShellMenuItem>
    </GameShellMenu>
  </GameShellHud>
  <GameShellStage label="Farm plots"><Plots /></GameShellStage>
  <GameShellActionBar>
    <GameShellStrip><SeedToggleGroup /></GameShellStrip>
    <Button variant="reward" onClick={harvestAll}>Harvest</Button>
  </GameShellActionBar>
</GameShell>`,
  props: [
    { name: "layout", type: '"container" | "viewport" | "fill"', default: '"container"', description: '"container" fills its parent (min 520 px); "viewport" fills 100dvh edge-to-edge; "fill" takes exactly the parent\'s height with no frame and no minimum (a player, a fullscreen preview, a phone screen).' },
    { name: "topLeftInset", type: "number | boolean", default: "", description: "Pixels kept free at the top-left of compact top HUDs below the breakpoint (`true` = 72 px), where iOS draws its fullscreen close button." },
    { name: "GameShellViewport width", type: "number", default: "0", description: "Wrap a preview to give nested shells and useGameShellMobile a logical width in CSS pixels. Zero follows the browser. This does not change media queries." },
    { name: "mobileBreakpoint", type: "number", default: "768", description: "Viewport width in px below which GameShellPanel switches from a docked side drawer to a touch-friendly bottom sheet." },
    { name: "onStageFocus", type: "() => void", default: "", description: "Fired when the last open layer closes and focus returns to GameShellStage." },
    { name: "onLayersChange", type: "(layers: readonly ShellLayer[]) => void", default: "", description: "Fired whenever the open LIFO layer stack changes." },
    { name: "GameShellHud position", type: '"top" | "bottom" | "top-left" | "top-right" | "bottom-left" | "bottom-right" | "full"', default: '"top"', description: "HUD anchor slot. The wrapper uses pointer-events: none so empty space passes clicks and touch to the stage." },
    { name: "GameShellHud compact", type: "boolean", default: "false", description: "One row that never wraps: small gaps, safe-area padding, the top-left inset kept free; what does not fit scrolls sideways." },
    { name: "GameShellHud docked", type: "boolean", default: "false", description: 'With position "top" or "bottom": the HUD takes its own row above or below the stage instead of floating over it, so it never covers a target.' },
    { name: "GameShellMenu", type: "{ title?, merge?, order?, open?, defaultOpen?, onOpenChange? }", default: "", description: 'The "⋯" pause / overflow menu: a modal dialog in the layer stack, a bottom sheet on phones and a card under the button on wider screens. Escape or the backdrop closes it and focus returns to the button. In a GameShell nested in another that shows a menu, its entries join that menu (under `title`) and no second button is drawn; `merge={false}` keeps it separate.' },
    { name: "GameShellMenuItem", type: "{ icon?, detail?, pressed?, closeOnSelect?, asChild?, tone? }", default: "", description: "A 48 px row of the menu. `pressed` makes it a toggle (aria-pressed; toggles keep the menu open); `asChild` renders a router link as the item; `detail` is the trailing state or count." },
    { name: "GameShellMenuLabel", type: "div props", default: "", description: "A small heading between groups of menu items." },
    { name: "GameShellActionBar", type: "div props", default: "", description: "The thumb zone: a row docked under the stage, bottom safe area kept clear, for the primary action and its picker." },
    { name: "GameShellStrip", type: "div props", default: "", description: "A one-line picker that scrolls sideways instead of wrapping (wrap a ToggleGroup or buttons)." },
    { name: "useGameShellMobile(breakpoint?)", type: "hook", default: "768", description: "Whether the viewport is under the breakpoint, to pick the phone layout before the shell renders (false on the server)." },
    { name: "labels.menu", type: "string", default: '"Game menu"', description: "Accessible name of the ⋯ button and the menu's heading when no title is given." },
    { name: "GameShellPanel side / backdrop", type: '"left" | "right" / "auto" | "always" | "never"', default: '"right" / "auto"', description: '"auto" docks non-blockingly on desktop so you can still interact with the stage, and adds a tap-to-close backdrop on mobile.' },
    { name: "GameShellOverlay size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Modal layer that always stacks above open panels; Escape closes only the top layer." },
    { name: "useGameShell()", type: "hook", default: "", description: "Returns { layers, topLayerId, isMobile, closeTop, focusStage } for HUD indicators or custom actions." },
  ],
  notes: [
    "Layers close strictly LIFO: pressing Escape while Inventory and Item Info are both open closes Item Info first and restores focus to the item trigger inside Inventory; pressing Escape again closes Inventory and returns focus to GameShellStage.",
    "Empty space inside GameShellHud passes pointer and touch events straight through to GameShellStage.",
    "On mobile viewports (< mobileBreakpoint), panels become rounded bottom sheets with a grab handle, backdrop tap-to-close and safe-area padding.",
    "Phone layout: keep the screen about what the player is doing. One compact HUD row (currency, level, timer, the ⋯ button at the right), the board sized to the stage, the primary action in GameShellActionBar, and everything else (back, sound, fullscreen, restart, difficulty, shop, how to play) in GameShellMenu. Docked HUD rows and the action bar need CSS :has() (Safari 15.4, Chrome 105, Firefox 121).",
    "Every new prop and part is additive: existing shells render exactly as before.",
  ],
};
