var e=`import * as React from "react";
import { useOptionalGoozzSound } from "@/components/ui/sound";
import { SpatialMaterialContext, SpatialScaleContext, type GoozzSpatialMaterial } from "./theme";
import {
  createArPlacementState,
  createSpatialControlState,
  reduceArPlacement,
  reduceSpatialControl,
  reduceSpatialSliderDrag,
  sliderStepped,
  type ArPlacementEvent,
  type ArPlacementState,
  type SpatialControlEvent,
  type SpatialControlState,
  type SpatialInputMode,
  type SpatialSliderKey,
} from "./control-state";
import { SpatialListRowContext, type SpatialListRow } from "./list-context";
import type { SpatialListStep } from "./list-state";
import { MENU_TYPEAHEAD_RESET_MS, menuNextMatch, menuTypeaheadSearch } from "./menu-state";
import { gridRows, insideLayer, listSetOf, membersOf, menuKeyAction, mirrorLayerDom, mirrorMarks, noteView, rowOf, subTriggerOf, type MirrorNoteRole } from "./mirror-state";
import type { SpatialCaret } from "./text-state";

/** What a floating layer is to a screen reader, as the 2D overlays are: a dialog, a menu, a listbox (select content) or a tooltip. */
export type SpatialLayerRole = "dialog" | "menu" | "listbox" | "tooltip";

/**
 * For a tooltip round a control: the DOM id of the tag's node while the tag is open, which the control names in
 * aria-describedby on the mirror, as Radix's Tooltip trigger does (concatAriaDescribedby). Its own context, as the
 * tooltip's trigger context is: a tooltip round the same trigger as a popover does not take the popover's.
 */
export const SpatialTriggerDescribedContext = React.createContext<string | undefined>(undefined);

/** What a trigger says it opens, as aria-haspopup writes it: Radix's trigger of a menu and of a sub-menu say "menu", its trigger of a popover "dialog". */
export type SpatialHaspopup = "menu" | "dialog";

/**
 * A list that mounts only the rows its window shows (SpatialList), as the keyboard needs to know it. Which row
 * the keyboard is on is the list's to keep: a step may start from a row whose control has gone.
 */
export type SpatialListEntry = {
  id: string;
  /** The row the keyboard goes to from the one it is on; null when it stays on it. */
  step: (step: SpatialListStep, wrap: boolean) => number | null;
  /** Mounts the row, shows it in its window and brings the focus to the first control in it. */
  goTo: (row: number) => void;
};

/**
 * What the DOM mirror shows for one 3D control. \`layer\` names the floating layer (SpatialLayer) the control sits
 * in, when it sits in one: the mirror draws it inside that layer's own node, so a screen reader reads a dialog's
 * buttons as the dialog's.
 */
export type SpatialMirrorItem = (
  | {
      id: string;
      kind: "button";
      label: string;
      /** Whether the thing the button opens is open now (an accordion trigger, a disclosure): aria-expanded. */
      expanded?: boolean;
      /** What the button opens, when it is the trigger of a layer of its own (a menu, a popover): aria-haspopup. */
      haspopup?: SpatialHaspopup;
      /** The DOM id of the layer it opens, while that layer is open: aria-controls (mirror-state.ts, mirrorLayerDom). */
      controls?: string;
      /** The DOM ids of the nodes that describe it, while a tooltip of it is open: aria-describedby. */
      describedby?: string;
      /** The page the user is on, in a pager or at the end of a breadcrumb trail: aria-current="page". */
      current?: boolean;
      disabled?: boolean;
      pending?: boolean;
      onActivate: () => void;
      onFocusChange?: (focused: boolean) => void;
      list?: SpatialListRow;
    }
  | {
      id: string;
      /** A control that opens a listbox of its own (SpatialSelect): the 2D trigger reads role="combobox". */
      kind: "combobox";
      label: string;
      /** Whether the listbox is open (aria-expanded). */
      expanded?: boolean;
      disabled?: boolean;
      pending?: boolean;
      onActivate: () => void;
      onFocusChange?: (focused: boolean) => void;
      list?: SpatialListRow;
    }
  | {
      id: string;
      kind: "gauge";
      label: string;
      value: number;
      min: number;
      max: number;
      unit?: string;
    }
  | {
      id: string;
      /** A progress bar (SpatialProgress): how far a value has got, read only; nothing can focus it or change it by key. */
      kind: "progress";
      label: string;
      /** The value brought into its range, or nothing while the bar is pending (an indeterminate bar has none). */
      value: number | null;
      min: number;
      max: number;
      pending?: boolean;
      invalid?: boolean;
    }
  | {
      id: string;
      kind: "panel";
      label: string;
      onClose?: () => void;
    }
  | {
      id: string;
      /** A picture the scene shows, that takes no pointer and no key: the 2D component draws it role="img". */
      kind: "image";
      label: string;
    }
  | {
      id: string;
      /** A control that is on or off: a checkbox, a switch, a radio, or the pressed state of a toggle. A tab is the chosen one of its list. */
      kind: "checkbox" | "switch" | "radio" | "toggle" | "tab";
      label: string;
      checked: boolean;
      /** The group the option belongs to, when it is one of a radio group or a toggle group. */
      group?: string;
      disabled?: boolean;
      pending?: boolean;
      onActivate: () => void;
      onFocusChange?: (focused: boolean) => void;
      list?: SpatialListRow;
    }
  | {
      /** An item of a floating layer's own: one row of a menu, a checkbox or radio row of it, one option of a listbox. */
      id: string;
      kind: "menuitem" | "menuitemcheckbox" | "menuitemradio" | "option";
      label: string;
      /** Whether a checkbox or radio row of a menu is marked (aria-checked), or an option of a listbox is the chosen one (aria-selected). */
      checked?: boolean;
      /** A row that opens a board of its own (a sub-menu): whether that board is open, and what it opens, as Radix's sub-trigger writes them. */
      expanded?: boolean;
      haspopup?: SpatialHaspopup;
      /** The set the item belongs to, when the component groups its items (a listbox reads as one set). */
      group?: string;
      disabled?: boolean;
      pending?: boolean;
      onActivate: () => void;
      onFocusChange?: (focused: boolean) => void;
      list?: SpatialListRow;
    }
  | {
      id: string;
      /** Options that belong together, read as one set: a radio group, the segments of a toggle group, the tabs of a tab list, the options of a listbox. */
      kind: "group";
      role: SpatialGroupRole;
      label: string;
      disabled?: boolean;
      /** The group this one is held by, when it is inside one (a list item in a list, a timer's button in the timer). */
      group?: string;
    }
  | {
      id: string;
      /** A statement of a component that is no control (a wallet's amount, a timer, a picture the 2D element draws role="img"), drawn in its 2D role inside the group that names it. */
      kind: "note";
      role: MirrorNoteRole;
      label: string;
      /** What it reads, when that is not its name. */
      text?: string;
      group?: string;
    }
  | {
      /** A floating layer: its node holds the nodes of the controls inside it. */
      id: string;
      kind: "layer";
      role: SpatialLayerRole;
      label: string;
      /** Whether the rest of the page is out of reach while the layer is open (a dialog, a sheet). */
      modal?: boolean;
      onClose?: () => void;
      /** Whether the focus comes into the layer when it opens. A tooltip cannot take it; everything else can. */
      autoFocus?: boolean;
    }
  | {
      id: string;
      /** A field you write in (SpatialField): a real <input>, or a <textarea> when it has several lines, in the mirror. */
      kind: "textbox";
      label: string;
      value: string;
      multiline?: boolean;
      /** Hides what is written behind bullets, as type="password" does. */
      masked?: boolean;
      placeholder?: string;
      disabled?: boolean;
      readOnly?: boolean;
      invalid?: boolean;
      required?: boolean;
      maxLength?: number;
      /** Gives the value of the field as the user edits it. */
      onChange: (value: string) => void;
      /** Says where the caret and the selection stand, whenever they move. */
      onSelection: (caret: SpatialCaret) => void;
      /** Reads the keys of the field: a field that wraps moves its caret by its own lines with Up, Down, Home and End. */
      onKeyDown?: (event: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
      onFocusChange?: (focused: boolean) => void;
      /** What the scene asks of the DOM field: to put its caret, or its selection, somewhere. The field writes it; the scene reads it. */
      handle: SpatialFieldHandle;
    }
  | {
      id: string;
      /** A slider thumb: a value between its ends, moved by the arrow keys and its pages. */
      kind: "slider";
      label: string;
      value: number;
      min: number;
      max: number;
      disabled?: boolean;
      pending?: boolean;
      onKey: (key: SpatialSliderKey, shift: boolean) => void;
      onFocusChange?: (focused: boolean) => void;
    }
  | {
      id: string;
      /** A chart plot (SpatialTimeSeriesChart): read as its 2D role="img" is, and scrubbed by its arrow keys. */
      kind: "chart";
      label: string;
      /** The time the scrubber stands on, as the chart formats it; null while it is away. */
      value: string | null;
      pending?: boolean;
      invalid?: boolean;
      onKey: (key: "left" | "right" | "escape") => void;
      onFocusChange?: (focused: boolean) => void;
    }
  | {
      id: string;
      /** A status indicator (SpatialStatusIndicator): a live status, read only; nothing can focus it or change it by key. */
      kind: "status";
      label: string;
      /** The lamp alone (.gz-status--dot), which carries its name as an aria-label. */
      dot?: boolean;
    }
  | {
      id: string;
      /** An alert (SpatialAlert): the inline notice, read as the 2D role="alert" is, the moment it appears. */
      kind: "alert";
      label: string;
      /** The line under the title (.gz-alert__description), read with it. */
      description?: string;
    }
) & { layer?: string };

/** What the scene can ask of the DOM field of a text entry: to put its caret at \`start\`, or its selection from \`start\` to \`end\`. Null while the field is not drawn. */
export type SpatialFieldHandle = {
  select: ((start: number, end?: number, direction?: SpatialCaret["direction"]) => void) | null;
};

/** The sets of options a control can belong to, as the roles the DOM mirror gives them. */
/** A group of the mirror. "navigation" is a landmark (a pager, a breadcrumb trail): drawn as <nav aria-label>, as the 2D one is. */
export type SpatialGroupRole = "radiogroup" | "group" | "tablist" | "listbox" | "grid" | "list" | "listitem" | "region" | "timer" | "navigation";

/**
 * What a pointer does over a control, told to what sits around it: a window that scrolls (SpatialScroller) is
 * dragged from one of the rows in it as it is from its empty part. The point is where the ray is, in world
 * coordinates, and the object is what took the event; "cancel" is the pointer being taken back.
 */
export type SpatialPointerReport =
  | { type: "down"; pointerId: number; point: { x: number; y: number; z: number } | null; object: object | null; onCanvas: boolean }
  | { type: "move"; pointerId: number; point: { x: number; y: number; z: number } | null; object: object | null; onCanvas: boolean }
  | { type: "up"; pointerId: number }
  | { type: "cancel"; pointerId: number };

/**
 * Whether a pointer event comes from a pointer on the page, which the canvas can hold on to for as long as it is
 * down, and not from the ray of a controller: only a pointer on the page can be captured by an element.
 */
export function pointerOnCanvas(event: { nativeEvent?: unknown }): boolean {
  return typeof (event.nativeEvent as { setPointerCapture?: unknown } | undefined)?.setPointerCapture === "function";
}

export type SpatialContextValue = {
  mode: SpatialInputMode;
  setMode: (mode: SpatialInputMode) => void;
  arPlacement: ArPlacementState;
  dispatchAr: (event: ArPlacementEvent) => void;
  /** Says whether a control is being dragged (the thumb of a slider), and so the camera is not to orbit meanwhile. */
  setDraggingControl: (dragging: boolean) => void;
  /**
   * Says the pointer holds something that is not the camera's to drag — the thumb of a scrollbar, the content of a
   * window — and lets it go. A press on a control holds the same by itself (holdPress), and each is let go by
   * the release of the same pointer.
   */
  holdNavigation: (pointerId: number) => void;
  releaseNavigation: (pointerId: number) => void;
  /**
   * Whether the camera is not to orbit: a control is being dragged, or the pointer — asked of one — holds
   * something that is not the camera's to drag. Read as it is, on the frame: what holds the camera still is told
   * as the pointer goes down, and a render that came after would be a frame late for it.
   */
  navigationHeld: (pointerId?: number) => boolean;
  registerMirror: (item: SpatialMirrorItem) => void;
  unregisterMirror: (id: string) => void;
  mirrors: readonly SpatialMirrorItem[];
  /** Puts the keyboard focus on the DOM mirror of a control, as a pointer highlight does: the two read as one highlight. Says whether the control was drawn to take it. */
  focusMirror: (id: string) => boolean;
  /** Tells every open floating layer that a 3D control was pressed: the layers that control sits in, outermost first, and the control's id, so a layer can tell its own trigger from the rest. */
  reportPress: (layers: readonly string[], id: string) => void;
  /** Listens to what reportPress tells. Returns what stops listening. */
  subscribePress: (listener: (layers: readonly string[], id: string) => void) => () => void;
  /** Tells what listens what a pointer is doing over a control. */
  reportPointer: (event: SpatialPointerReport) => void;
  /** Listens to what reportPointer tells. Returns what stops listening. */
  subscribePointer: (listener: (event: SpatialPointerReport) => void) => () => void;
  /**
   * Says a pointer holds a control down, with what ends that press as a cancelled one, and with the axis the
   * control is dragged along when it is a thing that is dragged (the thumb of a slider). It is let go when the
   * pointer goes up.
   */
  holdPress: (pointerId: number, cancel: () => void, draggedAlong?: "x" | "y") => void;
  releasePress: (pointerId: number) => void;
  /** The axis the control a pointer holds is dragged along, when it is a thing that is dragged. */
  pressDraggedAlong: (pointerId: number) => "x" | "y" | null;
  /** Ends the press a pointer holds as a cancelled one: a drag that began on a control was not a press on it. */
  cancelPress: (pointerId: number) => void;
  /** Says the keyboard focus came to a control, for a window that has to scroll to show it. */
  reportFocus: (id: string) => void;
  /** Listens to what reportFocus tells. Returns what stops listening. */
  subscribeFocus: (listener: (id: string) => void) => () => void;
  /** Says the scene has a list that mounts only the rows its window shows. Returns what takes it back. */
  registerList: (list: SpatialListEntry) => () => void;
  /**
   * Takes the keyboard a step through the rows of such a list, from the row it is on: one row on, or to the
   * first or the last. Says so when it did. It does not when there is no such list, or when the row it would go
   * to is the one it is on.
   */
  stepList: (list: string, step: SpatialListStep, wrap: boolean) => boolean;
  /** Says a control of a row of a list is there, for the keyboard that is going to that row. */
  rowControl: (list: string, row: number, control: string) => void;
  /** Listens to what rowControl tells. Returns what stops listening. */
  subscribeRowControls: (listener: (list: string, row: number, control: string) => void) => () => void;
  announce: (text: string) => void;
  announcement: string;
};

const SpatialContext = React.createContext<SpatialContextValue | null>(null);
const SpatialMirrorContext = React.createContext<{
  mirrors: readonly SpatialMirrorItem[];
  announcement: string;
}>({ mirrors: [], announcement: "" });

/**
 * The id of the floating layer (SpatialLayer) a control sits in. A control reads it and gives it to its mirror
 * item as \`layer\`, so the mirror draws the control inside the layer's own node.
 */
export const SpatialLayerMirrorContext = React.createContext<string | null>(null);

/** Every floating layer a control sits in, outermost first: what a layer reads to know whether a press was inside it. */
export const SpatialLayerStackContext = React.createContext<readonly string[]>([]);

export type SpatialProviderProps = {
  mode?: SpatialInputMode;
  defaultMode?: SpatialInputMode;
  onModeChange?: (mode: SpatialInputMode) => void;
  initialArPosition?: [number, number, number];
  /** Override surface material ("plastic" | "glass" | "paper") for all spatial controls inside this provider. */
  material?: GoozzSpatialMaterial;
  /**
   * How many metres one design px spans inside this provider. 1 (the default) makes a 48 px control 0.18 m
   * tall, sized for a hand in VR; a smaller value packs more kit-sized content into the same space.
   */
  scale?: number;
  children: React.ReactNode;
};

/** Shared state provider uniting Desktop 3D, VR controller ray, AR placement, Liquid Glass scope and DOM/keyboard a11y mirrors. */
function SpatialProvider({
  mode: controlledMode,
  defaultMode = "desktop",
  onModeChange,
  initialArPosition = [0, 0, 0],
  material,
  scale = 1,
  children,
}: SpatialProviderProps) {
  const [innerMode, setInnerMode] = React.useState<SpatialInputMode>(defaultMode);
  const mode = controlledMode ?? innerMode;
  const [arPlacement, dispatchAr] = React.useReducer(reduceArPlacement, initialArPosition, createArPlacementState);
  const [mirrors, setMirrors] = React.useState<SpatialMirrorItem[]>([]);
  const [announcement, setAnnouncement] = React.useState("");
  const hostRef = React.useRef<HTMLSpanElement | null>(null);
  const [scopedMaterial, setScopedMaterial] = React.useState<GoozzSpatialMaterial | undefined>(material);

  React.useEffect(() => {
    if (material !== undefined) {
      setScopedMaterial(material);
      return;
    }
    if (typeof document === "undefined") return;
    const syncScoped = () => {
      const ancestor = hostRef.current?.closest?.("[data-material]");
      if (ancestor && ancestor !== document.documentElement) {
        const attr = ancestor.getAttribute("data-material");
        setScopedMaterial(attr === "glass" ? "glass" : attr === "paper" ? "paper" : attr === "plastic" ? "plastic" : undefined);
      } else {
        setScopedMaterial(undefined);
      }
    };
    syncScoped();
    const ancestor = hostRef.current?.closest?.("[data-material]");
    if (!ancestor || ancestor === document.documentElement) return;
    const obs = new MutationObserver(syncScoped);
    obs.observe(ancestor, { attributes: true, attributeFilter: ["data-material"] });
    return () => obs.disconnect();
  }, [material]);

  const setMode = React.useCallback(
    (next: SpatialInputMode) => {
      if (controlledMode === undefined) setInnerMode(next);
      onModeChange?.(next);
      if (next === "ar") dispatchAr({ type: "startPreview" });
      else dispatchAr({ type: "reset" });
    },
    [controlledMode, onModeChange],
  );

  const registerMirror = React.useCallback((item: SpatialMirrorItem) => {
    setMirrors((prev) => {
      const idx = prev.findIndex((x) => x.id === item.id);
      if (idx === -1) return [...prev, item];
      const next = [...prev];
      next[idx] = item;
      return next;
    });
  }, []);

  const unregisterMirror = React.useCallback((id: string) => {
    setMirrors((prev) => (prev.some((x) => x.id === id) ? prev.filter((x) => x.id !== id) : prev));
  }, []);

  const mirrorsRef = React.useRef<readonly SpatialMirrorItem[]>(mirrors);
  mirrorsRef.current = mirrors;
  const announcementRef = React.useRef(announcement);
  announcementRef.current = announcement;
  /** The control the focus was asked of before the mirror had drawn it. */
  const pendingFocus = React.useRef<string | null>(null);

  // The keyboard focus follows a pointer highlight, and presses reach the open layers, without a render: both
  // are read from these on the frame they happen.
  const pressListeners = React.useRef(new Set<(layers: readonly string[], id: string) => void>());
  const reportPress = React.useCallback((layers: readonly string[], id: string) => {
    for (const listener of pressListeners.current) listener(layers, id);
  }, []);
  const subscribePress = React.useCallback((listener: (layers: readonly string[], id: string) => void) => {
    pressListeners.current.add(listener);
    return () => {
      pressListeners.current.delete(listener);
    };
  }, []);
  const pointerListeners = React.useRef(new Set<(event: SpatialPointerReport) => void>());
  const reportPointer = React.useCallback((event: SpatialPointerReport) => {
    for (const listener of pointerListeners.current) listener(event);
  }, []);
  const subscribePointer = React.useCallback((listener: (event: SpatialPointerReport) => void) => {
    pointerListeners.current.add(listener);
    return () => {
      pointerListeners.current.delete(listener);
    };
  }, []);
  // What each pointer holds down: how to end its press as a cancelled one, and the axis it is dragged along when it is a thing that is dragged.
  const held = React.useRef(new Map<number, { cancel: () => void; draggedAlong?: "x" | "y" }>());
  const holdPress = React.useCallback((pointerId: number, cancel: () => void, draggedAlong?: "x" | "y") => {
    held.current.set(pointerId, { cancel, draggedAlong });
  }, []);
  const releasePress = React.useCallback((pointerId: number) => {
    held.current.delete(pointerId);
  }, []);
  const pressDraggedAlong = React.useCallback((pointerId: number) => held.current.get(pointerId)?.draggedAlong ?? null, []);
  const cancelPress = React.useCallback((pointerId: number) => {
    const press = held.current.get(pointerId);
    held.current.delete(pointerId);
    press?.cancel();
  }, []);
  // What keeps the camera still, read as it is on the frame and never through a render: a control being dragged
  // (the thumb of a slider), the pointers that hold what is not the camera's to drag, and the presses, which hold
  // it by themselves.
  const draggingControl = React.useRef(false);
  const heldFromCamera = React.useRef(new Set<number>());
  const setDraggingControl = React.useCallback((dragging: boolean) => {
    draggingControl.current = dragging;
  }, []);
  const holdNavigation = React.useCallback((pointerId: number) => {
    heldFromCamera.current.add(pointerId);
  }, []);
  const releaseNavigation = React.useCallback((pointerId: number) => {
    heldFromCamera.current.delete(pointerId);
  }, []);
  const navigationHeld = React.useCallback(
    (pointerId?: number) => draggingControl.current || (pointerId === undefined ? heldFromCamera.current.size > 0 : heldFromCamera.current.has(pointerId) || held.current.has(pointerId)),
    [],
  );
  const focusListeners = React.useRef(new Set<(id: string) => void>());
  const reportFocus = React.useCallback((id: string) => {
    for (const listener of focusListeners.current) listener(id);
  }, []);
  const subscribeFocus = React.useCallback((listener: (id: string) => void) => {
    focusListeners.current.add(listener);
    return () => {
      focusListeners.current.delete(listener);
    };
  }, []);
  const focusMirror = React.useCallback((id: string) => {
    if (typeof document === "undefined") return false;
    // A new request ends the one before it.
    pendingFocus.current = null;
    const node = document.querySelector<HTMLElement>(\`[data-spatial-mirror="\${CSS.escape(id)}"]\`);
    if (node) {
      // The mirror is out of sight: the scene shows where the focus is, and the page does not jump to it.
      node.focus({ preventScroll: true });
      return true;
    }
    // Not drawn yet: a control that has just registered is drawn by the mirror's next render.
    pendingFocus.current = id;
    return false;
  }, []);

  // The focus that was asked of a control not drawn yet comes to it as soon as the mirror has drawn it, unless
  // it went elsewhere in the meantime.
  React.useEffect(() => {
    const id = pendingFocus.current;
    if (id === null || !mirrors.some((item) => item.id === id)) return;
    pendingFocus.current = null;
    focusMirror(id);
  }, [mirrors, focusMirror]);
  React.useEffect(() => {
    if (typeof document === "undefined") return;
    const went = (event: FocusEvent) => {
      if (pendingFocus.current !== null && (event.target as HTMLElement | null)?.dataset?.spatialMirror !== pendingFocus.current) pendingFocus.current = null;
    };
    document.addEventListener("focusin", went);
    return () => document.removeEventListener("focusin", went);
  }, []);

  // The lists that mount only the rows their window shows, for the keyboard: read on the key they are asked of.
  const lists = React.useRef(new Map<string, SpatialListEntry>());
  const registerList = React.useCallback((list: SpatialListEntry) => {
    lists.current.set(list.id, list);
    return () => {
      if (lists.current.get(list.id) === list) lists.current.delete(list.id);
    };
  }, []);
  const stepList = React.useCallback((id: string, step: SpatialListStep, wrap: boolean) => {
    const list = lists.current.get(id);
    if (!list) return false;
    const row = list.step(step, wrap);
    if (row === null) return false;
    list.goTo(row);
    return true;
  }, []);
  const rowListeners = React.useRef(new Set<(list: string, row: number, control: string) => void>());
  const rowControl = React.useCallback((list: string, row: number, control: string) => {
    for (const listener of rowListeners.current) listener(list, row, control);
  }, []);
  const subscribeRowControls = React.useCallback((listener: (list: string, row: number, control: string) => void) => {
    rowListeners.current.add(listener);
    return () => {
      rowListeners.current.delete(listener);
    };
  }, []);

  // Keep core spatial context decoupled from mirror list churn so registering 3D controls
  // never triggers a re-render cascade across the R3F tree.
  const value = React.useMemo<SpatialContextValue>(
    () => ({
      mode,
      setMode,
      arPlacement,
      dispatchAr,
      setDraggingControl,
      holdNavigation,
      releaseNavigation,
      navigationHeld,
      registerMirror,
      unregisterMirror,
      get mirrors() {
        return mirrorsRef.current;
      },
      focusMirror,
      reportPress,
      subscribePress,
      reportPointer,
      subscribePointer,
      holdPress,
      releasePress,
      pressDraggedAlong,
      cancelPress,
      reportFocus,
      subscribeFocus,
      registerList,
      stepList,
      rowControl,
      subscribeRowControls,
      announce: setAnnouncement,
      get announcement() {
        return announcementRef.current;
      },
    }),
    [mode, setMode, arPlacement, registerMirror, unregisterMirror, focusMirror, reportPress, subscribePress, reportPointer, subscribePointer, holdPress, releasePress, pressDraggedAlong, cancelPress, reportFocus, subscribeFocus, registerList, stepList, rowControl, subscribeRowControls],
  );

  const mirrorValue = React.useMemo(() => ({ mirrors, announcement }), [mirrors, announcement]);

  const effectiveMaterial = material ?? scopedMaterial;

  return (
    <SpatialMaterialContext.Provider value={effectiveMaterial}>
      <SpatialScaleContext.Provider value={scale}>
        <SpatialContext.Provider value={value}>
          <SpatialMirrorContext.Provider value={mirrorValue}>
            <span ref={hostRef} style={{ display: "contents" }}>
              {children}
            </span>
          </SpatialMirrorContext.Provider>
        </SpatialContext.Provider>
      </SpatialScaleContext.Provider>
    </SpatialMaterialContext.Provider>
  );
}

export function useSpatialContext(): SpatialContextValue {
  const ctx = React.useContext(SpatialContext);
  if (!ctx) throw new Error("useSpatialContext must be used inside <SpatialProvider>");
  return ctx;
}

export function useOptionalSpatialContext(): SpatialContextValue | null {
  return React.useContext(SpatialContext);
}

/**
 * What a control is to a screen reader: a button, one of the kit's choice controls, an item of a menu (plain,
 * a checkbox or radio row), an option of a listbox (inside a SpatialLayer), or a tab.
 */
export type SpatialControlRole = Extract<SpatialMirrorItem, { onActivate: () => void }>["kind"];

export type UseSpatialControlOptions = {
  id: string;
  label: string;
  disabled?: boolean;
  pending?: boolean;
  sound?: boolean;
  onPress?: () => void;
  /** The role the DOM mirror gives the control. A button by default. */
  role?: SpatialControlRole;
  /** Whether a checkbox, a switch, a radio or a toggle is on, whether a tab is the chosen one, whether a menu's checkbox or radio row is marked, or whether an option is the chosen one. */
  checked?: boolean;
  /** Whether the thing a button opens is open now — a combobox's listbox, an accordion trigger or a disclosure (aria-expanded). */
  expanded?: boolean;
  /** What the control opens, when it is the trigger of a layer (a menu, a popover) or of a sub-menu: aria-haspopup. */
  haspopup?: SpatialHaspopup;
  /** The DOM id of the layer the control opens, while it is open: aria-controls, as Radix's trigger writes it. */
  controls?: string;
  /** The page the user is on: a pager's page, the page at the end of a breadcrumb trail (aria-current="page"). */
  current?: boolean;
  /** The group the control is an option of (useSpatialGroup). */
  group?: string;
};

/**
 * For a component that wraps one control and opens a layer from it (a popover, a dropdown menu, a dialog, a
 * sheet): the context that says what that control opens and whether it is open now — the mirror's node of the
 * control says it (aria-haspopup, aria-expanded), as Radix's Trigger writes them on the element it stands on —
 * and what to do when the control is activated from the mirror (Enter or Space on its node), as a Radix trigger
 * is told by the click of its own. The control needs to know nothing of what wraps it. It is a context of its
 * own, and no part of SpatialTriggerContext: a tooltip round the same control stands nearer to it and would
 * take what was meant for the board.
 */
export const SpatialTriggerOpensContext = React.createContext<{ haspopup?: SpatialHaspopup; expanded?: boolean; controls?: string; onActivate?: () => void } | null>(null);

/** What a control is doing, as the component that wraps it needs to know it (a tooltip round its trigger). */
export type SpatialTriggerState = {
  id: string;
  /** The pointer rests on the control. */
  hovered: boolean;
  /** The pointer, or the keyboard, holds the control down. */
  pressed: boolean;
  /** The keyboard focus is on the control. */
  focused: boolean;
};

/**
 * Given by a component that wraps one control (a tooltip's trigger, a popover's) to be told what that control
 * is doing, as Radix's Trigger learns it from the element it stands on. useSpatialControl reads it and reports;
 * the control needs to know nothing of what wraps it. What the control is activated from the mirror (Enter or
 * Space on its node) is told through SpatialTriggerOpensContext alone, to the board it opens.
 */
export const SpatialTriggerContext = React.createContext<{ onChange?: (state: SpatialTriggerState) => void } | null>(null);

/**
 * For a component that wraps one control: the context to give the control through SpatialTriggerContext.Provider,
 * and what the control last said it was doing (null until it has said).
 */
export function useSpatialTrigger() {
  const [state, setState] = React.useState<SpatialTriggerState | null>(null);
  const onChange = React.useCallback((next: SpatialTriggerState) => {
    setState((last) => (last && last.id === next.id && last.hovered === next.hovered && last.pressed === next.pressed && last.focused === next.focused ? last : next));
  }, []);
  const context = React.useMemo(() => ({ onChange }), [onChange]);
  return { context, state };
}

/** Unified press / release / cancel hook shared across mouse, touch, VR ray and DOM keyboard mirror. */
export function useSpatialControl({
  id,
  label,
  disabled = false,
  pending = false,
  sound = true,
  onPress,
  role = "button",
  checked = false,
  expanded,
  haspopup,
  controls,
  current,
  group,
}: UseSpatialControlOptions) {
  const spatial = useOptionalSpatialContext();
  const registerMirror = spatial?.registerMirror;
  // What opens the layer this control is the trigger of, when a component that wraps it says so.
  const opens = React.useContext(SpatialTriggerOpensContext);
  const tellActivated = opens?.onActivate;
  // The tooltip round this control, while it is open, names the node of its tag (SpatialTriggerDescribedContext).
  const described = React.useContext(SpatialTriggerDescribedContext);
  // The set the component around this control is, when it says so: the control is read inside that group.
  const scope = React.useContext(SpatialGroupContext);
  const unregisterMirror = spatial?.unregisterMirror;
  const setDraggingControl = spatial?.setDraggingControl;
  const holdPress = spatial?.holdPress;
  const releasePress = spatial?.releasePress;
  const voice = useSpatialPointerVoice(id);
  const layer = React.useContext(SpatialLayerMirrorContext) ?? undefined;
  // The list the control is a row of, when it is one (SpatialList): the mirror says where the row stands in its set.
  const row = React.useContext(SpatialListRowContext);
  const rowControl = spatial?.rowControl;
  const sfx = useOptionalGoozzSound();
  const playSfx = sfx?.play;
  // What wraps this one control (a tooltip) is told what it is doing, as Radix's Trigger is told by its element.
  const tellTrigger = React.useContext(SpatialTriggerContext)?.onChange;
  const [state, setState] = React.useState<SpatialControlState>(() => createSpatialControlState(disabled, pending));
  const stateRef = React.useRef(state);
  stateRef.current = state;
  const onPressRef = React.useRef(onPress);
  onPressRef.current = onPress;

  const dispatch = React.useCallback(
    (event: SpatialControlEvent) => {
      const { state: next, action } = reduceSpatialControl(stateRef.current, event);
      stateRef.current = next;
      setState(next);
      if (action === "press") {
        setDraggingControl?.(true);
        if (sound) playSfx?.("press");
      } else if (action === "activate") {
        setDraggingControl?.(false);
        if (sound) playSfx?.("release");
        onPressRef.current?.();
      } else if (action === "cancel") {
        setDraggingControl?.(false);
      }
    },
    [playSfx, sound, setDraggingControl],
  );

  React.useEffect(() => {
    dispatch({ type: "sync", disabled, pending });
  }, [disabled, pending, dispatch]);

  // Registered once, and updated in place: a control that changes state keeps its place in the tab order.
  React.useEffect(() => () => unregisterMirror?.(id), [id, unregisterMirror]);

  React.useEffect(() => {
    if (!registerMirror) return;
    // The role decides which kind of mirror item this is; every kind takes the same presses and the same focus.
    registerMirror({
      id,
      kind: role,
      label,
      checked,
      expanded: expanded ?? opens?.expanded,
      haspopup: haspopup ?? opens?.haspopup,
      controls: controls ?? opens?.controls,
      describedby: described,
      current,
      group: group ?? scope?.id,
      disabled,
      pending,
      layer,
      onActivate: () => {
        if (sound) playSfx?.("press");
        dispatch({ type: "keyActivate" });
        // The board this control opens is told it was activated from the mirror, as a Radix trigger is told by its click.
        tellActivated?.();
      },
      onFocusChange: (focused) => dispatch({ type: focused ? "focus" : "blur" }),
      list: row ?? undefined,
    } as SpatialMirrorItem);
    // A list that mounts only some of its rows hears that this control is in one of them.
    if (row) rowControl?.(row.list, row.row, id);
  }, [id, label, role, checked, expanded, haspopup, controls, described, current, opens, scope, group, disabled, pending, sound, playSfx, tellActivated, registerMirror, dispatch, layer, row, rowControl]);

  const pointerHandlers = React.useMemo(
    () => ({
      onPointerOver: (e: { stopPropagation: () => void }) => {
        e.stopPropagation();
        dispatch({ type: "pointerEnter" });
        if (typeof document !== "undefined" && !disabled && !pending) document.body.style.cursor = "pointer";
      },
      onPointerOut: (e: { stopPropagation: () => void; pointerId?: number }) => {
        e.stopPropagation();
        if (stateRef.current.phase === "pressed" && e.pointerId !== undefined) releasePress?.(e.pointerId);
        dispatch({ type: "pointerLeave" });
        if (typeof document !== "undefined") document.body.style.cursor = "";
      },
      onPointerDown: (e: { stopPropagation: () => void; pointerId?: number; point?: { x: number; y: number; z: number }; object?: object; nativeEvent?: unknown }) => {
        e.stopPropagation();
        // An open floating layer hears of the press, and whether it was on anything inside it or on its own trigger;
        // what sits around the control hears of the pointer from here: a window that is dragged from the control,
        // which can end this press as a cancelled one.
        voice.down(e);
        if (e.pointerId !== undefined) holdPress?.(e.pointerId, () => dispatch({ type: "pointerCancel" }));
        dispatch({ type: "pointerDown", pointerId: e.pointerId });
      },
      onPointerMove: (e: { pointerId?: number; point?: { x: number; y: number; z: number }; object?: object; nativeEvent?: unknown }) => voice.move(e),
      onPointerUp: (e: { stopPropagation: () => void; pointerId?: number }) => {
        e.stopPropagation();
        if (e.pointerId !== undefined) {
          releasePress?.(e.pointerId);
          voice.up(e.pointerId);
        }
        dispatch({ type: "pointerUp", pointerId: e.pointerId });
      },
      onPointerCancel: (e: { pointerId?: number }) => {
        if (e.pointerId !== undefined) {
          releasePress?.(e.pointerId);
          voice.cancel(e.pointerId);
        }
        dispatch({ type: "pointerCancel" });
      },
    }),
    [dispatch, disabled, pending, voice, holdPress, releasePress],
  );

  React.useEffect(() => {
    tellTrigger?.({ id, hovered: state.phase === "hovered", pressed: state.phase === "pressed", focused: state.focused });
  }, [tellTrigger, id, state.phase, state.focused]);

  return { state, pointerHandlers, dispatch };
}

/** What a control's pointer handlers are handed about the pointer, as far as what sits around the control is told of it. */
type SpatialPointerTouch = { pointerId?: number; point?: { x: number; y: number; z: number }; object?: object; nativeEvent?: unknown };

/**
 * How a control tells of the pointer to what sits around it, the same for every control: the floating layers
 * that are open (that a control was pressed, and whether inside them), and the windows that scroll, which are
 * dragged from a row of theirs and have to know where the pointer is from the moment it goes down on the row.
 * A control with handlers of its own (a slider's thumb) speaks through it as useSpatialControl does.
 */
export function useSpatialPointerVoice(id: string) {
  const spatial = useOptionalSpatialContext();
  const stack = React.useContext(SpatialLayerStackContext);
  return React.useMemo(
    () => ({
      down: (event: SpatialPointerTouch) => {
        spatial?.reportPress?.(stack, id);
        if (event.pointerId === undefined) return;
        spatial?.reportPointer?.({ type: "down", pointerId: event.pointerId, point: event.point ?? null, object: event.object ?? null, onCanvas: pointerOnCanvas(event) });
      },
      move: (event: SpatialPointerTouch) => {
        if (event.pointerId === undefined) return;
        spatial?.reportPointer?.({ type: "move", pointerId: event.pointerId, point: event.point ?? null, object: event.object ?? null, onCanvas: pointerOnCanvas(event) });
      },
      up: (pointerId: number | undefined) => {
        if (pointerId !== undefined) spatial?.reportPointer?.({ type: "up", pointerId });
      },
      cancel: (pointerId: number | undefined) => {
        if (pointerId !== undefined) spatial?.reportPointer?.({ type: "cancel", pointerId });
      },
    }),
    [spatial, stack, id],
  );
}

export type UseSpatialToggleOptions = {
  id: string;
  /** The accessible name of the control; a checkbox, a switch and a radio show no text of their own. */
  label: string;
  checked: boolean;
  role: "checkbox" | "switch" | "radio" | "toggle";
  disabled?: boolean;
  pending?: boolean;
  sound?: boolean;
  /** Called with the state the control turns to. */
  onChange?: (checked: boolean) => void;
  /** The group the control is an option of, so the DOM mirror reads them together. */
  group?: string;
};

/** A control that is on or off: the press control with a choice role, which turns over when activated. */
export function useSpatialToggle({ id, label, checked, role, group, disabled = false, pending = false, sound = true, onChange }: UseSpatialToggleOptions) {
  const checkedRef = React.useRef(checked);
  checkedRef.current = checked;
  const onChangeRef = React.useRef(onChange);
  onChangeRef.current = onChange;
  return useSpatialControl({
    id,
    label,
    role,
    checked,
    group,
    disabled,
    pending,
    sound,
    onPress: () => onChangeRef.current?.(!checkedRef.current),
  });
}

/**
 * The set the controls inside a component belong to on the mirror, so that each need not hand its group:
 * useSpatialGroup gives the value, and the component stands it around the controls of the set — and those
 * alone (a table's toolbar is no row of it). A control that names its own group keeps it.
 */
export const SpatialGroupContext = React.createContext<{ id: string } | null>(null);

/**
 * A set of options that belong together, as one group in the DOM mirror: a radio group is one tab stop whose
 * arrow keys move inside it, and screen readers read the set under its name. Returns what the component gives
 * the controls of the set through SpatialGroupContext, so that the group holds them.
 */
export function useSpatialGroup(id: string, label: string, role: SpatialGroupRole, disabled = false) {
  const spatial = useOptionalSpatialContext();
  const registerMirror = spatial?.registerMirror;
  const unregisterMirror = spatial?.unregisterMirror;
  const layer = React.useContext(SpatialLayerMirrorContext) ?? undefined;
  // A group made inside another is held by it (a list item in a list).
  const parent = React.useContext(SpatialGroupContext)?.id;
  React.useEffect(() => () => unregisterMirror?.(id), [id, unregisterMirror]);
  React.useEffect(() => {
    registerMirror?.({ id, kind: "group", role, label, disabled, layer, group: parent });
  }, [id, role, label, disabled, layer, parent, registerMirror]);
  return React.useMemo(() => ({ id }), [id]);
}

/**
 * A statement of a component that is no control, as one node of the mirror inside the group it stands in: an amount
 * (role status), a countdown (timer), a picture (img), the item of a list (listitem). Nothing can focus it. Pass
 * \`text\` when what it reads is not its name; the node is gone when the component is.
 */
export function useSpatialNote(id: string, role: MirrorNoteRole, label: string, text?: string) {
  const spatial = useOptionalSpatialContext();
  const registerMirror = spatial?.registerMirror;
  const unregisterMirror = spatial?.unregisterMirror;
  const layer = React.useContext(SpatialLayerMirrorContext) ?? undefined;
  const group = React.useContext(SpatialGroupContext)?.id;
  React.useEffect(() => () => unregisterMirror?.(id), [id, unregisterMirror]);
  React.useEffect(() => {
    registerMirror?.({ id, kind: "note", role, label, text, group, layer } as SpatialMirrorItem);
  }, [id, role, label, text, group, layer, registerMirror]);
}

export type UseSpatialSliderOptions = {
  id: string;
  /** The accessible name of the slider; it shows no text of its own. */
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  disabled?: boolean;
  pending?: boolean;
  sound?: boolean;
  /** Called with the value the thumb is put on, by a drag or by a key. */
  onChange: (value: number) => void;
};

/** The shortest time between two of the kit's ticks while a slider moves (.gz-slider: 45ms). */
const SLIDER_TICK_MS = 45;

/** The key of a slider on a keyboard, as Radix Slider reads it: arrows step, Page keys step ten, Home and End go to the ends. */
function sliderKey(event: { key: string }): SpatialSliderKey | null {
  switch (event.key) {
    case "ArrowLeft":
    case "ArrowDown":
      return "decrement";
    case "ArrowRight":
    case "ArrowUp":
      return "increment";
    case "PageDown":
      return "pageDown";
    case "PageUp":
      return "pageUp";
    case "Home":
      return "min";
    case "End":
      return "max";
    default:
      return null;
  }
}

/**
 * A slider thumb: it is a role="slider" in the DOM mirror (arrow keys, Page Up and Down, Home and End), it knows
 * which pointer holds it, and it tells the scene while it is dragged so that nothing else is orbited meanwhile.
 */
export function useSpatialSlider({ id, label, value, min, max, step, disabled = false, pending = false, sound = true, onChange }: UseSpatialSliderOptions) {
  const spatial = useOptionalSpatialContext();
  const registerMirror = spatial?.registerMirror;
  const unregisterMirror = spatial?.unregisterMirror;
  const setDraggingControl = spatial?.setDraggingControl;
  const layer = React.useContext(SpatialLayerMirrorContext) ?? undefined;
  const sfx = useOptionalGoozzSound();
  const playSfx = sfx?.play;
  const [drag, dispatch] = React.useReducer(reduceSpatialSliderDrag, { dragging: false, pointerId: null });
  const [focused, setFocused] = React.useState(false);
  const valueRef = React.useRef(value);
  valueRef.current = value;
  const onChangeRef = React.useRef(onChange);
  onChangeRef.current = onChange;
  const lastTick = React.useRef(0);

  // The thumb lands on a value once: dragging across the same step again changes nothing and says nothing.
  const put = React.useCallback(
    (next: number) => {
      if (next === valueRef.current) return;
      onChangeRef.current(next);
      if (!sound) return;
      const now = Date.now();
      if (now - lastTick.current <= SLIDER_TICK_MS) return;
      lastTick.current = now;
      playSfx?.("tick");
    },
    [playSfx, sound],
  );

  // A slider that is blocked while its thumb is held lets go of it.
  const blocked = disabled || pending;
  React.useEffect(() => {
    if (blocked && drag.dragging) dispatch({ type: "cancel" });
  }, [blocked, drag.dragging]);

  React.useEffect(() => {
    setDraggingControl?.(drag.dragging);
  }, [drag.dragging, setDraggingControl]);

  // Registered once, and updated in place: the thumb keeps its place in the tab order as it moves.
  React.useEffect(() => () => unregisterMirror?.(id), [id, unregisterMirror]);

  React.useEffect(() => {
    if (!registerMirror) return;
    registerMirror({
      id,
      kind: "slider",
      label,
      value,
      min,
      max,
      disabled,
      pending,
      onKey: (key, shift) => put(sliderStepped(valueRef.current, key, min, max, step, shift)),
      onFocusChange: (on) => setFocused(on && !disabled),
      layer,
    });
  }, [id, label, value, min, max, step, disabled, pending, registerMirror, put, layer]);

  return { drag, focused, put, dispatch };
}

/** A control the mirror draws as a button with the role it is named after. */
/** A control of the mirror that is activated: what it opens and whether it is open ride along (aria-haspopup, aria-expanded). */
type MirrorPress = Extract<SpatialMirrorItem, { onActivate: () => void }> & { haspopup?: SpatialHaspopup; expanded?: boolean; describedby?: string };

/** A choice control that is one of a set (useSpatialGroup): the mirror draws it inside the set's node. */
type MirrorOption = Extract<MirrorPress, { group?: string }>;


/** Whether a focus came from the keyboard (:focus-visible), never from a pointer click. */
function focusIsKeyboard(event: React.FocusEvent<HTMLElement>): boolean {
  return typeof event.currentTarget.matches === "function" ? event.currentTarget.matches(":focus-visible") : true;
}

/** The controls inside a node that take the focus, in the order the page reads them. buttons, fields and anything with a tab index. */
function focusable(node: HTMLElement): HTMLElement[] {
  return [...node.querySelectorAll<HTMLElement>("button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex='0']")];
}

/** Whether a key was typed in a field of the mirror: its keys are its own, and only Escape is the layer's. */
function typedInField(target: EventTarget | null): boolean {
  return typeof HTMLElement !== "undefined" && target instanceof HTMLElement && (target.tagName === "INPUT" || target.tagName === "TEXTAREA");
}

/** The id of the mirror node that has the focus, if one has. */
function focusedId(): string | undefined {
  return document.activeElement?.closest("[data-spatial-mirror]")?.getAttribute("data-spatial-mirror") ?? undefined;
}

type LayerItem = Extract<SpatialMirrorItem, { kind: "layer" }>;

/**
 * The keys of the 2D menu's typeahead, as Radix plays it: a printable key, with no modifier, is appended to the
 * search (menu-state.ts), which is forgotten MENU_TYPEAHEAD_RESET_MS after the last key, and the focus goes to
 * the next row whose name starts with it, past the row it is on. A space keeps its own work while nothing has
 * been typed yet: the key of a mirror button. The arrows, Home and End are handled before this runs.
 */
function typeaheadMenu(event: React.KeyboardEvent, search: { current: { word: string; timer: number | null } }, items: HTMLElement[], at: number): void {
  const key = event.key;
  if (key.length !== 1 || key === " " || event.ctrlKey || event.altKey || event.metaKey) return;
  const words = items.map((node) => (node.textContent ?? "").trim());
  const current = at >= 0 ? words[at] : null;
  const word = menuTypeaheadSearch(search.current.word, key);
  search.current.word = word;
  if (search.current.timer !== null) window.clearTimeout(search.current.timer);
  search.current.timer = window.setTimeout(() => {
    search.current.word = "";
  }, MENU_TYPEAHEAD_RESET_MS);
  const found = menuNextMatch(words, word, current);
  if (!found) return;
  items[words.indexOf(found)]?.focus();
}

/** Whether the arrows of a role step down and up (a menu, a listbox) or along (a tab list). */
const stepsVertically = (role: SpatialGroupRole | SpatialLayerRole) => !["tablist", "grid", "group", "dialog", "list", "listitem", "region", "timer", "navigation"].includes(role);

/** The step a key asks for through the rows of a list: down, or along too where \`sideways\` steps (a tab list, a listbox); Home and End to the first and the last. */
function listStepOf(key: string, sideways: boolean): SpatialListStep | 0 {
  return key === "ArrowDown" || (sideways && key === "ArrowRight")
    ? 1
    : key === "ArrowUp" || (sideways && key === "ArrowLeft")
      ? -1
      : key === "Home"
        ? "first"
        : key === "End"
          ? "last"
          : 0;
}

/**
 * Takes the keyboard a step through a list that mounts only the rows its window shows, when the focus is on a
 * row of one: from that row, around the ends when \`wrap\`, to the row the step asks for, which the list mounts
 * and brings the focus to. Says so when it did; the rows a window shows are otherwise walked as any set is.
 */
function stepList(spatial: SpatialContextValue | null, key: string, sideways: boolean, wrap: boolean): boolean {
  const step = listStepOf(key, sideways);
  if (!step || !spatial) return false;
  const row = spatial.mirrors.filter((item) => item.id === focusedId()).map(rowOf)[0];
  return row ? spatial.stepList(row.list, step, wrap) : false;
}

/**
 * The node of a floating layer in the mirror. When the layer opens the focus comes into it, as it does into a
 * Radix overlay (the 2D dialog focuses its own content, so nothing is selected by surprise), and when the layer
 * closes it goes back to what had it before. A modal layer keeps the focus inside while it is open. Escape closes
 * what can be closed, and the keys of a menu and a listbox walk their items.
 */
function LayerNode({ item, children, intent }: { item: LayerItem; children?: React.ReactNode; intent: React.MutableRefObject<"first" | "last" | null> }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const close = React.useRef(item.onClose);
  close.current = item.onClose;
  const spatial = React.useContext(SpatialContext);
  // The 2D menu's typeahead: what has been typed since the last key, and the timer that forgets it.
  const typeahead = React.useRef<{ word: string; timer: number | null }>({ word: "", timer: null });
  React.useEffect(
    () => () => {
      if (typeahead.current.timer !== null) window.clearTimeout(typeahead.current.timer);
    },
    [],
  );

  // What had the focus before the layer took it, and whether this effect is what put the focus in the node:
  // React runs an effect twice on its mount in development (StrictMode), and the second run finds the node
  // holding the focus the first one gave it.
  const hadFocus = React.useRef<HTMLElement | null>(null);
  const mine = React.useRef(false);

  React.useEffect(() => {
    const node = ref.current;
    // A tooltip is read, not entered.
    if (!node || item.role === "tooltip") return;
    if (node.contains(document.activeElement) && !mine.current) return; // a layer that opens under the pointer already inside it is left alone
    if (!node.contains(document.activeElement)) {
      hadFocus.current = document.activeElement as HTMLElement | null;
      if (item.autoFocus !== false) {
        node.focus({ preventScroll: true });
        mine.current = true;
      }
    }
    // A menu or a listbox opened from the keyboard (menuKeyAction) puts the focus on its first row, or its last for ArrowUp.
    // Its rows register after the layer does (and are drawn once it is placed), so the focus waits for them: a frame at a time, up to 3 s.
    const want = intent.current;
    if (want && (item.role === "menu" || item.role === "listbox")) {
      intent.current = null;
      const until = performance.now() + 3000;
      const focusRow = () => {
        if (!node.isConnected) return;
        const rows = [...node.querySelectorAll<HTMLElement>("[role='menuitem'], [role='menuitemcheckbox'], [role='menuitemradio'], [role='option']")];
        if (rows.length === 0 && performance.now() < until) {
          requestAnimationFrame(focusRow);
          return;
        }
        (want === "last" ? rows[rows.length - 1] : rows[0])?.focus({ preventScroll: true });
      };
      focusRow();
    }
    const before = hadFocus.current;
    return () => {
      // Back to what had the focus, unless it went elsewhere in the meantime (the node is gone by now). What had
      // it has let it when the body has it, when nothing has, or when the browser still names the node that is
      // gone from the page (a guard: in the browser this was read in, the body had it by then).
      const gone = !node.isConnected;
      const active = document.activeElement;
      const letGo = active === null || active === document.body || !active.isConnected;
      if (gone && before?.isConnected && letGo) before.focus({ preventScroll: true });
    };
  }, [item.role, item.autoFocus]);

  if (item.role === "tooltip") {
    return (
      <div ref={ref as React.RefObject<HTMLDivElement>} id={mirrorLayerDom(item.id)} data-spatial-mirror={item.id} role="tooltip">
        {item.label}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      id={mirrorLayerDom(item.id)}
      data-spatial-mirror={item.id}
      role={item.role}
      aria-label={item.label}
      aria-modal={item.modal || undefined}
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          if (!close.current) return;
          e.preventDefault();
          // Only the layer the focus is in closes: a menu open over a dialog leaves the dialog open.
          e.stopPropagation();
          close.current();
          return;
        }
        // A field inside the layer keeps its keys: its arrows and its Home and End are the text's.
        if (typedInField(e.target)) return;
        // A sub-menu's ArrowLeft closes it, and the focus goes back to the row that opened it (Radix's SUB_CLOSE_KEYS).
        const back = subTriggerOf(item.id);
        if (back !== null && menuKeyAction(e.key, item.role, undefined, true) === "close-sub") {
          e.preventDefault();
          close.current?.();
          document.querySelector<HTMLElement>(\`[data-spatial-mirror="\${back}"]\`)?.focus({ preventScroll: true });
          return;
        }
        const items = focusable(e.currentTarget);
        if (item.role === "menu" || item.role === "listbox") {
          // A list in the layer that mounts only the rows it shows is stepped through by the list itself, row by row.
          if (stepList(spatial, e.key, item.role === "listbox", true)) {
            e.preventDefault();
            return;
          }
          // The arrows walk the items; Home and End go to the first and the last. Tab leaves the layer, and
          // closes a menu as Radix does.
          const at = items.findIndex((node) => node.dataset.spatialMirror === focusedId());
          const target =
            e.key === "ArrowDown" || (item.role === "listbox" && e.key === "ArrowRight")
              ? items[(at + 1 + items.length) % items.length]
              : e.key === "ArrowUp" || (item.role === "listbox" && e.key === "ArrowLeft")
                ? items[(at - 1 + items.length) % items.length]
                : e.key === "Home"
                  ? items[0]
                  : e.key === "End"
                    ? items[items.length - 1]
                    : undefined;
          if (target) {
            e.preventDefault();
            target.focus();
            return;
          }
          // The 2D menu's typeahead: a printable key moves the focus to the next row that starts with what has been typed.
          typeaheadMenu(e, typeahead, items, at);
          if (e.key === "Tab" && item.role === "menu") close.current?.();
          return;
        }
        if (e.key === "Tab" && item.modal && items.length > 0) {
          // While the layer is open the focus stays inside it: off the last it comes back to the first, and back.
          const at = items.findIndex((node) => node.dataset.spatialMirror === focusedId());
          if (e.shiftKey ? at <= 0 : at === -1 || at === items.length - 1) {
            e.preventDefault();
            (e.shiftKey ? items[items.length - 1] : items[0]).focus();
          }
        }
      }}
    >
      {children}
    </div>
  );
}

type TextBoxItem = Extract<SpatialMirrorItem, { kind: "textbox" }>;

/**
 * A field you write in, as the DOM mirror draws it: a real <input>, or a <textarea> for a field of several lines.
 * The browser does the typing, the paste, the undo and the IME through it, as it does for the 2D kit, and the
 * scene paints the value and the selection it holds. It is the user's own field: its value is written from
 * outside only when the control's changed under it.
 */
function MirrorField({ item }: { item: TextBoxItem }) {
  const ref = React.useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const spatial = React.useContext(SpatialContext);
  // Read on the event they happen, without a render: every listener is registered once.
  const live = React.useRef(item);
  live.current = item;

  /** Says where the caret and the selection stand. */
  const read = React.useCallback(() => {
    const node = ref.current;
    if (!node) return;
    live.current.onSelection({ start: node.selectionStart ?? 0, end: node.selectionEnd ?? 0, direction: (node.selectionDirection ?? "none") as SpatialCaret["direction"] });
  }, []);

  // The control's value is the field's when it changed from outside; what the user is typing is there already.
  React.useLayoutEffect(() => {
    const node = ref.current;
    if (!node || node.value === item.value) return;
    node.value = item.value;
    read();
  }, [item.value, read]);

  // What the scene asks of the field comes through the handle.
  React.useEffect(() => {
    const handle = item.handle;
    handle.select = (start, end = start, direction = "none") => {
      const node = ref.current;
      if (!node) return;
      node.setSelectionRange(start, end, direction);
      read();
    };
    return () => {
      handle.select = null;
    };
  }, [item.handle, read]);

  // The caret moves by more than keys: by the pointer of the page, and by a selection undone.
  React.useEffect(() => {
    const changed = () => {
      if (document.activeElement === ref.current) read();
    };
    document.addEventListener("selectionchange", changed);
    return () => document.removeEventListener("selectionchange", changed);
  }, [read]);

  // A field is shown wherever the focus comes from: it is being written in.
  const focusCame = () => {
    live.current.onFocusChange?.(true);
    spatial?.reportFocus(item.id);
  };
  const shared = {
    "data-spatial-mirror": item.id,
    "aria-label": item.label,
    "aria-invalid": item.invalid || undefined,
    "aria-required": item.required || undefined,
    placeholder: item.placeholder,
    maxLength: item.maxLength,
    disabled: item.disabled,
    readOnly: item.readOnly,
    defaultValue: item.value,
    autoComplete: "off",
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => live.current.onChange(event.currentTarget.value),
    onSelect: read,
    onKeyUp: read,
    onFocus: focusCame,
    onBlur: () => live.current.onFocusChange?.(false),
    onKeyDown: (event: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => live.current.onKeyDown?.(event),
  } as const;

  return item.multiline ? (
    <textarea ref={ref as React.RefObject<HTMLTextAreaElement>} rows={1} {...shared} />
  ) : (
    <input ref={ref as React.RefObject<HTMLInputElement>} type={item.masked ? "password" : "text"} {...shared} />
  );
}

/**
 * What .gz-sr-only says, in the mirror's own attributes: with the kit's stylesheet or without it, the mirror takes
 * no room in the page and shows nothing. Left to the class alone, a page that does not carry the stylesheet grows
 * by the mirror's rows, and scrolls the scene away when the keyboard focus comes to one of them.
 */
const MIRROR_OFF_PAGE: React.CSSProperties = {
  position: "absolute",
  width: 1,
  height: 1,
  margin: -1,
  padding: 0,
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
  border: 0,
};

/** Keyboard & screen-reader DOM mirror for all mounted 3D Spatial controls. A \`className\` of its own dresses it instead of .gz-sr-only. */
function SpatialA11yMirror({ className }: { className?: string }) {
  const { mirrors, announcement } = React.useContext(SpatialMirrorContext);
  const spatial = React.useContext(SpatialContext);
  // The keyboard focus that comes to a control is told apart, so that a window it is in scrolls to show it.
  const focusCame = (m: { id: string; onFocusChange?: (focused: boolean) => void }, event: React.FocusEvent<HTMLElement>) => {
    if (!focusIsKeyboard(event)) return;
    m.onFocusChange?.(true);
    spatial?.reportFocus(m.id);
  };

  // Where the focus goes when a menu or a listbox opens from the keyboard: its first row, or its last (menuKeyAction).
  const focusIntent = React.useRef<"first" | "last" | null>(null);

  const option = (m: MirrorPress, tabIndex: number, placed = true) => (
    // A toggle is a button that is pressed or not; the others are the role they are named after.
    <button
      key={m.id}
      type="button"
      data-spatial-mirror={m.id}
      role={m.kind !== "toggle" ? m.kind : undefined}
      onKeyDown={(e) => {
        // The arrows of a trigger and of a sub-menu's row open what they name, as Radix's handlers do; Enter and Space
        // are the button's own click, which opens a trigger, so they only say where the focus goes.
        const action = menuKeyAction(e.key, m.kind, m.haspopup, !!m.expanded);
        if (!action) return;
        if (action === "open-first") focusIntent.current = "first";
        if (action === "open-last") focusIntent.current = "last";
        if (action === "open-sub-first") focusIntent.current = "first";
        if (e.key === "Enter" || e.key === " ") return;
        e.preventDefault();
        m.onActivate?.();
      }}
      // The state it wears for what it is, as the 2D element wears it (mirror-state.ts).
      {...mirrorMarks(m)}
      // The row of a list that shows only some of its rows says where it stands in the whole of it — unless it
      // stands in a row of a grid, where the row says its own place (aria-rowindex) and the member is no set.
      aria-posinset={placed && m.list ? listSetOf(m.list).row + 1 : undefined}
      aria-setsize={placed && m.list ? listSetOf(m.list).count : undefined}
      tabIndex={tabIndex}
      disabled={m.disabled || m.pending}
      aria-busy={m.pending || undefined}
      onClick={m.onActivate}
      onFocus={(e) => focusCame(m, e)}
      onBlur={() => m.onFocusChange?.(false)}
    >
      {m.label}
    </button>
  );

  /** What stands directly inside a layer: the controls, the sets and the layers that name it, the layers last (mirror-state.ts). */
  const inside = (layer?: string) => insideLayer(mirrors, layer);

  /** A note: one node that says its text in its role (mirror-state.ts, noteView). */
  const note = (m: Extract<SpatialMirrorItem, { kind: "note" }>) => {
    const view = noteView(m);
    return (
      <div key={m.id} data-spatial-mirror={m.id} role={view.role} aria-label={view.ariaLabel}>
        {view.text}
      </div>
    );
  };

  const draw = (layer?: string): React.ReactNode =>
    inside(layer).map((m) => {
      // What a group holds is drawn inside it (groupNode), never beside it.
      if ("group" in m && m.group !== undefined) return null;
      return drawItem(m, layer);
    });

  const drawItem = (m: SpatialMirrorItem, layer?: string): React.ReactNode => {
      if (m.kind === "note") return note(m);
      if (m.kind === "group") {
        const members = membersOf(mirrors as (SpatialMirrorItem & { group?: string })[], m.id, layer);
        const options = members.filter((item): item is MirrorOption => "onActivate" in item);
        const open = options.filter((item) => !item.disabled && !item.pending && !m.disabled);
        // A radio group, a tab list and a listbox are one tab stop: the chosen option, or the first that can be chosen.
        const one = m.role === "radiogroup" || m.role === "tablist" || m.role === "listbox";
        const stop = one ? (open.find((item) => item.checked) ?? open[0]) : undefined;
        const vertical = stepsVertically(m.role);
        // A landmark is the element of its role: <nav> for a pager or a trail, as the 2D one is (no role attribute to repeat).
        const Node = m.role === "navigation" ? "nav" : "div";
        return (
          <Node
            key={m.id}
            data-spatial-mirror={m.id}
            role={m.role === "navigation" ? undefined : m.role}
            aria-label={m.label}
            onKeyDown={(e) => {
              // A list that mounts only the rows it shows is stepped through by the list itself, row by row.
              if (stepList(spatial, e.key, m.role !== "grid", true)) {
                e.preventDefault();
                return;
              }
              if (!vertical) return;
              const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
              if (!step || open.length === 0) return;
              e.preventDefault();
              const here = open.findIndex((item) => item.id === focusedId());
              const next = open[(here + step + open.length) % open.length];
              const node = [...e.currentTarget.querySelectorAll<HTMLElement>("button[data-spatial-mirror]")].find((el) => el.dataset.spatialMirror === next.id);
              if (m.role === "radiogroup" || m.role === "tablist") {
                // Chosen as the keyboard chooses it: the same cue and the same press, then the focus follows.
                node?.click();
              }
              node?.focus();
            }}
          >
            {/* A grid is read in rows (gridRows): the members of each row of its list together, under the row's place in it. */}
            {m.role === "grid"
              ? gridRows(options).map((row, at) => (
                  <div key={at} role="row" aria-rowindex={row.index}>
                    {/* A member of a grid is a cell of its row (the 2D grid's slots are gridcell): grid > row > gridcell > control. */}
                    {row.items.map((item) => (
                      <div key={item.id} role="gridcell">
                        {option(item, 0, false)}
                      </div>
                    ))}
                  </div>
                ))
              : members.map((item) => (item.kind === "note" ? note(item) : item.kind === "group" ? drawItem(item, layer) : option(item as MirrorOption, one ? (item === stop ? 0 : -1) : 0)))}
          </Node>
        );
      }
      if (m.kind === "layer") {
        return (
          <LayerNode key={m.id} item={m} intent={focusIntent}>
            {draw(m.id)}
          </LayerNode>
        );
      }
      if (m.kind === "textbox") return <MirrorField key={m.id} item={m} />;
      if (m.kind === "button") return option(m, 0);
      if ("onActivate" in m) return option(m, 0);
      if (m.kind === "slider") {
        return (
          <div
            key={m.id}
            data-spatial-mirror={m.id}
            role="slider"
            tabIndex={m.disabled || m.pending ? -1 : 0}
            aria-label={m.label}
            aria-valuemin={m.min}
            aria-valuemax={m.max}
            aria-valuenow={m.value}
            aria-disabled={m.disabled || undefined}
            aria-busy={m.pending || undefined}
            onKeyDown={(e) => {
              const key = sliderKey(e);
              if (!key) return;
              e.preventDefault();
              m.onKey(key, e.shiftKey);
            }}
            onFocus={(e) => focusCame(m, e)}
            onBlur={() => m.onFocusChange?.(false)}
          >
            {m.label}: {m.value}
          </div>
        );
      }
      if (m.kind === "progress") {
        return (
          <div
            key={m.id}
            data-spatial-mirror={m.id}
            role="progressbar"
            aria-label={m.label}
            aria-valuemin={m.min}
            aria-valuemax={m.max}
            aria-valuenow={m.value === null ? undefined : m.value}
            aria-busy={m.pending || undefined}
            aria-invalid={m.invalid || undefined}
          >
            {m.label}: {m.value === null ? "in progress" : \`\${m.value} of \${m.max}\`}
          </div>
        );
      }
      if (m.kind === "gauge") {
        return (
          <div
            key={m.id}
            data-spatial-mirror={m.id}
            role="meter"
            aria-label={m.label}
            aria-valuemin={m.min}
            aria-valuemax={m.max}
            aria-valuenow={m.value}
            aria-valuetext={\`\${m.value}\${m.unit ? \` \` + m.unit : ""}\`}
          >
            {m.label}: {m.value}{m.unit ? \` \` + m.unit : ""}
          </div>
        );
      }
      if (m.kind === "image") {
        return <div key={m.id} data-spatial-mirror={m.id} role="img" aria-label={m.label} />;
      }
      if (m.kind === "chart") {
        return (
          <div
            key={m.id}
            data-spatial-mirror={m.id}
            role="img"
            tabIndex={m.pending ? -1 : 0}
            aria-label={m.label}
            aria-busy={m.pending || undefined}
            aria-invalid={m.invalid || undefined}
            onKeyDown={(e) => {
              const key = e.key === "ArrowLeft" ? "left" : e.key === "ArrowRight" ? "right" : e.key === "Escape" ? "escape" : null;
              if (!key) return;
              e.preventDefault();
              m.onKey(key);
            }}
            onFocus={(e) => focusCame(m, e)}
            onBlur={() => m.onFocusChange?.(false)}
          >
            {m.label}
            {m.value ? \`. Scrubbing \${m.value}.\` : ""}
          </div>
        );
      }
      if (m.kind === "status") {
        return (
          <div key={m.id} data-spatial-mirror={m.id} role="status" aria-label={m.dot ? m.label : undefined}>
            {m.label}
          </div>
        );
      }
      if (m.kind === "alert") {
        return (
          <div key={m.id} data-spatial-mirror={m.id} role="alert">
            {m.label}
            {m.description ? \`. \${m.description}\` : ""}
          </div>
        );
      }
      if (m.kind !== "panel") return null;
      return (
        <div key={m.id} data-spatial-mirror={m.id} role="region" aria-label={m.label}>
          {m.onClose && (
            <button type="button" onClick={m.onClose}>
              Close {m.label}
            </button>
          )}
        </div>
      );
  };

  return (
    <div
      data-slot="spatial-a11y-mirror"
      className={className ?? "gz-sr-only"}
      style={className ? undefined : MIRROR_OFF_PAGE}
      role="region"
      aria-label="3D spatial controls"
      onKeyDown={(e) => {
        // A list that stands in no layer and in no set is stepped through here, as a layer and a set step
        // through the lists in them.
        if (!e.defaultPrevented && stepList(spatial, e.key, true, true)) e.preventDefault();
      }}
    >
      {draw()}
      <div aria-live="polite">{announcement}</div>
    </div>
  );
}


export { SpatialProvider, SpatialA11yMirror };
`;export{e as default};