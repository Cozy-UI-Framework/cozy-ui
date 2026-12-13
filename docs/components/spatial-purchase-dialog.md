# Spatial Purchase Dialog

3D purchase dialog, the .gz-purchase of the kit on the kit's dialog: the confirm step of any purchase. It shows the item and its rarity, a quantity stepper (a press adds one, a held press adds ten and repeats), the total as price tags, the balance before and after for each currency, and what is missing with a Get more button. Buy is off while the wallet falls short. onConfirm may return a Promise: the dialog shows a busy state, then a success view, or the error with a retry. It charges nothing: your game does that in onConfirm.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-purchase-dialog/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-purchase-dialog`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialA11yMirror, SpatialButton, SpatialProvider, SpatialPurchaseDialog } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0.1, 0.5, 1.55], fov: 38 }}>
    <SpatialPurchaseDialog
      trigger={<SpatialButton label="Buy lucky charm" />}
      item={{ id: "charm", name: "Lucky charm", price: { currency: "coin", amount: 12 } }}
      wallet={{ coin: wallet.coin }}
      maxQuantity={20}
      onConfirm={(item, quantity) => buy(item.id, quantity)}
    />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| item | `SpatialPurchaseItem<T>` | `required` | What is bought: { id, name, label?, icon?, description?, price, rarity?, quantity?, data? }. |
| open / defaultOpen | `boolean` | `false` | Open state. Controlled with open, or uncontrolled from defaultOpen. |
| onOpenChange | `(open) => void` | – | Called when the dialog asks to open or close. It never asks to close while a purchase is pending. |
| wallet | `Record<string, number>` | – | What the player has. Enables the balances and the 'not enough' state; without it the button is never blocked. |
| currencies | `Record<string, Currency>` | `{}` | Names and icons of your currencies, for the price tags and the balances. |
| maxQuantity | `number` | `1` | Most purchases at once; the stepper shows above 1. A real-money price is one. |
| quantity / defaultQuantity | `number` | `1` | Purchases chosen (not units). Controlled, or the start of the uncontrolled stepper. |
| onQuantityChange | `(quantity) => void` | – | Called when the stepper changes. |
| onConfirm | `(item, quantity) => void \| Promise<unknown>` | – | Buy was pressed. A Promise shows busy, then success or error. Charge here. |
| status | `"idle" \| "pending" \| "success" \| "error"` | `from onConfirm` | Drive the state yourself. |
| error | `string` | `the rejection's message` | Message for the error state. |
| onDone | `() => void` | – | Called when the success view closes. |
| onGetMore | `(currencyId, missing) => void` | – | Shows a Get more button next to each missing amount. |
| realMoneyNote | `string` | – | Shown under the total for real-money prices. |
| trigger | `ReactElement` | – | The one control that opens the dialog, a SpatialButton. |
| labels | `Partial<PurchaseDialogLabels>` | `the 2D strings` | Overrides any built-in string, for translation. |
| className | `string` | – | Accepted for parity with 2D; a 3D piece has no class name. |
| id | `string` | `auto` | Stable id for the mirror; the controls take it as their own. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic, or Liquid Glass. |

Built from the numbers of the 2D `.gz-purchase`: the item, the icon, the total, the balances, the need box, the error, the success pop and the stepper's glyph, all held in `purchase-dialog-state.ts` and the stylesheet by the test.

The stepper's hold: a press that lasts past 500 ms adds ten and repeats every 120 ms while it is held (the 2D long press adds ten once). The mirror and the pointer both press it.

Each stepper button, Buy, Cancel and Get more is a control on the mirror, named as the 2D button is; the quantity is read as the stepper's own text.

Not carried yet: `renderDetails` (a 3D piece lays out its own rows, and cannot measure a node the app gives), `rarities` (the kit's rarity colours: the item's rarity is shown as its word), the rarity gradient of the item and the icon's frame (the faces are the flat tones of the kit), Shift+click for ten (a 3D press has no modifier keys here), and the 2D description as a node (it is the string the dialog shows).

### Example

```tsx
import * as React from "react";
import { SpatialButton, SpatialPurchaseDialog, type SpatialPurchaseItem } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { Coin } from "@/docs/art";
import { Gem } from "@/docs/art/game";

/** The trigger on the console's wall, in metres, and how wide it is. The dialog is a floating board in front of the camera. */
const TRIGGER = { x: -0.42, y: 0.36, width: 0.42 };

const CHARM: SpatialPurchaseItem = {
  id: "charm",
  name: "Lucky charm",
  description: "A little charm for a good harvest.",
  icon: <Coin />,
  price: { currency: "coin", amount: 12 },
  rarity: "rare",
};

const CURRENCIES = {
  coin: { label: "Coins", icon: <Coin /> },
  gem: { label: "Gems", icon: <Gem /> },
};

export default function SpatialPurchaseDialogDemo() {
  const [open, setOpen] = React.useState(false);
  const [wallet, setWallet] = React.useState({ coin: 120, gem: 0 });
  const [status, setStatus] = React.useState("Press Buy lucky charm to open the purchase.");

  return (
    <SpatialDemoFrame status={status} camera={{ position: [0.1, 0.5, 1.55], fov: 38 }} target={[0, 0.3, 0]} orbit={{ minDistance: 0.6, maxDistance: 4.8 }}>
      <GoozzConsole />
      <SpatialPurchaseDialog
        trigger={<SpatialButton id="demo-purchase-trigger" label="Buy lucky charm" width={TRIGGER.width} position={[TRIGGER.x, TRIGGER.y, 0.02]} />}
        item={CHARM}
        currencies={CURRENCIES}
        wallet={wallet}
        maxQuantity={20}
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setStatus("Closed without buying.");
        }}
        onQuantityChange={(next) => {
          setStatus(`Quantity ${next}: ${next * 12} coins.`);
        }}
        onConfirm={(item, count) => {
          const cost = (item.price as { amount: number }).amount * count;
          setWallet((w) => ({ ...w, coin: w.coin - cost }));
          setStatus(`Bought ${count}× ${item.label ?? item.name}.`);
        }}
        onGetMore={() => setStatus("Opening the shop for more coins.")}
        // The board is taller than the view at the dialog's own distance: it stands a little farther, so all of it shows.
        distance={2.6}
      />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-purchase-dialog.tsx)

```tsx
// The kit's purchase dialog with real depth (.gz-purchase in components.css, its Liquid Glass half in glass.css, drawn in 2D
// by PurchaseDialog in src/components/ui/purchase-dialog.tsx): the confirm step of a purchase, on the kit's dialog. It shows
// the item, a quantity stepper (a held stepper repeats: the 2D long press), the total as price tags, the balance before and
// after, what is missing with a Get more button, and the busy, success and error states. It charges nothing: onConfirm does.
// Its rows are the dialog's rows (useSpatialDialogFlow); the dialog, its scrim and its open state are SpatialDialog's.
import * as React from "react";
import type { GoozzSpatialMaterial, SpatialSurfaceState } from "../material";
import { SpatialGlyph } from "../glyph";
import { SpatialIcon } from "../icon";
import { SpatialImage } from "../image";
import { useSpatialControl } from "../input";
import { SpatialPriceTag } from "../price-tag";
import { PRICE_FONT, layoutPrice, priceParts, type PriceTagSize } from "../price-tag-state";
import { SpatialSurface, useSpatialFrame, type SpatialBox } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import type { SpatialTextStyle } from "../text-style";
import { useGoozzSpatialTheme } from "../theme";
import { useOpenState } from "../use-open";
import type { Currency } from "@/components/ui/economy-core";
import { formatAmount, type Price, type Wallet } from "../economy-state";
import { SpatialDialog, useSpatialDialogFlow } from "./spatial-dialog";
import { SpatialButton } from "./spatial-button";
import {
  DEFAULT_PURCHASE_LABELS,
  PURCHASE_RULE,
  STEPPER,
  canConfirm,
  clampQuantity,
  fillPurchaseText,
  maxPurchases,
  amountsOf,
  scalePrice,
  stackRows,
  stepperRepeat,
  type PurchaseDialogLabels,
} from "../purchase-dialog-state";

/** Something that can be bought (the 2D PurchaseItem). `icon` is a node the app gives, or an image URL. */
export type SpatialPurchaseItem<T = unknown> = {
  id: string;
  /** Display name. */
  name: string;
  /** Plain-text name for the success message. Falls back to `name`. */
  label?: string;
  icon?: React.ReactNode | string;
  /** Short text under the name. */
  description?: string;
  /** The price, a list of prices, `{ real }` or "free". */
  price: Price | Price[];
  /** Rarity word, shown under the name (the kit's rarity colours are not carried: see the notes). */
  rarity?: string;
  /** Units you get per purchase, shown as "×10" when above 1. */
  quantity?: number;
  /** Your own object; comes back in onConfirm. */
  data?: T;
};

/** Where the purchase is: "idle" the question, "pending" a busy button, "success" the result, "error" the message and a retry. */
export type SpatialPurchaseStatus = "idle" | "pending" | "success" | "error";

export type SpatialPurchaseDialogProps<T = unknown> = {
  id?: string;
  /** Open state. Controlled. */
  open?: boolean;
  /** Initial open state when uncontrolled. Default false. */
  defaultOpen?: boolean;
  /** Called when the dialog asks to open or close. It never asks to close while a purchase is pending. */
  onOpenChange?: (open: boolean) => void;
  /** What is being bought. */
  item: SpatialPurchaseItem<T>;
  /** What the player has. Enables balances and the "not enough" state. */
  wallet?: Wallet;
  /** Currency definitions by id. Default: coins and gems. */
  currencies?: Record<string, Currency>;
  /** Most purchases at once; the stepper shows when above 1. Ignored (1) for real-money prices. Default 1. */
  maxQuantity?: number;
  /** Purchases chosen (not units). Controlled. */
  quantity?: number;
  /** Initial quantity when uncontrolled. Default 1. */
  defaultQuantity?: number;
  /** Called when the stepper changes. */
  onQuantityChange?: (quantity: number) => void;
  /** Called on confirm with the item and the number of purchases. Return a Promise to show busy, then success or error. */
  onConfirm?: (item: SpatialPurchaseItem<T>, quantity: number) => void | Promise<unknown>;
  /** Drive the state yourself. Default: follows the Promise from onConfirm. */
  status?: SpatialPurchaseStatus;
  /** Message for the "error" state. Default: the rejection message. */
  error?: string;
  /** Called when the success view closes. */
  onDone?: () => void;
  /** Shows a "Get more" button next to each missing amount. */
  onGetMore?: (currencyId: string, missing: number) => void;
  /** Shown under the total for real-money prices, e.g. "Charged by the App Store". */
  realMoneyNote?: string;
  /** The one control that opens the dialog (a SpatialButton). Without it the dialog is opened by `open` alone. */
  trigger?: React.ReactElement;
  /** Override any built-in string (for translation). */
  labels?: Partial<PurchaseDialogLabels>;
  /** Accepted for parity with the 2D props; a 3D piece has no class name. */
  className?: string;
  /** How far in front of the camera the board stands, in metres: farther, the whole of a long purchase is in view. Default: the dialog's own. */
  distance?: number;
  material?: GoozzSpatialMaterial;
};

/** The text style of the rule's words: a size and weight in px, and a line height. */
const style = (size: number, weight: number, lineHeight: number): SpatialTextStyle => ({ size, weight, lineHeight });

/** The icon of the item: an image URL, or a node the app gives. */
function ItemIcon({ icon, size, at, material }: { icon: unknown; size: number; at: { x: number; y: number }; material?: GoozzSpatialMaterial }) {
  if (icon == null || icon === "") return null;
  if (typeof icon === "string") return <SpatialImage src={icon} fit="contain" size={{ width: size, height: size }} />;
  return <SpatialIcon icon={icon as React.ReactNode} size={size} at={at} lift={1} material={material} />;
}

/** One held or pressed stepper button: a short press adds one purchase; a press held past the long press adds ten, and again while held. */
function StepButton({ id, label, glyph, disabled, onStep, box, material }: {
  id: string;
  /** The button's name: the 2D aria-label ("Fewer", "More"). */
  label: string;
  glyph: "minus" | "plus";
  disabled: boolean;
  onStep: (delta: number) => void;
  box: SpatialBox;
  material?: GoozzSpatialMaterial;
}) {
  const frame = useSpatialFrame();
  const { tokens, px, colors } = useGoozzSpatialTheme(material);
  const dir = glyph === "plus" ? 1 : -1;
  // The steps a held press has already paid for; the release of such a press pays nothing more.
  const paid = React.useRef(0);
  const started = React.useRef(0);
  const stepRef = React.useRef(onStep);
  stepRef.current = onStep;
  const { state, pointerHandlers } = useSpatialControl({
    id,
    label,
    disabled,
    onPress: () => {
      if (paid.current > 0) {
        paid.current = 0;
        return;
      }
      stepRef.current(dir);
    },
  });
  const held = state.phase === "pressed";
  React.useEffect(() => {
    if (!held) return undefined;
    paid.current = 0;
    started.current = Date.now();
    const timer = window.setInterval(() => {
      const steps = stepperRepeat(Date.now() - started.current);
      if (steps > paid.current) {
        stepRef.current(dir * STEPPER.longStep * (steps - paid.current));
        paid.current = steps;
      }
    }, 30);
    return () => window.clearInterval(timer);
  }, [held, dir]);
  if (!frame) return null;
  const surfaceState: SpatialSurfaceState = disabled ? "disabled" : held ? "pressed" : state.phase === "hovered" ? "hover" : "rest";
  return (
    <SpatialSurface
      size={[box.width * px(1), box.height * px(1)]}
      tone="surface"
      shape="circle"
      state={surfaceState}
      material={material}
      finish="button"
      relief="raised"
      depth={tokens.depth.lift}
      wall={colors.outline}
      band={0}
      border={tokens.border.thick}
      animate={false}
      focus={state.focused}
      handlers={pointerHandlers}
      hitPadding={tokens.space["1"]}
      position={frame.place(box, 1)}
    >
      {glyph === "plus" ? (
        <SpatialGlyph glyph="plus" size={PURCHASE_RULE.glyphPx} />
      ) : (
        // The minus is the en dash of the stepper's own text: the kit's glyph set has no bar alone.
        <SpatialText variant={style(PURCHASE_RULE.glyphPx, tokens.font.weightStrong, tokens.font.lineHeight)} align="center" box={{ x: box.width / 2, y: box.height / 2 }} lift={1} material={material}>
          {"\u2212"}
        </SpatialText>
      )}
    </SpatialSurface>
  );
}

/** A flat face of the dialog's rows, at a box of the board (the rule's border, radius and tone; no depth of its own). */
function Face({ box, tone, radius, border, material }: { box: SpatialBox; tone: "surface" | "sunken" | "tint-danger" | "danger"; radius: number; border: number; material?: GoozzSpatialMaterial }) {
  const frame = useSpatialFrame();
  const { px } = useGoozzSpatialTheme(material);
  if (!frame || box.height <= 0) return null;
  return (
    <group position={frame.place(box)}>
      <SpatialSurface size={[box.width * px(1), box.height * px(1)]} tone={tone} relief="flat" finish="plain" depth={0} border={border} radius={radius} band={0} animate={false} material={material} />
    </group>
  );
}

/** The whole body of the dialog: the item and its stepper, the total, the balances, the error and the actions, as rows. */
function PurchaseRows<T>({
  item, wallet, currencies, labels, quantity, max, totals, need, status, error, free, hasReal, realMoneyNote, covered, busy, done,
  successText, confirmLabel, onStep, onConfirm, onCancel, onGetMore, material,
}: {
  item: SpatialPurchaseItem<T>;
  wallet?: Wallet;
  currencies: Record<string, Currency>;
  labels: PurchaseDialogLabels;
  quantity: number;
  max: number;
  totals: Price[];
  need: Record<string, number>;
  status: SpatialPurchaseStatus;
  error?: string;
  free: boolean;
  hasReal: boolean;
  realMoneyNote?: string;
  covered: boolean;
  busy: boolean;
  done: boolean;
  successText: string;
  confirmLabel: string;
  onStep: (delta: number) => void;
  onConfirm: () => void;
  onCancel: () => void;
  onGetMore?: (currencyId: string, missing: number) => void;
  material?: GoozzSpatialMaterial;
}) {
  const flow = useSpatialDialogFlow();
  const { tokens } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const material_ = material;
  if (!flow) return null;
  const width = flow.width;
  const top = flow.at;
  const gap = tokens.space["3"];
  const pad = tokens.space["3"];
  const small = style(tokens.font.sizeSm, tokens.font.weightRegular, tokens.font.lineHeight);
  const body = style(tokens.font.sizeMd, tokens.font.weightRegular, tokens.font.lineHeight);
  const strong = style(tokens.font.sizeMd, tokens.font.weightStrong, tokens.font.lineHeight);
  const nameStyle = style(tokens.font.sizeLg, tokens.font.weightStrong, PURCHASE_RULE.nameLineHeight);
  const icon = PURCHASE_RULE.icon;
  const btn = tokens.size.controlSm;
  const border = { thin: tokens.border.thin, thick: tokens.border.thick };
  const name = item.name;
  const units = (item.quantity ?? 1) > 1 ? item.quantity : undefined;
  const textW = width - icon - 3 * pad - 2 * border.thick;

  // The heights of the rows, from what the rule says and what the text measures.
  const itemH = Math.max(icon, measure(name, nameStyle, textW).height + (item.rarity ? measure(item.rarity, small, textW).height : 0)) + 2 * pad + 2 * border.thick;
  const totalH = Math.max(measure(labels.total, body, width).height, PRICE_FONT.lg * PURCHASE_RULE.nameLineHeight) + 2 * tokens.space["2"] + 2 * border.thin;
  const balanceLine = measure(labels.balance, small, width).height;
  const needRows = Object.keys(need).map((id) => {
    const lacking = need[id] - (wallet?.[id] ?? 0);
    const text = lacking > 0 ? fillPurchaseText(labels.need, { amount: formatAmount(lacking), currency: currencies[id]?.label ?? id }) : "";
    const h = lacking > 0 ? Math.max(measure(text, small, width - 2 * pad).height, btn) + 2 * tokens.space["2"] + 2 * border.thin : 0;
    return { id, lacking, text, needH: h, height: balanceLine + (h ? gap / 2 + h : 0) };
  });
  const errorText = error ?? labels.error;
  const rows: { key: string; height: number }[] = done
    ? [{ key: "success", height: PURCHASE_RULE.pop + 2 * tokens.space["3"] }, { key: "success-text", height: measure(successText, style(tokens.font.sizeLg, PURCHASE_RULE.successWeight, tokens.font.lineHeight), width).height }]
    : [
        { key: "item", height: itemH },
        ...(max > 1 ? [{ key: "stepper", height: btn }] : []),
        { key: "total", height: totalH },
        ...(hasReal && realMoneyNote ? [{ key: "note", height: measure(realMoneyNote, small, width).height }] : []),
        ...needRows.map((r) => ({ key: `balance-${r.id}`, height: r.height })),
        ...(status === "error" ? [{ key: "error", height: measure(errorText, body, width - 2 * pad).height + 2 * tokens.space["2"] + 2 * border.thin }] : []),
      ];
  rows.push({ key: "actions", height: tokens.size.controlMd });
  const stacked = stackRows(rows.map((r) => r.height), gap);
  const y = (key: string) => top + (stacked.tops[rows.findIndex((r) => r.key === key)] ?? 0);
  const actionW = (width - gap) / 2;
  const sizeOf = (key: string) => rows[rows.findIndex((r) => r.key === key)]?.height ?? 0;

  // The prices of the total, right-aligned as the 2D flex row lays them (justify-content: flex-end).
  const priceSize: PriceTagSize = "lg";
  const priceWidth = (p: Price) => {
    const parts = priceParts(p);
    return layoutPrice(priceSize, parts, 0, measure(parts.amount, style(PRICE_FONT[priceSize], tokens.font.weightStrong, tokens.font.lineHeight)).width).width;
  };
  const priced = totals.filter((p) => p !== "free");
  let cursor = width - tokens.space["3"];
  const tags = [...priced].reverse().map((p) => {
    const w = priceWidth(p);
    const at = cursor - w;
    cursor = at - gap;
    return { p, at };
  }).reverse();

  return (
    <>
      {done && (
        <>
          <Face box={{ x: (width - PURCHASE_RULE.pop) / 2, y: y("success") + tokens.space["3"], width: PURCHASE_RULE.pop, height: PURCHASE_RULE.pop }} tone="sunken" radius={tokens.radius.md} border={border.thick} material={material_} />
          <group position={[0, 0, 0]}>
            <ItemIcon icon={item.icon} size={PURCHASE_RULE.pop - 2 * PURCHASE_RULE.popPad} at={{ x: width / 2, y: y("success") + tokens.space["3"] + PURCHASE_RULE.pop / 2 }} material={material_} />
          </group>
          <SpatialText variant={style(tokens.font.sizeLg, PURCHASE_RULE.successWeight, tokens.font.lineHeight)} align="center" box={{ x: width / 2, y: y("success-text") + sizeOf("success-text") / 2, width }} maxWidth={width} lift={1} material={material_}>
            {successText}
          </SpatialText>
        </>
      )}
      {!done && (
        <>
          <Face box={{ x: 0, y: y("item"), width, height: itemH }} tone="surface" radius={tokens.radius.lg} border={border.thick} material={material_} />
          <Face box={{ x: pad + border.thick, y: y("item") + pad + border.thick, width: icon, height: icon }} tone="sunken" radius={tokens.radius.md} border={border.thick} material={material_} />
          <ItemIcon icon={item.icon} size={icon - 2 * PURCHASE_RULE.iconPad} at={{ x: pad + border.thick + icon / 2, y: y("item") + pad + border.thick + icon / 2 }} material={material_} />
          <SpatialText variant={nameStyle} box={{ x: pad + icon + pad, y: y("item") + pad + border.thick, width: textW }} maxWidth={textW} lift={1} material={material_}>
            {units ? `${name} ${fillPurchaseText(labels.units, { units })}` : name}
          </SpatialText>
          {item.rarity && (
            <SpatialText variant={small} tone="muted" box={{ x: pad + icon + pad, y: y("item") + itemH - pad - border.thick - measure(item.rarity, small, textW).height, width: textW }} maxWidth={textW} lift={1} material={material_}>
              {item.rarity}
            </SpatialText>
          )}
          {max > 1 && (
            <>
              <SpatialText variant={strong} box={{ x: 0, y: y("stepper") + btn / 2 }} lift={1} material={material_}>
                {labels.quantity}
              </SpatialText>
              <StepButton id={`${item.id}-fewer`} label={labels.decrease} glyph="minus" disabled={busy || quantity <= 1} onStep={onStep} box={{ x: width - 3 * btn - 2 * gap, y: y("stepper"), width: btn, height: btn }} material={material_} />
              <SpatialText variant={style(tokens.font.sizeLg, PURCHASE_RULE.qtyWeight, tokens.font.lineHeight)} align="center" box={{ x: width - 1.5 * btn - gap, y: y("stepper") + btn / 2 }} lift={1} material={material_}>
                {String(quantity)}
              </SpatialText>
              <StepButton id={`${item.id}-more`} label={labels.increase} glyph="plus" disabled={busy || quantity >= max} onStep={onStep} box={{ x: width - btn, y: y("stepper"), width: btn, height: btn }} material={material_} />
            </>
          )}
          <Face box={{ x: 0, y: y("total"), width, height: totalH }} tone="sunken" radius={tokens.radius.md} border={border.thin} material={material_} />
          <SpatialText variant={body} box={{ x: tokens.space["3"], y: y("total") + totalH / 2 }} lift={1} material={material_}>
            {labels.total}
          </SpatialText>
          {free ? (
            <SpatialText variant={style(PURCHASE_RULE.freePx, PURCHASE_RULE.freeWeight, tokens.font.lineHeight)} box={{ x: width - tokens.space["3"], y: y("total") + totalH / 2 }} align="right" lift={1} material={material_}>
              {labels.free}
            </SpatialText>
          ) : (
            tags.map((t, i) => <SpatialPriceTag key={i} price={t.p} currencies={currencies} wallet={wallet} size={priceSize} at={{ x: t.at, y: y("total") + totalH / 2 }} lift={1} material={material_} />)
          )}
          {hasReal && realMoneyNote && (
            <SpatialText variant={small} tone="muted" align="center" box={{ x: width / 2, y: y("note") + sizeOf("note") / 2, width }} maxWidth={width} lift={1} material={material_}>
              {realMoneyNote}
            </SpatialText>
          )}
          {needRows.map((r) => {
            const cur = currencies[r.id] ?? { label: r.id };
            const have = wallet?.[r.id] ?? 0;
            const after = have - (need[r.id] ?? 0);
            const rowY = y(`balance-${r.id}`);
            const needY = rowY + balanceLine + gap / 2;
            return (
              <React.Fragment key={r.id}>
                <SpatialText variant={small} box={{ x: 0, y: rowY + balanceLine / 2 }} lift={1} material={material_}>
                  {`${cur.label}   ${labels.balance} ${formatAmount(have)}${r.lacking <= 0 ? ` → ${formatAmount(after)}` : ""}`}
                </SpatialText>
                {r.lacking > 0 && (
                  <>
                    <Face box={{ x: 0, y: needY, width, height: r.needH }} tone="tint-danger" radius={tokens.radius.md} border={border.thin} material={material_} />
                    <SpatialText variant={small} tone="danger" box={{ x: pad, y: needY + r.needH / 2, width: width - 2 * pad - (onGetMore ? 120 + gap : 0) }} maxWidth={width - 2 * pad} lift={1} material={material_}>
                      {r.text}
                    </SpatialText>
                    {onGetMore && (
                      <SpatialButton id={`${item.id}-get-${r.id}`} label={`${labels.getMore} ${cur.label}`} variant="reward" size="sm" box={{ x: width - pad - 120, y: needY + (r.needH - btn) / 2, width: 120, height: btn }} material={material_} onPress={() => onGetMore(r.id, r.lacking)} />
                    )}
                  </>
                )}
              </React.Fragment>
            );
          })}
          {status === "error" && (
            <SpatialText variant={body} tone="danger" box={{ x: pad, y: y("error") + sizeOf("error") / 2, width: width - 2 * pad }} maxWidth={width - 2 * pad} lift={1} material={material_}>
              {errorText}
            </SpatialText>
          )}
        </>
      )}
      {done ? (
        <SpatialButton id={`${item.id}-close`} label={labels.close} variant="success" box={{ x: 0, y: y("actions"), width, height: tokens.size.controlMd }} material={material_} onPress={onCancel} />
      ) : (
        <>
          <SpatialButton id={`${item.id}-cancel`} label={labels.cancel} variant="outline" disabled={busy} box={{ x: 0, y: y("actions"), width: actionW, height: tokens.size.controlMd }} material={material_} onPress={onCancel} />
          <SpatialButton id={`${item.id}-confirm`} label={confirmLabel} variant={free ? "reward" : "success"} pending={busy} disabled={!covered} box={{ x: actionW + gap, y: y("actions"), width: actionW, height: tokens.size.controlMd }} material={material_} onPress={onConfirm} />
        </>
      )}
    </>
  );
}

/** The confirm step of a purchase on the kit's dialog. Charges nothing itself: onConfirm does it. */
function SpatialPurchaseDialog<T = unknown>({
  open: openProp, defaultOpen = false, onOpenChange, item, wallet, currencies = {}, maxQuantity = 1,
  quantity: quantityProp, defaultQuantity = 1, onQuantityChange, onConfirm, status: statusProp, error: errorProp, onDone,
  onGetMore, realMoneyNote, trigger, labels: labelsProp, distance, material,
}: SpatialPurchaseDialogProps<T>) {
  const labels: PurchaseDialogLabels = { ...DEFAULT_PURCHASE_LABELS, ...labelsProp };
  const [openState, setOpenState] = useOpenState(openProp, { open: defaultOpen }, onOpenChange);
  const open = openState.open;
  const prices = Array.isArray(item.price) ? item.price : [item.price];
  const hasReal = prices.some((p) => typeof p === "object" && p !== null && "real" in p);
  const free = prices.every((p) => p === "free");
  const max = maxPurchases(hasReal, maxQuantity);

  // The quantity: the app's when it holds it, else the dialog's own, clamped to what may be bought.
  const [innerQuantity, setInnerQuantity] = React.useState(() => clampQuantity(defaultQuantity, max));
  const quantity = clampQuantity(quantityProp ?? innerQuantity, max);
  const quantityRef = React.useRef(quantity);
  quantityRef.current = quantity;
  const setQuantity = React.useCallback((next: number) => {
    const value = clampQuantity(next, max);
    if (quantityProp === undefined) setInnerQuantity(value);
    if (value !== quantityRef.current) onQuantityChange?.(value);
    quantityRef.current = value;
  }, [max, quantityProp, onQuantityChange]);
  const step = React.useCallback((delta: number) => setQuantity(quantityRef.current + delta), [setQuantity]);

  // The purchase's state: the app's when it holds it, else what the confirm's Promise says.
  const [innerStatus, setInnerStatus] = React.useState<SpatialPurchaseStatus>("idle");
  const [innerError, setInnerError] = React.useState<string | undefined>(undefined);
  const status = statusProp ?? innerStatus;
  const errorText = errorProp ?? innerError;
  const alive = React.useRef(true);
  const run = React.useRef(0);
  React.useEffect(() => () => { alive.current = false; }, []);
  // Every opening starts from a clean idle state, as the 2D dialog does.
  const wasOpen = React.useRef(open);
  React.useEffect(() => {
    if (open && !wasOpen.current) {
      run.current++;
      setInnerStatus("idle");
      setInnerError(undefined);
      if (quantityProp === undefined) setInnerQuantity(clampQuantity(defaultQuantity, max));
    }
    wasOpen.current = open;
  });

  const totals = prices.map((p) => scalePrice(p, quantity));
  const need = amountsOf(totals);
  const covered = canConfirm(totals, wallet, status === "pending");
  const busy = status === "pending";
  const done = status === "success";

  const handleOpenChange = (next: boolean) => {
    if (!next && busy) return;
    if (!next && done) onDone?.();
    setOpenState({ open: next });
  };

  const confirm = () => {
    if (!covered || busy) return;
    const my = ++run.current;
    let result: void | Promise<unknown>;
    try {
      result = onConfirm?.(item, quantity);
    } catch (e) {
      setInnerError(e instanceof Error && e.message ? e.message : labels.error);
      setInnerStatus("error");
      return;
    }
    if (result && typeof (result as Promise<unknown>).then === "function") {
      setInnerStatus("pending");
      (result as Promise<unknown>).then(
        () => { if (alive.current && run.current === my) setInnerStatus("success"); },
        (e: unknown) => {
          if (alive.current && run.current === my) {
            setInnerError(e instanceof Error && e.message ? e.message : labels.error);
            setInnerStatus("error");
          }
        },
      );
    } else {
      setInnerStatus("success");
    }
  };

  const name = item.label ?? item.name;
  const successText = fillPurchaseText(free ? labels.claimed : labels.success, { quantity, name });
  const title = done ? labels.successTitle : free ? labels.claimTitle : labels.title;
  const confirmLabel = status === "error" ? labels.retry : free ? labels.claim : labels.confirm;
  const description = item.description ?? labels.description;

  return (
    <SpatialDialog
      trigger={trigger ?? <group />}
      title={title}
      description={description}
      open={open}
      onOpenChange={handleOpenChange}
      showCloseButton={!busy}
      width={PURCHASE_RULE.maxWidth}
      distance={distance}
      material={material}
    >
      <PurchaseRows
        item={item}
        wallet={wallet}
        currencies={currencies}
        labels={labels}
        quantity={quantity}
        max={max}
        totals={totals}
        need={need}
        status={status}
        error={errorText}
        free={free}
        hasReal={hasReal}
        realMoneyNote={realMoneyNote}
        covered={covered}
        busy={busy}
        done={done}
        successText={successText}
        confirmLabel={confirmLabel}
        onStep={step}
        onConfirm={confirm}
        onCancel={() => handleOpenChange(false)}
        onGetMore={onGetMore}
        material={material}
      />
    </SpatialDialog>
  );
}

export { SpatialPurchaseDialog };
```

npm: `import { SpatialPurchaseDialog } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { SpatialPurchaseItem, SpatialPurchaseStatus } from "@0xtrou/goozz-ui/spatial"`
