# Spatial Tooltip

3D tooltip, the `.gz-tooltip` of the kit with real depth: a little tag in `--gz-tooltip` on a 4px outline, with an arrow to the control it explains, that swings in (`gz-swing`, on `--gz-motion-slow`) when the pointer has rested on the control for 120ms, or at once when the keyboard focus comes to it, and fades out when the pointer leaves. Wrap one control in it and say what the tooltip says: the board, where it stands beside the control, how it is read and how it moves are the floating layer's, from the rule.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-tooltip/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-tooltip`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialButton, SpatialTooltip } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialTooltip content="Save the village">
      <SpatialButton label="Save" variant="primary" />
    </SpatialTooltip>
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| children | `ReactElement` | `required` | The one control the tooltip explains (a SpatialButton, a SpatialCheckbox, ...). It stands where it would without the tooltip. |
| content | `string` | `required` | What the tooltip says. The tag is as wide as this line, up to 260px (.gz-tooltip max-width); a longer one wraps. Assistive technology reads it as role="tooltip". |
| side | `"top" \| "right" \| "bottom" \| "left"` | `"top"` | The side of the control the tag stands on, 6px away (TooltipContent's sideOffset). Where it would leave the frame it is turned to the side that keeps it inside. |
| open | `boolean` | `uncontrolled` | Opens and closes the tag yourself; leave it out and the pointer and the keyboard do. |
| defaultOpen | `boolean` | `false` | Whether the tag is open when it first appears. |
| onOpenChange | `(open: boolean) => void` | – | Called when the tag opens or closes by itself. |
| delay | `number` | `120` | How long the pointer rests on the control before the tag comes in, in ms (TooltipProvider's delayDuration). The keyboard does not wait. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic: a tag on a 4px outline with an arrow. Liquid Glass: a clear pill with the glass rim and the floating shadow, with no border and no arrow (glass.css). |

The tag is the kit's floating layer (`SpatialLayer`, kind `tooltip`): its look, its place, its swing in and its fade out are decided there from the rule, once, as they are for a popover, a menu, a dialog, a sheet and a toast.

When it opens is the arithmetic of `tooltip-state.ts`, as the 2D tooltip does it: a pointer that rests opens it after `delay`, a pointer that leaves closes it whoever opened it, a focus opens it at once, a press on the control closes it.

The control tells the tooltip what it is doing through `SpatialTriggerContext`, without knowing what wraps it: every control built on `useSpatialControl` can take a tooltip, and nothing in the control changes.

The text is size-sm on a line 1.4 times its size, in `--gz-tooltip-text`, as `.gz-tooltip` writes it.

Mount `<SpatialA11yMirror />` inside `<SpatialProvider>` so the tag is a real `role="tooltip"` node for screen readers. While the tag is open the control names it in `aria-describedby` on the mirror, as the 2D trigger does.

### Example

```tsx
import * as React from "react";
import { SpatialButton, SpatialCheckbox, SpatialText, SpatialTooltip, useGoozzSpatialTheme, useSpatialMeasure } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** Width of the buttons of the demo, in metres, and the row they stand on. */
const WIDTH = 0.4;
const ROW = 0.36;
/** The row stands left of the middle: the tag to the right of the middle button is as wide as the stage leaves past it, and would be slid back over its own trigger from the middle (the layer keeps a board inside the view). */
const COLUMNS = [-0.6, -0.14, 0.32];
/** Where the checkbox of the last row stands, in metres. */
const CHECK = { x: -0.3, y: 0.04, z: 0.02 };
/** .gz-checkbox: 28px square. */
const CHECK_SIDE = 28;
const WATER = "Water at dawn";

/** A checkbox and its name on one line: .gz-label sets them var(--gz-space-2) apart, centred on the line. */
function WaterRow({ water, onChange }: { water: boolean; onChange: (on: boolean) => void }) {
  const { tokens, px } = useGoozzSpatialTheme();
  const measure = useSpatialMeasure();
  // The name begins a gap past the checkbox's right edge; a text given only a position is centred on it.
  const caption = measure(WATER, "small");
  const left = CHECK.x + (CHECK_SIDE / 2 + tokens.space["2"]) * px(1);
  return (
    <>
      <SpatialTooltip content="Water the crops before the sun is high: a field that is watered in the morning grows a day sooner." side="bottom">
        <SpatialCheckbox id="demo-tooltip-water" label={WATER} checked={water} onCheckedChange={onChange} position={[CHECK.x, CHECK.y, CHECK.z]} />
      </SpatialTooltip>
      <SpatialText variant="small" tone="muted" position={[left + (caption.width / 2) * px(1), CHECK.y, CHECK.z]}>
        {WATER}
      </SpatialText>
    </>
  );
}

export default function SpatialTooltipDemo() {
  const [water, setWater] = React.useState(true);
  // One tag is open from the start, so the page shows the tag before anyone rests a pointer on it.
  const [shown, setShown] = React.useState(false);
  React.useEffect(() => {
    const timer = window.setTimeout(() => setShown(true), 600);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <SpatialDemoFrame
      status={shown ? "Tooltip: Save the village" : "Rest the pointer on a control"}
      camera={{ position: [0.1, 0.5, 1.55], fov: 38 }}
      target={[0, 0.3, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      {/* Above the control (the 2D default), open from the start: the tag and its arrow, standing off the console. */}
      <SpatialTooltip content="Save the village" defaultOpen>
        <SpatialButton id="demo-tooltip-save" label="Save" variant="primary" width={WIDTH} position={[COLUMNS[0], ROW, 0.02]} />
      </SpatialTooltip>
      {/* To the right of the control, and below it. */}
      <SpatialTooltip content="Plant rice in the plot you chose" side="right">
        <SpatialButton id="demo-tooltip-plant" label="Plant" variant="success" width={WIDTH} position={[COLUMNS[1], ROW, 0.02]} />
      </SpatialTooltip>
      <SpatialTooltip content="Nothing to undo yet" side="bottom">
        <SpatialButton id="demo-tooltip-undo" label="Undo" width={WIDTH} position={[COLUMNS[2], ROW, 0.02]} />
      </SpatialTooltip>
      {/* A line too long for one row wraps inside a tag 260px wide. */}
      <WaterRow water={water} onChange={setWater} />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-tooltip.tsx)

```tsx
// The kit's tooltip (.gz-tooltip in components.css, drawn in 2D by src/components/ui/tooltip.tsx on Radix): a little
// tag that swings in beside the control it explains when the pointer rests on the control, or at once when the
// keyboard reaches it. The board, where it stands, how it comes in and goes out and how it is read are
// SpatialLayer's, once, from the rule (LAYER_RULE.tooltip); this is the rest: when the tag opens
// (tooltip-state.ts), how wide it is, and the control it explains, which goes on telling what it is doing
// through SpatialTriggerContext without knowing what wraps it.
import * as React from "react";
import * as THREE from "three";
import type { GoozzSpatialMaterial } from "../material";
import { SpatialTriggerContext, SpatialTriggerDescribedContext, useSpatialTrigger } from "../input";
import { mirrorLayerDom } from "../mirror-state";
import { SPATIAL_HOLDS_TRIGGER, SpatialLayer } from "../layer";
import { LAYER_RULE } from "../layer-rule";
import type { SpatialLayerSide } from "../layer-layout";
import { spatialBorderPx } from "../surface";
import { useGoozzSpatialTheme } from "../theme";
import { layoutTip, reduceTooltip, TOOLTIP, type TipRow } from "../tooltip-state";
import { SpatialDimContext } from "../materials";
import { useOpenState } from "../use-open";
import { SpatialText, useSpatialMeasure } from "../text";

export type SpatialTooltipProps = {
  /**
   * The one control the tooltip explains (a SpatialButton, a SpatialCheckbox, ...): a control built on
   * useSpatialControl, which tells the tooltip what it is doing. It stands where it would without the tooltip.
   */
  children: React.ReactElement;
  /**
   * What the tooltip says. Assistive technology reads it as the control's tooltip. A string is one wrapped line in
   * the kit's tooltip type; rows are lines of a rule's own (a name, a description, a meta line), laid out by
   * layoutTip, as a tag with a head and details has them (.gz-buffs__tipbody).
   */
  content: string | TipRow[];
  /** The widest the tag may be: .gz-tooltip's 260px, or what a rule gives its own (.gz-buffs__tip: 280px). */
  maxWidth?: number;
  /** The side of the control the tag stands on. The 2D default: "top". */
  side?: SpatialLayerSide;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** TooltipProvider's delayDuration: how long the pointer rests on the control before the tag comes in, in ms. */
  delay?: number;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
};

/** Runs `effect` when `value` is no longer what it was on the render before, and not on the first one: a tag that starts open is not closed for a pointer that was never there. */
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

function SpatialTooltip({ children, content, maxWidth = TOOLTIP.maxWidth, side = "top", open: controlledOpen, defaultOpen = false, onOpenChange, delay = TOOLTIP.delay, material }: SpatialTooltipProps) {
  // What the control is doing, told through the context it is given below.
  const trigger = useSpatialTrigger();
  const { tokens, colors } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  // The control's own group: what it draws is what the tag is stood beside.
  const control = React.useRef<THREE.Group>(null);

  // ---- when the tag opens (tooltip-state.ts)

  const [wanted, setWanted] = useOpenState(controlledOpen, { open: defaultOpen }, onOpenChange);
  const hovered = trigger.state?.hovered ?? false;
  const focused = trigger.state?.focused ?? false;
  const pressed = trigger.state?.pressed ?? false;
  useOnChange(hovered, (on) => setWanted((state) => reduceTooltip(state, { type: "hover", on })));
  useOnChange(focused, (on) => setWanted((state) => reduceTooltip(state, { type: "focus", on })));
  useOnChange(pressed, (press) => {
    if (press) setWanted((state) => reduceTooltip(state, { type: "press" }));
  });
  // The pointer rests on the control for `delay`: then, and not before, the tag is told it may come in.
  React.useEffect(() => {
    if (!hovered) return;
    const timer = window.setTimeout(() => setWanted((state) => reduceTooltip(state, { type: "tick", ms: delay })), delay);
    return () => window.clearTimeout(timer);
  }, [hovered, delay]);

  const open = controlledOpen ?? wanted.open;
  // The tag's layer has an id of its own, which the control names in aria-describedby while the tag is open (Radix's Tooltip).
  const layerId = `tooltip-${React.useId()}`;

  // ---- how wide the tag is

  // .gz-tooltip: max-width 260px. A line that fits has only its own width round it, inside the border and the padding.
  const { padding } = LAYER_RULE.tooltip;
  const border = spatialBorderPx("tag", colors.isGlass, tokens);
  const round = 2 * border + padding.left + padding.right;
  const room = maxWidth - round;
  const rows = typeof content === "string" ? null : content;
  const label = typeof content === "string" ? content : content.map((row) => row.parts.map((part) => part.text).join(" ")).join(". ");
  const rich = React.useMemo(() => (rows ? layoutTip(rows, measure, room, 3) : null), [rows, measure, room]);
  const line = typeof content === "string" ? measure(content, "tooltip") : { width: 0, height: 0 };
  const fits = line.width <= room;
  // One that does not wraps inside the full width of the tag.
  const text = typeof content === "string" ? (fits ? line : measure(content, "tooltip", room)) : { width: rich?.width ?? 0, height: rich?.height ?? 0 };
  const width = rich ? rich.width + round : fits ? line.width + round : maxWidth;

  return (
    <>
      <group ref={control} userData={SPATIAL_HOLDS_TRIGGER}>
        <SpatialTriggerDescribedContext.Provider value={open ? mirrorLayerDom(layerId) : undefined}>
          <SpatialTriggerContext.Provider value={trigger.context}>{children}</SpatialTriggerContext.Provider>
        </SpatialTriggerDescribedContext.Provider>
      </group>
      {/* The tag: its look, its place beside the control, its swing in and its fade out are the layer's, from the rule. */}
      <SpatialLayer
        kind="tooltip"
        id={layerId}
        size={{ width, height: "auto" }}
        anchor={control}
        side={side}
        open={open}
        onOpenChange={(next) => setWanted({ open: next })}
        label={label}
        material={material}
      >
        {typeof content === "string" ? (
          // .gz-tooltip: size-sm on a line 1.4 times its size, in --gz-tooltip-text (the ink of the tag).
          <SpatialText variant="tooltip" box={{ x: 0, y: 0, width: width - round, height: text.height }} maxWidth={width - round}>
            {content}
          </SpatialText>
        ) : (
          rich?.placed.map((part, i) => (
            <SpatialDimContext.Provider key={i} value={part.dim}>
              <SpatialText variant={part.style} box={{ x: part.x, y: part.y, width: part.width, height: part.height }} maxWidth={part.width}>
                {part.text}
              </SpatialText>
            </SpatialDimContext.Provider>
          ))
        )}
      </SpatialLayer>
    </>
  );
}

export { SpatialTooltip };
```

npm: `import { SpatialTooltip } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
