import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-game-menu",
  title: "Spatial Game Menu",
  file: "spatial-game-menu",
  section: "Game kit",
  order: 73,
  short: "3D Goozz pause menu: a dialog board of big buttons, a question step, and a settings view of sliders, switches, selects and segments.",
  card: {
    what: "The pause menu in depth: a board of big buttons over the dimmed game, and a settings view built from data.",
    props: "open, items, settings, values, onAction, onValueChange, settingsLayout, escapeToOpen",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "The 2D pause menu on the kit's dialog board: a column of big buttons (Resume, Settings, Save, Quit), an item with a question asks first, and the settings view holds rows built from data: a slider, a switch, a select or a segmented control, grouped into sections and shown as tabs when they are wide enough. Its open state is the app's. Escape goes back a step, then closes; with escapeToOpen a closed menu opens on Escape.",
  examples: [
    {
      id: "spatial-game-menu-demo",
      description: "The pause menu open on a 3D board: its items, a question on Quit, and the settings under tabs. Press an item, change a setting, or press Escape.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialGameMenu } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0.1, 0.5, 1.55], fov: 38 }}>
    <SpatialGameMenu
      open={paused}
      onOpenChange={setPaused}
      items={[{ id: "resume", label: "Resume", primary: true }, { id: "quit", label: "Quit", destructive: true, confirm: "Quit without saving?" }]}
      onAction={(id) => id === "resume" && setPaused(false)}
      settings={[{ id: "music", section: "Audio", label: "Music", type: "slider" }]}
      values={{ music: 60 }}
      onValueChange={(id, value) => setValues({ ...values, [id]: value })}
    />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "open", type: "boolean", default: "required", description: "Whether the menu is open. The app owns it: onOpenChange asks for a change." },
    { name: "onOpenChange", type: "(open: boolean) => void", default: "required", description: "Called when the menu asks to open or close: Escape, the close control, a press outside the board." },
    { name: "title", type: "string", default: '"Paused"', description: "Heading of the main view." },
    { name: "description", type: "string", default: "", description: "Small text under the title." },
    { name: "items", type: "SpatialGameMenuItem[]", default: "required", description: "The items: id, label, destructive, primary, disabled, confirm (a question), hint." },
    { name: "onAction", type: "(id: string) => void", default: "", description: "Called when an item is picked, after its question if it has one. The settings item is not reported." },
    { name: "settings", type: "SpatialGameSetting[]", default: "", description: "The settings: id, section, label, description, type (slider, switch, select, segmented), min, max, step, options. Without them there is no settings view." },
    { name: "values", type: "Record<string, unknown>", default: "{}", description: "The current value of each setting, by id." },
    { name: "onValueChange", type: "(id, value, setting) => void", default: "", description: "Called when a setting changes." },
    { name: "formatValue", type: "(setting, value: number) => string", default: "the number", description: 'Turns a slider value into text, e.g. `(s, v) => v + "%"`.' },
    { name: "escapeToOpen", type: "boolean", default: "false", description: "Escape opens a closed menu, unless something else is open on top of the game." },
    { name: "settingsId", type: "string", default: '"settings"', description: "Id of the item that opens the settings view. A Settings item is added at the end when no item has it." },
    { name: "settingsLayout", type: '"auto" | "tabs" | "list"', default: '"auto"', description: "Auto is tabs from 640px wide, a list below. Tabs and list force one." },
    { name: "labels", type: "Partial<GameMenuLabels>", default: "English", description: "Overrides the built-in text: settings, back, cancel, sure, menu." },
    { name: "id", type: "string", default: "auto", description: "Stable id for SpatialA11yMirror." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass." },
    { name: "position / rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform in scene units (meters)." },
  ],
  notes: [
    "The board is the kit's SpatialDialog: its look, its place in the view, its bounce in and its drop out, its scrim and its close control are the dialog's, from the rule. The menu is 420px wide, and 680px wide on its settings view, as `.gz-gamemenu` and its settings view write.",
    "Carried: the item buttons (56px minimum, 14px apart), the Settings item added at the end, the primary and destructive items, the question step with Cancel and the item's own button (side by side from 480px), the Back button, the rows (a switch on the right of its name, the other controls under it), the sections as headings, and the press and Escape rules of game-menu-state.ts.",
    "The 2D row's two-column layout from 640px is not drawn: the menu's board is 420px, so its rows always stack. The settings view's board is 680px wide, so its rows are as wide as the board allows; the segmented control's segments are the twin's own width.",
    "Not carried yet: the 2D cross-fade of the view changes (the dialog's bounce plays only once, when the menu opens); the 2D `:focus` order between the items is the mirror's, not the browser's; a slider's value text is set in the label's size, not the 2D `.gz-gamemenu__value` size.",
    "Not a `SpatialList` in a `SpatialScroller`: the menu is a short set of items (the 2D menu's few entries, with Settings at the end) that stands whole in its board and never scrolls. A game menu that needs to scroll would need a list of its own.",
  ],
};
