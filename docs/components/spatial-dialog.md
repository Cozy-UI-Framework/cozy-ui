# Spatial Dialog

3D dialog, the `.gz-dialog` of the kit with real depth: a framed board 440px wide, centred in the view, as tall as what it holds and no taller than the view (past that the content scrolls), that bounces in (`gz-bounce-in`, on `--gz-motion-slow`) over a dimmed scene and drops away (`gz-drop-out`) when it closes. A press on the trigger opens it; the close control in its corner, Escape, or a press outside closes it. The board, its scrim, where it stands and how it is read are the floating layer's, from the rule.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-dialog/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-dialog`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialA11yMirror, SpatialButton, SpatialDialog, SpatialProvider, useSpatialDialogFlow } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0.1, 0.5, 1.55], fov: 38 }}>
    <SpatialDialog
      trigger={<SpatialButton label="Rename village" />}
      title="Rename your village"
      description="Friends will see the new name the next time they visit."
    >
      <RenameRows />
    </SpatialDialog>
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>

// The rows on the board stand where the board tells them to:
function RenameRows() {
  const flow = useSpatialDialogFlow() // { at, width }, in design px
  // ... lay the field and the buttons out from it
}
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| trigger | `ReactElement` | `required` | The one control that opens the dialog (a SpatialButton, ...): pressing it opens what is closed, as DialogTrigger does — with the pointer, or with Enter or Space on its node of the mirror, the 2D trigger's click. While the dialog is open the modal scrim holds the press, as the 2D one holds the page. |
| title | `string` | `required` | The title (.gz-dialog__title, size-xl on the heading line). It names the board for a screen reader. |
| description | `string` | – | The line under the title (.gz-dialog__description, size-sm in --gz-text-muted). It wraps inside the board. |
| children | `ReactNode` | – | What stands on the board under them. Read useSpatialDialogFlow() inside it for the row they begin in and its width, in design px, and lay your controls out with box as on any board. |
| open | `boolean` | `uncontrolled` | Opens and closes the dialog yourself; leave it out and the trigger, the close control, Escape and a press outside do. |
| defaultOpen | `boolean` | `false` | Whether the dialog is open when it first appears. |
| onOpenChange | `(open: boolean) => void` | – | Called when the dialog opens or closes by itself. |
| showCloseButton | `boolean` | `true` | Whether the board wears the kit's close control (.gz-dialog__close, an outline icon-sm button with the close glyph, 10px inside the border box). |
| distance | `number` | `1.2` | How far in front of the camera the board stands, in metres. Farther away, more of the view it has to stand in. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic: the framed board on its --gz-border-frame, its inner 4px frame and its solid 10px drop. Liquid Glass: a clear board with the glass rim and the floating shadow, with no border (glass.css). |

The board is the kit's floating layer (`SpatialLayer`, kind `dialog`): its look, its place in the middle of the view, its bounce in and its drop out are decided there from the rule, once, as they are for a tooltip, a popover, a menu, a sheet and a toast. Its width, its margins and its padding are the rule's own (`LAYER_RULE.dialog`).

When it opens is the arithmetic of `dialog-state.ts`, as the 2D one does it (Radix Dialog): a press on the trigger toggles — the pointer's, or Enter or Space on the trigger's node of the mirror — and whatever asks it to close closes it. Escape and a press outside arrive through the layer and the mirror.

On the mirror it is a `role="dialog"` node with `aria-modal`, named by the title. When it opens the focus comes into it, as the 2D content takes it (`tabIndex={-1}`), and while it is open the focus stays inside; Escape closes it and the focus goes back to what had it.

The 2D overlay dims the page behind the dialog and blurs it (`backdrop-filter: blur(4px)`, `--gz-overlay`). A 3D scene has no page behind it to blur: the layer draws the scrim the overlay is — a plane in `--gz-overlay` (70% of it under Liquid Glass, as glass.css writes) that fades in and out with `gz-fade-in` and `gz-fade-out` — and nothing more. `prefers-reduced-transparency`, which the 2D overlay answers, is not carried either.

The close control is the kit's own outline icon-sm button, drawn by the board: `useSpatialDialogFlow()` does not reach it, and the row it keeps free is yours to lay out.

Not carried: the `--static` dialog of `.gz-dialog--static`, which stands inline on the page instead of floating — a 3D dialog is always a board in front of the camera.

### Example

```tsx
import * as React from "react";
import { SpatialButton, SpatialDialog, SpatialInput, SpatialText, useGoozzSpatialTheme, useSpatialDialogFlow, useSpatialMeasure } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** Where the trigger stands on the console, in metres, and how wide it is. */
const TRIGGER = { x: -0.42, y: 0.36, width: 0.42 };

/**
 * The rows the demo puts on the board, on the row the board gives them (useSpatialDialogFlow): a named field
 * and the footer of two buttons, as the 2D dialog demo lays them out — the label a .gz-label over the field,
 * the buttons to the right, a grid gap under the row.
 */
function RenameRows({ onDone }: { onDone: () => void }) {
  const flow = useSpatialDialogFlow();
  const { tokens } = useGoozzSpatialTheme();
  const measure = useSpatialMeasure();
  if (!flow) return null;
  const name = measure("Name", "small");
  const label = { x: 0, y: flow.at, width: flow.width, height: name.height };
  const field = { x: 0, y: label.y + label.height + tokens.space["2"], width: flow.width, height: tokens.size.controlMd };
  // DialogFooter: the buttons to the right, var(--gz-space-3) apart, a grid gap under the row.
  const buttonW = 96;
  const footerY = field.y + field.height + tokens.space["4"];
  const save = { x: flow.width - buttonW, y: footerY, width: buttonW, height: tokens.size.controlMd };
  const cancel = { x: save.x - tokens.space["3"] - buttonW, y: footerY, width: buttonW, height: tokens.size.controlMd };
  return (
    <>
      {/* .gz-label: size-sm in the text colour, over the field. */}
      <SpatialText variant="small" box={label}>
        Name
      </SpatialText>
      <SpatialInput id="demo-dialog-name" label="Name" defaultValue="Cloudvale" box={field} />
      <SpatialButton id="demo-dialog-save" label="Save" variant="primary" box={save} onPress={onDone} />
      <SpatialButton id="demo-dialog-cancel" label="Cancel" variant="secondary" box={cancel} onPress={onDone} />
    </>
  );
}

export default function SpatialDialogDemo() {
  // The dialog is the app's to open and close: it starts open, so the page shows the board before anyone
  // presses the trigger.
  const [open, setOpen] = React.useState(true);
  return (
    <SpatialDemoFrame
      status={open ? "Dialog open — close it with the control in the corner, Escape, or a press outside" : "Closed — press Rename village"}
      camera={{ position: [0.1, 0.5, 1.55], fov: 38 }}
      target={[0, 0.3, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <SpatialDialog
        trigger={<SpatialButton id="demo-dialog-trigger" label="Rename village" width={TRIGGER.width} position={[TRIGGER.x, TRIGGER.y, 0.02]} />}
        title="Rename your village"
        description="Friends will see the new name the next time they visit."
        open={open}
        onOpenChange={setOpen}
        // The board stands farther from the camera than a tag would, so the whole of it is in view on the page.
        distance={2.2}
      >
        <RenameRows onDone={() => setOpen(false)} />
      </SpatialDialog>
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-dialog.tsx)

```tsx
// The kit's dialog (.gz-dialog in components.css, drawn in 2D by src/components/ui/dialog.tsx on Radix): a
// framed board that bounces in (gz-bounce-in) over a dimmed page and drops away on close (gz-drop-out). The
// board, where it stands, how it comes in and goes out, its scrim and how it is read are SpatialLayer's, once,
// from the rule (LAYER_RULE.dialog); this is the rest: when it opens (dialog-state.ts), its title and its
// description, the close control in its corner, and the row where the app's own controls begin.
// The sheet (spatial-sheet.tsx) is Radix's Dialog too: it shares the open state, the body and the close.
import * as React from "react";
import type { GoozzSpatialMaterial, SpatialSurfaceState } from "../material";
import { SpatialTriggerContext, SpatialTriggerOpensContext, useSpatialControl, useSpatialTrigger } from "../input";
import { SpatialLayer, useSpatialLayerSpace } from "../layer";
import { LAYER_RULE, type SpatialLayerKind } from "../layer-rule";
import { SpatialGlyph } from "../glyph";
import { SpatialSurface, useSpatialFrame, useSpatialPlacement, type SpatialBox } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import { useGoozzSpatialTheme } from "../theme";
import { BOARD, boardCloseBox, boardRows, boardRowsEnd, reduceSpatialDialog, type DialogState } from "../dialog-state";
import { useOpenState } from "../use-open";

/** Where the rows of a board's own begin, in design px from the top-left corner of the room the rule keeps for the content, and how wide they run. Null outside a board. */
export type SpatialBoardFlow = { at: number; width: number };

const SpatialBoardFlowContext = React.createContext<SpatialBoardFlow | null>(null);

/** Where the app's rows begin on a dialog or a sheet, and how wide the row is. Null outside one. */
export function useSpatialDialogFlow(): SpatialBoardFlow | null {
  return React.useContext(SpatialBoardFlowContext);
}

/** Runs `effect` when `value` is no longer what it was on the render before: a state that arrives already the same changes nothing. */
function useOnChange<T>(value: T, effect: (value: T) => void) {
  const last = React.useRef(value);
  const run = React.useRef(effect);
  run.current = effect;
  React.useEffect(() => {
    if (last.current === value) return;
    last.current = value;
    run.current(value);
  }, [value]);
}

/**
 * The open state of a floating board with a trigger (a dialog, a sheet), as Radix's Root holds it: the app's
 * when `open` is given, its own from `defaultOpen` otherwise; a press on the trigger toggles it — the pointer's,
 * or Enter or Space on its node of the mirror, as the 2D trigger's click does; and the app is told when it
 * changed by itself, not when it is told the same thing twice.
 */
export function useBoardOpen(
  trigger: ReturnType<typeof useSpatialTrigger>,
  open: boolean | undefined,
  defaultOpen: boolean,
  onOpenChange?: (open: boolean) => void,
): [boolean, (next: ((state: DialogState) => DialogState) | { open: boolean }) => void] {
  const [wanted, setWanted] = useOpenState(open, { open: defaultOpen }, onOpenChange);
  const pressed = trigger.state?.pressed ?? false;
  useOnChange(pressed, (on) => {
    if (on) setWanted((state) => reduceSpatialDialog(state, { type: "trigger" }));
  });
  return [open ?? wanted.open, setWanted];
}

/**
 * The board's face under its close control: the title (.gz-dialog__title, size-xl on the heading line) and the
 * line under it (.gz-dialog__description, size-sm in --gz-text-muted), and the row where the app's own begin,
 * a grid gap under the last of them (.gz-dialog and .gz-sheet: gap var(--gz-space-4)).
 */
export function SpatialBoardBody({
  title,
  description,
  gap,
  children,
}: {
  title: string;
  description?: string;
  /** The grid gap between the rows, in design px (the rule's gap token). */
  gap: number;
  children?: React.ReactNode;
}) {
  const frame = useSpatialFrame();
  const measure = useSpatialMeasure();
  if (!frame) return null;
  const width = frame.width;
  const titleBlock = measure(title, "heading", width);
  const descriptionBlock = description ? measure(description, "small", width) : null;
  const heights = descriptionBlock ? [titleBlock.height, descriptionBlock.height] : [titleBlock.height];
  const tops = boardRows(heights, gap);
  // The app's rows are the grid's next items: a grid gap under the last of the board's own.
  const at = boardRowsEnd(heights, gap);
  return (
    <>
      <SpatialText variant="heading" box={{ x: 0, y: tops[0], width, height: titleBlock.height }} maxWidth={width}>
        {title}
      </SpatialText>
      {description && descriptionBlock && (
        <SpatialText variant="small" tone="muted" box={{ x: 0, y: tops[1], width, height: descriptionBlock.height }} maxWidth={width}>
          {description}
        </SpatialText>
      )}
      <SpatialBoardFlowContext.Provider value={{ at, width }}>{children}</SpatialBoardFlowContext.Provider>
    </>
  );
}

/**
 * The kit's close control of a floating board (.gz-dialog__close, .gz-sheet__close): an outline icon-sm button
 * (.gz-button--icon.gz-button--sm) with the close glyph, whose 2D rule stands it 10px inside the border box.
 * It is drawn by the board itself, in the corner of the room the rule keeps for the content.
 */
export type SpatialBoardCloseProps = {
  id?: string;
  /** Which board's corner it stands in: its rule keeps the room and the border the control measures from. */
  finish: Extract<SpatialLayerKind, "dialog" | "sheet">;
  onPress?: () => void;
  material?: GoozzSpatialMaterial;
};

export function SpatialBoardClose({ id, finish, onPress, material }: SpatialBoardCloseProps) {
  const controlId = id ?? `spatial-board-close-${React.useId()}`;
  const { tokens, px } = useGoozzSpatialTheme(material);
  const room = useSpatialLayerSpace();
  const { state, pointerHandlers } = useSpatialControl({ id: controlId, label: "Close", onPress });
  const placed = useSpatialPlacement(boxOf(finish, room?.width), 0, [0, 0, 0], px(1));
  const surfaceState: SpatialSurfaceState =
    state.phase === "pressed" ? "pressed" : state.phase === "hovered" ? "hover" : "rest";
  if (!placed.size) return null;
  return (
    <SpatialSurface
      size={placed.size}
      // .gz-button--outline: the face is --gz-surface on its --gz-surface-wall.
      tone="surface"
      finish="button"
      state={surfaceState}
      animate
      focus={state.focused}
      handlers={pointerHandlers}
      hitPadding={tokens.space["2"]}
      position={placed.at}
      name={controlId}
    >
      {/* .gz-button svg: 1.15em, on the md size the button is set in. */}
      <SpatialGlyph glyph="close" size={BOARD.closeGlyphEm * tokens.font.sizeMd} />
    </SpatialSurface>
  );
}

/** Where the close control goes, in design px from the top-left corner of the room the layer gives (dialog-state.ts), or null where there is no room yet. */
function boxOf(finish: "dialog" | "sheet", roomWidth: number | undefined): SpatialBox | undefined {
  if (roomWidth === undefined) return undefined;
  return boardCloseBox(roomWidth, LAYER_RULE[finish].padding);
}

export type SpatialDialogProps = {
  /**
   * The one control that opens and closes the dialog (a SpatialButton, a SpatialCheckbox, ...): pressing it
   * opens what is closed, as DialogTrigger does. It stands where it would without the dialog. While the dialog
   * is open the modal scrim holds the press, as the 2D one holds the page, so the trigger is not pressed again.
   */
  trigger: React.ReactElement;
  /** The title of the dialog (.gz-dialog__title). It names the board for a screen reader. */
  title: string;
  /** The line under the title (.gz-dialog__description). */
  description?: string;
  /** What stands on the board under them, in design px of the row the board keeps for it (useSpatialDialogFlow). */
  children?: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Whether the board wears the kit's close control. Default true, as DialogContent's showCloseButton. */
  showCloseButton?: boolean;
  /**
   * Width of the board, in design px, where a component's own rule keeps a different one
   * (.gz-gallery__viewer's max-width of 420px, for one). Default: the dialog rule's own.
   */
  width?: number;
  /** How far in front of the camera the board stands, in metres. */
  distance?: number;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
};

/**
 * 3D dialog, the .gz-dialog of the kit with real depth: a framed board centred in the view, 440px wide,
 * as tall as what it holds and no taller than the view (past that the content scrolls), that bounces in over a
 * dimmed scene. Press the trigger, the close control in its corner, Escape, or anywhere outside it: it closes.
 */
function SpatialDialog({
  trigger,
  title,
  description,
  children,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  showCloseButton = true,
  width,
  distance,
  material,
}: SpatialDialogProps) {
  // What the control is doing, told through the context it is given below.
  const boardTrigger = useSpatialTrigger();
  const { tokens } = useGoozzSpatialTheme(material);
  // When it opens (dialog-state.ts), and what it tells the app.
  const [open, setWanted] = useBoardOpen(boardTrigger, controlledOpen, defaultOpen, onOpenChange);
  // Enter or Space on the trigger's own node opens and closes the board too, as the 2D trigger's click does.
  const opens = React.useMemo(() => ({ onActivate: () => setWanted((state) => reduceSpatialDialog(state, { type: "trigger" })) }), [setWanted]);
  // The board is as wide as the dialog rule makes it, or as wide as a component's own rule keeps it.
  const boardWidth = width ?? LAYER_RULE.dialog.width;
  return (
    <>
      <SpatialTriggerOpensContext.Provider value={opens}>
        <SpatialTriggerContext.Provider value={boardTrigger.context}>{trigger}</SpatialTriggerContext.Provider>
      </SpatialTriggerOpensContext.Provider>
      {/* The board: its look, its place in the middle of the view, its bounce in and its drop out, its scrim
          and its reading are the layer's, from the rule (LAYER_RULE.dialog). */}
      <SpatialLayer
        kind="dialog"
        size={{ width: boardWidth, height: "auto" }}
        open={open}
        onOpenChange={(next) => setWanted({ open: next })}
        label={title}
        distance={distance}
        material={material}
      >
        <SpatialBoardBody title={title} description={description} gap={tokens.space["4"]}>
          {children}
        </SpatialBoardBody>
        {showCloseButton && <SpatialBoardClose finish="dialog" onPress={() => setWanted((state) => reduceSpatialDialog(state, { type: "close" }))} material={material} />}
      </SpatialLayer>
    </>
  );
}

export { SpatialDialog };
```

npm: `import { SpatialDialog, useSpatialDialogFlow, useBoardOpen, SpatialBoardBody, SpatialBoardClose } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { SpatialBoardFlow } from "@0xtrou/goozz-ui/spatial"`
