var e=`// The kit's tooltip (.gz-tooltip in components.css, drawn in 2D by src/components/ui/tooltip.tsx on Radix): a little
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

/** Runs \`effect\` when \`value\` is no longer what it was on the render before, and not on the first one: a tag that starts open is not closed for a pointer that was never there. */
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
  // The pointer rests on the control for \`delay\`: then, and not before, the tag is told it may come in.
  React.useEffect(() => {
    if (!hovered) return;
    const timer = window.setTimeout(() => setWanted((state) => reduceTooltip(state, { type: "tick", ms: delay })), delay);
    return () => window.clearTimeout(timer);
  }, [hovered, delay]);

  const open = controlledOpen ?? wanted.open;
  // The tag's layer has an id of its own, which the control names in aria-describedby while the tag is open (Radix's Tooltip).
  const layerId = \`tooltip-\${React.useId()}\`;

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
`;export{e as default};