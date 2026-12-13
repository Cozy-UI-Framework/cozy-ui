var e=`// The kit's popover (.gz-popover in components.css, drawn in 2D by src/components/ui/popover.tsx on Radix): a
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

/** Runs \`effect\` when \`value\` is no longer what it was on the render before, and not on the first one: a board that starts open is not closed for a press that was never there. */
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
  const layerId = \`popover-\${React.useId()}\`;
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
`;export{e as default};