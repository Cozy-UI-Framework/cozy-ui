var e=`// The kit's wallet bar with real depth (.gz-currency-bar and .gz-currency in components.css, their Liquid Glass half in
// glass.css, drawn in 2D by src/components/ui/currency-bar.tsx on the money of economy-core.tsx): one pill chip for each
// currency in the wallet, a sunken well on its 3px drop of outline, with the currency's icon, the amount in the kit's
// heaviest weight, and — for a capped currency — "/ max" and a thin bar under the amount. An amount that changes counts
// to its new value on an ease-out cubic while a delta pill rises off the chip (the rule's gz-currency-rise); a chip
// that is hit ("not enough coins") turns danger and shakes (gz-currency-shake). A chip is a button when the app gives
// onCurrencySelect, and carries a green "+" button when it gives onAdd. Every length is read once from the rule in
// currency-bar-state.ts, in em of the bar's own font size. To assistive technology a chip is a status that says its
// amount (a button, when it can be pressed), the "+" a button, and what changed is said once it has settled.
import * as React from "react";
import { DEFAULT_CURRENCIES, type Currency } from "@/components/ui/economy-core";
import {
  CURRENCY_FONT,
  CURRENCY_GAP_TOKEN,
  CURRENCY_LABELS,
  CURRENCY_RULE,
  CURRENCY_TIMING,
  announcement,
  chipText,
  layoutChip,
  layoutCurrencyBar,
  pushDelta,
  type CurrencyBarLabels,
  type CurrencyBarOrientation,
  type CurrencyBarSize,
  type CurrencyDelta,
} from "../currency-bar-state";
import { ChipBody, useCount, type ChipProps } from "../currency-bar-parts";
import { formatAmount } from "../economy-state";
import { SpatialGroupContext, useSpatialControl, useSpatialGroup, useSpatialNote } from "../input";
import { prefersReducedMotion, type GoozzSpatialMaterial } from "../material";
import { useSpatialPlacement, type SpatialBox } from "../surface";
import { useSpatialMeasure } from "../text";
import type { SpatialTextStyle } from "../text-style";
import { useGoozzSpatialTheme } from "../theme";

export type SpatialCurrencyBarProps = {
  /** Stable id for SpatialA11yMirror: automatic when omitted. Every chip takes \`\${id}-\${currencyId}\`. */
  id?: string;
  /** How much of each currency the player has: \`{ coin: 1250, gem: 40 }\`. */
  wallet: Record<string, number>;
  /** Currency definitions by id (label, icon, color), as the 2D \`Currency\`. Default: the kit's coin and gem. */
  currencies?: Record<string, Currency>;
  /** Which currencies to show, in this order. Default: the keys of \`wallet\` that exist in \`currencies\`. */
  show?: string[];
  /** Puts a "+" button on each chip (or those in \`addable\`). Gets the currency id. */
  onAdd?: (currencyId: string) => void;
  /** Currency ids that get the "+" button. Default: all shown, when \`onAdd\` is set. */
  addable?: string[];
  /** Upper limit per currency, e.g. \`{ energy: 60 }\`: shows "35 / 60" and a thin bar. */
  caps?: Record<string, number>;
  /** Turns this chip danger and shakes it, once each time it changes to a currency id. Set it back to null in \`onHighlightEnd\`. */
  highlight?: string | null;
  /** Called with the currency id when the highlight animation is over. */
  onHighlightEnd?: (currencyId: string) => void;
  /** Short amounts: 12500 shows as "12.5K". Default false. */
  compact?: boolean;
  /** The bar's size (--cb-fs 14, 16 or 20px). Default "md". */
  size?: CurrencyBarSize;
  /** Chips in a row or in a column. Default "horizontal". */
  orientation?: CurrencyBarOrientation;
  /**
   * The widest a row of chips may be, in design px, as the 2D bar's \`max-width: 100%\`: a chip that would pass it begins
   * a new line, as \`flex-wrap: wrap\` does. On a board (\`box\` given) it is the box's width. Default: one line.
   */
  maxWidth?: number;
  /** Makes each chip a button (e.g. to open the shop on that currency). Gets the currency id. */
  onCurrencySelect?: (currencyId: string) => void;
  /** Overrides any built-in string (for translation). */
  labels?: Partial<CurrencyBarLabels>;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Where the bar stands on a board (useSpatialFrame), in design px: centred on the box. \`position\` is then not read. */
  box?: SpatialBox;
  /** How far the bar stands off the face it is on, in design px, when \`box\` places it. */
  lift?: number;
};

/** The status a chip says, as a note of the bar's group. */
function ChipNote({ id, text }: { id: string; text: string }) {
  useSpatialNote(id, "status", text);
  return null;
}

/** A chip: counts, floats its deltas, announces what settled; given a control when it is a button. */
function Chip(props: ChipProps) {
  const { barId, id, currency, value, cap, labels, onSelect } = props;
  const shown = useCount(value);
  const [deltas, setDeltas] = React.useState<CurrencyDelta[]>([]);
  const [said, setSaid] = React.useState("");
  const previous = React.useRef(value);
  const pending = React.useRef(0);
  const sequence = React.useRef(0);
  const timers = React.useRef<number[]>([]);
  const settle = React.useRef(0);

  React.useEffect(() => {
    const diff = value - previous.current;
    previous.current = value;
    if (diff === 0) return;
    const key = ++sequence.current;
    setDeltas((all) => pushDelta(all, key, diff));
    timers.current.push(window.setTimeout(() => setDeltas((all) => all.filter((delta) => delta.key !== key)), CURRENCY_TIMING.deltaLifeMs));
    // One announcement after the changes have settled, with the net change.
    pending.current += diff;
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      const net = pending.current;
      pending.current = 0;
      setSaid(announcement(labels, currency.label, net, value));
    }, CURRENCY_TIMING.announceMs);
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
  React.useEffect(
    () => () => {
      timers.current.forEach(window.clearTimeout);
      window.clearTimeout(settle.current);
    },
    [],
  );

  const text = chipText(labels, currency.label, value, cap);
  // A chip that is no button is read as a status that says its amount, and what just changed once it has settled; a
  // button's change is a status of its own.
  const note = !onSelect || said ? <ChipNote id={\`\${barId}-\${id}-status\`} text={onSelect ? said : said || text} /> : null;

  return (
    <>
      {onSelect ? <SelectableChip {...props} shown={shown} deltas={deltas} label={text} /> : <ChipBody {...props} shown={shown} deltas={deltas} />}
      {note}
    </>
  );
}

function SelectableChip(props: ChipProps & { shown: number; deltas: CurrencyDelta[]; label: string }) {
  const { label, ...body } = props;
  const { barId, id, onSelect } = body;
  const { state, pointerHandlers } = useSpatialControl({ id: \`\${barId}-\${id}\`, label, onPress: () => onSelect?.(id) });
  return <ChipBody {...body} handlers={pointerHandlers} phase={state.phase === "hovered" ? "hovered" : state.phase === "pressed" ? "pressed" : "rest"} focused={state.focused} />;
}

/**
 * 3D wallet bar, the .gz-currency-bar of the kit with real depth: a chip for each currency with its icon and a
 * heavy amount that counts to its new value, optional caps with a thin bar, a "+" button, a delta that rises off the
 * chip, and a "not enough" shake. A chip is as wide as its final amount; the count runs inside it.
 */
function SpatialCurrencyBar({
  id,
  wallet,
  currencies = DEFAULT_CURRENCIES,
  show,
  onAdd,
  addable,
  caps,
  highlight = null,
  onHighlightEnd,
  compact = false,
  size = "md",
  orientation = "horizontal",
  maxWidth,
  onCurrencySelect,
  labels: labelsProp,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  box,
  lift = 0,
}: SpatialCurrencyBarProps) {
  const barId = id ?? \`spatial-currency-bar-\${React.useId()}\`;
  const labels = React.useMemo(() => ({ ...CURRENCY_LABELS, ...labelsProp }), [labelsProp]);
  // .gz-currency-bar: role="group" aria-label="Wallet": the chips are read inside it.
  const group = useSpatialGroup(\`\${barId}-group\`, labels.label, "group");
  const { tokens, px } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const r = CURRENCY_RULE;
  const u = CURRENCY_FONT[size];
  const each = px(1);
  const placed = useSpatialPlacement(box, lift, position, each);
  const ids = show ?? Object.keys(wallet).filter((key) => key in currencies);

  // The alert: \`n\` flips between 0 and 1 so the shake plays again when the same chip is hit twice.
  const [alert, setAlert] = React.useState<{ id: string; n: number } | null>(null);
  const ended = React.useRef(onHighlightEnd);
  ended.current = onHighlightEnd;
  const alertTimer = React.useRef(0);
  React.useEffect(() => {
    if (!highlight) return;
    window.clearTimeout(alertTimer.current);
    setAlert((now) => ({ id: highlight, n: now ? 1 - now.n : 0 }));
    alertTimer.current = window.setTimeout(
      () => {
        setAlert(null);
        ended.current?.(highlight);
      },
      prefersReducedMotion() ? CURRENCY_TIMING.alertReducedMs : CURRENCY_TIMING.alertMs,
    );
  }, [highlight]);
  React.useEffect(() => () => window.clearTimeout(alertTimer.current), []);

  // Every chip is laid out for its final amount; a vertical bar then stretches them all to the widest.
  const valueStyle: SpatialTextStyle = { size: u, weight: tokens.font.weightHeavy, lineHeight: r.lineHeight };
  const maxStyle: SpatialTextStyle = { size: u * r.maxEm, weight: tokens.font.weightStrong, lineHeight: r.lineHeight };
  const ch = measure("0", valueStyle).width;
  const inputs = ids.map((key) => {
    const cap = caps?.[key];
    return {
      size,
      valueWidth: measure(formatAmount(wallet[key] ?? 0, compact), valueStyle).width,
      maxWidth: cap != null ? measure(\`/ \${formatAmount(cap, compact)}\`, maxStyle).width : null,
      chWidth: ch,
      cap: cap != null,
      add: !!onAdd && (!addable || addable.includes(key)),
      border: tokens.border.thin,
    };
  });
  const gap = tokens.space[CURRENCY_GAP_TOKEN[size]];
  const natural = inputs.map((input) => layoutChip(input));
  const flow = layoutCurrencyBar(natural, orientation, gap, placed.size ? placed.size[0] / each : maxWidth);
  const layouts = orientation === "vertical" ? inputs.map((input) => layoutChip({ ...input, stretch: flow.width })) : natural;

  return (
    <group position={placed.at} rotation={rotation} scale={scale} name={barId}>
      <SpatialGroupContext.Provider value={group}>
        {ids.map((key, i) => {
          const cell = flow.at[i];
          // The bar's top-left corner is at (-width / 2, height / 2): a chip's centre is half its size in from there.
          const at: [number, number, number] = [(-flow.width / 2 + cell.x + cell.width / 2) * each, (flow.height / 2 - cell.y - cell.height / 2) * each, 0];
          return (
            <Chip
              key={key}
              barId={barId}
              id={key}
              currency={currencies[key] ?? { label: key }}
              value={wallet[key] ?? 0}
              cap={caps?.[key]}
              compact={compact}
              size={size}
              alert={alert?.id === key ? alert.n : null}
              canAdd={inputs[i].add}
              onAdd={onAdd}
              onSelect={onCurrencySelect}
              labels={labels}
              layout={layouts[i]}
              at={at}
              material={material}
            />
          );
        })}
      </SpatialGroupContext.Provider>
    </group>
  );
}

export { SpatialCurrencyBar };
`;export{e as default};