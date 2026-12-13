# Spatial Sheet

3D sheet, the `.gz-sheet` of the kit with real depth: a framed board along an edge of the view — 400px across from a side, running the edge's whole length, the whole width from the top or the bottom edge — that slides in (`gz-slide-r`, `-l`, `-t` or `-b`, on `--gz-motion-slow` on `--gz-motion-ease-bounce`) and slides back out when it closes. From the bottom edge it stands flush with it and wears the grabber. A press on the trigger opens it; the close control, Escape, or a press outside closes it.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-sheet/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-sheet`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialA11yMirror, SpatialButton, SpatialProvider, SpatialSheet } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0.1, 0.5, 1.55], fov: 38 }}>
    <SpatialSheet trigger={<SpatialButton label="Build" variant="reward" />} title="Build" side="right">
      <BuildRows />
    </SpatialSheet>
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| trigger | `ReactElement` | `required` | The one control that opens the sheet (a SpatialButton, ...): pressing it opens what is closed, as SheetTrigger does — with the pointer, or with Enter or Space on its node of the mirror, the 2D trigger's click. While the sheet is open the modal scrim holds the press, as the 2D one holds the page. |
| side | `"top" \| "right" \| "bottom" \| "left"` | `"right"` | The edge the sheet slides from and stands along. From a side it is 400px across (.gz-sheet--right: width min(400px, …)) and runs the edge's whole length; from the top or the bottom it runs the width, from the bottom flush with the frame, wearing the grabber (.gz-sheet--bottom::before). |
| title | `string` | `required` | The title (.gz-dialog__title, which the 2D sheet's content is given too). It names the board for a screen reader. |
| description | `string` | – | The line under the title (.gz-dialog__description). It wraps inside the board. |
| children | `ReactNode` | – | What stands on the board under them. Read useSpatialDialogFlow() inside it for the row they begin in and its width, in design px, and lay your controls out with box as on any board. |
| open | `boolean` | `uncontrolled` | Opens and closes the sheet yourself; leave it out and the trigger, the close control, Escape and a press outside do. |
| defaultOpen | `boolean` | `false` | Whether the sheet is open when it first appears. |
| onOpenChange | `(open: boolean) => void` | – | Called when the sheet opens or closes by itself. |
| showCloseButton | `boolean` | `true` | Whether the board wears the kit's close control (.gz-sheet__close, an outline icon-sm button with the close glyph, 10px inside the border box). |
| distance | `number` | `1.2` | How far in front of the camera the board stands, in metres. Farther away, more of the view it has to stand in. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic: the framed board on its --gz-border-frame with its inner 4px frame. Liquid Glass: a clear board with the glass rim and the floating shadow, with no border (glass.css). |

The board is the kit's floating layer (`SpatialLayer`, kind `sheet`): its look, its place along the edge, the room it keeps there, its slide in and its slide out are decided there from the rule, once. Its width, its margins and its padding are the rule's own (`LAYER_RULE.sheet`), and the room it keeps at the edges of the frame is `sheetMargin(side)` from `dialog-state.ts` — 8px every way, but flush at the bottom edge from the bottom sheet, as `.gz-sheet--bottom` writes.

When it opens is the arithmetic of `dialog-state.ts`: the sheet being Radix's Dialog, it opens and closes as the spatial dialog does.

On the mirror it is a `role="dialog"` node with `aria-modal`, named by the title; the focus comes into it when it opens and stays inside while it is, and Escape closes it.

The 2D overlay dims and blurs the page behind the sheet (`backdrop-filter: blur(4px)`). A 3D scene has no page behind it to blur: the layer draws the scrim the overlay is — a plane in `--gz-overlay` (70% of it under Liquid Glass) that fades in and out — and nothing more.

Not carried: the 2D caps of `max-height: 80dvh` (top sheet) and `85dvh` (bottom sheet) — the 3D sheet grows with its content up to the whole of the view, and past that the content scrolls; and the bottom sheet's square bottom corners (`border-radius: … 0 0` with `border-bottom: 0`), for a 3D board rounds all four of them the one `--gz-radius-xl`. The `env(safe-area-inset-*)` of the top and bottom paddings has no counterpart in a 3D view.

### Example

```tsx
import * as React from "react";
import {
  SpatialButton,
  SpatialCheckbox,
  SpatialSheet,
  SpatialText,
  useGoozzSpatialTheme,
  useSpatialDialogFlow,
  type SpatialSheetSide,
} from "@/spatial";
import { useSpatialFrame } from "@/spatial/surface";
import { GoozzConsole, DemoField, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

/** The edges the sheet slides from, as the 2D one is given them. */
const SIDES: SpatialSheetSide[] = ["top", "right", "bottom", "left"];
/** Where the trigger stands on the console, in metres, and how wide it is. */
const TRIGGER = { x: 0.18, y: 0.36, width: 0.42 };
/** .gz-checkbox: 28px square. */
const CHECK_SIDE = 28;

/**
 * One .gz-label row of the build sheet: a checkbox with its name beside it, var(--gz-space-2) apart, on the
 * row's top edge. The checkbox stands where the frame puts its box, at the size the rule gives it.
 */
function OptionRow({ id, text, at, checked, onChange }: { id: string; text: string; at: number; checked: boolean; onChange: (on: boolean) => void }) {
  const frame = useSpatialFrame();
  const { tokens } = useGoozzSpatialTheme();
  if (!frame) return null;
  return (
    <>
      <SpatialCheckbox id={id} label={text} checked={checked} onCheckedChange={onChange} size={CHECK_SIDE * frame.px} position={frame.place({ x: 0, y: at, width: CHECK_SIDE, height: CHECK_SIDE })} />
      <SpatialText variant="small" box={{ x: CHECK_SIDE + tokens.space["2"], y: at + CHECK_SIDE / 2 }}>
        {text}
      </SpatialText>
    </>
  );
}

/** The rows the demo puts on the board: three options and the footer button, on the row the board gives them. */
function BuildRows({ rows, onDone }: { rows: { text: string; id: string; checked: boolean; onChange: (on: boolean) => void }[]; onDone: () => void }) {
  const flow = useSpatialDialogFlow();
  const { tokens } = useGoozzSpatialTheme();
  if (!flow) return null;
  // The rows var(--gz-space-3) apart, the footer button a grid gap under the last one, to the right.
  const rowGap = tokens.space["3"];
  const button = { x: flow.width - 96, y: flow.at + rows.length * (CHECK_SIDE + rowGap) - rowGap + tokens.space["4"], width: 96, height: tokens.size.controlMd };
  return (
    <>
      {rows.map((row, i) => (
        <OptionRow key={row.id} id={`demo-sheet-${row.id}`} text={row.text} at={flow.at + i * (CHECK_SIDE + rowGap)} checked={row.checked} onChange={row.onChange} />
      ))}
      <SpatialButton id="demo-sheet-done" label="Done" variant="primary" box={button} onPress={onDone} />
    </>
  );
}

export default function SpatialSheetDemo() {
  const [side, setSide] = React.useState<SpatialSheetSide>("right");
  const [fields, setFields] = React.useState(true);
  const [trees, setTrees] = React.useState(false);
  const [barn, setBarn] = React.useState(false);
  // The sheet is the app's to open and close: it starts open, so the page shows the board before anyone
  // presses the trigger.
  const [open, setOpen] = React.useState(true);
  return (
    <SpatialDemoFrame
      status={open ? `Sheet from the ${side} — close it with the control in the corner, Escape, or a press outside` : "Closed — press Build"}
      camera={{ position: [0.1, 0.5, 1.55], fov: 38 }}
      target={[0, 0.3, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
      controls={
        <DemoField label="Side">
          <ToggleGroup type="single" value={side} onValueChange={(next) => next && setSide(next as SpatialSheetSide)} aria-label="Which edge the sheet slides from">
            {SIDES.map((one) => (
              <ToggleGroupItem key={one} value={one}>
                {one}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </DemoField>
      }
    >
      <GoozzConsole />
      <SpatialSheet
        trigger={<SpatialButton id="demo-sheet-trigger" label="Build" variant="reward" width={TRIGGER.width} position={[TRIGGER.x, TRIGGER.y, 0.02]} />}
        title="Build"
        description="Choose what the plot grows this season."
        side={side}
        open={open}
        onOpenChange={setOpen}
        // The board stands farther from the camera than a tag would, so the whole of it is in view on the page.
        distance={2.2}
      >
        <BuildRows
          rows={[
            { id: "fields", text: "Fields", checked: fields, onChange: setFields },
            { id: "trees", text: "Trees", checked: trees, onChange: setTrees },
            { id: "barn", text: "Barn", checked: barn, onChange: setBarn },
          ]}
          onDone={() => setOpen(false)}
        />
      </SpatialSheet>
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-sheet.tsx)

```tsx
// The kit's sheet (.gz-sheet in components.css, drawn in 2D by src/components/ui/sheet.tsx on Radix Dialog): a
// framed board that slides in from an edge (gz-slide-r, -l, -t, -b) and slides back out when it closes. The
// board, its place along the edge, how it comes in and goes out, its scrim and how it is read are
// SpatialLayer's, once, from the rule (LAYER_RULE.sheet); this is the rest: when it opens (dialog-state.ts, the
// sheet being Radix's Dialog), the edge it slides from, the room it keeps at the edges of the frame, the
// grabber at the top edge of a bottom sheet, and the title, description and close the dialog board shares.
import * as React from "react";
import type { GoozzSpatialMaterial } from "../material";
import { SpatialTriggerContext, SpatialTriggerOpensContext, useSpatialTrigger } from "../input";
import { SpatialLayer } from "../layer";
import { LAYER_RULE } from "../layer-rule";
import { SpatialSurface, useSpatialFrame } from "../surface";
import { useGoozzSpatialTheme } from "../theme";
import { SHEET_GRABBER, reduceSpatialDialog, sheetMargin, sheetGrabberBox } from "../dialog-state";
import { SpatialBoardBody, SpatialBoardClose, useBoardOpen } from "./spatial-dialog";

/** The edge of the view a sheet slides from, as the 2D one's side prop names it. */
export type SpatialSheetSide = "top" | "right" | "bottom" | "left";

/** The grabber of a bottom sheet (.gz-sheet--bottom::before): 56 by 8 on a 2px outline, centred, pulled 10px up into the padding. */
function SheetGrabber({ material }: { material?: GoozzSpatialMaterial }) {
  const frame = useSpatialFrame();
  const { tokens, colors } = useGoozzSpatialTheme(material);
  if (!frame) return null;
  return (
    <SpatialSurface
      size={[SHEET_GRABBER.width * frame.px, SHEET_GRABBER.height * frame.px]}
      // var(--gz-surface-sunken), on a 2px outline, round at the ends, with no relief of its own.
      tone="sunken"
      finish="plain"
      relief="flat"
      depth={0}
      band={0}
      radius={tokens.radius.full}
      border={SHEET_GRABBER.border}
      wall={colors.outline}
      animate={false}
      hitPadding={0}
      position={frame.place(sheetGrabberBox(frame.width))}
      name="spatial-sheet-grabber"
    />
  );
}

export type SpatialSheetProps = {
  /**
   * The one control that opens and closes the sheet (a SpatialButton, ...): pressing it opens what is closed,
   * as SheetTrigger does. It stands where it would without the sheet. While the sheet is open the modal scrim
   * holds the press, as the 2D one holds the page, so the trigger is not pressed again.
   */
  trigger: React.ReactElement;
  /** The title of the sheet (.gz-dialog__title, which the 2D sheet's content is given too). It names the board for a screen reader. */
  title: string;
  /** The line under the title (.gz-dialog__description). */
  description?: string;
  /** The edge the sheet slides from. The 2D default: "right". */
  side?: SpatialSheetSide;
  /** What stands on the board under the title and the description, in design px of the row the board keeps for it (useSpatialDialogFlow). */
  children?: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Whether the board wears the kit's close control. Default true, as SheetContent's showCloseButton. */
  showCloseButton?: boolean;
  /** How far in front of the camera the board stands, in metres. */
  distance?: number;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
};

/**
 * 3D sheet, the .gz-sheet of the kit with real depth: a framed board along an edge of the view — 400px
 * across from a side, the whole width from the top or the bottom edge — that slides in on its springy settle
 * and slides back out when it closes. From the bottom edge it stands flush with it and wears the grabber.
 * Press the trigger, the close control in its corner, Escape, or anywhere outside it: it closes.
 */
function SpatialSheet({
  trigger,
  title,
  description,
  side = "right",
  children,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  showCloseButton = true,
  distance,
  material,
}: SpatialSheetProps) {
  // What the control is doing, told through the context it is given below.
  const boardTrigger = useSpatialTrigger();
  const { tokens } = useGoozzSpatialTheme(material);
  // When it opens (dialog-state.ts, the sheet being Radix's Dialog), and what it tells the app.
  const [open, setWanted] = useBoardOpen(boardTrigger, controlledOpen, defaultOpen, onOpenChange);
  // Enter or Space on the trigger's own node opens and closes the board too, as the 2D trigger's click does.
  const opens = React.useMemo(() => ({ onActivate: () => setWanted((state) => reduceSpatialDialog(state, { type: "trigger" })) }), [setWanted]);
  return (
    <>
      <SpatialTriggerOpensContext.Provider value={opens}>
        <SpatialTriggerContext.Provider value={boardTrigger.context}>{trigger}</SpatialTriggerContext.Provider>
      </SpatialTriggerOpensContext.Provider>
      {/* The board: its look, its place along the edge, the room it keeps there, its slide in and its slide
          out, its scrim and its reading are the layer's, from the rule (LAYER_RULE.sheet). */}
      <SpatialLayer
        kind="sheet"
        size={{ width: LAYER_RULE.sheet.width, height: "auto" }}
        side={side}
        margin={sheetMargin(side)}
        open={open}
        onOpenChange={(next) => setWanted({ open: next })}
        label={title}
        distance={distance}
        material={material}
      >
        {/* The grabber is the first row of a bottom sheet, above the padding the body begins in. */}
        {side === "bottom" && <SheetGrabber material={material} />}
        <SpatialBoardBody title={title} description={description} gap={tokens.space["4"]}>
          {children}
        </SpatialBoardBody>
        {showCloseButton && <SpatialBoardClose finish="sheet" onPress={() => setWanted((state) => reduceSpatialDialog(state, { type: "close" }))} material={material} />}
      </SpatialLayer>
    </>
  );
}

export { SpatialSheet };
```

npm: `import { SpatialSheet } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { SpatialSheetSide } from "@0xtrou/goozz-ui/spatial"`
