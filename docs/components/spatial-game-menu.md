# Spatial Game Menu

The 2D pause menu on the kit's dialog board: a column of big buttons (Resume, Settings, Save, Quit), an item with a question asks first, and the settings view holds rows built from data: a slider, a switch, a select or a segmented control, grouped into sections and shown as tabs when they are wide enough. Its open state is the app's. Escape goes back a step, then closes; with escapeToOpen a closed menu opens on Escape.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-game-menu/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-game-menu`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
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
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| open | `boolean` | `required` | Whether the menu is open. The app owns it: onOpenChange asks for a change. |
| onOpenChange | `(open: boolean) => void` | `required` | Called when the menu asks to open or close: Escape, the close control, a press outside the board. |
| title | `string` | `"Paused"` | Heading of the main view. |
| description | `string` | – | Small text under the title. |
| items | `SpatialGameMenuItem[]` | `required` | The items: id, label, destructive, primary, disabled, confirm (a question), hint. |
| onAction | `(id: string) => void` | – | Called when an item is picked, after its question if it has one. The settings item is not reported. |
| settings | `SpatialGameSetting[]` | – | The settings: id, section, label, description, type (slider, switch, select, segmented), min, max, step, options. Without them there is no settings view. |
| values | `Record<string, unknown>` | `{}` | The current value of each setting, by id. |
| onValueChange | `(id, value, setting) => void` | – | Called when a setting changes. |
| formatValue | `(setting, value: number) => string` | `the number` | Turns a slider value into text, e.g. `(s, v) => v + "%"`. |
| escapeToOpen | `boolean` | `false` | Escape opens a closed menu, unless something else is open on top of the game. |
| settingsId | `string` | `"settings"` | Id of the item that opens the settings view. A Settings item is added at the end when no item has it. |
| settingsLayout | `"auto" \| "tabs" \| "list"` | `"auto"` | Auto is tabs from 640px wide, a list below. Tabs and list force one. |
| labels | `Partial<GameMenuLabels>` | `English` | Overrides the built-in text: settings, back, cancel, sure, menu. |
| id | `string` | `auto` | Stable id for SpatialA11yMirror. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic, or Liquid Glass. |
| position / rotation / scale | `[number, number, number] / number` | `[0, 0, 0] / 1` | 3D transform in scene units (meters). |

The board is the kit's SpatialDialog: its look, its place in the view, its bounce in and its drop out, its scrim and its close control are the dialog's, from the rule. The menu is 420px wide, and 680px wide on its settings view, as `.gz-gamemenu` and its settings view write.

Carried: the item buttons (56px minimum, 14px apart), the Settings item added at the end, the primary and destructive items, the question step with Cancel and the item's own button (side by side from 480px), the Back button, the rows (a switch on the right of its name, the other controls under it), the sections as headings, and the press and Escape rules of game-menu-state.ts.

The 2D row's two-column layout from 640px is not drawn: the menu's board is 420px, so its rows always stack. The settings view's board is 680px wide, so its rows are as wide as the board allows; the segmented control's segments are the twin's own width.

Not carried yet: the 2D cross-fade of the view changes (the dialog's bounce plays only once, when the menu opens); the 2D `:focus` order between the items is the mirror's, not the browser's; a slider's value text is set in the label's size, not the 2D `.gz-gamemenu__value` size.

Not a `SpatialList` in a `SpatialScroller`: the menu is a short set of items (the 2D menu's few entries, with Settings at the end) that stands whole in its board and never scrolls. A game menu that needs to scroll would need a list of its own.

### Example

```tsx
import * as React from "react";
import { SpatialGameMenu, type SpatialGameMenuItem, type SpatialGameSetting } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

const ITEMS: SpatialGameMenuItem[] = [
  { id: "resume", label: "Resume", primary: true },
  { id: "save", label: "Save game", hint: "Last saved 2 min ago" },
  { id: "quit", label: "Quit", destructive: true, confirm: "Quit without saving?" },
];

const SETTINGS: SpatialGameSetting[] = [
  { id: "music", section: "Audio", label: "Music", description: "Background tune", type: "slider", min: 0, max: 100, step: 5 },
  { id: "sfx", section: "Audio", label: "Effects", type: "slider", min: 0, max: 100, step: 5 },
  { id: "fullscreen", section: "Display", label: "Fullscreen", type: "switch" },
  {
    id: "quality",
    section: "Display",
    label: "Quality",
    type: "segmented",
    options: [
      { value: "low", label: "Low" },
      { value: "high", label: "High" },
    ],
  },
  {
    id: "difficulty",
    section: "Display",
    label: "Difficulty",
    type: "select",
    options: [
      { value: "easy", label: "Easy" },
      { value: "normal", label: "Normal" },
      { value: "hard", label: "Hard" },
    ],
  },
];

export default function SpatialGameMenuDemo() {
  const [open, setOpen] = React.useState(true);
  const [values, setValues] = React.useState<Record<string, unknown>>({ music: 60, sfx: 80, fullscreen: false, quality: "high", difficulty: "normal" });
  const [status, setStatus] = React.useState("Paused: the menu is open.");

  return (
    <SpatialDemoFrame
      status={status}
      camera={{ position: [0.1, 0.5, 1.55], fov: 38 }}
      target={[0, 0.3, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <SpatialGameMenu
        id="demo-game-menu"
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setStatus("Closed. Press Escape to open the menu again.");
          else setStatus("Paused: the menu is open.");
        }}
        items={ITEMS}
        onAction={(id) => {
          setStatus(`Action: ${id}.`);
          if (id === "resume") setOpen(false);
        }}
        settings={SETTINGS}
        values={values}
        onValueChange={(id, value, setting) => {
          setValues((current) => ({ ...current, [id]: value }));
          setStatus(`${setting.label}: ${typeof value === "number" ? `${value}%` : String(value)}.`);
        }}
        formatValue={(_setting, value) => `${value}%`}
        escapeToOpen
        settingsLayout="tabs"
        distance={2.6}
      />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-game-menu.tsx)

```tsx
// The kit's pause menu with real depth (.gz-gamemenu in components.css, drawn in 2D by
// src/components/ui/game-menu.tsx): a dialog board over the dimmed game, holding a list of big buttons (Resume,
// Settings, Save, Quit), a question step (the item's own text, Cancel and the item's button), and a settings view of
// rows built from data (a slider, a switch, a select or a segmented control), in a list or under tabs. The board is
// the kit's SpatialDialog; the controls are the kit's own twins; what a press does and where Escape goes are the state
// module's (game-menu-state.ts). Open state is the app's: `open` and `onOpenChange`.
import * as React from "react";
import { BUTTON } from "../button-state";
import { GAME_MENU, GAME_MENU_LABELS, activeSection, confirmInRow, escapeOutcome, groupSections, menuItems, pickOutcome, primaryItemId, settingRowHeight, settingsAsTabs, sliderText, sliderValue, type GameMenuLabels, type MenuSetting } from "../game-menu-state";
import { useSpatialFrame, type SpatialBox } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import { useOptionalSpatialContext } from "../input";
import { SpatialButton } from "./spatial-button";
import { SpatialDialog, useSpatialDialogFlow } from "./spatial-dialog";
import { SpatialSlider } from "./spatial-slider";
import { SpatialSwitch } from "./spatial-switch";
import { SpatialSelect, SpatialSelectOption } from "./spatial-select";
import { SpatialToggleGroup, SpatialToggleGroupItem } from "./spatial-toggle-group";
import { SpatialTabs, SpatialTabsContent, SpatialTabsTrigger } from "./spatial-tabs";
import type { GoozzSpatialMaterial } from "../material";

/** One item of the menu, as the 2D GameMenuItem carries it. */
export type SpatialGameMenuItem = {
  id: string;
  label: string;
  destructive?: boolean;
  confirm?: string;
  primary?: boolean;
  disabled?: boolean;
  /** Small text under the label. */
  hint?: string;
};

/** One setting, as the 2D GameSetting carries it. */
export type SpatialGameSetting<T = unknown> = MenuSetting & {
  label: string;
  description?: string;
  min?: number;
  max?: number;
  step?: number;
  options?: { value: string; label: string }[];
  data?: T;
};

export type SpatialGameMenuProps<T = unknown> = {
  /** Stable id for SpatialA11yMirror: automatic when omitted. */
  id?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Heading of the main view. Default "Paused". */
  title?: string;
  description?: string;
  items: SpatialGameMenuItem[];
  /** Called when a menu item is picked (after its question, if any). The settings item is not reported. */
  onAction?: (id: string) => void;
  settings?: SpatialGameSetting<T>[];
  values?: Record<string, unknown>;
  onValueChange?: (id: string, value: unknown, setting: SpatialGameSetting<T>) => void;
  formatValue?: (setting: SpatialGameSetting<T>, value: number) => string;
  /** Pressing Escape while the menu is closed opens it. Default false. */
  escapeToOpen?: boolean;
  settingsId?: string;
  settingsLayout?: "auto" | "tabs" | "list";
  labels?: Partial<GameMenuLabels>;
  material?: GoozzSpatialMaterial;
  /** How far in front of the camera the board stands, in metres: a longer one shows the whole menu on a small view. */
  distance?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
};

/** The heights of the controls a row holds, in design px: the twins' own (slider 44, select 48, switch 36, segments 40). */
const CONTROL = { slider: 44, select: 48, switch: 36, segments: 40 } as const;
const BACK = 36;
/** The value a slider shows beside it (.gz-gamemenu__value: min-width 3.2em, at the body's size). */
const SLIDER_VALUE = 64;
/** The switch's own box, its right-hand side in a row (.gz-switch: 64 x 36). */
const SWITCH = { width: 64 } as const;

type View = "main" | "settings";

/** What the board's content is: the main list, the question step, or the settings view. */
function MenuBody<T>({
  view, asking, all, primaryId, L, settings, values, onPick, onCancel, onConfirm, onBack, onSetting, settingsAsTabsNow, tab, onTab, formatValue,
}: {
  view: View;
  asking: SpatialGameMenuItem | null;
  all: SpatialGameMenuItem[];
  primaryId?: string;
  L: GameMenuLabels;
  settings: SpatialGameSetting<T>[];
  values: Record<string, unknown>;
  onPick: (item: SpatialGameMenuItem) => void;
  onCancel: () => void;
  onConfirm: (item: SpatialGameMenuItem) => void;
  onBack: () => void;
  onSetting: (setting: SpatialGameSetting<T>, value: unknown) => void;
  settingsAsTabsNow: boolean;
  tab: string;
  onTab: (name: string) => void;
  formatValue?: (setting: SpatialGameSetting<T>, value: number) => string;
}) {
  const frame = useSpatialFrame();
  const flow = useSpatialDialogFlow();
  const measure = useSpatialMeasure();
  if (!frame || !flow) return null;
  const width = flow.width;
  const top = flow.at;

  if (asking) {
    // The question step: Cancel and the item's own button, a row from 480px and a column below.
    const row = confirmInRow(width);
    const half = row ? (width - GAME_MENU.buttonsGap) / 2 : width;
    return (
      <>
        <SpatialButton id="game-menu-cancel" label={L.cancel} variant="secondary" size="md" box={{ x: 0, y: top, width: half, height: BUTTON.minHeight.md }} onPress={onCancel} />
        <SpatialButton
          id={`game-menu-ask-${asking.id}`}
          label={asking.label}
          variant={asking.destructive ? "destructive" : "primary"}
          box={{ x: row ? half + GAME_MENU.buttonsGap : 0, y: row ? top : top + BUTTON.minHeight.md + GAME_MENU.buttonsGap, width: half, height: BUTTON.minHeight.md }}
          onPress={() => onConfirm(asking)}
        />
      </>
    );
  }

  if (view === "main") {
    const rows = all.map((item, i) => ({ item, y: top + i * (GAME_MENU.itemMinHeight + GAME_MENU.listGap) }));
    return (
      <>
        {rows.map(({ item, y }) => (
          <SpatialButton
            key={item.id}
            id={`game-menu-item-${item.id}`}
            label={item.label}
            variant={item.destructive ? "destructive" : item.id === primaryId ? "primary" : "secondary"}
            disabled={!!item.disabled}
            box={{ x: 0, y, width, height: GAME_MENU.itemMinHeight }}
            onPress={() => onPick(item)}
          />
        ))}
      </>
    );
  }

  // The settings view: a back button, then the rows, in a list or under tabs.
  const sections = groupSections(settings);
  const shown = activeSection(sections, tab);
  const backBox: SpatialBox = { x: 0, y: top, width: BACK, height: BACK };
  const back = <SpatialButton key="back" id="game-menu-back" label={L.back} variant="outline" size="sm" box={backBox} onPress={onBack} />;
  if (settingsAsTabsNow && sections.length > 1) {
    return (
      <>
        {back}
        <SpatialTabs id="game-menu-tabs" label={L.settings} value={shown} onValueChange={onTab}>
          {sections.map(([name]) => (
            <SpatialTabsTrigger key={name} value={name} label={name} />
          ))}
          {sections.map(([name, list]) => (
            <SpatialTabsContent key={name} value={name}>
              {rowsFrom(list, 0, width, values, onSetting, formatValue, measure)}
            </SpatialTabsContent>
          ))}
        </SpatialTabs>
      </>
    );
  }
  // The list: each section a heading (when there are several) and its rows, one under the other.
  const nodes: React.ReactNode[] = [back];
  let y = top + BACK + GAME_MENU.settingsGap;
  for (const [name, list] of sections) {
    if (sections.length > 1) {
      const h = measure(name, "small", width).height;
      nodes.push(<SpatialText key={`heading-${name}`} variant="small" tone="muted" box={{ x: 0, y, width, height: h }}>{name}</SpatialText>);
      y += h + GAME_MENU.headingGap;
    }
    const rows = rowsFrom(list, y, width, values, onSetting, formatValue, measure);
    nodes.push(...rows);
    y += list.reduce((sum, setting) => sum + rowHeightOf(setting, width, measure) + GAME_MENU.panelGap, 0);
    y += sections.length > 1 ? GAME_MENU.sectionsGap : 0;
  }
  return <>{nodes}</>;
}

/** The control a setting's row holds, in design px: the twin's own height. */
function controlHeight(setting: MenuSetting): number {
  return setting.type === "slider" ? CONTROL.slider : setting.type === "select" ? CONTROL.select : setting.type === "switch" ? CONTROL.switch : CONTROL.segments;
}

/** The text of a setting's info: its name, and its description under it when it has one, in measured lines. */
function infoHeight(setting: { label: string; description?: string }, width: number, measure: ReturnType<typeof useSpatialMeasure>): { label: number; description: number } {
  return {
    label: measure(setting.label, "strong", width).height,
    description: setting.description ? measure(setting.description, "small", width).height : 0,
  };
}

/** A row's full height, as Row lays it out. */
function rowHeightOf(setting: SpatialGameSetting<unknown>, width: number, measure: ReturnType<typeof useSpatialMeasure>): number {
  const info = infoHeight(setting, width, measure);
  const infoH = info.label + (setting.description ? GAME_MENU.infoGap + info.description : 0);
  return settingRowHeight(infoH, controlHeight(setting), setting.type === "switch");
}

/** The rows of a list of settings, from `origin` down, each as tall as its row is. */
function rowsFrom<T>(
  list: SpatialGameSetting<T>[],
  origin: number,
  width: number,
  values: Record<string, unknown>,
  onSetting: (setting: SpatialGameSetting<T>, value: unknown) => void,
  formatValue: ((setting: SpatialGameSetting<T>, value: number) => string) | undefined,
  measure: ReturnType<typeof useSpatialMeasure>,
): React.ReactNode[] {
  let y = origin;
  return list.map((setting) => {
    const height = rowHeightOf(setting, width, measure);
    const row = (
      <Row key={setting.id} setting={setting} value={values[setting.id]} y={y} height={height} width={width} measure={measure} onChange={(next) => onSetting(setting, next)} formatValue={formatValue} />
    );
    y += height + GAME_MENU.panelGap;
    return row;
  });
}

/** One setting: its name and description, and its control under them; a switch sits on the right of its name. */
function Row<T>({
  setting, value, y, height, width, measure, onChange, formatValue,
}: {
  setting: SpatialGameSetting<T>;
  value: unknown;
  y: number;
  height: number;
  width: number;
  measure: ReturnType<typeof useSpatialMeasure>;
  onChange: (next: unknown) => void;
  formatValue?: (setting: SpatialGameSetting<T>, value: number) => string;
}) {
  const frame = useSpatialFrame();
  if (!frame) return null;
  const info = infoHeight(setting, width, measure);
  const isSwitch = setting.type === "switch";
  const infoWidth = isSwitch ? width - SWITCH.width - GAME_MENU.rowGapX : width;
  const labelBox = { x: 0, y: y + GAME_MENU.rowPadY, width: infoWidth, height: info.label };
  const descBox = setting.description ? { x: 0, y: labelBox.y + info.label + GAME_MENU.infoGap, width: infoWidth, height: info.description } : null;
  const controlTop = y + GAME_MENU.rowPadY + info.label + (setting.description ? GAME_MENU.infoGap + info.description : 0) + GAME_MENU.rowGapY;
  const label = setting.label;
  return (
    <>
      <SpatialText variant="strong" box={labelBox} maxWidth={infoWidth}>{label}</SpatialText>
      {descBox && setting.description && (
        <SpatialText variant="small" tone="muted" box={descBox} maxWidth={infoWidth}>{setting.description}</SpatialText>
      )}
      {setting.type === "slider" && (
        <>
          <SpatialSlider label={label} value={sliderValue(setting, value)} min={setting.min ?? 0} max={setting.max ?? 100} step={setting.step ?? 1} onValueChange={(x) => onChange(x)} box={{ x: 0, y: controlTop, width: width - SLIDER_VALUE, height: CONTROL.slider }} />
          <SpatialText variant="label" align="right" box={{ x: width - SLIDER_VALUE, y: controlTop, width: SLIDER_VALUE, height: CONTROL.slider }}>
            {sliderText(setting, sliderValue(setting, value), formatValue as never)}
          </SpatialText>
        </>
      )}
      {isSwitch && (
        <SpatialSwitch label={label} checked={!!value} onCheckedChange={(v) => onChange(v)} position={frame.place({ x: width - SWITCH.width, y: y + (height - CONTROL.switch) / 2, width: SWITCH.width, height: CONTROL.switch }, 0)} />
      )}
      {setting.type === "select" && (
        <SpatialSelect label={label} value={typeof value === "string" ? value : undefined} onValueChange={(v) => onChange(v)} box={{ x: 0, y: controlTop, width, height: CONTROL.select }}>
          {(setting.options ?? []).map((o) => (
            <SpatialSelectOption key={o.value} value={o.value} label={o.label} />
          ))}
        </SpatialSelect>
      )}
      {setting.type === "segmented" && (
        <SpatialToggleGroup label={label} type="single" value={typeof value === "string" ? value : ""} onValueChange={(v) => { if (v) onChange(v); }} position={frame.place({ x: 0, y: controlTop, width, height: CONTROL.segments }, 0)}>
          {(setting.options ?? []).map((o) => (
            <SpatialToggleGroupItem key={o.value} value={o.value} label={o.label} />
          ))}
        </SpatialToggleGroup>
      )}
    </>
  );
}

/**
 * 3D pause menu: the 2D game menu on the kit's dialog. Its list of items, its question step, and its settings
 * (a slider, a switch, a select or a segmented control, in sections, under tabs when the settings are wide enough).
 */
function SpatialGameMenu<T = unknown>({
  id,
  open,
  onOpenChange,
  title = "Paused",
  description,
  items,
  onAction,
  settings,
  values = {},
  onValueChange,
  formatValue,
  escapeToOpen = false,
  settingsId = "settings",
  settingsLayout = "auto",
  labels: labelsProp,
  material,
  distance,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}: SpatialGameMenuProps<T>) {
  const L: GameMenuLabels = { ...GAME_MENU_LABELS, ...labelsProp };
  const groupId = id ?? `spatial-game-menu-${React.useId()}`;
  const [view, setView] = React.useState<View>("main");
  const [asking, setAsking] = React.useState<SpatialGameMenuItem | null>(null);
  const [tab, setTab] = React.useState("");
  const hasSettings = !!settings?.length;
  const all = React.useMemo(() => menuItems(items, hasSettings, settingsId, L.settings) as SpatialGameMenuItem[], [items, hasSettings, settingsId, L.settings]);
  const primaryId = primaryItemId(all);

  // Always starts on the main view, as the 2D one does when it closes.
  React.useEffect(() => {
    if (!open) {
      setView("main");
      setAsking(null);
    }
  }, [open]);

  // Focus follows the view, as the 2D menu's does: Cancel on a question, Back in the settings, the first enabled item
  // on the main list. Focus is what Escape reaches, so it must not be left on a button the view has taken away.
  const spatial = useOptionalSpatialContext();
  const focusMirror = spatial?.focusMirror;
  React.useEffect(() => {
    if (!open || !focusMirror) return;
    const first = all.find((item) => !item.disabled);
    const target = asking ? "game-menu-cancel" : view === "settings" ? "game-menu-back" : first ? `game-menu-item-${first.id}` : null;
    if (!target) return;
    const frame = requestAnimationFrame(() => focusMirror(target));
    return () => cancelAnimationFrame(frame);
  }, [open, view, asking, all, focusMirror]);

  // Escape opens a closed menu, unless something else is open on top of the game.
  React.useEffect(() => {
    if (!escapeToOpen || open) return;
    const h = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if (document.querySelector('[role="dialog"][data-state="open"], [role="menu"], [role="listbox"]')) return;
      e.preventDefault();
      onOpenChange(true);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [escapeToOpen, open, onOpenChange]);

  const pick = (item: SpatialGameMenuItem) => {
    const outcome = pickOutcome(item, hasSettings, settingsId);
    if (outcome === "settings") setView("settings");
    else if (outcome === "confirm") setAsking(item);
    else if (outcome === "action") onAction?.(item.id);
  };
  const setting = (s: SpatialGameSetting<T>, next: unknown) => onValueChange?.(s.id, next, s);
  const sectionsOf = groupSections(settings ?? []);
  const shownTab = activeSection(sectionsOf, tab) ?? "";
  const titleNow = asking ? (asking.confirm || L.sure) : view === "settings" ? L.settings : title;
  const descriptionNow = asking ? asking.label : view === "main" ? description : undefined;
  const asTabs = settingsAsTabs(settingsLayout, GAME_MENU.settingsWidth);

  return (
    <group position={position} rotation={rotation} scale={scale} name={groupId} userData={{ spatialLabel: titleNow }}>
      <SpatialDialog
        trigger={<group />}
        title={titleNow}
        description={descriptionNow}
        open={open}
        onOpenChange={(next) => {
          // Escape goes back a step first (out of a question, then from the settings), and closes only from the main list.
          if (next) {
            onOpenChange(true);
            return;
          }
          const step = escapeOutcome(asking !== null, view);
          if (step === "cancel-confirm") setAsking(null);
          else if (step === "to-main") setView("main");
          else onOpenChange(false);
        }}
        material={material}
        distance={distance}
        width={view === "settings" && !asking ? GAME_MENU.settingsWidth : GAME_MENU.width}
      >
        <MenuBody<T>
          view={view}
          asking={asking}
          all={all}
          primaryId={primaryId}
          L={L}
          settings={settings ?? []}
          values={values}
          onPick={pick}
          onCancel={() => setAsking(null)}
          onConfirm={(item) => {
            setAsking(null);
            onAction?.(item.id);
          }}
          onBack={() => setView("main")}
          onSetting={setting}
          settingsAsTabsNow={asTabs}
          tab={shownTab}
          onTab={setTab}
          formatValue={formatValue}
        />
      </SpatialDialog>
    </group>
  );
}

export { SpatialGameMenu };
```

npm: `import { SpatialGameMenu } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { SpatialGameMenuItem, SpatialGameSetting } from "@0xtrou/goozz-ui/spatial"`
