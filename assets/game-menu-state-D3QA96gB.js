var e=`// The arithmetic of the kit's pause menu (.gz-gamemenu in components.css, drawn in 2D by
// src/components/ui/game-menu.tsx): the lengths its rule writes, the declarations its buttons and rows are drawn with
// (held to the stylesheet by tests/spatial-game-menu.test.mjs), and the 2D helpers that decide what a press does: which
// item opens the settings, which asks first, which is the primary one, where Escape goes, how the settings are grouped
// into sections and whether they show as tabs. Dependency-free: pnpm test.

/** Every built-in string of the menu (GameMenuLabels in the 2D file). */
export type GameMenuLabels = {
  settings: string;
  back: string;
  cancel: string;
  sure: string;
  menu: string;
};

export const GAME_MENU_LABELS: GameMenuLabels = { settings: "Settings", back: "Back", cancel: "Cancel", sure: "Are you sure?", menu: "Menu" };

/**
 * The numbers .gz-gamemenu writes, in design px (a rem is 16px). The board is the dialog's 420px (its own rule's
 * max-width); the settings view is 680px wide.
 */
export const GAME_MENU = {
  /** .gz-gamemenu { max-width: 420px; gap: var(--gz-space-4); padding-top: var(--gz-space-5) } */
  width: 420,
  settingsWidth: 680,
  gap: 16,
  padTop: 24,
  /** .gz-gamemenu__list { gap: 14px; padding-bottom: 6px } */
  listGap: 14,
  listPadBottom: 6,
  /** .gz-gamemenu__item.gz-button { min-height: 56px; padding-block: 8px } */
  itemMinHeight: 56,
  itemPadY: 8,
  /** .gz-gamemenu__icon { width: 30px; height: 30px } */
  icon: 30,
  /** .gz-gamemenu__text small { font-size: var(--gz-font-size-sm); opacity: 0.85 } */
  textSmallOpacity: 0.85,
  /** .gz-gamemenu__buttons { gap: 14px }: a column under 480px, a row from there on. */
  buttonsGap: 14,
  wideButtonsBelow: 480,
  /** .gz-gamemenu__confirm { gap: var(--gz-space-5) } */
  confirmGap: 24,
  /** .gz-gamemenu__bar { gap: 12px; padding-bottom: 4px } */
  barGap: 12,
  barPadBottom: 4,
  /** .gz-gamemenu__settings { gap: var(--gz-space-4) } */
  settingsGap: 16,
  /** .gz-gamemenu__row { gap: 8px 20px; padding: 12px 4px; border-bottom: 2px dotted }: stacked under 640px */
  rowGapY: 8,
  rowGapX: 20,
  rowPadY: 12,
  rowPadX: 4,
  rowRule: 2,
  /** From 640px the row is two columns: the info, then the control at minmax(200px, 270px). */
  wideRowBelow: 640,
  controlMin: 200,
  controlMax: 270,
  /** .gz-gamemenu__slider { gap: 12px }; .gz-gamemenu__value { min-width: 3.2em } at the body's size. */
  sliderGap: 12,
  valueMinEm: 3.2,
  /** .gz-gamemenu__info { gap: 2px } */
  infoGap: 2,
  /** .gz-gamemenu__sections { gap: var(--gz-space-5); max-height: min(68dvh, 560px) } */
  sectionsGap: 24,
  /** .gz-gamemenu__tabs .gz-gamemenu__panel { max-height: min(52dvh, 440px) } and the 2px rows of .gz-gamemenu__panel */
  panelGap: 2,
  /** .gz-gamemenu__heading { margin: 0 0 6px } */
  headingGap: 6,
  /** .gz-gamemenu__item[aria-disabled="true"] { opacity: 0.55 } */
  disabledAlpha: 0.55,
} as const;

/** The declarations of .gz-gamemenu and its parts, as the stylesheet writes them (plastic). */
export const GAME_MENU_RULE = {
  root: ["max-width: 420px", "gap: var(--gz-space-4)", "padding-top: var(--gz-space-5)"],
  rootSettings: "max-width: 680px",
  item: ["min-height: 56px", "padding-block: 8px", "text-align: left"],
  itemDisabled: ["opacity: 0.55", "cursor: not-allowed"],
  icon: ["width: 30px", "height: 30px"],
  textSmall: ["font-size: var(--gz-font-size-sm)", "font-weight: 400", "opacity: 0.85"],
  list: ["gap: 14px", "padding-bottom: 6px"],
  confirm: ["gap: var(--gz-space-5)"],
  buttons: ["gap: 14px"],
  row: ["gap: 8px 20px", "padding: 12px 4px", "border-bottom: 2px dotted var(--gz-outline-soft)"],
  rowWide: "grid-template-columns: minmax(0, 1fr) minmax(200px, 270px)",
  slider: ["gap: 12px"],
  value: ["min-width: 3.2em", "font-weight: 700"],
  bar: ["gap: 12px", "padding-bottom: 4px"],
  settings: ["gap: var(--gz-space-4)"],
  sections: ["gap: var(--gz-space-5)"],
  heading: ["margin: 0 0 6px", "text-transform: uppercase"],
  info: ["gap: 2px"],
  desc: ["color: var(--gz-text-muted)"],
} as const;

/** What a press on an item does (the 2D pick): nothing when it is disabled; the settings item opens the settings; an item with a question asks first; any other is an action. */
export type PickOutcome = "none" | "settings" | "confirm" | "action";

export type MenuItem = { id: string; label: string; destructive?: boolean; primary?: boolean; disabled?: boolean; confirm?: string; hint?: string };

export function pickOutcome(item: MenuItem, hasSettings: boolean, settingsId: string): PickOutcome {
  if (item.disabled) return "none";
  if (item.id === settingsId && hasSettings) return "settings";
  if (item.confirm) return "confirm";
  return "action";
}

/** The items the menu lists: the given ones, and a Settings item at the end when there are settings but no item with that id. */
export function menuItems<I extends MenuItem>(items: readonly I[], hasSettings: boolean, settingsId: string, settingsLabel: string): (I | MenuItem)[] {
  return hasSettings && !items.some((i) => i.id === settingsId) ? [...items, { id: settingsId, label: settingsLabel }] : [...items];
}

/** The primary item: the one flagged primary, else the first that is neither destructive nor disabled. */
export function primaryItemId(all: readonly MenuItem[]): string | undefined {
  return (all.find((i) => i.primary) ?? all.find((i) => !i.destructive && !i.disabled))?.id;
}

/** Where Escape goes: out of a question first, back from the settings, else close the menu (the 2D onEscapeKeyDown). */
export type EscapeOutcome = "cancel-confirm" | "to-main" | "close";
export function escapeOutcome(asking: boolean, view: "main" | "settings"): EscapeOutcome {
  if (asking) return "cancel-confirm";
  if (view === "settings") return "to-main";
  return "close";
}

/** A setting of the settings screen, as far as its grouping and its value go. */
export type MenuSetting = { id: string; section: string; type: "slider" | "switch" | "select" | "segmented"; min?: number; max?: number; step?: number };

/** The sections of the settings, in the order each name first appears; the settings of one section stay together. */
export function groupSections<S extends MenuSetting>(settings: readonly S[]): [string, S[]][] {
  const map = new Map<string, S[]>();
  for (const s of settings) map.set(s.section, [...(map.get(s.section) ?? []), s]);
  return [...map.entries()];
}

/** The tab that is shown: the one asked for when it is a section, else the first section. */
export function activeSection(sections: readonly [string, unknown][], tab: string): string | undefined {
  return sections.some(([n]) => n === tab) ? tab : sections[0]?.[0];
}

/** Tabs or a list: the 2D "auto" is tabs from 640px wide, a list below; "tabs" and "list" are forced. */
export function settingsAsTabs(layout: "auto" | "tabs" | "list", width: number): boolean {
  return layout === "tabs" || (layout === "auto" && width >= GAME_MENU.wideRowBelow);
}

/** A slider's value as a number, from its own range: the minimum when the value is not a number. */
export function sliderValue(setting: Pick<MenuSetting, "min">, value: unknown): number {
  return typeof value === "number" ? value : (setting.min ?? 0);
}

/** The text a slider's value reads as: the app's own format, else the plain number. */
export function sliderText(setting: MenuSetting, value: number, format?: (setting: MenuSetting, value: number) => string): string {
  return format ? format(setting, value) : String(value);
}

/** A row's height in design px: its info (its two lines and the gap), its control, and the rule's padding and rule. */
export function settingRowHeight(info: number, control: number, wide: boolean): number {
  const body = wide ? Math.max(info, control) : info + GAME_MENU.rowGapY + control;
  return body + 2 * GAME_MENU.rowPadY + GAME_MENU.rowRule;
}

/** Whether the two buttons of a confirm step stand side by side (from 480px) or one above the other. */
export function confirmInRow(width: number): boolean {
  return width >= GAME_MENU.wideButtonsBelow;
}
`;export{e as default};