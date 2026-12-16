// Every documentation page, in sidebar order. Examples live in ./examples and are
// shown both rendered and as source (via Vite's ?raw), so code and preview never drift.
// Everything heavy is loaded on demand: each example is its own chunk, and source code
// is fetched only when a Code or Manual tab opens.
import { lazy, type ComponentType, type LazyExoticComponent } from "react";
import { ICON_COUNT } from "./pages/home/icon-count";
import { doc as currency_barDoc } from "./entries/currency-bar";
import { doc as purchase_dialogDoc } from "./entries/purchase-dialog";
import { doc as shopDoc } from "./entries/shop";
import { doc as perk_pickerDoc } from "./entries/perk-picker";
import { doc as buff_barDoc } from "./entries/buff-bar";
import { doc as skill_treeDoc } from "./entries/skill-tree";
import { doc as craftingDoc } from "./entries/crafting";
import { doc as order_boardDoc } from "./entries/order-board";
import { doc as leaderboardDoc } from "./entries/leaderboard";
import { doc as dialogue_boxDoc } from "./entries/dialogue-box";
import { doc as reward_revealDoc } from "./entries/reward-reveal";
import { doc as game_menuDoc } from "./entries/game-menu";
import { doc as game_shellDoc } from "./entries/game-shell";
import { doc as plot_gridDoc } from "./entries/plot-grid";
import { doc as growth_timerDoc } from "./entries/growth-timer";
import { doc as day_clockDoc } from "./entries/day-clock";
import { doc as speed_linesDoc } from "./entries/speed-lines";
import { doc as screen_flashDoc } from "./entries/screen-flash";
import { doc as character_portraitDoc } from "./entries/character-portrait";
import { doc as cut_inDoc } from "./entries/cut-in";
import { doc as combo_counterDoc } from "./entries/combo-counter";
import { doc as scoreboardDoc } from "./entries/scoreboard";
import { doc as skill_chargeDoc } from "./entries/skill-charge";
import { doc as victory_bannerDoc } from "./entries/victory-banner";
import { doc as game_momentsDoc } from "./entries/game-moments";
import { doc as sceneDoc } from "./entries/scene";
import { doc as sceneEffectsDoc } from "./entries/scene-effects";
import { doc as parallax_sceneDoc } from "./entries/parallax-scene";
import { doc as parallax_layerDoc } from "./entries/parallax-layer";
import { doc as paper_tearDoc } from "./entries/paper-tear";
import { doc as quest_logDoc } from "./entries/quest-log";
import { doc as achievementsDoc } from "./entries/achievements";
import { doc as daily_rewardDoc } from "./entries/daily-reward";
import { doc as knobDoc } from "./entries/knob";
import { doc as gaugeDoc } from "./entries/gauge";
import { doc as status_indicatorDoc } from "./entries/status-indicator";
import { doc as time_series_chartDoc } from "./entries/time-series-chart";
import { SPATIAL_COMPONENTS, SPATIAL_DOCS, SPATIAL_SECTIONS } from "./entries/spatial";

import { FONT_FAMILIES } from "./fonts";

const exampleLoaders = import.meta.glob<{ default: ComponentType }>("./examples/*.tsx");
const exampleSources = import.meta.glob<string>("./examples/*.tsx", { query: "?raw", import: "default" });
const uiSources = import.meta.glob<string>("../components/ui/*.tsx", { query: "?raw", import: "default" });
const libSources = import.meta.glob<string>("../lib/*.ts", { query: "?raw", import: "default" });
const spatialComponentSources = import.meta.glob<string>("../spatial/components/*.tsx", { query: "?raw", import: "default" });
const spatialCoreSources = import.meta.glob<string>("../spatial/*.{ts,tsx}", { query: "?raw", import: "default" });
/** Every foundation module, for the Manual tab of each Spatial page: the files the registry's spatial-core item installs. Read from the same list loadUiSource loads them by. */
const SPATIAL_FOUNDATION_FILES = Object.keys(spatialCoreSources).map((path) => path.replace("../", "")).filter((path) => path !== "spatial/index.ts").sort();

export type Example = {
  id: string;
  title?: string;
  description?: string;
  Component: LazyExoticComponent<ComponentType>;
  loadCode: () => Promise<string>;
};
export type Prop = { name: string; type: string; default?: string; description: string };
export type ComponentDoc = {
  slug: string;
  title: string;
  description: string;
  file: string; // components/ui/<file>.tsx
  extraFiles?: string[];
  dependencies: string[];
  radix?: string;
  examples: { id: string; title?: string; description?: string }[];
  usage: string;
  props?: Prop[];
  notes?: string[];
  // What a Goozz Spatial page states on top of that (every field, see SpatialDoc in ./entries/spatial): the
  // sidebar section it stands in, its place in that section, its line in the registry and its overview card.
  section?: string;
  order?: number;
  short?: string;
  card?: { what: string; props: string };
};

const lazyCache = new Map<string, LazyExoticComponent<ComponentType>>();

export function example(id: string, title?: string, description?: string): Example {
  const key = `./examples/${id}.tsx`;
  const load = exampleLoaders[key];
  if (!load) throw new Error(`missing example ${id}`);
  let Component = lazyCache.get(id);
  if (!Component) lazyCache.set(id, (Component = lazy(load)));
  return { id, title, description, Component, loadCode: async () => (await exampleSources[key]()).trim() };
}
/** Source file of an example, as the build manifest names it (used to preload a page's chunks). */
export const exampleFile = (id: string) => `src/docs/examples/${id}.tsx`;

/** Target path shown in Manual install instructions and Markdown twins. */
export function sourceFilePath(file: string): string {
  if (file.startsWith("spatial/")) return file;
  if (file.startsWith("lib/")) return `${file}.ts`;
  if (file.startsWith("spatial-")) return `spatial/components/${file}.tsx`;
  return `components/ui/${file}.tsx`;
}

export const loadUiSource = async (file: string) => {
  const loader = file.startsWith("spatial/")
    ? spatialCoreSources[`../${file}`]
    : file.startsWith("lib/")
      ? libSources[`../${file}.ts`]
      : file.startsWith("spatial-")
      ? spatialComponentSources[`../spatial/components/${file}.tsx`]
      : uiSources[`../components/ui/${file}.tsx`];
  return ((await loader?.()) ?? "").trim();
};

export const components: ComponentDoc[] = [
  {
    slug: "button", title: "Button", file: "button", dependencies: ["radix-ui", "class-variance-authority"],
    description: "A chunky pressable block. It lifts on hover and sinks into its own wall when pressed.",
    examples: [
      { id: "button-demo" },
      { id: "button-states", title: "States", description: "Rest, hover, pressed, keyboard focus and disabled. Disabled keeps its shape and sinks toward the surface (muted text, no glow, no contrasting wall), so it is quieter than any enabled button on light and dark palettes." },
      { id: "button-sizes", title: "Sizes" },
      { id: "button-icon", title: "With an icon", description: "Any icon from `@goozz-ui/icons` sits beside the label at 1.15em and takes the text colour. Browse all of them in the [icons gallery](/docs/icons)." },
      { id: "button-loading", title: "Loading", description: "`loading` shows a spinner, sets aria-busy and blocks clicks." },
    ],
    usage: `import { Button } from "@/components/ui/button"\n\n<Button variant="reward">Claim reward</Button>`,
    props: [
      { name: "variant", type: '"default" | "secondary" | "success" | "reward" | "outline" | "ghost" | "destructive"', default: '"default"', description: "Face and wall colours, from the active palette." },
      { name: "size", type: '"default" | "sm" | "lg" | "icon" | "icon-sm"', default: '"default"', description: "Every size keeps a 44 px touch target or more." },
      { name: "loading", type: "boolean", default: "false", description: "Spinner, aria-busy, disabled while true." },
      { name: "asChild", type: "boolean", default: "false", description: "Render the child element (for example a link) with button styling." },
    ],
  },
  {
    slug: "input", title: "Input", file: "input", dependencies: [],
    description: "A text field carved into the surface: the opposite of a button, it sinks in.",
    examples: [
      { id: "input-demo" },
      { id: "input-label", title: "With label and hint" },
      { id: "input-states", title: "States", description: "Focus ring, invalid (shakes once, plus a written message), disabled." },
    ],
    usage: `import { Input } from "@/components/ui/input"\n\n<Input placeholder="Name your village…" />`,
    notes: ["Set aria-invalid=\"true\" for errors and always pair it with text; colour alone is never the only signal."],
  },
  {
    slug: "textarea", title: "Textarea", file: "textarea", dependencies: [],
    description: "Multi-line version of Input with the same sunken well.",
    examples: [{ id: "textarea-demo" }],
    usage: `import { Textarea } from "@/components/ui/textarea"\n\n<Textarea placeholder="Write a note…" />`,
  },
  {
    slug: "label", title: "Label", file: "label", dependencies: ["radix-ui"],
    description: "Accessible label that also lays out an inline control and its text.",
    examples: [{ id: "label-demo" }],
    usage: `import { Label } from "@/components/ui/label"\n\n<Label htmlFor="name">Village name</Label>`,
  },
  {
    slug: "checkbox", title: "Checkbox", file: "checkbox", extraFiles: ["glyphs"], dependencies: ["radix-ui"],
    description: "Ticks with a little jelly wobble and a stamped check mark.",
    examples: [{ id: "checkbox-demo" }],
    usage: `import { Checkbox } from "@/components/ui/checkbox"\n\n<Checkbox defaultChecked />`,
  },
  {
    slug: "switch", title: "Switch", file: "switch", dependencies: ["radix-ui"],
    description: "A marble that rolls along a sunken groove and squashes as it lands.",
    examples: [{ id: "switch-demo" }],
    usage: `import { Switch } from "@/components/ui/switch"\n\n<Switch defaultChecked />`,
  },
  {
    slug: "slider", title: "Slider", file: "slider", dependencies: ["radix-ui"],
    description: "Groove and marble thumbs. Supports one value or a range.",
    examples: [{ id: "slider-demo" }, { id: "slider-range", title: "Range and disabled" }],
    usage: `import { Slider } from "@/components/ui/slider"\n\n<Slider defaultValue={[60]} max={100} step={1} aria-label="Volume" />`,
  },
  {
    slug: "app-shell", title: "App Shell", file: "app-shell", dependencies: [],
    description: "A responsive app frame with Sidebar, Workspace, SplitPane, Inspector and PropertyGrid. Change plots or resize the editor without losing edits.",
    examples: [{ id: "app-shell-demo" }],
    usage: `import { AppShell, Sidebar, Workspace, SplitPane, Inspector, PropertyGrid } from "@goozz-ui/ui"

<AppShell toolbar="Garden studio" sidebar={<Sidebar aria-label="Plots"><a href="#plot">Plot one</a></Sidebar>}>
  <SplitPane defaultSize={55} secondary={<Inspector aria-label="Details">
    <PropertyGrid><dt>Water</dt><dd>Daily</dd></PropertyGrid>
  </Inspector>}>
    <Workspace id="plot">Pumpkin</Workspace>
  </SplitPane>
</AppShell>`,
    props: [
      { name: "AppShell · toolbar / sidebar", type: "ReactNode", description: "Header content and optional collapsible navigation. Set menuLabel to translate the toggle." },
      { name: "SplitPane · secondary", type: "ReactNode", description: "Second panel. Both panels stay mounted when they stack." },
      { name: "defaultSize", type: "number", default: "60", description: "Primary panel percentage, bounded to 25–75." },
      { name: "storageKey", type: "string", description: "Optional local storage key for the committed width. Use one per workspace." },
      { name: "onSizeChange", type: "(percent: number) => void", description: "Reports width changes during resizing." },
      { name: "resizeLabel", type: "string", default: "Resize panels", description: "Accessible separator name." },
    ],
    notes: ["Use Left and Right for two percentage points, Shift for ten, Home and End for bounds. Double-click resets the width. Navigation folds at 40rem and split panels stack at 32rem of their own container."],
  },
  {
    slug: "dashboard", title: "Dashboard", file: "dashboard", dependencies: [],
    description: "Responsive metric cards, a horizontal bar chart, notifications, onboarding and empty states. The host owns data and actions.",
    examples: [{ id: "dashboard-demo" }],
    usage: `import { Dashboard, MetricCard, Chart, EmptyState, NotificationCenter, Onboarding } from "@goozz-ui/ui"

<Dashboard>
  <MetricCard label="Harvest" value="96 kg" />
  <Chart label="Crops" data={[{ label: "Rice", value: 32 }]} />
</Dashboard>`,
    props: [
      { name: "MetricCard", type: "label, value, art?, children?", description: "Display a value with optional decorative artwork and supporting details." },
      { name: "Chart · data", type: "{ label: string, value: number }[]", description: "Finite values share a zero baseline. Supply label, optional formatValue and empty content." },
      { name: "NotificationCenter · items", type: "{ id: string, content: ReactNode, unread?: boolean, action?: ReactNode }[]", description: "Provide a section label. Translate unreadLabel and empty as needed." },
      { name: "Onboarding · steps", type: "{ title: string, content: ReactNode }[]", description: "Provide onFinish and optional backLabel, nextLabel and finishLabel. No steps renders nothing." },
    ],
    notes: ["EmptyState accepts content and actions as children. Use Time Series Chart for live telemetry."],
  },
  {
    slug: "command-palette", title: "Command Palette", file: "command-palette", dependencies: [],
    description: "Search local commands by label and keywords, including Vietnamese text without accents. Try don hang in the example.",
    examples: [{ id: "command-palette-demo" }],
    usage: `import { Button, CommandPalette } from "@goozz-ui/ui"

<CommandPalette trigger={<Button>Find</Button>} commands={[
  { id: "print", label: "Print", keywords: ["paper"], onSelect: () => window.print() }
]} />`,
    props: [
      { name: "commands", type: "PaletteCommand[]", description: "Each action has a unique id, label, optional keywords and icon, and an onSelect callback." },
      { name: "trigger", type: "ReactElement", description: "Focusable trigger that accepts a ref." },
      { name: "open / onOpenChange", type: "boolean / (open: boolean) => void", description: "Optional controlled dialog state for host shortcuts." },
      { name: "title / placeholder / empty", type: "string / string / ReactNode", description: "Customize the dialog heading, input label and empty result." },
    ],
    notes: ["Use Up and Down to navigate, Enter to run and Escape to return. The host owns any global keyboard shortcut."],
  },
  {
    slug: "card", title: "Card", file: "card", dependencies: [],
    description: "A thick paper board with a wall and a soft contact shadow.",
    examples: [
      { id: "card-demo" },
      { id: "card-interactive", title: "Interactive", description: "Add `gz-card--interactive` for cards that lift on hover and press down when chosen." },
    ],
    usage: `import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"`,
  },
  {
    slug: "tabs", title: "Tabs", file: "tabs", dependencies: ["radix-ui"],
    description: "A sunken tray with one raised tile that slides, with a bounce, to the active tab.",
    examples: [{ id: "tabs-demo" }, { id: "tabs-icons", title: "With icons", description: "On phones the icon stacks above the label and tabs share the width." }],
    usage: `import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"`,
  },
  {
    slug: "badge", title: "Badge", file: "badge", dependencies: ["radix-ui", "class-variance-authority"],
    description: "Small raised chips for status and counts.",
    examples: [{ id: "badge-demo" }, { id: "badge-bounce", title: "Bounce", description: "`bounce` makes a badge bob gently to draw the eye. Use one at a time." }],
    usage: `import { Badge } from "@/components/ui/badge"\n\n<Badge variant="success">Ripe</Badge>`,
    props: [
      { name: "variant", type: '"default" | "reward" | "primary" | "secondary" | "success" | "info" | "accent" | "destructive" | "outline"', default: '"default"', description: "Default is the reward colour; `reward` names it, as Progress's `tone` does." },
      { name: "bounce", type: "boolean", default: "false", description: "Idle bobbing motion." },
    ],
  },
  {
    slug: "display-text", title: "Display Text", file: "display-text", dependencies: ["radix-ui", "class-variance-authority"],
    description: "Big, chunky outlined lettering for titles, callouts and game moments: the kit's font at its heaviest, an outline in the palette's outline colour and a solid wall under it, like a toy block.",
    examples: [
      { id: "display-text-demo" },
      { id: "display-text-tones", title: "Tones and sizes", description: "`tone` picks the face colour and `size` the step. Any `fontSize` works too: the outline and the wall are in em, so they scale with it." },
    ],
    usage: `import { DisplayText } from "@/components/ui/display-text"\n\n<DisplayText size="xl" tone="reward">LEVEL UP!</DisplayText>`,
    props: [
      { name: "size", type: '"md" | "lg" | "xl" | "hero"', default: '"lg"', description: "36, 56 or 80 px, or a fluid hero size (64 to 160 px)." },
      { name: "tone", type: '"surface" | "reward" | "primary" | "success" | "info"', default: '"surface"', description: "Face colour. The outline is the palette outline, or the matching wall for primary and success." },
      { name: "asChild", type: "boolean", default: "false", description: "Render your own element (an h1, a link) with the display look." },
    ],
    notes: ["Display text is decorative lettering. For a page heading, render a heading element with `asChild` so it stays in the document outline."],
  },
  {
    slug: "goozz-frame", title: "Goozz Frame", file: "goozz-frame", dependencies: [],
    description: "Draws the kit one frame at a time, for video and capture (Remotion, a canvas recorder, a server render). It gives every piece inside one clock in seconds and switches off the kit's wall-clock transitions and animations, so the same frame always draws the same picture.",
    examples: [
      { id: "goozz-frame-demo", description: "A slider scrubs `time`; the scene is a pure function of it. Outside a GoozzFrame, `useGoozzTime()` is a live clock from mount." },
      { id: "creative-studio", title: "Matcha Morning · Artwork and video", description: "Choose one of six print sizes, play a ten-second composition or scrub to a frame. Export the artwork as PNG, WebP or portable SVG. The optional @goozz-ui/ui/creative entry contains the artboard and timeline." },
    ],
    usage: `import { GoozzFrame, useGoozzTime } from "@/components/ui/goozz-frame"\nimport { pop, progress, ease } from "@/lib/timeline"\n\n// In a Remotion composition\nconst time = useCurrentFrame() / fps\n\n<GoozzFrame time={time} palette="village">\n  <Scene />\n</GoozzFrame>\n\nfunction Scene() {\n  const t = useGoozzTime()\n  return <DisplayText style={{ scale: pop(t, 1.2) }}>LEVEL UP!</DisplayText>\n}`,
    props: [
      { name: "time", type: "number", default: "", description: "The moment to draw, in seconds." },
      { name: "palette", type: '"village" | "meadow" | "lotus" | "river" | "lantern"', default: "", description: "Sets data-palette on the frame." },
      { name: "useGoozzTime({ paused? })", type: "() => number", default: "", description: "The frame's time inside a GoozzFrame, else seconds since mount on a live clock." },
      { name: "useIsGoozzFrame()", type: "() => boolean", default: "", description: "Whether the caller is drawn one frame at a time." },
      { name: "@/lib/timeline", type: "progress, pop, pulse, keyframes, ease, lerp, within", default: "", description: "Pure helpers that turn a time into a number: eased progress between two times, a springy pop, a pulse, keyframed numbers and tuples." },
      { name: "@/lib/palette", type: "goozzColors(palette), goozzColor(role, palette)", default: "", description: "Palette colours as plain strings, from tokens.json, for canvas, three.js and SVG code." },
    ],
    notes: [
      "Inside a GoozzFrame, every transition and keyframe animation of the kit is off (`data-gz-motion=\"frame\"`). Hover, press and open states still apply; only their motion is gone.",
      "Wait for the fonts before the first frame (in Remotion: delayRender until `document.fonts.ready`), or the first frames draw in the fallback font.",
    ],
  },
  {
    slug: "progress", title: "Progress", file: "progress", dependencies: ["radix-ui"],
    description: "A rounded tube that fills with a springy ease and rolling stripes. It glints when full.",
    examples: [{ id: "progress-demo" }, { id: "progress-tones", title: "Tones and sizes" }],
    usage: `import { Progress } from "@/components/ui/progress"\n\n<Progress value={64} tone="success" />`,
    props: [
      { name: "value", type: "number", description: "Current value, 0 to max." },
      { name: "tone", type: '"reward" | "success" | "primary"', default: '"reward"', description: "Fill colour." },
      { name: "size", type: '"default" | "sm"', default: '"default"', description: "Small is 14 px tall." },
    ],
  },
  {
    slug: "avatar", title: "Avatar", file: "avatar", dependencies: ["radix-ui"],
    description: "Round token with a wall. Tilts on hover.",
    examples: [{ id: "avatar-demo" }],
    usage: `import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"`,
    props: [{ name: "size", type: '"sm" | "default" | "lg"', default: '"default"', description: "36, 48 or 72 px." }],
  },
  {
    slug: "tooltip", title: "Tooltip", file: "tooltip", dependencies: ["radix-ui"],
    description: "A little hanging tag that swings into place.",
    examples: [{ id: "tooltip-demo" }],
    usage: `import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@/components/ui/tooltip"`,
  },
  {
    slug: "dialog", title: "Dialog", file: "dialog", extraFiles: ["glyphs"], dependencies: ["radix-ui"],
    description: "A framed board that bounces in over a warm dimmed backdrop, and drops away on close.",
    examples: [{ id: "dialog-demo" }, { id: "dialog-confirm", title: "Confirm a destructive action" }],
    usage: `import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from "@/components/ui/dialog"`,
  },
  {
    slug: "toast", title: "Toast", file: "sonner", extraFiles: ["glyphs"], dependencies: ["sonner"],
    description: "Sonner, unstyled, wearing the kit's skin. Pops in; warnings use a rain cloud, never red.",
    examples: [{ id: "toast-demo" }, { id: "toast-static", title: "Static", description: "The same skin as plain markup, with icons from the [icons gallery](/docs/icons)." }],
    usage: `import { Toaster } from "@/components/ui/sonner"\nimport { toast } from "sonner"\n\n// once, near the root\n<Toaster />\n\ntoast.success("Rice harvested", { description: "+120 coins" })`,
  },
  {
    slug: "table", title: "Table", file: "table", extraFiles: ["glyphs"], dependencies: [],
    description: "A plain, semantic table on a board: grey sentence-case headers, no header band, no zebra rows, numbers right-aligned.",
    examples: [{ id: "table-demo" }],
    usage: `import { Table, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell, TableCaption } from "@/components/ui/table"`,
    notes: ["For sorting, filtering, selection and paging use Data Table. Add `is-num` to numeric cells and their head."],
  },
  {
    slug: "data-table", title: "Data Table", file: "data-table", dependencies: ["@tanstack/react-table@^8.21.3"],
    description: "A full list screen on TanStack Table: frozen ID and action columns, sticky header, sort on every column, search and faceted filters, selection with bulk actions, paging, column choice, URL state and honest loading, empty and error states.",
    examples: [
      { id: "data-table-demo", description: "Click a row (or press Enter) to open it; the breadcrumb leads back. Sort, search, filters and page are written to the URL (`?plots.sort=yield.desc`), so a view can be shared." },
      { id: "data-table-states", title: "States", description: "Loading draws bars at the real cell sizes; empty and error keep the frame, say what happened and offer the next step." },
    ],
    usage: `import { DataTable, DataTableColumnHeader, IconAction, facetFilter } from "@/components/ui/data-table"

const columns: ColumnDef<Plot>[] = [
  { accessorKey: "id", size: 96, header: ({ column }) => <DataTableColumnHeader column={column} title="ID" /> },
  { accessorKey: "status", filterFn: facetFilter, header: ({ column }) => <DataTableColumnHeader column={column} title="Status" /> },
  { accessorKey: "yield", meta: { align: "end" }, header: ({ column }) => <DataTableColumnHeader column={column} title="Yield" /> },
  { id: "actions", size: 104, cell: ({ row }) => <IconAction label="Open" onClick={() => open(row.original)}><OpenGlyph /></IconAction> },
]

<DataTable
  label="Plots"
  columns={columns}
  data={plots}
  pin={{ left: ["id"], right: ["actions"] }}
  facets={[{ column: "status", title: "Status" }]}
  urlKey="plots"
  onRowClick={open}
  bulkActions={(rows, clear) => <IconAction label="Harvest selected" onClick={clear}><RiceGlyph /></IconAction>}
/>`,
    props: [
      { name: "label", type: "string", description: "Accessible name of the table; also used in the search label." },
      { name: "columns / data", type: "ColumnDef<T>[] / T[]", description: "TanStack Table v8 columns and rows. `meta: { title, align: \"end\", skeleton }` per column." },
      { name: "pin", type: "{ left?: string[]; right?: string[] }", description: "Columns frozen to the edges (ID/name left, actions right). The middle scrolls." },
      { name: "facets", type: "{ column; title; options? }[]", description: "One faceted filter per fixed-value column, with counts. Give the column `filterFn: facetFilter`." },
      { name: "bulkActions", type: "(rows, clear) => ReactNode", description: "Turns on selection; shown in a bar inside the board when rows are selected." },
      { name: "onRowClick", type: "(row: T) => void", description: "Opens the item. Clicks on controls inside the row are ignored; Enter works too." },
      { name: "urlKey", type: "string", description: "Mirror search, sort, filters, page and size in the query string under this prefix." },
      { name: "status", type: '"ready" | "loading" | "error"', default: '"ready"', description: "With `errorText`, `lastGood` and `onRetry` for errors; `empty` replaces the empty message." },
      { name: "pageSizes", type: "number[]", default: "[10, 20, 50]", description: "Choices in Rows per page; the first is the default." },
      { name: "maxHeight", type: "number | string", default: "560", description: "Height of the scrolling body; the header sticks inside it." },
    ],
    notes: [
      "Table rules this component follows: full width; ID or name frozen left and actions frozen right, only the middle scrolls (on narrow screens only the first left column stays frozen); sticky header; 12 px grey sentence-case headers with no band and no zebra rows; every column sorts, with the arrow on the active column only; search plus one faceted filter per fixed-value column, Reset and the row count; numbers and dates right-aligned; a row opens its detail screen, which has a breadcrumb back; sort and filters live in the URL; every action is an icon button with a tooltip and an accessible name; loading, empty and error states keep the frame.",
    ],
  },
  {
    slug: "sheet", title: "Sheet", file: "sheet", extraFiles: ["glyphs"], dependencies: ["radix-ui"],
    description: "A framed board that slides in from an edge with a springy settle. Use it for create and edit forms; the bottom sheet suits phones.",
    examples: [{ id: "sheet-demo" }, { id: "sheet-sides", title: "Sides" }],
    usage: `import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter, SheetClose } from "@/components/ui/sheet"\n\n<SheetContent side="bottom">…</SheetContent>`,
    props: [{ name: "side", type: '"top" | "right" | "bottom" | "left"', default: '"right"', description: "Edge it slides from." }],
  },
  {
    slug: "calendar", title: "Calendar", file: "calendar", extraFiles: ["glyphs"], dependencies: [],
    description: "A board of date tiles. Pick one day or a range; marked days get a dot. Full keyboard support and no date library.",
    examples: [
      { id: "calendar-demo" },
      { id: "calendar-range", title: "Range", description: "`mode=\"range\"`: the first tap sets the start, the second the end, and the band previews as you hover. Sundays are disabled here." },
      { id: "calendar-picker", title: "Date picker", description: "A Calendar inside a Popover, opened from an outline Button. Past days are disabled." },
    ],
    usage: `import { Calendar } from "@/components/ui/calendar"\n\nconst [day, setDay] = useState<Date>()\n<Calendar mode="single" selected={day} onSelect={setDay} />`,
    props: [
      { name: "mode", type: '"single" | "range"', default: '"single"', description: "One day, or a from–to range." },
      { name: "selected", type: "Date | { from?: Date; to?: Date }", default: "", description: "The picked day or range (controlled)." },
      { name: "onSelect", type: "(value) => void", default: "", description: "Called with the new day (or undefined when unpicked), or the new range." },
      { name: "disabled", type: "(day: Date) => boolean", default: "", description: "Return true to disable a day, e.g. past days or Sundays." },
      { name: "marked", type: "Date[]", default: "", description: "Days that get a small dot: events, market days, harvests." },
      { name: "month / defaultMonth / onMonthChange", type: "Date", default: "selected or today", description: "The month shown." },
      { name: "weekStartsOn", type: "0 | 1", default: "1", description: "Sunday or Monday." },
      { name: "locale", type: "string", default: "browser", description: "BCP 47 locale for month and weekday names, e.g. \"vi-VN\"." },
    ],
    notes: ["Keyboard: arrows move a day or a week, Home and End go to the week's start and end, PageUp and PageDown change the month (with Shift, the year), Enter or Space picks.", "Uses the native Date in local time; bring your own date library only for formatting if you like."],
  },
  {
    slug: "select", title: "Select", file: "select", extraFiles: ["glyphs"], dependencies: ["radix-ui"],
    description: "A raised trigger that presses in while open, and a floating board of options. The highlighted option lifts.",
    examples: [{ id: "select-demo" }],
    usage: `import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"`,
  },
  {
    slug: "dropdown-menu", title: "Dropdown Menu", file: "dropdown-menu", extraFiles: ["glyphs"], dependencies: ["radix-ui"],
    description: "Actions and options on a floating board: items, labels, separators, shortcuts, checkbox and radio items, and an optional full-text search.",
    examples: [
      { id: "dropdown-menu-demo" },
      { id: "dropdown-menu-search", title: "Full-text search", description: "Put `DropdownMenuSearch` first. Every typed word must appear in the item text or its `keywords`; case and accents are ignored, so “da lat” finds Đà Lạt. Arrow Down or Enter goes to the first match." },
    ],
    props: [
      { name: "DropdownMenuSearch placeholder", type: "string", default: '"Search…"', description: "Also used as the input's accessible name." },
      { name: "DropdownMenuSearch emptyText", type: "ReactNode", default: '"Nothing found"', description: "Shown when no item matches." },
      { name: "Item keywords", type: "string[]", default: "", description: "Extra words an item matches, on DropdownMenuItem, CheckboxItem and RadioItem." },
    ],
    usage: `import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu"`,
  },
  {
    slug: "popover", title: "Popover", file: "popover", dependencies: ["radix-ui"],
    description: "A small board that pops out of its trigger.",
    examples: [{ id: "popover-demo" }],
    usage: `import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover"`,
  },
  {
    slug: "accordion", title: "Accordion", file: "accordion", extraFiles: ["glyphs"], dependencies: ["radix-ui"],
    description: "Stacked boards; the open one unfolds and its chevron flips with a bounce.",
    examples: [{ id: "accordion-demo" }],
    usage: `import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion"`,
  },
  {
    slug: "radio-group", title: "Radio Group", file: "radio-group", dependencies: ["radix-ui"],
    description: "Marbles dropped into sunken cups. Works as plain rows or as choice cards.",
    examples: [{ id: "radio-group-demo" }, { id: "radio-group-cards", title: "Choice cards", description: "Wrap each item in a `label.gz-radio-card`." }],
    usage: `import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"`,
  },
  {
    slug: "toggle-group", title: "Toggle Group", file: "toggle-group", dependencies: ["radix-ui"],
    description: "A tray of keys: pressed keys stay pressed. Single or multiple choice, plus a standalone Toggle.",
    examples: [{ id: "toggle-group-demo" }],
    usage: `import { Toggle, ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"`,
  },
  {
    slug: "alert", title: "Alert", file: "alert", dependencies: ["class-variance-authority"],
    description: "An inline notice board with a glyph, a title and a line of detail.",
    examples: [{ id: "alert-demo", description: "The icons come from `@goozz-ui/icons`; the alert colours them by variant. See the [icons gallery](/docs/icons)." }],
    usage: `import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"`,
    props: [{ name: "variant", type: '"default" | "success" | "info" | "destructive"', default: '"default"', description: "Tint and glyph colour." }],
  },
  {
    slug: "skeleton", title: "Skeleton", file: "skeleton", dependencies: [],
    description: "Sunken clay placeholders with a slow sheen. Size them like the real content so nothing jumps.",
    examples: [{ id: "skeleton-demo" }],
    usage: `import { Skeleton } from "@/components/ui/skeleton"\n\n<Skeleton className="h-5 w-40" />`,
  },
  {
    slug: "pagination", title: "Pagination", file: "pagination", extraFiles: ["glyphs"], dependencies: [],
    description: "Page links as small blocks; the current page is the raised primary one.",
    examples: [{ id: "pagination-demo" }],
    usage: `import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext, PaginationEllipsis } from "@/components/ui/pagination"`,
  },
  {
    slug: "breadcrumb", title: "Breadcrumb", file: "breadcrumb", extraFiles: ["glyphs"], dependencies: ["radix-ui"],
    description: "Where you are, and the way back. Used on detail screens opened from a table.",
    examples: [{ id: "data-table-demo", title: "In context", description: "Open any row to see the breadcrumb." }],
    usage: `import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"`,
  },
  {
    slug: "separator", title: "Separator", file: "separator", dependencies: ["radix-ui"],
    description: "A carved groove between groups, horizontal or vertical.",
    examples: [{ id: "separator-demo" }],
    usage: `import { Separator } from "@/components/ui/separator"`,
  },
  {
    slug: "inventory", title: "Inventory", file: "inventory", extraFiles: ["game-core", "item-info", "tooltip", "button"], dependencies: ["radix-ui"],
    description: "A bag of item slots with drag and drop (mouse, pen and touch), keyboard moving, stack merging, locked slots, category tabs, search, sort and item tooltips. Controlled or uncontrolled.",
    examples: [
      { id: "inventory-demo", description: "Controlled bag with 24 slots (the last 6 locked), tabs, search and sort. The selected slot drives an `ItemInfo` next to it. Drag a stack of rice seeds onto the other stack to merge them." },
      { id: "inventory-hotbar", title: "Hotbar", description: "Eight slots, no header. `corner` shows the hotkey, `meter` draws durability or cooldown. Enter or double-click calls `onActivate`." },
    ],
    usage: `import { Inventory, type InventorySlots } from "@/components/ui/inventory"\n\nconst [items, setItems] = useState<InventorySlots>(bag)\n<Inventory items={items} onItemsChange={(next) => setItems(next)} slots={24} />`,
    props: [
      { name: "items / defaultItems", type: "(GameItem | null)[]", default: "", description: "Slot contents in order; null is empty. Use items + onItemsChange for controlled, defaultItems for uncontrolled." },
      { name: "onItemsChange", type: "(items, change) => void", default: "", description: "New slots after a move, merge or sort. change is { type: \"move\" | \"merge\" | \"sort\", from?, to?, moved?, sortId? }." },
      { name: "slots", type: "number", default: "items.length", description: "Total slots; pads with empty ones." },
      { name: "lockedFrom", type: "number", default: "", description: "Slots from this index on are locked (bag upgrades)." },
      { name: "columns / slotSize", type: "number", default: "fill / 64", description: "Fixed column count and tile size in px." },
      { name: "selected / defaultSelected / onSelect", type: "number | null", default: "", description: "Selected slot index, controlled or not." },
      { name: "onActivate", type: "(item, index) => void", default: "", description: "Double-click or Enter: use, equip or eat." },
      { name: "canMove", type: "(from, to, items) => boolean", default: "", description: "Return false to refuse a move, e.g. quest items or a full slot type." },
      { name: "movable / stacking", type: "boolean", default: "true", description: "Turn off moving, or merging of stacks with the same stackKey (or name) up to maxStack." },
      { name: "categories", type: "{ id, label, icon?, match? }[]", default: "", description: "Filter tabs. Items match on item.category unless you pass match. Moving pauses while filtered." },
      { name: "search / sorts", type: "boolean | string / { id, label, compare }[]", default: "", description: "A search box, and sort buttons that reorder the bag." },
      { name: "tooltip / formatValue / rarities", type: "boolean / fn / Record", default: "true", description: "Item tooltips, how values print, and custom rarity labels and colours." },
      { name: "title / showCapacity / headerEnd / placeholder / emptyText", type: "ReactNode", default: "", description: "Header, used/total count, extra controls, empty-slot content and the no-match text." },
    ],
    notes: [
      "Keyboard: arrows move between slots, Space picks an item up and drops it, Escape cancels, Enter calls onActivate. Moves are announced to screen readers.",
      "GameItem: { id, name, icon, quantity, maxStack, stackKey, rarity, category, type, description, stats, value, level, meter, corner, locked, disabled, tags, data }. Put anything your game needs in data.",
      "applyMove(items, from, to, stacking) is exported, so a server or game loop can apply the same rules.",
    ],
  },
  {
    slug: "item-info", title: "Item Info", file: "item-info", extraFiles: ["game-core", "tooltip", "button"], dependencies: ["radix-ui"],
    description: "The details of an item: rarity, type, description, stats with +/- against the equipped one, value and action buttons. As a card, a compact tooltip or a panel.",
    examples: [
      { id: "item-info-demo", description: "`compareTo` shows green and red deltas per stat. Actions carry their own handler and keyboard hint." },
      { id: "item-info-tooltip", title: "Tooltip", description: "Wrap any trigger, usually an `ItemSlot`, in `ItemTooltip`. It opens on hover and on keyboard focus." },
    ],
    usage: `import { ItemInfo, ItemTooltip } from "@/components/ui/item-info"\n\n<ItemInfo item={item} actions={[{ id: "use", label: "Use", onSelect: use }]} />`,
    props: [
      { name: "item", type: "GameItem", default: "", description: "The item to show." },
      { name: "compareTo", type: "GameItem | null", default: "", description: "Shows a delta for each stat with a numeric amount; better: \"lower\" flips the colour." },
      { name: "actions", type: "{ id, label, onSelect?, variant?, disabled?, shortcut? }[]", default: "", description: "Buttons in the footer." },
      { name: "variant", type: '"card" | "compact" | "panel"', default: '"card"', description: "Card is 340px wide, compact suits tooltips, panel fills its container." },
      { name: "formatValue", type: "(value, item) => ReactNode", default: "\"{value} coins\"", description: "How the value prints; return null to hide it." },
      { name: "renderStats / children", type: "fn / ReactNode", default: "", description: "Replace the stats list, or add lore, set bonuses or requirements under it." },
    ],
  },
  {
    slug: "character-info", title: "Character Info", file: "character-info", extraFiles: ["game-core", "item-info", "tooltip", "button"], dependencies: ["radix-ui"],
    description: "A character sheet: portrait with level, name and title, XP, bars for health, energy or mood, status chips, attributes with gear bonuses and equipment slots. A compact variant fits a HUD or party list.",
    examples: [
      { id: "character-info-demo", description: "Equipment slots show item tooltips and call `onEquipmentSelect`. Locked slots are dashed." },
      { id: "character-info-party", title: "Compact party", description: "`variant=\"compact\"` keeps portrait, name, level and bars." },
    ],
    usage: `import { CharacterInfo } from "@/components/ui/character-info"\n\n<CharacterInfo character={{ name: "Mai", level: 12, bars: [{ id: "hp", label: "Health", value: 82, max: 100 }] }} />`,
    props: [
      { name: "character", type: "Character", default: "", description: "{ name, title?, portrait?, level?, xp?, rarity?, bars?, attributes?, status?, equipment?, description? }." },
      { name: "variant", type: '"full" | "compact"', default: '"full"', description: "Compact shows portrait, name, title, XP and bars only." },
      { name: "onEquipmentSelect / selectedEquipment", type: "(slot) => void / string", default: "", description: "Click on an equipment slot, and highlight one (e.g. where a selected item would go)." },
      { name: "bars[].tone", type: '"success" | "info" | "reward" | "primary" | "danger" | CSS colour', default: '"success"', description: "Bar colour." },
      { name: "attributes[].bonus", type: "number", default: "", description: "Shown as +n in green or -n in red next to the value." },
      { name: "actions / children / renderPortrait", type: "ReactNode / fn", default: "", description: "Buttons under the card, extra sections, or your own portrait (a sprite, a 3D canvas)." },
      { name: "slotSize / tooltip / rarities", type: "number / boolean / Record", default: "56 / true", description: "Equipment tile size, item tooltips and custom rarities." },
    ],
  },
  {
    slug: "gallery", title: "Gallery", file: "gallery", extraFiles: ["game-core", "dialog", "button"], dependencies: ["radix-ui"],
    description: "A collection book for anything: items, characters, fish, recipes. Locked entries are silhouettes, a progress bar counts what is found, and opening an entry shows a big view with previous and next.",
    examples: [
      { id: "gallery-demo", description: "Group tabs, search over found entries and a found/total bar. Arrow keys move between cards; in the big view, Prev and Next skip locked entries." },
      { id: "gallery-characters", title: "Characters", description: "Generic over your data: `renderDetail` shows a `CharacterInfo` for each villager." },
    ],
    usage: `import { Gallery } from "@/components/ui/gallery"\n\n<Gallery entries={[{ id: "carp", name: "River carp", image: <Fish />, rarity: "rare" }]} />`,
    props: [
      { name: "entries", type: "GalleryEntry<T>[]", default: "", description: "{ id, name, label?, image?, rarity?, group?, unlocked?, caption?, description?, badge?, data? }." },
      { name: "groups / search", type: "{ id, label }[] / boolean | string", default: "", description: "Filter tabs and a search box (matches found entries)." },
      { name: "showProgress / progressLabel", type: "boolean / ReactNode", default: 'true / "Found"', description: "The found/total bar." },
      { name: "cardSize", type: "number", default: "132", description: "Minimum card width in px; cards grow to fill the row." },
      { name: "cardHeight / artScale", type: "number", default: "row height / 0.74", description: "Fixed card height in px (by default every card in a row matches the tallest), and art size as a share of the card width." },
      { name: "lockedName / openLocked", type: "ReactNode / boolean", default: '"???" / false', description: "Name for locked entries, and whether they open." },
      { name: "openId / onOpenChange", type: "string | null", default: "", description: "Control which entry is open." },
      { name: "renderCard / renderDetail / detailActions", type: "(entry) => ReactNode", default: "", description: "Your own card inside, big-view body and buttons." },
    ],
  },
  {
    slug: "item-card", title: "Item Card", file: "item-card", extraFiles: ["game-core"], dependencies: [],
    description: "Ready-made collectible cards for games: an original frame with a rarity edge, an element tint, big art, abilities, flavour text and a set footer. Cards tilt toward the pointer with a foil shine, flip to a custom back, and scale every part from one width. CardHand fans them like a hand; CardGrid lays out a binder.",
    examples: [
      { id: "item-card-demo", description: "Pass a `CardData` object and you are done. Rare cards get a shimmer, epic and legendary get holo foil. Move the pointer over a card to tilt it." },
      { id: "item-card-sizes", title: "Sizes, flip and not collected", description: "`size` is \"sm\", \"md\", \"lg\" or a number of px; text and frame scale with it. `flipOnClick` turns the card over; `owned={false}` shows a silhouette." },
      { id: "item-card-hand", title: "Hand", description: "`CardHand` fans the cards and shrinks them to fit narrow screens. Click a card to lift it; the selected one stays up." },
      { id: "item-card-grid", title: "Binder", description: "`CardGrid` with `ownedIds` shows the set you have and silhouettes for the rest." },
    ],
    usage: `import { ItemCard, type CardData } from "@/components/ui/item-card"\n\nconst carp: CardData = {\n  id: "carp", name: "River Carp", art: "/cards/carp.png", rarity: "rare", element: "water",\n  stat: { label: "HP", value: 60 }, type: "Fish · River",\n  abilities: [{ name: "Splash", cost: 1, value: 20, text: "Water two plots." }],\n  footer: { number: "012/120", set: "Village Set" },\n}\n\n<ItemCard card={carp} size="md" onSelect={(c) => play(c)} />`,
    props: [
      { name: "card", type: "CardData<T>", default: "", description: "{ id, name, label?, art?, rarity?, element?, stat?, type?, abilities?, flavor?, footer?, foil?, badge?, data? }. `art` is a React node or an image URL." },
      { name: "size", type: '"sm" | "md" | "lg" | number', default: '"md"', description: "160, 240 or 320 px wide, or any width. Height follows the 5:7 card shape and everything inside scales with it. Never wider than its container." },
      { name: "onSelect / selected / disabled", type: "(card) => void / boolean", default: "", description: "With onSelect the card is a button (click, Enter, Space)." },
      { name: "flipped / defaultFlipped / onFlippedChange / flipOnClick", type: "boolean / fn", default: "false", description: "Show the back. flipOnClick turns the card on click instead of selecting it." },
      { name: "back", type: "ReactNode", default: "pattern", description: "Your own card back (logo, set art)." },
      { name: "tilt", type: "boolean", default: "true", description: "3D tilt and glare toward the pointer. Off under reduced motion." },
      { name: "owned", type: "boolean", default: "true", description: "false shows a dark silhouette with ??? for cards not collected yet." },
      { name: "card.foil", type: '"holo" | "shimmer" | "none"', default: "by rarity", description: "Holo for epic and legendary, shimmer for rare, none otherwise." },
      { name: "elements / rarities", type: "Record<string, { label, color, icon? }>", default: "DEFAULT_ELEMENTS / DEFAULT_RARITIES", description: "Your own element and rarity sets; colours are any CSS colour." },
      { name: "renderArt / renderAbility / renderFooter", type: "fn", default: "", description: "Replace parts of the front, e.g. a 3D canvas or animated sprite as the art." },
      { name: "CardHand", type: "{ cards, size?, selectedId?, onSelect?, spread?, overlap?, disabledIds?, cardProps? }", default: "spread 24, overlap 0.45", description: "A fanned hand. `spread` is the total angle in degrees, `overlap` the share each card hides of the previous one." },
      { name: "CardGrid", type: "{ cards, size?, selectedId?, onSelect?, ownedIds?, cardProps? }", default: "", description: "A responsive binder grid; cards not in ownedIds show as silhouettes." },
    ],
  },
  {
    slug: "game-map", title: "Game Map", file: "game-map", extraFiles: ["game-core"], dependencies: [],
    description: "A world map and a HUD minimap that share one set of data, laid out like a maps app: small pins whose labels make room for each other, numbered clusters when zoomed out, a place panel (side panel on wide maps, bottom sheet on phones), filter chips, search, \"find me\", zoom and a scale bar. Regions can sit under clouds until discovered. Everything is in your game's own units, so markers come straight from game state.",
    examples: [
      { id: "game-map-demo", description: "Click a pin to open its place panel with your own buttons (Travel moves the player). Labels that would overlap hide and show on hover; pins close together become a numbered cluster. Right-click or long-press drops a waypoint; Explore lifts the clouds off a region." },
      { id: "minimap-demo", title: "MiniMap", description: "The minimap follows the player. Tracked places out of range show as arrows on the rim. `rotate` turns the map so the player faces up; click a minimap to open the full map." },
    ],
    usage: `import { GameMap, MiniMap } from "@/components/ui/game-map"\n\nconst world = {\n  mapWidth: 1200, mapHeight: 800, background: "/maps/village.png",\n  markers: [{ id: "market", x: 746, y: 466, label: "Market", kind: "shop", tracked: true }],\n  regions: [{ id: "hill", name: "Temple hill", points: [[880, 0], [1200, 0], [1200, 280]], discovered: false }],\n  kinds: { shop: { label: "Shops", icon: <CoinIcon />, color: "#7FC4E0" } },\n  player: { x: 520, y: 300, heading: 90 },\n}\n\n<MiniMap {...world} onOpen={() => setOpen(true)} />\n<GameMap {...world} search height={480} onMarkerSelect={(m) => console.log(m)} />`,
    props: [
      { name: "mapWidth / mapHeight", type: "number", default: "", description: "Map size in your units. x runs 0..mapWidth to the right, y 0..mapHeight down." },
      { name: "background", type: "ReactNode | string", default: "", description: "An image URL, or an SVG, canvas or tile grid drawn at mapWidth × mapHeight." },
      { name: "markers", type: "MapMarker<T>[]", default: "", description: "{ id, x, y, label, kind?, icon?, color?, subtitle?, description?, image?, priority?, tracked?, alert?, hidden?, data? }. Higher priority wins label space. Markers inside regions under clouds are hidden." },
      { name: "regions", type: "MapRegion[]", default: "", description: "{ id, name, points, color?, discovered?, labelAt?, radius? }. `discovered: false` covers the region with clouds. `radius` rounds the corners in map units (default 64, 0 for sharp; never more than half a side)." },
      { name: "paths / player / waypoint / kinds", type: "MapPath[] / MapPlayer / [x, y] / Record<string, MapKind>", default: "", description: "Routes { points, color?, dashed?, width? }, the player { x, y, heading?, icon?, label? }, a waypoint flag, and marker kinds { label, icon?, color? } for the filter chips." },
      { name: "GameMap: height", type: "number | string", default: "460", description: "Box height; width fills the container." },
      { name: "GameMap: view / defaultView / onViewChange", type: "{ x, y, zoom }", default: "player, fill", description: "Control the centre and zoom. Zoom 1 = one map unit per px." },
      { name: "GameMap: minZoom / maxZoom / labelZoom / focusZoom", type: "number", default: "fill / 4 / always / 1.8×fill", description: "Zoom limits (by default the map just fills the box), when labels appear, and the zoom used when flying to a place." },
      { name: "GameMap: selectedId / onMarkerSelect", type: "string | null / (marker | null) => void", default: "", description: "The open place. The map moves so it is never under the panel; Escape, the close button, a click on the map or pulling the sheet down closes it." },
      { name: "GameMap: renderMarker / renderDetails / markerActions", type: "fn", default: "", description: "Your own pin, place panel body, or buttons in the default panel." },
      { name: "GameMap: cluster", type: "number", default: "34", description: "Pins closer than this many px merge into a numbered bubble; clicking it zooms in. 0 turns it off." },
      { name: "GameMap: onWaypointChange", type: "(point | null) => void", default: "", description: "Right-click or long-press on the map gives you a point to store as `waypoint`." },
      { name: "GameMap: scale", type: "{ perUnit, unit }", default: "", description: "Scale bar: one map unit is perUnit of unit, e.g. { perUnit: 0.5, unit: \"m\" }." },
      { name: "GameMap: search / legend / controls / followPlayer", type: "boolean", default: "false / true / true / false", description: "Place search, filter chips, zoom and find-me buttons, and keeping the player centred." },
      { name: "GameMap: hiddenKinds / onHiddenKindsChange", type: "string[]", default: "[]", description: "Control the legend filter." },
      { name: "MiniMap: size / shape", type: 'number / "circle" | "square"', default: '168 / "circle"', description: "Box size in px and shape." },
      { name: "MiniMap: zoom / defaultZoom / onZoomChange", type: "number", default: "1", description: "Zoom level, with + and − buttons (zoomControls)." },
      { name: "MiniMap: rotate / compass / showRegion", type: "boolean", default: "false / true / true", description: "Heading-up map, the north marker, and the name of the region you are in." },
      { name: "MiniMap: center / onOpen / children", type: "[x, y] / () => void / ReactNode", default: "player", description: "Centre (defaults to the player), click to open the full map, and overlays like a clock." },
      { name: "regionAt / useRegionChange", type: "function / hook", default: "", description: "The region that contains a point, and a hook that calls you when the player moves into another region (e.g. to show \"Entering the Rice paddies\")." },
    ],
  },
  currency_barDoc, purchase_dialogDoc, shopDoc, perk_pickerDoc, buff_barDoc, skill_treeDoc,
  craftingDoc, order_boardDoc, leaderboardDoc,
  dialogue_boxDoc, reward_revealDoc, game_menuDoc, game_shellDoc,
  plot_gridDoc, growth_timerDoc, day_clockDoc,
  game_momentsDoc, speed_linesDoc, screen_flashDoc, character_portraitDoc, cut_inDoc, combo_counterDoc, scoreboardDoc, skill_chargeDoc, victory_bannerDoc,
  quest_logDoc, achievementsDoc, daily_rewardDoc,
  knobDoc, gaugeDoc, status_indicatorDoc, time_series_chartDoc,
  sceneDoc, sceneEffectsDoc, parallax_sceneDoc, parallax_layerDoc, paper_tearDoc,
  ...SPATIAL_DOCS.map((doc) => ({ ...doc, extraFiles: SPATIAL_FOUNDATION_FILES })),
];

export const demos = [
  { slug: "parallax", title: "Parallax (camera, depth and paper tear)", example: "demo-parallax", description: "An original layered village under one camera: drag to pan, scroll to zoom, sliders for depth, tilt and shake, a keyframed camera path with a cut and an impact shake, and a Next scene button that tears the paper." },
  { slug: "spatial-parallax", title: "Spatial Parallax (3D / VR / AR)", example: "demo-spatial-parallax", description: "The same village as layers at real depths in 3D, VR and AR: a camera path with a cut and an impact shake, hand-held drift and tilt, and a sheet of paper that rips away to reveal it. Orbit the diorama while it plays." },
  { slug: "pump-station", title: "Pump Station (3D / VR / AR)", example: "demo-pump-station", description: "Interactive 3D pump station combining GameShell, synced 2D/3D valve selection, 3D SpatialButton & SpatialGauge mounted on the pump body, live TimeSeriesChart, GoozzSound feedback, geometric occlusion and Desktop 3D / VR / AR modes." },
  { slug: "mochi-moon", title: "Mochi Moon", example: "demo-mochi-moon", description: "Pop a constellation of chewy sweets around a sleepy moon rabbit. Sweep, stretch and follow musical patterns to unlock six flavours." },
  { slug: "honeyhill", title: "Goozz Grand Prix", example: "demo-honeyhill", description: "Race through Honeyhill Village in a toy kart. Chain drifts, jump ramps and collect power-ups against seven rivals or chase your best solo time." },
  { slug: "bloomguard", title: "Bloomguard", example: "demo-bloomguard", description: "Pick a hero and lead the blue team across three lanes in Lantern Vale. Push with your minions, defeat enemy heroes and break the red core in a 5v5 battle against bots." },
  { slug: "last-vesper", title: "The Last Vesper", example: "demo-last-vesper", description: "Six witnesses, five duels and a bell that steals memories. Choose a fighter in this Gothic paper theatre and reclaim a lost name." },
  { slug: "duck-siege", title: "Duck Siege", example: "demo-duck-siege", description: "Defend Lotus Gate along a winding road. Place seven machines on twelve bends, collect rewards and choose a blessing after each wave." },
  { slug: "tiny-farm", title: "Tiny Farm", example: "demo-farm", description: "A small idle farming game built only from Goozz UI: plant, wait, harvest, buy upgrades in a sheet and pick a reward card when you level up." },
  { slug: "memory-match", title: "Memory Match", example: "demo-memory", description: "Flip cards to find the pairs. Cards flip in 3D, matches wobble, and a dialog scores you with stars." },
  { slug: "bop-the-mole", title: "Bop the Mole", example: "demo-mole", description: "Tap the moles before they hide: 30 seconds a round, three difficulties, a timer bar and a score dialog." },
];

/** The playground demos that are 3D / VR / AR scenes: they take the flush stage and the Spatial group. */
export const SPATIAL_DEMOS = new Set(["pump-station", "spatial-parallax"]);

export const blocks = [{ slug: "village-shop", title: "Village Shop", example: "block-village-shop", description: "An in-game store from Goozz UI parts: a wallet with animated amounts, shelves with tabs, deals, stock and gem packs, and a purchase dialog with quantity, balances and \"get more\" when the player is short." }, { slug: "character-screen", title: "Character Screen", example: "block-character-screen", description: "A full game character screen from Goozz UI parts: character sheet with equipment, a drag-and-drop backpack, item details with equip and sell, and a collection tab." }, { slug: "village-hud", title: "Village HUD", example: "block-village-hud", description: "A game HUD over a little village scene built only from Goozz UI parts: resource chips, a minimap that opens the village map, a floating harvest button and a pick-one-of-three level-up sheet. Tap Harvest, then pick a card." }];

/** The published package's version, read from its package.json at build time: the site always names the release it documents. */
export { version as VERSION } from "../../packages/goozz-ui/package.json";
export const NPM_URL = "https://www.npmjs.com/package/@goozz-ui/ui";

export const SITE = {
  name: "Goozz UI",
  url: "https://www.goozz.io",
  repo: "https://github.com/goozz-ui/goozz-ui",
  tagline: "Playful 2D, 3D, VR & AR components for React and shadcn/ui",
  /** The meta description of the home page: short enough for a search snippet. `description` below is the long form (JSON-LD, the package page). */
  summary: `${components.length} chunky, toy-like React components with the shadcn/ui API for 2D apps, games, simulations and 3D / VR / AR. Open source (MIT): install with npm, the shadcn GitHub Registry or plain CSS.`,
  description:
    `Goozz UI is an open-source (MIT) UI kit of ${components.length} chunky, toy-like React components across 2D apps, games, simulations, and 3D / VR / AR (Goozz Spatial on React Three Fiber and WebXR): buttons you can press, a built-in Game Kit (GameShell, inventory, character sheet, collectible cards, world map, shop, perks, skill tree, quests, farming, crafting, dialogue), simulation controls (Knob, Gauge, StatusIndicator, TimeSeriesChart), spatial controls (SpatialButton, SpatialLabel, SpatialPanel, SpatialGauge), procedural Web Audio UI sound, five palettes, four materials (Plastic, Liquid Glass, Paper, Business), springy motion and a full data table. Built on Radix UI and Tailwind CSS v4, installed with npm or the shadcn GitHub Registry.`,
};

/** "Made with Goozz" is the store (src/play), not a docs page: no entry of `pages` has it; the search offers it as one result. */
export type Group = "Getting started" | "Fonts" | "Components" | "Made with Goozz" | "Playground" | "Demos" | "Blocks";
export type Page = { slug: string; path: string; title: string; group: Group; description: string };

const gs = (slug: string, title: string, description: string): Page => ({
  slug, title, description, group: "Getting started", path: slug === "introduction" ? "/docs" : `/docs/${slug}`,
});

export const pages: Page[] = [
  gs("introduction", "Introduction", "What Goozz UI is and how it is built: tactile 2D components, Game Kit, simulation controls, procedural Web Audio sound, and 3D / VR / AR Goozz Spatial."),
  gs("installation", "Installation", "One installation guide for every Goozz UI surface: npm package, shadcn GitHub Registry, Goozz Spatial (3D / VR / AR), GameShell & simulation controls, UI sound, plain CSS, MCP server, Unity and design tokens."),
  gs("palettes", "Palettes", "Five colour palettes (Village, Meadow, Lotus, River, Lantern dark) on one set of colour roles. Switch with one attribute."),
  gs("materials", "Materials", "Four materials for every block: soft Plastic (the default), Liquid Glass, coloured-pencil Paper and Business for 2D applications. Set data-material on the page or a section; all four work in every palette."),
  gs("motion", "Motion", "Springy, physical motion for every component and gz-motion utilities, with reduced-motion support."),
  gs("tokens", "Tokens", "Design tokens for radius, borders, depth, shadows, spacing, type and motion, generated from one JSON file."),
  gs("icons", "Icons", `Goozz Icons (@goozz-ui/icons): ${ICON_COUNT} original line icons on Lucide's grid with lucide-react names and props, a soft tint layer under the line in your palette's colours, and a searchable gallery.`),
  gs("sound", "UI Sound & Theme Packs", "Optional procedural Web Audio tactile cues (press, panel, drag/drop, tick, success, error) with mute, volume, per-cue overrides and theme pack hooks."),
  gs("spatial", "Goozz Spatial (3D / VR / AR)", "3D UI components on React Three Fiber + WebXR (@goozz-ui/ui/spatial): the kit's controls and panels as real meshes in tactile plastic or Liquid Glass, with one input model for Desktop, VR and AR and accessible DOM mirrors."),
  gs("game-ui", "Game Kit", "Dedicated Game Kit showcase for 2D, 3D, VR and AR games: GameShell, inventory, item info, character sheet, collection book, collectible cards, world map and minimap, shop, perks, skill tree, buffs, quest log and tracker, achievements, daily rewards, farm plots, day clock, dialogue, pause menu, crafting, orders and leaderboard."),
  gs("mcp", "MCP server", "Give AI assistants the Goozz UI docs: an MCP server for Claude, Cursor, VS Code and mcpfs, with 2D, Game Kit, simulation, sound and 3D / VR / AR Spatial docs, install commands and tokens."),
  gs("unity", "Unity UI Toolkit", "How Goozz UI tokens and class names map to Unity UI Toolkit (USS)."),
  { slug: "fonts", path: "/docs/fonts", title: "Fonts", group: "Fonts", description: `The Goozz font kit: ${FONT_FAMILIES.map((f) => f.name).join(", ")}. Typefaces drawn for Goozz UI under the SIL Open Font License, with a type tester, every weight, character set, CSS snippets and TTF and WOFF2 downloads.` },
  ...FONT_FAMILIES.map((f) => ({ slug: f.slug, path: `/docs/fonts/${f.slug}`, title: f.name, group: "Fonts" as const, description: f.description })),
  { slug: "showcase", path: "/showcase", title: "Library showcase", group: "Playground", description: "The parts of Goozz UI that games and apps are made from: Game Kit, Spatial, materials, palettes, fonts, icons, sound, the Playground, Unity and the AI agent tools, each with its docs page and source. Finished games, apps and films are in the Made with Goozz store." },
  { slug: "playground", path: "/playground", title: "Playground", group: "Playground", description: "Interactive Goozz UI Playground: playable 2D games, 3D / VR / AR Pump Station simulation, and full-screen game blocks with live source and fullscreen mode." },
  ...components.map((c) => ({ slug: c.slug, title: c.title, group: "Components" as const, description: c.description, path: `/docs/components/${c.slug}` })),
  ...demos.map((d) => ({ slug: d.slug, title: d.title, group: "Demos" as const, description: d.description, path: `/demos/${d.slug}` })),
  ...blocks.map((b) => ({ slug: b.slug, title: b.title, group: "Blocks" as const, description: b.description, path: `/blocks/${b.slug}` })),
];

/** Sidebar and index sections for components, in reading order. */
export const COMPONENT_SECTIONS: [string, string[]][] = [
  ["Forms", ["button", "input", "textarea", "label", "checkbox", "radio-group", "switch", "slider", "select", "toggle-group", "calendar"]],
  ["Simulation & controls", ["knob", "gauge", "status-indicator", "time-series-chart"]],
  ["App kit", ["app-shell", "dashboard", "command-palette"]],
  ["Layout", ["card", "tabs", "accordion", "separator"]],
  ["Overlays", ["dialog", "sheet", "popover", "dropdown-menu", "tooltip"]],
  ["Feedback", ["alert", "toast", "progress", "skeleton"]],
  ["Data display", ["table", "data-table", "badge", "avatar"]],
  ["Navigation", ["breadcrumb", "pagination"]],
  ["Motion & video", ["display-text", "goozz-frame", "scene", "scene-effects", "parallax-scene", "parallax-layer", "paper-tear"]],
];

/** The game kit, grouped the way a game is built. Slugs are component pages. */
export const GAME_SECTIONS: [string, string[]][] = [
  ["Items", ["inventory", "item-info", "item-card", "gallery"]],
  ["Characters and progression", ["character-info", "perk-picker", "skill-tree", "buff-bar"]],
  ["Quests and goals", ["quest-log", "achievements", "daily-reward"]],
  ["World", ["game-map"]],
  ["Farm and time", ["plot-grid", "growth-timer", "day-clock"]],
  ["Story and screens", ["game-shell", "dialogue-box", "reward-reveal", "game-menu"]],
  ["Moments", ["game-moments", "cut-in", "skill-charge", "victory-banner", "combo-counter", "scoreboard", "character-portrait", "speed-lines", "screen-flash"]],
  ["Economy", ["currency-bar", "shop", "purchase-dialog", "crafting", "order-board"]],
  ["Social", ["leaderboard"]],
];
export const GAME_COMPONENTS = GAME_SECTIONS.flatMap(([, slugs]) => slugs);

/** Goozz Spatial (3D / VR / AR) components and their sidebar sections, collected from src/docs/entries/spatial-*.ts. */
export { SPATIAL_COMPONENTS, SPATIAL_SECTIONS };

/** The docs sidebar: top-level groups, each with optional sub-sections of page paths. */
export type NavGroup = { title: string; sections: { title?: string; paths: string[] }[] };
const cpath = (slug: string) => `/docs/components/${slug}`;
export const NAV: NavGroup[] = [
  { title: "Getting started", sections: [{ paths: ["/docs", "/docs/installation", "/docs/mcp"] }] },
  { title: "Fonts", sections: [{ paths: ["/docs/fonts", ...FONT_FAMILIES.map((f) => `/docs/fonts/${f.slug}`)] }] },
  { title: "Core components", sections: COMPONENT_SECTIONS.map(([title, slugs]) => ({ title, paths: slugs.map(cpath) })) },
  {
    title: "Game kit",
    sections: [
      { paths: ["/docs/game-ui"] },
      ...GAME_SECTIONS.map(([title, slugs]) => ({ title, paths: slugs.map(cpath) })),
      { title: "Screens", paths: blocks.map((b) => `/blocks/${b.slug}`) },
      { title: "Engines", paths: ["/docs/unity"] },
    ],
  },
  {
    title: "Spatial (3D / VR / AR)",
    sections: [
      { paths: ["/docs/spatial"] },
      ...SPATIAL_SECTIONS.map(([title, slugs]) => ({ title, paths: slugs.map(cpath) })),
      { title: "Playground", paths: ["/demos/pump-station", "/demos/spatial-parallax"] },
    ],
  },
  { title: "Theming", sections: [{ paths: ["/docs/palettes", "/docs/materials", "/docs/motion", "/docs/tokens", "/docs/icons", "/docs/sound"] }] },
  {
    title: "Playground",
    sections: [
      { paths: ["/showcase", "/playground"] },
      { title: "3D / VR / AR & Simulation", paths: demos.filter((d) => SPATIAL_DEMOS.has(d.slug)).map((d) => `/demos/${d.slug}`) },
      { title: "Camera and parallax", paths: demos.filter((d) => d.slug === "parallax").map((d) => `/demos/${d.slug}`) },
      { title: "Playable games", paths: demos.filter((d) => !SPATIAL_DEMOS.has(d.slug) && d.slug !== "parallax").map((d) => `/demos/${d.slug}`) },
      { title: "Game screens", paths: blocks.map((b) => `/blocks/${b.slug}`) },
    ],
  },
];
export const NEW_COMPONENTS = [...SPATIAL_COMPONENTS, "app-shell", "dashboard", "command-palette", "display-text", "goozz-frame", "game-shell", "knob", "gauge", "status-indicator", "time-series-chart", "quest-log", "achievements", "daily-reward", "plot-grid", "growth-timer", "day-clock", "dialogue-box", "reward-reveal", "game-menu", "crafting", "order-board", "leaderboard", "speed-lines", "screen-flash", "character-portrait", "cut-in", "combo-counter", "scoreboard", "skill-charge", "victory-banner", "game-moments", "scene", "scene-effects", "parallax-scene", "parallax-layer", "paper-tear"];

export const pageByPath = (path: string) => pages.find((p) => p.path === path);

/** GitHub Registry address for the shadcn CLI (zero components.json setup required). */
export const REGISTRY_NAMESPACE = "goozz-ui/goozz-ui";
export const REGISTRY_LEGACY_NAMESPACE = "@goozz";
export const REGISTRY_URL = `${SITE.url}/r`;
