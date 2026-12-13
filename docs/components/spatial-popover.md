# Spatial Popover

3D popover, the `.gz-popover` of the kit with real depth: a framed board 300px wide on a 3px outline — under Liquid Glass a clear pane with the glass rim and no arrow — that pops in (`gz-pop`, on `--gz-motion-base`) under the control that opens it, side bottom, align centre, 8px away, with an arrow of `--gz-outline` pointing at it, and fades out (`gz-fade-out`, on `--gz-motion-fast`) when it closes. Give it the one control and what the board holds, in design px of the room its rule keeps (useSpatialFrame): the board, its place beside the trigger, its arrow, how it is read and how it moves are the floating layer's, from the rule. It shows all of what it holds: `.gz-popover` scrolls nothing, so the board grows as tall as its content.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-popover/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-popover`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialButton, SpatialPopover, SpatialText } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialPopover trigger={<SpatialButton label="Plot size" />} label="Plot size">
      <SpatialText>Bigger plots take longer to till.</SpatialText>
    </SpatialPopover>
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| trigger | `ReactElement` | `required` | The one control that opens and closes the board (a SpatialButton, a SpatialCheckbox, ...): pressing it toggles the popover, as PopoverTrigger does. It stands where it would without the popover. |
| label | `string` | `required` | The accessible name of the board. The 2D one is named by what it holds: PopoverContent is role="dialog". |
| children | `ReactNode` | – | What stands on the board, in design px of the room its rule keeps for it (useSpatialFrame), inside the border. The board shows all of it: its rule scrolls nothing. |
| open | `boolean` | `uncontrolled` | Opens and closes the board yourself; leave it out and the trigger does. |
| defaultOpen | `boolean` | `false` | Whether the board is open when it first appears. |
| onOpenChange | `(open: boolean) => void` | – | Called when the board opens or closes by itself — by the trigger, Escape or a press outside. |
| width | `number` | `300` | The board's width, in design px: the 300px of .gz-popover. |
| side | `"top" \| "right" \| "bottom" \| "left"` | `"bottom"` | The side of the trigger the board stands on, 8px away (PopoverContent's sideOffset). Where it would leave the frame it is turned to the side that keeps it inside. |
| align | `"start" \| "center" \| "end"` | `"center"` | How the board lines up with the trigger, as PopoverContent's align. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic: a board on a 3px outline with the arrow. Liquid Glass: a clear pane with the glass rim and the floating shadow, with no border and no arrow (glass.css). |

The board is the kit's floating layer (`SpatialLayer`, kind `popover`): its look, its place beside the trigger, its pop in and its fade out, its arrow, and the outside press and Escape that close it are decided there from the rule, once, as they are for a tooltip, a menu, a dialog, a sheet and a toast.

When it opens is the arithmetic of `popover-state.ts`, as the 2D one does it (Radix Popover): the trigger toggles it, and whatever asks it to close closes it.

The trigger tells the popover what it is doing through `SpatialTriggerContext`, without knowing what wraps it: every control built on `useSpatialControl` can open one, and nothing in the control changes.

The board shows all of what it holds: `.gz-popover` scrolls nothing, so its window is not scrollable and the board grows as tall as its content (the floating layer's rule, LAYER_RULE.popover).

Mount `<SpatialA11yMirror />` inside `<SpatialProvider>` so the board is a real `role="dialog"` node that Escape closes. The trigger says on the mirror what the 2D one says: `aria-haspopup="dialog"` and `aria-expanded` for whether the board is open, and Enter or Space on it opens and closes the board, as the 2D trigger's click does. `aria-controls` is not carried: the board's node has no id of its own on the mirror.

### Example

```tsx
import * as React from "react";
import { SpatialButton, SpatialInput, SpatialPopover, SpatialText, useGoozzSpatialTheme, useSpatialMeasure } from "@/spatial";
import { useSpatialFrame } from "@/spatial/surface";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** Where the trigger stands on the console, in metres. */
const TRIGGER = { x: 0, y: 0.56, z: 0.02 };

/**
 * The rows the demo puts on the board, in the room its rule keeps for them (useSpatialFrame): the title and
 * the line under it, then the two fields of the 2D demo, each a caption of 80px (5rem) and a field on one row.
 */
function PlotRows() {
  const frame = useSpatialFrame();
  const { tokens } = useGoozzSpatialTheme();
  const measure = useSpatialMeasure();
  if (!frame) return null;
  const width = frame.width;
  const title = measure("Plot size", "body");
  const line = measure("Bigger plots take longer to till.", "small", width);
  // The 2D demo's grid: a --gz-space-1 between the title and its line, a --gz-space-3 between the blocks.
  const gridY = title.height + tokens.space["1"] + line.height + tokens.space["3"];
  // grid-cols-[5rem_1fr]: the caption 80px, the field the width left to it, on rows a grid gap apart.
  const caption = 80;
  const field = { width: width - caption - tokens.space["3"], height: tokens.size.controlMd };
  const depthY = gridY + field.height + tokens.space["3"];
  // items-center: a caption stands centred on its field's line.
  const widthCaption = measure("Width", "small").height;
  const depthCaption = measure("Depth", "small").height;
  return (
    <>
      <SpatialText variant="body" box={{ x: 0, y: 0, width, height: title.height }} maxWidth={width}>
        Plot size
      </SpatialText>
      <SpatialText variant="small" tone="muted" box={{ x: 0, y: title.height + tokens.space["1"], width, height: line.height }} maxWidth={width}>
        Bigger plots take longer to till.
      </SpatialText>
      <SpatialText variant="small" box={{ x: 0, y: gridY + (field.height - widthCaption) / 2, width: caption, height: widthCaption }}>
        Width
      </SpatialText>
      <SpatialInput id="demo-popover-width" label="Width" defaultValue="3 tiles" box={{ x: caption + tokens.space["3"], y: gridY, ...field }} />
      <SpatialText variant="small" box={{ x: 0, y: depthY + (field.height - depthCaption) / 2, width: caption, height: depthCaption }}>
        Depth
      </SpatialText>
      <SpatialInput id="demo-popover-depth" label="Depth" defaultValue="2 tiles" box={{ x: caption + tokens.space["3"], y: depthY, ...field }} />
    </>
  );
}

export default function SpatialPopoverDemo() {
  // The board is open from the start, so the page shows it before anyone presses the trigger.
  const [open, setOpen] = React.useState(true);
  return (
    <SpatialDemoFrame
      status={open ? "Popover open — close it with Escape or a press outside" : "Closed — press Plot size"}
      camera={{ position: [0, 0.14, 2.6], fov: 38 }}
      target={[0, 0.14, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      {/* The 2D demo's board, on the 2D demo's trigger (an outline button) that opens and closes it: under it, centred, with its arrow. */}
      <SpatialPopover
        trigger={<SpatialButton id="demo-popover-trigger" label="Plot size" variant="outline" width={0.42} position={[TRIGGER.x, TRIGGER.y, TRIGGER.z]} />}
        label="Plot size"
        open={open}
        onOpenChange={setOpen}
      >
        <PlotRows />
      </SpatialPopover>
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-popover.tsx)

```tsx
// The kit's popover (.gz-popover in components.css, drawn in 2D by src/components/ui/popover.tsx on Radix): a
// board of whatever the app puts on it, 300px wide, anchored under the control that opens it (Radix's side
// bottom, align centre, sideOffset 8, an arrow 16 by 8 of --gz-outline pointing at it), that pops in (gz-pop)
// and fades out (gz-fade-out), and closes when Escape is struck or something outside is pressed. The board —
// its look, its place beside the trigger, how it comes in and goes out, its arrow, how it is dismissed and how
// it is read — is SpatialLayer's, once, from the rule (LAYER_RULE.popover); this is the rest: when it opens
// (popover-state.ts) and the control it hangs on, which goes on telling what it is doing through
// SpatialTriggerContext without knowing what wraps it. The board shows all of what it holds: its rule scrolls
// nothing (.gz-popover has no overflow of its own), so the board grows as tall as its content.
import * as React from "react";
import * as THREE from "three";
import type { GoozzSpatialMaterial } from "../material";
import { SpatialTriggerContext, SpatialTriggerOpensContext, useSpatialTrigger } from "../input";
import { mirrorLayerDom } from "../mirror-state";
import { useOpenState } from "../use-open";
import { SPATIAL_HOLDS_TRIGGER, SpatialLayer } from "../layer";
import { LAYER_RULE } from "../layer-rule";
import type { SpatialLayerAlign, SpatialLayerSide, LayerMargin } from "../layer-layout";
import { POPOVER_CLOSED, reducePopoverOpen, type PopoverState } from "../popover-state";

/** Runs `effect` when `value` is no longer what it was on the render before, and not on the first one: a board that starts open is not closed for a press that was never there. */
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

export type SpatialPopoverProps = {
  /**
   * The one control that opens and closes the board (a SpatialButton, a SpatialCheckbox, ...): pressing it
   * toggles the popover, as PopoverTrigger does. It stands where it would without the popover. While the board
   * is open the trigger is its own: a press on it closes the board again, and does not reach what is behind it.
   */
  trigger: React.ReactElement;
  /** The accessible name of the board. The 2D one is named by what it holds: PopoverContent is role="dialog". */
  label: string;
  /** What stands on the board, in design px of the room its rule keeps for it (useSpatialFrame), inside the border. */
  children?: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The board's width, in design px. Default: the 300px of .gz-popover. */
  width?: number;
  /**
   * The room the board keeps around what it holds at every edge, in design px. Default: the 16px of .gz-popover
   * (var(--gz-space-4)). A board of the kit's own may keep another: .gz-dt__pop keeps --gz-space-2.
   */
  padding?: Partial<LayerMargin>;
  /** The side of the trigger the board stands on. The 2D default: "bottom". */
  side?: SpatialLayerSide;
  /** How the board lines up with the trigger. The 2D default: "center", as PopoverContent writes it. */
  align?: SpatialLayerAlign;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
};

/**
 * 3D popover, the .gz-popover of the kit with real depth: a framed board of whatever the app puts on it,
 * 300px wide, that pops in under the control that opens it (gz-pop), with an arrow to it, and fades out
 * (gz-fade-out) when it closes. Press the trigger again, strike Escape, or press anywhere outside it: it
 * closes, as the 2D one does.
 */
function SpatialPopover({
  trigger,
  label,
  children,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  width = LAYER_RULE.popover.width,
  padding,
  side,
  align,
  material,
}: SpatialPopoverProps) {
  // What the control is doing, told through the context it is given below.
  const boardTrigger = useSpatialTrigger();
  // The control's own group: what it draws is what the board stands beside.
  const anchor = React.useRef<THREE.Group>(null);

  // ---- when the board opens (popover-state.ts)

  const [wanted, setWanted] = useOpenState<PopoverState>(controlledOpen, defaultOpen ? { open: true } : POPOVER_CLOSED, onOpenChange);
  const pressed = boardTrigger.state?.pressed ?? false;
  useOnChange(pressed, (down) => {
    if (down) setWanted((state) => reducePopoverOpen(state, { type: "trigger" }));
  });
  const open = controlledOpen ?? wanted.open;
  // The trigger says what it opens and whether it is open, as Radix's PopoverTrigger does (aria-haspopup="dialog"),
  // and the board is told when Enter or Space on the trigger's own node activates it: it opens and closes as by
  // the pointer.
  const layerId = `popover-${React.useId()}`;
  const opens = React.useMemo(
    () => ({ haspopup: "dialog" as const, expanded: open, controls: open ? mirrorLayerDom(layerId) : undefined, onActivate: () => setWanted((state) => reducePopoverOpen(state, { type: "trigger" })) }),
    [open, layerId],
  );

  return (
    <>
      <group ref={anchor} userData={SPATIAL_HOLDS_TRIGGER}>
        <SpatialTriggerOpensContext.Provider value={opens}>
          <SpatialTriggerContext.Provider value={boardTrigger.context}>{trigger}</SpatialTriggerContext.Provider>
        </SpatialTriggerOpensContext.Provider>
      </group>
      {/* The board: its look, its place under the trigger, its pop in and its fade out, its arrow, and the
          outside press and Escape that close it are the layer's, from the rule (LAYER_RULE.popover, dismissible). */}
      <SpatialLayer
        kind="popover"
        id={layerId}
        size={{ width, height: "auto" }}
        anchor={anchor}
        padding={padding}
        side={side}
        align={align}
        open={open}
        onOpenChange={(next) => setWanted({ open: next })}
        label={label}
        material={material}
      >
        {children}
      </SpatialLayer>
    </>
  );
}

export { SpatialPopover };
```

npm: `import { SpatialPopover } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
