# Spatial Toaster

3D toast, the `.gz-toast` of the kit with real depth: a 360px board in the tint its kind sets (`--gz-tint-success`, `--gz-tint-info` for info and warning, `--gz-tint-danger` for error), with the kit's satin dome, its dark lip and its 6px drop. Say `toast("Rice is ripe")` or `toast.success`, `.info`, `.warning`, `.error`, `.loading`, and mount `<SpatialToaster />` once: it hangs the stack at the top of what the camera sees, the newest board in front, three shown and the rest waiting. A toast lasts 4s; resting the pointer on the stack expands it and pauses every timer.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-toaster/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-toaster`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialToaster, toast } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialButton label="Save" variant="primary" onPress={() => toast.success("Village saved")} />
    <SpatialToaster />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| toast(title, options?) | `(title, { description?, duration? }) => id` | – | Says a thing on the plain board, and returns its id. The title is size-md in --gz-text, the description size-sm in --gz-text-muted. |
| toast.success / .info / .warning / .error | `(title, options?) => id` | – | The four kinds the kit skins: the tint face of its class, with its glyph in the rule's 32px box — rice, info, rain, close. |
| toast.loading(title, options?) | `(title, options?) => id` | – | The plain board with the spinning ring; it never times out, and stays until it is dismissed. |
| toast.dismiss(id?) | `(id?) => void` | – | Closes one toast by id, or every toast of the stack with none. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic: the satin dome over the tint on its thick outline, and the 6px drop. Liquid Glass: a board of tinted glass that keeps --tone at --gz-glass-board, with no border (glass.css). |
| distance | `number` | `1.2` | How far in front of the camera the boards stand, in metres. The stack hangs from the top of what the camera sees, as the 2D one hangs from the top of the window: give it the distance of what the scene shows, for boards the size they keep beside it. |

Each board is the kit's floating layer (`SpatialLayer`, kind `toast`): its face, its rim, its dark lip and its entrance are decided there from the rule, once, as they are for a popover, a menu, a dialog, a sheet and a tooltip.

The stacking and the timers are the arithmetic of `toast-state.ts`, as sonner does them: the newest board in front, three shown and the rest waiting, a board a gap of 10px past the heights and the gaps before it, a run of 4s that a pointer on the stack or a hidden tab pauses, a loading toast that never times out, and a board that leaves kept 200ms for its exit while the stack closes up over it.

The stack is eased nowhere it moves: sonner's boards take their new place on `transition: transform 400ms`, sonner's own stylesheet, and a SpatialLayer carries no tween of its place — a board that closes up, or the stack that expands under the pointer, jumps where it goes.

A collapsed board behind the front is drawn the front's height, and stands right way up: sonner draws its collapsed copies flipped and grown (`scale(-1 * (index * 0.05 + 1))`, its own way of drawing a stack of cards), so their side edges peek out past the front board; a SpatialLayer's board carries no scale of its own, so the spatial copies keep the rule's 360px and no edges peek.

A press on a board lets it go, and there is no swipe: sonner dismisses a toast by dragging it out of the stack, with velocity and threshold, and pauses its timer while the drag holds — a ray in 3D has no drag for it, so the press stands in for it.

The mirror gives a toast no node, and no `aria-live` region: sonner reads its toasts to screen readers through one, and the layer's rule keeps role null, so a spatial toast is silent to assistive technology for now.

The glyph inks are the AA ink of each status, as every glyph on a face takes its tone: a step darker than the exact `--gz-success`, `--gz-info` and `--gz-danger` the 2D icons are tinted with inline, and `--gz-text-muted` where the 2D info and loading icons take `--gz-outline` (a glyph has no outline tone).

The achievement toast of the game kit (`.gz-toast--achievement`, its 52px glyph and its reward tint) is not carried; the four kinds and the plain board are.

### Example

```tsx
import * as React from "react";
import { SpatialButton, SpatialToaster, toast } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** Width of the buttons of the demo, in metres, and the two rows they stand on. */
const WIDTH = 0.42;
const ROWS = [0.12, -0.08];
const COLUMNS = [-0.46, 0, 0.46];

/** One button of the demo: it says its toast, and the toolbar keeps what was said last. */
function SayButton({ id, label, variant, at, say, onSaid }: { id: string; label: string; variant: "primary" | "success" | "secondary" | "destructive" | "outline"; at: [number, number, number]; say: () => string; onSaid: (said: string) => void }) {
  return <SpatialButton id={id} label={label} variant={variant} width={WIDTH} position={at} onPress={() => onSaid(say())} />;
}

export default function SpatialToastDemo() {
  const [status, setStatus] = React.useState("Press a button to say a toast");
  return (
    <SpatialDemoFrame
      status={status}
      camera={{ position: [0.1, 0.15, 2.1], fov: 38 }}
      target={[0, 0.05, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      {/* The kinds the kit skins: the tint face of each class, with its glyph in the rule's 32px box. */}
      <SayButton
        id="demo-toast-success"
        label="Harvest"
        variant="success"
        at={[COLUMNS[0], ROWS[0], 0.02]}
        say={() => (toast.success("Harvest in", { description: "Twelve sacks of rice, all gold." }), "toast.success: Harvest in")}
        onSaid={setStatus}
      />
      <SayButton
        id="demo-toast-info"
        label="Forecast"
        variant="outline"
        at={[COLUMNS[1], ROWS[0], 0.02]}
        say={() => (toast.info("Fair till dusk", { description: "The fields can take the watering." }), "toast.info: Fair till dusk")}
        onSaid={setStatus}
      />
      <SayButton
        id="demo-toast-warning"
        label="Storm"
        variant="secondary"
        at={[COLUMNS[2], ROWS[0], 0.02]}
        say={() => (toast.warning("Rain by dawn", { description: "Cover the threshing floor tonight." }), "toast.warning: Rain by dawn — the rain glyph, never red")}
        onSaid={setStatus}
      />
      {/* The error board on its danger tint, and the loading one that stays until it is let go. */}
      <SayButton
        id="demo-toast-error"
        label="Fox!"
        variant="destructive"
        at={[COLUMNS[0], ROWS[1], 0.02]}
        say={() => (toast.error("A fox in the coop", { description: "Two hens lost, the gate is open." }), "toast.error: A fox in the coop")}
        onSaid={setStatus}
      />
      <SayButton
        id="demo-toast-loading"
        label="Brew"
        variant="outline"
        at={[COLUMNS[1], ROWS[1], 0.02]}
        say={() => (toast.loading("Brewing tea", { description: "Dismiss me when it is ready." }), "toast.loading: Brewing tea — it never times out")}
        onSaid={setStatus}
      />
      {/* Three at once: the stack closes round the newest, a gap apart, and the rest wait their turn. */}
      <SayButton
        id="demo-toast-stack"
        label="A bad day"
        variant="primary"
        at={[COLUMNS[2], ROWS[1], 0.02]}
        say={() => {
          const first = toast("A hard morning", { description: "The rooster is hoarse." });
          toast.warning("The well is low");
          toast.error("A fox in the coop");
          return `three at once — the front one is ${first}`;
        }}
        onSaid={setStatus}
      />
      {/* The toaster: mounted once, it says what toast() is told, at the top centre of the view. The boards stand as
          far from the camera as the console does, so a toast keeps the size it has beside what the scene shows. */}
      <SpatialToaster distance={2.1} />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-toaster.tsx)

```tsx
// The kit's toaster (src/components/ui/sonner.tsx: an unstyled sonner wearing the gz-toast skin): a stack of
// boards hung along the top of the view, the newest in front, each a pale board on its 6px drop, with the
// glyph of its kind, the words of the toast and its own timer. Every board is a SpatialLayer of kind toast:
// its face (the tint --tone is set to), its rim, its dark lip and its gz-pop entrance are the rule's, once,
// in LAYER_RULE.toast and LAYER_LOOK.toast. This is the rest: the stack (toast-state.ts), the toast()
// function the app calls from anywhere, and the <SpatialToaster /> it mounts once.
import * as React from "react";
import type { GoozzSpatialMaterial, SpatialTone } from "../material";
import { useGoozzSpatialTheme } from "../theme";
import { SpatialLayer } from "../layer";
import { LAYER_RULE } from "../layer-rule";
import { SpatialGlyph } from "../glyph";
import type { SpatialGlyphName, TextBlock } from "../paint";
import type { SpatialTokens } from "../tokens";
import { kitAnimation } from "../kit-keyframes";
import { useSpatialLoop } from "../use-motion";
import { SpatialSurface, spatialBorderPx, useSpatialFrame } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import {
  reduceToasts,
  toastPlaces,
  TOAST,
  TOAST_EMPTY_STACK,
  type SpatialToastVariant,
  type ToastEvent,
  type ToastItem,
  type ToastPlace,
  type ToastStack,
} from "../toast-state";

/* ------------------------------------------------------------------ the one stack */

/** The one stack the app's toasts share, as sonner keeps one: SpatialToaster reads it, toast() writes it. */
let stack: ToastStack = TOAST_EMPTY_STACK;
const subscribers = new Set<() => void>();

/** The one change of the app's toasts: what toast() says, what the pointer does and what the clock does, all through reduceToasts. */
function dispatch(event: ToastEvent) {
  const next = reduceToasts(stack, event);
  if (next === stack) return;
  stack = next;
  for (const subscriber of subscribers) subscriber();
}

function subscribe(subscriber: () => void) {
  subscribers.add(subscriber);
  return () => {
    subscribers.delete(subscriber);
  };
}

let made = 0;
const madeId = () => `spatial-toast-${String(++made).padStart(4, "0")}`;

/* ------------------------------------------------------------------ what the app says */

/** What a toast is given, as the 2D toast() takes from sonner: a second line, and how long it lasts. */
export type SpatialToastOptions = {
  /** The second line, in --gz-text-muted. */
  description?: string;
  /** How long the toast lasts, in ms (sonner's TOAST_LIFETIME by default; Infinity never times out). */
  duration?: number;
};

type ShowToast = (title: string, options?: SpatialToastOptions) => string;

function show(variant: SpatialToastVariant, title: string, options?: SpatialToastOptions): string {
  const id = madeId();
  dispatch({ type: "add", id, title, description: options?.description, variant, duration: options?.duration });
  return id;
}

/**
 * The kit's toast(), as the 2D one is (src/components/ui/sonner.tsx re-exports sonner's): say a thing, and
 * the toaster the app mounted once says it — `toast("Rice is ripe")`, `toast.success("Saved")`, `toast.info`,
 * `toast.warning` (the rain glyph, never red), `toast.error`, `toast.loading` (it stays until it is
 * dismissed), and `toast.dismiss(id)` closes one, `toast.dismiss()` every one. Returns the toast's id.
 */
const toast: ShowToast & {
  success: ShowToast;
  info: ShowToast;
  warning: ShowToast;
  error: ShowToast;
  loading: ShowToast;
  /** Closes one toast by id, or every toast of the stack with none (sonner's toast.dismiss). */
  dismiss: (id?: string) => void;
} = Object.assign((title: string, options?: SpatialToastOptions) => show("default", title, options), {
  success: (title: string, options?: SpatialToastOptions) => show("success", title, options),
  info: (title: string, options?: SpatialToastOptions) => show("info", title, options),
  warning: (title: string, options?: SpatialToastOptions) => show("warning", title, options),
  error: (title: string, options?: SpatialToastOptions) => show("error", title, options),
  loading: (title: string, options?: SpatialToastOptions) => show("loading", title, options),
  dismiss: (id?: string) => dispatch({ type: "dismiss", id }),
});

/* ------------------------------------------------------------------ what each kind is */

/** .gz-toast [data-icon], .gz-toast__icon: width 32px, height 32px. */
const ICON_PX = 32;

/** The board each kind is cut from: --tone, as the kit's own classes set it (.gz-toast--success and the like). */
const FACE: Record<SpatialToastVariant, SpatialTone> = {
  success: "tint-success",
  // .gz-toast--warning, .gz-toast--info: --tone: var(--gz-tint-info) — the rain glyph is never red.
  info: "tint-info",
  warning: "tint-info",
  error: "tint-danger",
  // A plain toast has no class and no glyph: the board on --gz-surface, its words alone.
  default: "surface",
  loading: "surface",
};

/** The glyph of each kind with a face, and the tone its ink is read in, as the 2D Toaster's icons are. */
const GLYPH_OF: Partial<Record<SpatialToastVariant, { glyph: SpatialGlyphName; tone: "muted" | "success" | "info" | "danger" }>> = {
  success: { glyph: "rice", tone: "success" },
  info: { glyph: "info", tone: "muted" },
  warning: { glyph: "rain", tone: "info" },
  error: { glyph: "close", tone: "danger" },
  loading: { glyph: "spinner", tone: "muted" },
};

/* ------------------------------------------------------------------ one board */

/** What a board's face holds while it lays itself out. */
type LaidOut = {
  /** Where the words begin, and how much room they have, in design px of the row the face stands on. */
  wordsX: number;
  wordsWidth: number;
  /** The row the rule stands the glyph and the words on: the taller of the two. */
  row: number;
  title: TextBlock;
  description: TextBlock | null;
};

/** The glyph of a kind, or none for a plain toast. */
type Glyph = { glyph: SpatialGlyphName; tone: "muted" | "success" | "info" | "danger" } | null;

/**
 * How the face of one toast is laid out on a row `width` wide, in design px of that row. The words begin past
 * the glyph, with the rule's gap between (.gz-toast: display flex, gap var(--gz-space-3)); a plain toast has
 * no glyph, and its words begin at the row's edge. The row is the taller of its glyph and its words
 * (.gz-toast: align-items: center). The width is the one the board really has: .gz-toast is
 * min(360px, calc(100vw - 32px)), and on a view narrower than its 360px the words wrap in what is left.
 */
function layOut(width: number, item: ToastItem, glyph: Glyph, tokens: SpatialTokens, measure: ReturnType<typeof useSpatialMeasure>): LaidOut {
  const wordsX = glyph ? ICON_PX + tokens.space["3"] : 0;
  const wordsWidth = Math.max(0, width - wordsX);
  const title = measure(item.title, "body", wordsWidth);
  const description = item.description === null ? null : measure(item.description, "small", wordsWidth);
  const row = Math.max(glyph ? ICON_PX : 0, title.height + (description?.height ?? 0));
  return { wordsX, wordsWidth, row, title, description };
}

/** The board a row makes: the row, the rule's room round it (.gz-toast: padding var(--gz-space-3) var(--gz-space-4)) and its border. */
const boardHeight = (row: number, border: number) => row + LAYER_RULE.toast.padding.top + LAYER_RULE.toast.padding.bottom + 2 * border;

/**
 * The words and the glyph of one toast, on the board the layer cuts, and the pointer that expands the stack
 * and lets the board go. The face lays itself out on the row the layer gives it, and tells the stack how tall
 * that made the board, as sonner takes a toast's height from the stack once it is measured.
 */
function Face({ item, glyph, material, onHover, onClose, onMeasure, onForget }: { item: ToastItem; glyph: Glyph; material?: GoozzSpatialMaterial; onHover: (on: boolean) => void; onClose: (id: string) => void; onMeasure: (id: string, height: number) => void; onForget: (id: string) => void }) {
  const { tokens, colors } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const frame = useSpatialFrame();
  // The loading glyph turns about its own centre, as the 2D SpinnerGlyph does (glyphs.tsx: gz-spin 0.9s linear infinite).
  const spin = useSpatialLoop(kitAnimation("gz-spin 0.9s linear infinite"), undefined, item.variant === "loading");
  const laid = frame ? layOut(frame.width, item, glyph, tokens, measure) : null;
  const ownHeight = laid ? boardHeight(laid.row, spatialBorderPx("toast", colors.isGlass, tokens)) : 0;
  // A dismissed board stops telling its height, from the moment its board leaves the stage.
  React.useEffect(() => {
    if (laid) onMeasure(item.id, ownHeight);
  }, [item.id, laid, ownHeight, onMeasure]);
  React.useEffect(() => () => onForget(item.id), [item.id, onForget]);
  if (!frame || !laid) return null;
  return (
    // The board itself is the layer's; what is on it takes the pointer: resting on a board expands the stack
    // and pauses every timer (sonner's hover on the list), and pressing one lets it go — the stand-in here for
    // a swipe out of the stack, which a ray in 3D has no drag for.
    <SpatialSurface
      finish="none"
      relief="flat"
      size={[frame.width * frame.px, frame.height * frame.px]}
      // The face stands on the row the layer keeps for it: the frame of the board's window counts from the row's
      // top-left corner, so the face is placed there, whole, as every other piece the window holds is.
      position={frame.place({ x: 0, y: 0, width: frame.width, height: frame.height })}
      hitPadding={0}
      handlers={{
        onPointerDown: (event) => {
          event.stopPropagation();
          onClose(item.id);
        },
        onPointerOver: () => onHover(true),
        onPointerOut: () => onHover(false),
      }}
      name={`toast-face-${item.id}`}
    >
      {glyph && (
        <SpatialGlyph glyph={glyph.glyph} tone={glyph.tone} size={ICON_PX} at={{ x: ICON_PX / 2, y: laid.row / 2 }} pose={item.variant === "loading" ? spin : undefined} />
      )}
      {/* .gz-toast [data-title]: font-size var(--gz-font-size-md), in --gz-text on the tint. */}
      <SpatialText variant="body" box={{ x: laid.wordsX, y: 0, width: laid.wordsWidth, height: laid.title.height }} maxWidth={laid.wordsWidth}>
        {item.title}
      </SpatialText>
      {/* .gz-toast [data-description]: --gz-text-muted, on the toast's own size-sm line. */}
      {laid.description && item.description !== null && (
        <SpatialText variant="small" tone="muted" box={{ x: laid.wordsX, y: laid.title.height, width: laid.wordsWidth, height: laid.description.height }} maxWidth={laid.wordsWidth}>
          {item.description}
        </SpatialText>
      )}
    </SpatialSurface>
  );
}

/** One board of the stack: the layer of kind toast, where the stack puts it, with the words of its toast on it. */
function Board({
  item,
  place,
  expanded,
  measured,
  frontHeight,
  onHover,
  onClose,
  onMeasure,
  onForget,
  material,
  distance,
}: {
  item: ToastItem;
  place: ToastPlace;
  expanded: boolean;
  /** How tall the stack knows this board to be, in design px, once its face has laid itself out. */
  measured: number | undefined;
  /** How tall the front board of the stack is, in design px: what a collapsed board behind it is drawn at. */
  frontHeight: number;
  onHover: (on: boolean) => void;
  onClose: (id: string) => void;
  onMeasure: (id: string, height: number) => void;
  onForget: (id: string) => void;
  material?: GoozzSpatialMaterial;
  distance?: number;
}) {
  const { tokens, colors } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const rule = LAYER_RULE.toast;
  const glyph = GLYPH_OF[item.variant] ?? null;
  const border = spatialBorderPx("toast", colors.isGlass, tokens);
  const width = rule.width;

  // What the board is on the rule's own width, until its face has laid itself out on the row the layer really
  // cut and told the stack how tall that made it.
  const estimate = boardHeight(layOut(width - 2 * border - rule.padding.left - rule.padding.right, item, glyph, tokens, measure).row, border);
  const ownHeight = measured ?? estimate;

  // A board that is leaving goes out from where it stood: sonner freezes a toast's offset the moment it takes
  // its height from the stack (its offsetBeforeRemove), and the exit plays there.
  const frozen = React.useRef<{ expanded: boolean; offset: number } | null>(null);
  if (!item.leaving) frozen.current = { expanded, offset: expanded ? place.expandedOffset : place.collapsedOffset };
  const at = item.leaving && frozen.current ? frozen.current : { expanded, offset: expanded ? place.expandedOffset : place.collapsedOffset };
  // Collapsed, a board behind the front is drawn the front's height (sonner: height: var(--front-toast-height)),
  // so each board behind adds a strip of the gap alone; expanded, every board is its own height.
  const height = place.front || at.expanded ? ownHeight : frontHeight > 0 ? frontHeight : ownHeight;

  return (
    <SpatialLayer
      kind="toast"
      size={{ width, height }}
      // The face the kind is cut from (--tone, as .gz-toast--success and the like set it); the layer paints
      // the satin dome, the rim and the lip of the rule over it.
      tone={FACE[item.variant]}
      // The 2D Toaster hangs the stack at the top centre (position="top-center"); beneath it the rule's edge
      // room, above it the place the stack gives this board (toast-state.ts).
      side="top"
      align="center"
      margin={{ top: rule.margin.top + at.offset }}
      open={!item.leaving}
      material={material}
      distance={distance}
    >
      <Face item={item} glyph={glyph} material={material} onHover={onHover} onClose={onClose} onMeasure={onMeasure} onForget={onForget} />
    </SpatialLayer>
  );
}

/* ------------------------------------------------------------------ the toaster */

export type SpatialToasterProps = {
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  /**
   * How far in front of the camera the boards stand, in metres. The stack hangs from the top of what the camera
   * sees, as the 2D one hangs from the top of the window; it stands SPATIAL_LAYER_DISTANCE in front of the
   * camera by default. A board is 360px wide where the view there is wider than that, and the view's own 16px
   * margins less where it is not (as .gz-toast is on a narrow window), so beside a scene the camera is 2m away
   * from, give it that 2m for boards the size they keep beside what the scene shows.
   */
  distance?: number;
};

/**
 * The kit's toaster, as the 2D one: mounted once, it says what toast() is told. The stack hangs along the top
 * of the view, the newest board in front, the rest behind it a gap apart; resting the pointer on any board
 * expands the stack to every board's own place and pauses every timer, and pressing a board lets it go.
 */
function SpatialToaster({ material, distance }: SpatialToasterProps) {
  const stackState = React.useSyncExternalStore(subscribe, () => stack, () => TOAST_EMPTY_STACK);
  /** The board heights the stack places its toasts by, as sonner keeps them, in design px. */
  const [heights, setHeights] = React.useState<Readonly<Record<string, number>>>({});
  // The clock: every beat the stack ages its timers; a paused one keeps what the pause kept.
  React.useEffect(() => {
    const beat = window.setInterval(() => dispatch({ type: "tick", ms: TOAST.beat }), TOAST.beat);
    return () => window.clearInterval(beat);
  }, []);
  // sonner pauses every timer while the document is hidden, and lets them run when it is back.
  React.useEffect(() => {
    const tell = () => dispatch({ type: "hide", on: document.hidden });
    document.addEventListener("visibilitychange", tell);
    return () => document.removeEventListener("visibilitychange", tell);
  }, []);

  const measure = React.useCallback((id: string, height: number) => setHeights((known) => (known[id] === height ? known : { ...known, [id]: height })), []);
  const forget = React.useCallback(
    (id: string) =>
      setHeights((known) => {
        if (!(id in known)) return known;
        const { [id]: gone, ...rest } = known;
        return rest;
      }),
    [],
  );
  // A toast that has left takes no room from the stack: the boards behind close up while its exit plays.
  const heightOf = React.useCallback((toast: ToastItem) => (toast.leaving ? 0 : heights[toast.id] ?? 0), [heights]);
  const places = React.useMemo(() => toastPlaces(stackState, heightOf), [stackState, heightOf]);
  // The front board of the stack, and how tall it is: what a collapsed board behind it is drawn at.
  const front = stackState.toasts.find((toast) => !toast.leaving) ?? stackState.toasts[0];
  const frontHeight = (front && heights[front.id]) ?? 0;
  const hover = React.useCallback((on: boolean) => dispatch({ type: "hover", on }), []);
  const close = React.useCallback((id: string) => dispatch({ type: "dismiss", id }), []);

  return (
    <>
      {/* The boards are mounted oldest first, so that the newest opens last: a layer opened later stands over the
          ones before it, and the front board of the stack covers the boards behind it, as sonner's z-index has it
          (toasts.length - index). Each keeps the place it has in the stack. */}
      {stackState.toasts
        .map((item, index) => ({ item, index }))
        .reverse()
        .map(({ item, index }) => {
          const place = places[index];
          // sonner keeps a toast the stack does not show mounted but unseen; here the first TOAST.visible are
          // shown, and one waiting shows itself with the entrance of the rule when its turn comes.
          if (!place.visible) return null;
          return (
            <Board
              key={item.id}
              item={item}
              place={place}
              expanded={stackState.expanded}
              measured={heights[item.id]}
              frontHeight={frontHeight}
              onHover={hover}
              onClose={close}
              onMeasure={measure}
              onForget={forget}
              material={material}
              distance={distance}
            />
          );
        })}
    </>
  );
}

export { SpatialToaster, toast };
```

npm: `import { SpatialToaster, toast } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { SpatialToastOptions } from "@0xtrou/goozz-ui/spatial"`
