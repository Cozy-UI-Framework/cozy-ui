import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "game-menu", title: "Game Menu", file: "game-menu", extraFiles: ["game-core", "dialog", "button", "slider", "switch", "select", "tabs", "toggle-group", "glyphs"], dependencies: ["radix-ui"],
  description: "The pause menu: big buttons for Resume, Settings, Save and Quit over a dimmed, blurred game, and a settings screen built from plain data (sliders, switches, selects and segmented choices). Sections become tabs on wide screens and a single list on phones. Destructive items can ask first.",
  examples: [
    { id: "game-menu-demo", description: "Pause (or press Escape) for the menu. Settings has three sections; Quit asks \"Quit without saving?\" first. Arrow keys move between the buttons." },
    { id: "game-menu-simple", title: "Actions only", description: "No settings, a hint under a button, an explicit `primary` item and a confirm on the destructive one." },
  ],
  usage: `import { GameMenu, type GameMenuItem, type GameSetting } from "@/components/ui/game-menu"\n\nconst items: GameMenuItem[] = [\n  { id: "resume", label: "Resume" },\n  { id: "settings", label: "Settings" },\n  { id: "quit", label: "Quit", destructive: true, confirm: "Quit without saving?" },\n]\nconst settings: GameSetting[] = [\n  { id: "music", section: "Sound", label: "Music", type: "slider", min: 0, max: 100, step: 5 },\n  { id: "shake", section: "Graphics", label: "Screen shake", type: "switch" },\n]\n\n<GameMenu\n  open={open}\n  onOpenChange={setOpen}\n  escapeToOpen\n  items={items}\n  settings={settings}\n  values={values}\n  onValueChange={(id, value) => setValues((v) => ({ ...v, [id]: value }))}\n  onAction={(id) => id === "resume" ? setOpen(false) : game.run(id)}\n/>`,
  props: [
    { name: "open / onOpenChange", type: "boolean / (open) => void", default: "", description: "Controlled, like Dialog." },
    { name: "title / description", type: "ReactNode", default: '"Paused"', description: "Heading of the main view and a line under it." },
    { name: "items", type: "GameMenuItem[]", default: "", description: "{ id, label, icon?, destructive?, confirm?, primary?, disabled?, hint? }. `confirm` is the question asked before a destructive action. The first normal item is drawn as the primary button unless one sets `primary`." },
    { name: "onAction", type: "(id) => void", default: "", description: "An item was picked (after its confirm). Close the menu yourself when the action should resume the game." },
    { name: "settings", type: "GameSetting<T>[]", default: "", description: "{ id, section, label, description?, type, min?, max?, step?, options?, data? }. `type` is slider, switch, select or segmented; `options` are { value, label }." },
    { name: "values / onValueChange", type: "Record<string, unknown> / (id, value, setting) => void", default: "{}", description: "Current values by id (numbers for sliders, booleans for switches, strings for select and segmented) and the change callback." },
    { name: "formatValue", type: "(setting, value) => string", default: "", description: "Text shown next to a slider, e.g. \"60%\"." },
    { name: "escapeToOpen", type: "boolean", default: "false", description: "Escape opens the closed menu (unless another dialog or menu is open). While open, Escape goes back a step, then closes." },
    { name: "settingsId", type: "string", default: '"settings"', description: "Id of the item that opens the settings view. If no item has it, a Settings item is added at the end." },
    { name: "settingsLayout", type: '"auto" | "tabs" | "list"', default: '"auto"', description: "auto: tabs from 640 px wide, a list below." },
    { name: "labels", type: "Partial<GameMenuLabels>", default: "English", description: "settings, back, cancel, sure, menu." },
  ],
  notes: [
    "Built on Goozz Dialog, Slider, Switch, Select, Tabs and Toggle Group, so every control keeps its keyboard support.",
    "Focus goes to the first button on open, to Cancel in a confirm step and to Back in settings; the menu always reopens on the main view.",
    "The settings item is not reported to `onAction`: it only switches the view. Every other item is.",
    "Sections appear in the order of first use in `settings`.",
  ],
};
