var e=`// The pieces of the wallet bar's chip that stand apart from the bar's own layout (spatial-currency-bar.tsx): the
// amount counting to its new value on the frame loop, the delta pill that rises off a chip (.gz-currency__delta,
// gz-currency-rise), the green "+" of a chip (.gz-currency__add), \`At\`, which stands what it holds at a box of the
// face it is on, and \`ChipBody\`, the chip's face and everything that stands on it. Every length and word is the rule's,
// read once in currency-bar-state.ts.
import * as React from "react";
import { useFrame } from "@react-three/fiber";
import type { Currency } from "@/components/ui/economy-core";
import { cssColorText, cssInsetShadows, withVars } from "./css";
import {
  CURRENCY_ANIMATION,
  CURRENCY_FONT,
  CURRENCY_RULE,
  CURRENCY_TIMING,
  capFraction,
  chipText,
  countAt,
  deltaText,
  fillLabel,
  type ChipLayout,
  type CurrencyBarLabels,
  type CurrencyBarSize,
  type CurrencyDelta,
} from "./currency-bar-state";
import { GLASS_FLOAT } from "./character-state";
import { paintCap } from "./currency-bar-paint";
import { formatAmount } from "./economy-state";
import { SpatialGlyph } from "./glyph";
import { SpatialIcon } from "./icon";
import { SpatialImage } from "./image";
import { SpatialCast } from "./cast";
import { useSpatialControl } from "./input";
import { prefersReducedMotion, type GoozzSpatialMaterial } from "./material";
import { drawRoundedRect } from "./paint";
import { SpatialPaint } from "./paint-plane";
import { SpatialPoseGroup } from "./pose-group";
import { paintInsetShadows } from "./shadows";
import { SPATIAL_PLANE_GAP, SpatialSurface, useSpatialFrame, type SpatialBox } from "./surface";
import { SpatialText, useSpatialMeasure } from "./text";
import type { SpatialTextStyle } from "./text-style";
import { useGoozzSpatialTheme } from "./theme";
import { useKitAnimation, useSpatialPose } from "./use-motion";

export function useCount(target: number): number {
  const [shown, setShown] = React.useState(target);
  const current = React.useRef(target);
  const run = React.useRef<{ from: number; to: number; elapsed: number } | null>(null);
  React.useEffect(() => {
    if (current.current === target) {
      run.current = null;
    } else if (prefersReducedMotion()) {
      current.current = target;
      run.current = null;
      setShown(target);
    } else {
      run.current = { from: current.current, to: target, elapsed: 0 };
    }
  }, [target]);
  useFrame((_, delta) => {
    const counting = run.current;
    if (!counting) return;
    counting.elapsed += Math.min(delta, 0.1) * 1000;
    const next = countAt(counting.from, counting.to, counting.elapsed);
    if (next !== current.current) {
      current.current = next;
      setShown(next);
    }
    if (counting.elapsed >= CURRENCY_TIMING.countMs) run.current = null;
  });
  return shown;
}

/** A delta pill that rises off a chip and fades (.gz-currency__delta, gz-currency-rise). */
export function DeltaPill({ delta, compact, size, chipHeight, material }: { delta: CurrencyDelta; compact: boolean; size: CurrencyBarSize; chipHeight: number; material?: GoozzSpatialMaterial }) {
  const { tokens, px } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const r = CURRENCY_RULE;
  const u = CURRENCY_FONT[size] * r.deltaEm;
  const style: SpatialTextStyle = { size: u, weight: tokens.font.weightHeavy, lineHeight: r.deltaLineHeight };
  const text = deltaText(delta.amount, compact);
  const block = measure(text, style);
  const width = block.width + 2 * r.deltaPadXEm * u + 2 * r.deltaBorder;
  const height = block.height + 2 * r.deltaPadY + 2 * r.deltaBorder;
  const rise = useSpatialPose(useKitAnimation(CURRENCY_ANIMATION.rise), delta.key);
  return (
    // .gz-currency__deltas: centred on the chip, its bottom edge on the chip's top.
    <group position={[0, (chipHeight / 2 + height / 2) * px(1), 6 * SPATIAL_PLANE_GAP]}>
      <SpatialPoseGroup pose={rise} unit={px(1)}>
        <SpatialSurface
          size={[width * px(1), height * px(1)]}
          tone={delta.amount > 0 ? "success" : "danger"}
          material={material}
          finish="plain"
          relief="flat"
          border={r.deltaBorder}
          band={0}
          radius={tokens.radius.full}
          animate={false}
        >
          <SpatialText variant={style} box={{ x: 0, y: 0, width, height }} align="center">
            {text}
          </SpatialText>
        </SpatialSurface>
      </SpatialPoseGroup>
    </group>
  );
}

/** What stands at a box of the face it is on: the frame is the surface's, so this runs inside it. */
export function At({ box, lift = 1, children }: { box: SpatialBox; lift?: number; children: React.ReactNode }) {
  const frame = useSpatialFrame();
  return frame ? <group position={frame.place(box, lift)}>{children}</group> : null;
}

/** The green "+" of a chip (.gz-currency__add): a round block on its drop, which sinks when pressed. */
export function AddButton({ id, label, box, onPress, size, material }: { id: string; label: string; box: SpatialBox; onPress: () => void; size: CurrencyBarSize; material?: GoozzSpatialMaterial }) {
  const { tokens, px, colors } = useGoozzSpatialTheme(material);
  const frame = useSpatialFrame();
  const { state, pointerHandlers } = useSpatialControl({ id, label, onPress });
  if (!frame) return null;
  const r = CURRENCY_RULE;
  const drop = state.phase === "pressed" ? r.addDropPress : state.phase === "hovered" ? r.addDropHover : r.addDrop;
  const glyph = r.addGlyphEm * CURRENCY_FONT[size];
  return (
    <SpatialSurface
      size={[box.width * px(1), box.height * px(1)]}
      tone="success"
      shape="circle"
      material={material}
      finish="plain"
      relief="raised"
      depth={Math.max(tokens.depth.press, drop)}
      wall={colors.outline}
      band={0}
      border={r.addBorder}
      animate={false}
      focus={state.focused}
      handlers={pointerHandlers}
      hitPadding={tokens.space["1"]}
      position={frame.place(box, 1)}
    >
      <SpatialGlyph glyph="plus" size={glyph} />
    </SpatialSurface>
  );
}

export type ChipProps = {
  barId: string;
  id: string;
  currency: Currency;
  value: number;
  cap?: number;
  compact: boolean;
  size: CurrencyBarSize;
  alert: number | null;
  canAdd: boolean;
  onAdd?: (id: string) => void;
  onSelect?: (id: string) => void;
  labels: CurrencyBarLabels;
  layout: ChipLayout;
  /** Where the chip's centre stands in the bar, in metres. */
  at: [number, number, number];
  material?: GoozzSpatialMaterial;
};

/** The face and what stands on it, for a chip that is a button or not (its controls are the callers'). */
export function ChipBody(props: ChipProps & { shown: number; deltas: CurrencyDelta[]; handlers?: React.ComponentProps<typeof SpatialSurface>["handlers"]; phase?: "rest" | "hovered" | "pressed"; focused?: boolean }) {
  const { barId, id, currency, cap, compact, size, alert, canAdd, onAdd, labels, layout, at, material, shown, deltas, handlers, phase = "rest", focused = false } = props;
  const { tokens, px, colors, read } = useGoozzSpatialTheme(material);
  const r = CURRENCY_RULE;
  const u = CURRENCY_FONT[size];
  const glass = colors.isGlass && alert === null;
  const border = tokens.border.thin;
  const each = px(1);
  const radius = tokens.radius.full;
  const valueStyle: SpatialTextStyle = { size: u, weight: tokens.font.weightHeavy, lineHeight: r.lineHeight };
  const maxStyle: SpatialTextStyle = { size: u * r.maxEm, weight: tokens.font.weightStrong, lineHeight: r.lineHeight };
  const chipId = \`\${barId}-\${id}\`;
  const text = chipText(labels, currency.label, props.value, cap);

  // The chip's face besides the surface's own: the well (a danger chip has the bevel in its place) and the wash of a pressed main part.
  const face = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      if (glass) return;
      const pad = { x: border * k, y: border * k, w: (layout.width - 2 * border) * k, h: (layout.height - 2 * border) * k };
      const shadows = cssInsetShadows(alert === null ? r.wellShadow : r.alertShadow, read);
      if (!shadows) throw new Error(\`Goozz Spatial: "\${alert === null ? r.wellShadow : r.alertShadow}" cannot be read as the shadow of a chip\`);
      paintInsetShadows(ctx, shadows, pad, k, Math.max(0, radius - border) * k);
    },
    [glass, alert, border, layout.width, layout.height, radius, read, r.wellShadow, r.alertShadow],
  );
  const wash = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      const words = phase === "pressed" ? r.pressWash : r.hoverWash;
      const fill = cssColorText(words, read);
      if (!fill) throw new Error(\`Goozz Spatial: "\${words}" cannot be read as the wash of a chip\`);
      drawRoundedRect(ctx, 0, 0, (layout.width - 2 * border) * k, (layout.height - 2 * border) * k, (radius - border) * k);
      ctx.fillStyle = fill;
      ctx.fill();
    },
    [phase, read, layout.width, layout.height, border, radius, r.pressWash, r.hoverWash],
  );

  const capColours = React.useMemo(() => {
    const fillWords = cap != null && props.value >= cap ? "var(--gz-success-bright)" : (currency.color ?? "var(--gz-reward)");
    const reads = withVars(read, {});
    return { outline: colors.outline, track: colors.surface, fill: cssColorText(fillWords, reads) ?? colors.reward };
  }, [cap, props.value, currency.color, read, colors]);
  const paintCapBar = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      if (layout.cap && cap != null) paintCap(ctx, k, layout.cap, r.capBorder, capFraction(shown, cap), capColours);
    },
    [layout.cap, cap, shown, capColours, r.capBorder],
  );

  const shake = useSpatialPose(useKitAnimation(CURRENCY_ANIMATION.shake[alert ?? 0]), alert, alert !== null);
  const at2 = (box: { x: number; y: number; width: number; height: number }) => ({ x: box.x + box.width / 2, y: box.y + box.height / 2 });

  return (
    <group position={at} name={chipId} userData={{ spatialLabel: text }}>
      <SpatialPoseGroup pose={shake} unit={each}>
        {/* glass.css: box-shadow var(--gz-glass-rim), var(--gz-glass-float): the rim is the surface's own, the float falls behind the capsule. */}
        {glass && <SpatialCast size={[layout.width * each, layout.height * each]} radius={radius} shadow={GLASS_FLOAT} />}
        <SpatialSurface
          size={[layout.width * each, layout.height * each]}
          tone={alert !== null ? "danger" : glass ? "surface" : "sunken"}
          material={material}
          finish="plain"
          relief={glass ? "flat" : "raised"}
          // .gz-currency: 0 3px 0 var(--gz-outline) under the well; the drop is the outline, as on every block whose wall it names.
          depth={r.drop}
          wall={colors.outline}
          band={0}
          border={glass ? 0 : border}
          radius={radius}
          animate={false}
          focus={focused}
          paint={face}
          handlers={handlers}
          hitPadding={0}
        >
          {/* button.gz-currency__main:hover and :active: a wash of the ink over the chip */}
          {(phase === "hovered" || phase === "pressed") && handlers && (
            <SpatialPaint size={{ width: layout.width - 2 * border, height: layout.height - 2 * border }} radius={radius - border} paint={wash} unit={each} />
          )}
          {typeof currency.icon === "string" ? (
            <At box={layout.icon}>
              <SpatialImage src={currency.icon} fit="contain" size={layout.icon} unit={each} />
            </At>
          ) : currency.icon != null ? (
            <SpatialIcon icon={currency.icon} size={layout.icon.width} at={at2(layout.icon)} lift={1} />
          ) : null}
          <SpatialText variant={valueStyle} box={layout.value}>
            {formatAmount(shown, compact)}
          </SpatialText>
          {layout.max && cap != null && (
            <SpatialText variant={maxStyle} tone={alert !== null ? "auto" : "muted"} box={layout.max}>
              {\`/ \${formatAmount(cap, compact)}\`}
            </SpatialText>
          )}
          {layout.cap && (
            <At box={layout.cap}>
              <SpatialPaint size={layout.cap} radius={layout.cap.height / 2} paint={paintCapBar} unit={each} />
            </At>
          )}
          {canAdd && layout.add && (
            <AddButton id={\`\${chipId}-add\`} label={fillLabel(labels.add, { currency: currency.label })} box={layout.add} onPress={() => onAdd?.(id)} size={size} material={material} />
          )}
        </SpatialSurface>
        {deltas.map((delta) => (
          <DeltaPill key={delta.key} delta={delta} compact={compact} size={size} chipHeight={layout.height} material={material} />
        ))}
      </SpatialPoseGroup>
    </group>
  );
}
`;export{e as default};