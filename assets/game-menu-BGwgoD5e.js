var e=`import { PortalTheme } from "./portal-theme";
import * as React from "react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { Dialog, DialogDescription, DialogOverlay, DialogPortal, DialogTitle } from "./dialog";
import { GameIcon } from "./game-core";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";
import { Slider } from "./slider";
import { Switch } from "./switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";
import { ChevronLeft } from "@goozz-ui/icons";

/* Pause menu: a list of big buttons (Resume, Settings, Save, Quit...) and a
   settings screen built from data. The game owns every value; this shows the
   controls and reports changes. */

export type GameMenuItem = {
  /** Stable id, passed to \`onAction\`. The id "settings" (see \`settingsId\`) opens the settings view. */
  id: string;
  label: string;
  /** A React node (SVG, sprite, <img>) or an image URL. */
  icon?: React.ReactNode;
  /** Uses the danger colour, e.g. Quit. */
  destructive?: boolean;
  /** Asks first. The text is the question, e.g. "Quit without saving?". */
  confirm?: string;
  /** The main button, drawn in the primary colour. Default: the first item. */
  primary?: boolean;
  disabled?: boolean;
  /** Small text under the label, e.g. "Last saved 2 min ago". */
  hint?: string;
};

export type GameSettingOption = { value: string; label: string };

export type GameSetting<T = unknown> = {
  /** Stable id, the key in \`values\` and the argument of \`onValueChange\`. */
  id: string;
  /** Group name. Settings with the same section are shown together, in order of first appearance. */
  section: string;
  label: string;
  description?: string;
  /** slider and switch keep numbers and booleans; select and segmented keep the option's string \`value\`. */
  type: "slider" | "switch" | "select" | "segmented";
  /** Slider range. Defaults 0, 100, 1. */
  min?: number;
  max?: number;
  step?: number;
  /** Choices for select and segmented. */
  options?: GameSettingOption[];
  /** Your own object. */
  data?: T;
};

/** Every built-in string. */
export type GameMenuLabels = {
  /** Title of the settings view and the auto-added item. Default "Settings". */
  settings: string;
  /** Name of the back button. Default "Back". */
  back: string;
  /** Cancel in the confirm step. Default "Cancel". */
  cancel: string;
  /** Heading of the confirm step when the item has no text of its own. Default "Are you sure?". */
  sure: string;
  /** Accessible name of the list of actions. Default "Menu". */
  menu: string;
};

const DEFAULT_LABELS: GameMenuLabels = { settings: "Settings", back: "Back", cancel: "Cancel", sure: "Are you sure?", menu: "Menu" };

function useMedia(query: string) {
  const [on, setOn] = React.useState(() => typeof window !== "undefined" && !!window.matchMedia?.(query).matches);
  React.useEffect(() => {
    const mq = window.matchMedia?.(query);
    if (!mq) return;
    const h = () => setOn(mq.matches);
    h();
    mq.addEventListener("change", h);
    return () => mq.removeEventListener("change", h);
  }, [query]);
  return on;
}

type GameMenuProps<T = unknown> = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Heading of the main view. Default "Paused". */
  title?: React.ReactNode;
  /** Small text under the title. */
  description?: React.ReactNode;
  items: GameMenuItem[];
  /** Called when a menu item is picked (after its confirm, if any). Close the menu in here when it should resume the game. The settings item is not reported. */
  onAction?: (id: string) => void;
  /** The settings. Without them there is no settings view. */
  settings?: GameSetting<T>[];
  /** Current value of each setting, by id. */
  values?: Record<string, unknown>;
  onValueChange?: (id: string, value: unknown, setting: GameSetting<T>) => void;
  /** Turns a slider value into text, e.g. \`(s, v) => v + "%"\`. Default the plain number. */
  formatValue?: (setting: GameSetting<T>, value: number) => string;
  /** Pressing Escape while the menu is closed opens it. While open, Escape goes back a step, then closes. Default false. */
  escapeToOpen?: boolean;
  /** Id of the item that opens the settings view. If no item has it, a Settings item is added at the end. Default "settings". */
  settingsId?: string;
  /** "auto": tabs from 640px wide, a list below. Default "auto". */
  settingsLayout?: "auto" | "tabs" | "list";
  className?: string;
  /** Override built-in text for translation. */
  labels?: Partial<GameMenuLabels>;
};

/** Pause menu with a data-driven settings screen, over a dimmed and blurred game. */
function GameMenu<T = unknown>({
  open, onOpenChange, title = "Paused", description, items, onAction, settings, values = {}, onValueChange, formatValue,
  escapeToOpen = false, settingsId = "settings", settingsLayout = "auto", className, labels: labelsProp,
}: GameMenuProps<T>) {
  const L = { ...DEFAULT_LABELS, ...labelsProp };
  const uid = React.useId();
  const [view, setView] = React.useState<"main" | "settings">("main");
  const [asking, setAsking] = React.useState<GameMenuItem | null>(null);
  const wide = useMedia("(min-width: 640px)");
  const listRef = React.useRef<HTMLDivElement>(null);
  const cancelRef = React.useRef<HTMLButtonElement>(null);
  const backRef = React.useRef<HTMLButtonElement>(null);

  // Always start on the main view.
  React.useEffect(() => { if (!open) { setView("main"); setAsking(null); } }, [open]);

  // Escape opens a closed menu, unless something else is already open on top of the game.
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

  const hasSettings = !!settings?.length;
  const all = React.useMemo(
    () => (hasSettings && !items.some((i) => i.id === settingsId) ? [...items, { id: settingsId, label: L.settings }] : items),
    [items, hasSettings, settingsId, L.settings],
  );
  const primaryId = (all.find((i) => i.primary) ?? all.find((i) => !i.destructive && !i.disabled))?.id;

  const pick = (item: GameMenuItem) => {
    if (item.disabled) return;
    if (item.id === settingsId && hasSettings) { setView("settings"); return; }
    if (item.confirm) { setAsking(item); return; }
    onAction?.(item.id);
  };

  const focusIn = (root: HTMLElement | null, selector: string) => {
    requestAnimationFrame(() => root?.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true }));
  };
  // Focus follows the view: Cancel when asking, Back in settings, the first button on the menu.
  React.useEffect(() => { if (asking) cancelRef.current?.focus(); }, [asking]);
  React.useEffect(() => {
    if (view === "settings") backRef.current?.focus();
    else if (!asking) focusIn(listRef.current, "button:not([aria-disabled=true])");
  }, [view, asking]);

  const arrows = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const btns = Array.from(listRef.current?.querySelectorAll<HTMLElement>("button:not([aria-disabled=true])") ?? []);
    if (!btns.length) return;
    const i = btns.indexOf(document.activeElement as HTMLElement);
    const next = e.key === "ArrowDown" ? (i + 1) % btns.length : (i - 1 + btns.length) % btns.length;
    btns[next].focus();
    e.preventDefault();
  };

  const sections = React.useMemo(() => {
    const map = new Map<string, GameSetting<T>[]>();
    for (const s of settings ?? []) map.set(s.section, [...(map.get(s.section) ?? []), s]);
    return [...map.entries()];
  }, [settings]);
  const tabs = settingsLayout === "tabs" || (settingsLayout === "auto" && wide);
  const [tab, setTab] = React.useState<string>("");
  const activeTab = sections.some(([n]) => n === tab) ? tab : sections[0]?.[0];

  const row = (s: GameSetting<T>) => {
    const v = values[s.id];
    const labelId = \`\${uid}-\${s.id.replace(/\\s+/g, "_")}\`;
    const set = (next: unknown) => onValueChange?.(s.id, next, s);
    let control: React.ReactNode = null;
    if (s.type === "slider") {
      const min = s.min ?? 0, max = s.max ?? 100;
      const n = typeof v === "number" ? v : min;
      control = (
        <div className="gz-gamemenu__slider">
          <Slider min={min} max={max} step={s.step ?? 1} value={[n]} onValueChange={([x]) => set(x)} aria-labelledby={labelId} />
          <output className="gz-gamemenu__value" aria-hidden>{formatValue ? formatValue(s, n) : n}</output>
        </div>
      );
    } else if (s.type === "switch") {
      control = <Switch checked={!!v} onCheckedChange={set} aria-labelledby={labelId} />;
    } else if (s.type === "select") {
      control = (
        <Select value={typeof v === "string" ? v : undefined} onValueChange={set}>
          <SelectTrigger aria-labelledby={labelId} className="gz-gamemenu__select"><SelectValue /></SelectTrigger>
          <SelectContent>{(s.options ?? []).map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
        </Select>
      );
    } else {
      control = (
        <ToggleGroup type="single" value={typeof v === "string" ? v : ""} onValueChange={(x) => { if (x) set(x); }} aria-labelledby={labelId} className="gz-gamemenu__segments">
          {(s.options ?? []).map((o) => <ToggleGroupItem key={o.value} value={o.value}>{o.label}</ToggleGroupItem>)}
        </ToggleGroup>
      );
    }
    return (
      <div key={s.id} className="gz-gamemenu__row" data-type={s.type}>
        <div className="gz-gamemenu__info">
          <span id={labelId} className="gz-gamemenu__label">{s.label}</span>
          {s.description && <span className="gz-gamemenu__desc">{s.description}</span>}
        </div>
        <div className="gz-gamemenu__control">{control}</div>
      </div>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <PortalTheme>{(theme) => (
        <DialogPortal>
          <DialogOverlay className="gz-gamemenu__overlay" />
          <DialogPrimitive.Content {...theme}
            data-slot="game-menu"
            data-view={asking ? "confirm" : view}
            tabIndex={-1}
            className={cn("gz-dialog gz-gamemenu", className)}
            onOpenAutoFocus={(e) => { e.preventDefault(); focusIn(listRef.current, "button:not([aria-disabled=true])"); }}
            onEscapeKeyDown={(e) => {
              if (asking) { e.preventDefault(); setAsking(null); }
              else if (view === "settings") { e.preventDefault(); setView("main"); }
            }}
          >
            {asking ? (
              <div className="gz-gamemenu__confirm">
                <DialogTitle className="gz-gamemenu__title">{asking.confirm || L.sure}</DialogTitle>
                <DialogDescription className="gz-sr-only">{asking.label}</DialogDescription>
                <div className="gz-gamemenu__buttons">
                  <Button ref={cancelRef} variant="secondary" size="lg" onClick={() => setAsking(null)}>{L.cancel}</Button>
                  <Button variant={asking.destructive ? "destructive" : "default"} size="lg" onClick={() => { const id = asking.id; setAsking(null); onAction?.(id); }}>{asking.label}</Button>
                </div>
              </div>
            ) : view === "settings" ? (
              <div className="gz-gamemenu__settings">
                <div className="gz-gamemenu__bar">
                  <Button ref={backRef} variant="outline" size="icon-sm" aria-label={L.back} onClick={() => setView("main")}>
                    <ChevronLeft size={20} strokeWidth={3.2} />
                  </Button>
                  <DialogTitle className="gz-gamemenu__title">{L.settings}</DialogTitle>
                </div>
                <DialogDescription className="gz-sr-only">{title}</DialogDescription>
                {tabs && sections.length > 1 ? (
                  <Tabs value={activeTab} onValueChange={setTab} className="gz-gamemenu__tabs">
                    <TabsList aria-label={L.settings}>
                      {sections.map(([name]) => <TabsTrigger key={name} value={name}>{name}</TabsTrigger>)}
                    </TabsList>
                    {sections.map(([name, list]) => (
                      <TabsContent key={name} value={name} className="gz-gamemenu__panel">{list.map(row)}</TabsContent>
                    ))}
                  </Tabs>
                ) : (
                  <div className="gz-gamemenu__sections">
                    {sections.map(([name, list]) => (
                      <section key={name} className="gz-gamemenu__section" aria-label={name}>
                        {sections.length > 1 && <h3 className="gz-gamemenu__heading">{name}</h3>}
                        <div className="gz-gamemenu__panel">{list.map(row)}</div>
                      </section>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <>
                <div className="gz-gamemenu__head">
                  <DialogTitle className="gz-gamemenu__title">{title}</DialogTitle>
                  {description != null ? <DialogDescription className="gz-gamemenu__subtitle">{description}</DialogDescription> : <DialogDescription className="gz-sr-only">{L.menu}</DialogDescription>}
                </div>
                <div ref={listRef} className="gz-gamemenu__list" role="group" aria-label={L.menu} onKeyDown={arrows}>
                  {all.map((it) => (
                    <Button
                      key={it.id}
                      type="button"
                      size="lg"
                      variant={it.destructive ? "destructive" : it.id === primaryId ? "default" : "secondary"}
                      aria-disabled={it.disabled || undefined}
                      data-id={it.id}
                      className="gz-gamemenu__item"
                      onClick={() => pick(it)}
                    >
                      {it.icon != null && <span className="gz-gamemenu__icon" aria-hidden><GameIcon icon={it.icon} alt="" /></span>}
                      <span className="gz-gamemenu__text">
                        {it.label}
                        {it.hint && <small>{it.hint}</small>}
                      </span>
                    </Button>
                  ))}
                </div>
              </>
            )}
          </DialogPrimitive.Content>
        </DialogPortal>
      )}</PortalTheme>
    </Dialog>
  );
}

export { GameMenu };
export type { GameMenuProps };
`;export{e as default};