# Spatial Order Board

3D order board, the .gz-orders of the kit with real depth: each order is a note pinned to the board, tilted by its place, with the customer's portrait and the time left, the items it needs with what the player has of each (short ones in danger), its reward as price tags and item icons, and a Deliver button. A note is ready when the stock covers it, and closes with a stamp once it is delivered or runs out. The notes are rows of a list in a scroller, as many to a row as the board is wide.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-order-board/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-order-board`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialOrderBoard } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialOrderBoard orders={orders} have={stock} onDeliver={(order) => deliver(order)} />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| orders | `Order<T>[]` | `required` | The orders, in the order the board shows them: { id, customer: { name, portrait? }, items: [{ id, name, icon?, qty }], reward: { currencies?, items? }, endsAt?, status? }. |
| have | `Record<string, number>` | `required` | What the player has, keyed by item id: { rice: 12 }. |
| currencies | `Record<string, Currency>` | `coin and gem` | Names and icons of your currencies, for the reward's price tags. |
| onDeliver | `(order) => void` | – | Deliver was pressed. Only called when everything is in stock. Take the items and pay the reward in your game. |
| onDiscard | `(order) => void` | – | Shows a small discard button on open orders. |
| refreshAt | `number` | – | Epoch ms when new orders arrive. The header counts down to it. |
| onRefresh | `() => void` | – | Called once when `refreshAt` is reached. Set a new `refreshAt` and new orders. |
| urgentBelow | `number` | `120000` | Time left under which the countdown turns urgent, in ms. |
| title | `string` | – | Header text, at the title's size. |
| cardSize | `number` | `260` | Smallest note width in design px; notes grow to fill the row. |
| emptyText | `string` | `No orders right now.` | Shown when there are no orders. |
| labels | `Partial<OrderBoardLabels>` | `the 2D strings` | Overrides any built-in string: board, deliver, needs, reward, timeLeft, noLimit, delivered, expired, discard, missing, newOrdersIn, empty. |
| id | `string` | `auto` | Stable id for SpatialA11yMirror: the board's group, and each note's listitem as `${id}-note-${orderId}`. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic, or Liquid Glass. |
| box / lift | `SpatialBox / number` | – | Where the board stands in the frame around it, in design px; how far it stands off the face. Default: the whole frame. |
| position / rotation / scale | `[x, y, z] / [x, y, z] / number` | `[0, 0, 0] / [0, 0, 0] / 1` | Where the board's centre stands, in metres, how it is turned, and its scale: what fitStage gives a demo. |

Built from the same numbers as the 2D `.gz-orders`: the grid's gaps and padding, the note's padding, drop and border, the pin, the portrait, the item slots, the dashed rule of the reward and the stamp are held in `order-board-state.ts`, each checked against the stylesheet by `tests/spatial-order-board.test.mjs`.

The notes lay out as the 2D grid does: `repeat(auto-fill, minmax(cardSize, 1fr))`, so a wide board holds more notes to a row. Each row is a `SpatialList` row in a `SpatialScroller`.

Each note is tilted by its place, as the 2D `--tilt` is; the countdown runs on the kit's clock (`useSpatialNow`) and turns urgent under `urgentBelow`.

On the SpatialA11yMirror the board is a group named "Orders" (`labels.board`); each note is a listitem named by its customer with its needs; each item is a listitem that says what the player has of it; a closed note is a status that says Delivered or Expired.

Not carried yet: the 2D note's readiness border (a tint of --gz-success), the 45% of a closed note's contents (the surface has no opacity), the rule's glass tint of a note under Liquid Glass (the surface's own glass is shown), and a non-text title (the header takes a string).

### Example

```tsx
import * as React from "react";
import { SpatialOrderBoard } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";
import { Coin, Grain, Sprout } from "@/docs/art";
import { BuffaloFace, CatFace, Gem, Hoe, RabbitFace } from "@/docs/art/game";

/** The board's size in design px, and the camera that frames it as the rule frames a board. */
const BOARD = { width: 600, height: 400 };
const STAGE = fitStage(BOARD.width, BOARD.height);

/** The items, with the 2D order board's art (`@/docs/art`). */
const RICE = { id: "rice", name: "Rice seeds", icon: <Grain /> };
const CORN = { id: "corn", name: "Corn", icon: <Sprout /> };
const HOE = { id: "hoe", name: "Iron hoe", icon: <Hoe /> };

type DemoOrder = {
  id: string;
  customer: { name: string; portrait?: unknown };
  items: { id: string; name: string; icon: React.ReactNode; qty: number }[];
  reward: { currencies?: Record<string, number>; items?: { id: string; name: string; icon: React.ReactNode; qty: number }[] };
  endsAt?: number;
  status?: "open" | "delivered" | "expired";
};

/** A batch of orders due in `minutes` from now: the first two need what the stock has, the third needs more than it has. */
function batch(minutes: number): DemoOrder[] {
  const ends = Date.now() + minutes * 60_000;
  return [
    { id: "ada", customer: { name: "Ada", portrait: <CatFace /> }, items: [{ ...RICE, qty: 4 }], reward: { currencies: { coin: 120 } }, endsAt: ends + 90_000 },
    { id: "bo", customer: { name: "Bo", portrait: <BuffaloFace /> }, items: [{ ...CORN, qty: 1 }, { ...RICE, qty: 2 }], reward: { currencies: { coin: 60, gem: 1 }, items: [{ ...HOE, qty: 1 }] }, endsAt: ends + 600_000 },
    { id: "cy", customer: { name: "Cy", portrait: <RabbitFace /> }, items: [{ ...HOE, qty: 3 }], reward: { currencies: { gem: 3 } }, endsAt: ends + 1_800_000 },
  ];
}

const START_HAVE: Record<string, number> = { rice: 12, corn: 1, hoe: 0 };

export default function SpatialOrderBoardDemo() {
  const [orders, setOrders] = React.useState<DemoOrder[]>(() => batch(4));
  const [have, setHave] = React.useState<Record<string, number>>(START_HAVE);
  const [refreshAt, setRefreshAt] = React.useState(() => Date.now() + 40_000);
  const [status, setStatus] = React.useState("Deliver an order the stock covers, discard one, or wait for the next batch.");

  const deliver = (order: Pick<DemoOrder, "id" | "customer"> & { items: { id: string; qty: number }[] }) => {
    setHave((stock) => Object.fromEntries(Object.entries(stock).map(([item, n]) => [item, Math.max(0, n - (order.items.find((it) => it.id === item)?.qty ?? 0))])));
    setOrders((list) => list.map((o) => (o.id === order.id ? { ...o, status: "delivered" as const } : o)));
    setStatus(`Delivered ${order.customer.name}'s order.`);
  };
  const discard = (order: Pick<DemoOrder, "id" | "customer">) => {
    setOrders((list) => list.filter((o) => o.id !== order.id));
    setStatus(`Discarded ${order.customer.name}'s order.`);
  };
  const refresh = () => {
    setOrders(batch(4));
    setRefreshAt(Date.now() + 40_000);
    setStatus("A new batch of orders arrived.");
  };

  return (
    <SpatialDemoFrame status={status} camera={STAGE.camera} target={STAGE.target} orbit={STAGE.orbit}>
      <GoozzConsole />
      {/* The board on the console's wall, framed by fitStage as a board is: it fills the stage, its notes at the size the row allows. */}
      <SpatialOrderBoard
        id="demo-orders"
        orders={orders}
        have={have}
        currencies={{ coin: { label: "Coins", icon: <Coin /> }, gem: { label: "Gems", icon: <Gem /> } }}
        title="Orders"
        cardSize={180}
        refreshAt={refreshAt}
        onRefresh={refresh}
        onDeliver={deliver}
        onDiscard={discard}
        box={{ x: 0, y: 0, width: BOARD.width, height: BOARD.height }}
        position={STAGE.position}
        scale={STAGE.scale}
      />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-order-board.tsx)

```tsx
// The kit's order board with real depth (.gz-orders in components.css, its Liquid Glass half in glass.css, drawn in 2D by
// OrderBoard in src/components/ui/order-board.tsx): delivery orders pinned like paper notes, each with its customer and the
// clock it has left, what it needs (have over need, per item), what it pays, and a Deliver button that is only on when the
// stock covers the order. The notes are rows of a SpatialList in a SpatialScroller, as many to a row as the board's width
// holds (the 2D grid's auto-fill). The arithmetic and the rule's words are in order-board-state.ts; the mirror reads the board
// as the 2D one does: a group named by its labels, a listitem per note and per item, a status for a closed note.
import * as React from "react";
import type { Currency } from "@/components/ui/economy-core";
import { cssColor, cssColorString } from "../css";
import { SpatialGlyph } from "../glyph";
import { paintBackground } from "../gradient";
import { SpatialIcon } from "../icon";
import { SpatialImage } from "../image";
import { useSpatialControl, useSpatialGroup, useSpatialNote, SpatialGroupContext } from "../input";
import { SpatialList } from "../list";
import { drawRoundedRect } from "../paint";
import { SpatialPaint } from "../paint-plane";
import { PRICE_FONT, layoutPrice, priceParts, type PriceTagSize } from "../price-tag-state";
import { SpatialPriceTag } from "../price-tag";
import { SpatialScroller } from "../scroller";
import { parseInsetShadows, paintInsetShadows } from "../shadows";
import { centredFrame } from "../frame";
import { SpatialSurface, SpatialSurfaceFrameContext, useSpatialFrame, type SpatialBox } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import type { SpatialTextStyle } from "../text-style";
import { useGoozzSpatialTheme } from "../theme";
import { useSpatialNow } from "../use-now";
import { SpatialButton } from "./spatial-button";
import type { GoozzSpatialMaterial } from "../material";
import {
  DEFAULT_ORDER_BOARD_LABELS,
  ORDER_PAINT,
  ORDER_RULE,
  canDeliver,
  fillOrderText,
  isShort,
  isUrgent,
  itemLabel,
  noteColumns,
  noteWidth,
  orderNoteHeight,
  orderRowHeight,
  orderStatus,
  refreshText,
  rowsOfNotes,
  tiltOf,
  timeLeftOf,
  timeText,
  type OrderBoardLabels,
  type OrderItemLike,
  type OrderLike,
  type OrderStatus,
} from "../order-board-state";

export type SpatialOrderBoardProps<T = unknown> = {
  /** The orders, in the order the board shows them. */
  orders: OrderLike<T>[];
  /** What the player has, keyed by item id: { rice: 12 }. */
  have: Record<string, number>;
  /** Names and icons of your currencies (coins and gems by default). */
  currencies?: Record<string, Currency>;
  /** Deliver was pressed. Only called when everything is in stock. */
  onDeliver?: (order: OrderLike<T>) => void;
  /** Shows a small discard button on open orders. */
  onDiscard?: (order: OrderLike<T>) => void;
  /** Epoch ms when new orders arrive. The header counts down to it. */
  refreshAt?: number;
  /** Called once when `refreshAt` is reached. */
  onRefresh?: () => void;
  /** Time left under which the countdown turns urgent, in ms. Default 120000 (2 minutes). */
  urgentBelow?: number;
  /** Header text. */
  title?: React.ReactNode;
  /** Smallest note width in design px; notes grow to fill the row. Default 260. */
  cardSize?: number;
  /** Shown when there are no orders. */
  emptyText?: React.ReactNode;
  /** Override built-in text for translation. */
  labels?: Partial<OrderBoardLabels>;
  id?: string;
  material?: GoozzSpatialMaterial;
  /** Where the board stands in the frame around it, in design px. Default: the whole frame. */
  box?: SpatialBox;
  /** How far the board stands off the face it is on, in design px, when `box` places it. */
  lift?: number;
  /** Where the board's centre stands, in metres, and how it is turned and scaled (the demo frames it with fitStage). */
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
};

/** A text style of the rule: its size and weight in px, its line height. */
const textStyle = (size: number, weight: number): SpatialTextStyle => ({ size, weight, lineHeight: ORDER_RULE.textLineHeight });

/** The icon of an item, a prize or a customer: an image URL, or a node the app gives. */
function OrderIcon({ icon, size, at, material }: { icon: unknown; size: number; at: { x: number; y: number }; material?: GoozzSpatialMaterial }) {
  if (icon == null) return null;
  if (typeof icon === "string") return <SpatialImage src={icon} fit="contain" size={{ width: size, height: size }} />;
  return <SpatialIcon icon={icon as React.ReactNode} size={size} at={at} lift={1} material={material} />;
}

/** The width a price tag takes, as SpatialPriceTag lays it out (layoutPrice over the measured amount). */
function priceWidth(price: { currency: string; amount: number }, measure: ReturnType<typeof useSpatialMeasure>, weight: number, size: PriceTagSize = "sm"): number {
  const parts = priceParts(price);
  const u = PRICE_FONT[size];
  return layoutPrice(size, parts, 0, measure(parts.amount, textStyle(u, weight)).width).width;
}

/** One item of a note: its slot, its name and its count, and the listitem it is on the mirror (the 2D item row). */
function OrderItemRow({ id, item, have, labels, box, material }: { id: string; item: OrderItemLike; have: Record<string, number>; labels: OrderBoardLabels; box: SpatialBox; material?: GoozzSpatialMaterial }) {
  const frame = useSpatialFrame();
  const { tokens, px } = useGoozzSpatialTheme(material);
  const got = have[item.id] ?? 0;
  const short = isShort(item, have);
  useSpatialNote(id, "listitem", itemLabel(item, have, labels));
  if (!frame) return null;
  const slot = ORDER_RULE.slot;
  const countText = `${got}/${item.qty}`;
  const nameX = slot + ORDER_RULE.itemGap;
  return (
    <>
      <group position={frame.place({ x: box.x, y: box.y, width: slot, height: slot }, 0)}>
        <SpatialSurface size={[px(slot), px(slot)]} tone="sunken" finish="plain" relief="flat" depth={0} border={tokens.border.thin} radius={tokens.radius.md} band={0} animate={false} material={material}>
          <OrderIcon icon={item.icon} size={slot - 2 * tokens.border.thin} at={{ x: slot / 2, y: slot / 2 }} material={material} />
        </SpatialSurface>
      </group>
      <SpatialText variant={textStyle(ORDER_RULE.itemFontPx, tokens.font.weightRegular)} box={{ x: box.x + nameX, y: box.y + slot / 2 }} lift={1} material={material}>
        {item.name}
      </SpatialText>
      <SpatialText variant={textStyle(ORDER_RULE.itemFontPx, tokens.font.weightRegular)} tone={short ? "danger" : "muted"} align="right" box={{ x: box.x + box.width, y: box.y + slot / 2 }} lift={1} material={material}>
        {countText}
      </SpatialText>
    </>
  );
}

/** The paint of a note's face: the rule's gradient over the tint of --gz-reward, and the light inside its top edge. */
function notePaint(closed: boolean, width: number, height: number, border: number, radius: number, read: Parameters<typeof paintBackground>[2]) {
  return (ctx: CanvasRenderingContext2D, k: number) => {
    const pad = { x: border * k, y: border * k, w: (width - 2 * border) * k, h: (height - 2 * border) * k };
    ctx.save();
    drawRoundedRect(ctx, 0, 0, width * k, height * k, radius * k);
    ctx.clip();
    paintBackground(ctx, closed ? ORDER_PAINT.closed : ORDER_PAINT.note, read, pad, k);
    paintInsetShadows(ctx, parseInsetShadows(ORDER_PAINT.noteLight), pad, k, Math.max(0, radius - border) * k);
    ctx.restore();
  };
}

/** A closed note's stamp, rotated as the rule turns it: the status the mirror reads (role status) for a note that is delivered or expired. */
function OrderStamp({ id, label, status, width, height, material }: { id: string; label: string; status: OrderStatus; width: number; height: number; material?: GoozzSpatialMaterial }) {
  const frame = useSpatialFrame();
  const { tokens, px } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  useSpatialNote(id, "status", label);
  if (!frame) return null;
  const text = label.toUpperCase();
  const font = ORDER_RULE.stampFontPx;
  const textW = measure(text, textStyle(font, tokens.font.weightStrong)).width;
  const stampW = textW + 2 * ORDER_RULE.stampPadX + 2 * ORDER_RULE.stampBorder;
  const stampH = font * ORDER_RULE.textLineHeight + 2 * ORDER_RULE.stampPadY + 2 * ORDER_RULE.stampBorder;
  return (
    <group position={frame.place({ x: (width - stampW) / 2, y: (height - stampH) / 2, width: stampW, height: stampH }, 3)} rotation={[0, 0, (ORDER_RULE.stampRotate * Math.PI) / 180]}>
      <SpatialSurface
        size={[px(stampW), px(stampH)]}
        tone={status === "expired" ? "danger" : "success"}
        finish="plain"
        relief="flat"
        depth={0}
        border={ORDER_RULE.stampBorder}
        radius={tokens.radius.md}
        band={0}
        animate={false}
        material={material}
      >
        <SpatialText variant={textStyle(font, tokens.font.weightStrong)} box={{ x: stampW / 2, y: stampH / 2 }} align="center" lift={1} material={material}>
          {text}
        </SpatialText>
      </SpatialSurface>
    </group>
  );
}

/** A note's discard: a round button with a close glyph. Its `label` is the control's name (the mirror and the lookups read it). */
function DiscardControl({ id, label, size, onPress, material }: { id: string; label: string; size: number; onPress: () => void; material?: GoozzSpatialMaterial }) {
  const frame = useSpatialFrame();
  const { tokens, px } = useGoozzSpatialTheme(material);
  const discard = useSpatialControl({ id, label, onPress });
  if (!frame) return null;
  return (
    <SpatialSurface size={[px(size), px(size)]} tone="surface" finish="plain" relief="flat" depth={0} border={0} radius={tokens.radius.full} band={0} animate={false} material={material} handlers={discard.pointerHandlers} focus={discard.state.focused}>
      <SpatialGlyph glyph="close" size={ORDER_RULE.discardGlyph} tone="muted" at={{ x: size / 2, y: size / 2 }} lift={1} material={material} />
    </SpatialSurface>
  );
}

/** What stands on a note's face: its portrait, its name and clock, its needs, its reward, its Deliver button and its discard.
 * It is placed by the face's own frame (the note's surface), from the note's top-left corner. */
function NoteFace<T>({
  id, order, have, currencies, labels, status, left, urgent, ready, width, prizeHeight, labelHeight, onDeliver, onDiscard, material,
}: {
  id: string;
  order: OrderLike<T>;
  have: Record<string, number>;
  currencies: Record<string, Currency>;
  labels: OrderBoardLabels;
  status: OrderStatus;
  left: number | null;
  urgent: boolean;
  ready: boolean;
  width: number;
  prizeHeight: number;
  labelHeight: number;
  onDeliver?: (order: OrderLike<T>) => void;
  onDiscard?: (order: OrderLike<T>) => void;
  material?: GoozzSpatialMaterial;
}) {
  const frame = useSpatialFrame();
  const { tokens, px, read } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const name = order.customer.name;
  const discardable = onDiscard !== undefined && status !== "delivered";
  if (!frame) return null;
  const padX = ORDER_RULE.notePadX;
  const innerW = width - 2 * padX;
  const portrait = ORDER_RULE.portrait;
  const whoY = ORDER_RULE.notePadTop;
  const nameFont = ORDER_RULE.nameFontPx;
  const timeFont = ORDER_RULE.timeFontPx;
  const whoTextH = nameFont * ORDER_RULE.textLineHeight + ORDER_RULE.whoTextGap + timeFont * ORDER_RULE.textLineHeight;
  const whoTextY = whoY + (portrait - whoTextH) / 2;
  const whoTextX = padX + portrait + ORDER_RULE.whoGap;
  const whoTextW = width - whoTextX - ORDER_RULE.whoPadRight;
  const labelY = whoY + portrait + ORDER_RULE.noteGap;
  const itemsY = labelY + labelHeight + ORDER_RULE.noteGap;
  const rewardY = itemsY + order.items.length * ORDER_RULE.slot + Math.max(0, order.items.length - 1) * ORDER_RULE.itemRowGap + ORDER_RULE.noteGap;
  const prizeY = rewardY + ORDER_RULE.rewardBorder + ORDER_RULE.rewardPadTop;
  const deliverY = prizeY + prizeHeight + ORDER_RULE.noteGap;
  // The reward's prizes, left to right: each currency as its price tag, then the items as one line with the first icon.
  const prizeTags = Object.entries(order.reward.currencies ?? {}).filter(([, amount]) => amount > 0);
  const prizeItems = order.reward.items ?? [];
  let prizeX = padX;
  const tagAt = prizeTags.map(([currency, amount]) => {
    const at = prizeX;
    prizeX += priceWidth({ currency, amount }, measure, tokens.font.weightRegular) + ORDER_RULE.prizesGapX;
    return { currency, amount, at };
  });
  const itemPrizeText = prizeItems.map((item) => `${item.qty > 1 ? `${item.qty}× ` : ""}${item.name}`).join(", ");
  // The pin stands on the note's top edge, in the note's own frame (so it turns with the note, as the 2D pin does).
  const pinBox = { x: (width - ORDER_RULE.pin) / 2, y: ORDER_RULE.pinTop, width: ORDER_RULE.pin, height: ORDER_RULE.pin };
  return (
    <>
      <group position={frame.place(pinBox, 2)}>
        <SpatialSurface size={[px(ORDER_RULE.pin), px(ORDER_RULE.pin)]} tone="danger" finish="plain" relief="flat" depth={0} border={tokens.border.thin} radius={tokens.radius.full} band={0} animate={false} material={material} />
      </group>
      <group position={frame.place({ x: padX, y: whoY, width: portrait, height: portrait }, 1)}>
        <SpatialSurface size={[px(portrait), px(portrait)]} tone="sunken" finish="plain" relief="flat" depth={0} border={tokens.border.thick} radius={tokens.radius.full} band={0} animate={false} material={material}>
          {order.customer.portrait != null ? (
            <OrderIcon icon={order.customer.portrait} size={portrait} at={{ x: portrait / 2, y: portrait / 2 }} material={material} />
          ) : (
            <SpatialText variant={textStyle(nameFont, tokens.font.weightStrong)} box={{ x: portrait / 2, y: portrait / 2 }} align="center" lift={1} material={material}>
              {name.charAt(0).toUpperCase()}
            </SpatialText>
          )}
        </SpatialSurface>
      </group>
      <SpatialText variant={textStyle(nameFont, tokens.font.weightRegular)} box={{ x: whoTextX, y: whoTextY, width: whoTextW, height: nameFont * ORDER_RULE.textLineHeight }} lift={1} material={material}>
        {name}
      </SpatialText>
      <SpatialText variant={textStyle(timeFont, tokens.font.weightRegular)} tone={urgent ? "danger" : "muted"} box={{ x: whoTextX, y: whoTextY + nameFont * ORDER_RULE.textLineHeight + ORDER_RULE.whoTextGap, width: whoTextW, height: timeFont * ORDER_RULE.textLineHeight }} lift={1} material={material}>
        {timeText(status, left, labels)}
      </SpatialText>
      <SpatialText variant={textStyle(ORDER_RULE.labelFontPx, tokens.font.weightRegular)} tone="muted" box={{ x: padX, y: labelY, width: innerW, height: labelHeight }} lift={1} material={material}>
        {labels.needs.toUpperCase()}
      </SpatialText>
      {order.items.map((item, at) => (
        <OrderItemRow
          key={item.id}
          id={`${id}-item-${item.id}`}
          item={item}
          have={have}
          labels={labels}
          box={{ x: padX, y: itemsY + at * (ORDER_RULE.slot + ORDER_RULE.itemRowGap), width: innerW, height: ORDER_RULE.slot }}
          material={material}
        />
      ))}
      <group position={frame.place({ x: padX, y: rewardY, width: innerW, height: ORDER_RULE.rewardBorder }, 1)}>
        <SpatialPaint
          size={{ width: innerW, height: ORDER_RULE.rewardBorder }}
          paint={(ctx, k) => {
            // border-top: 2px dashed, in --gz-text-muted at 45%: a dash of three times the border's width, then the gap.
            const colour = cssColor(ORDER_PAINT.dashed, read);
            if (!colour) return;
            ctx.fillStyle = cssColorString(colour);
            const dash = 3 * ORDER_RULE.rewardBorder;
            for (let x = 0; x < innerW * k; x += (dash + ORDER_RULE.rewardBorder) * k) ctx.fillRect(x, 0, dash * k, ORDER_RULE.rewardBorder * k);
          }}
        />
      </group>
      {tagAt.map((tag) => (
        <SpatialPriceTag key={tag.currency} price={{ currency: tag.currency, amount: tag.amount }} currencies={currencies} size="sm" at={{ x: tag.at, y: prizeY + prizeHeight / 2 }} lift={1} material={material} />
      ))}
      {prizeItems.length > 0 && (
        <>
          <OrderIcon icon={prizeItems[0].icon} size={ORDER_RULE.prizeIcon} at={{ x: prizeX + ORDER_RULE.prizeIcon / 2, y: prizeY + prizeHeight / 2 }} material={material} />
          <SpatialText variant={textStyle(ORDER_RULE.itemFontPx, tokens.font.weightRegular)} box={{ x: prizeX + ORDER_RULE.prizeIcon + ORDER_RULE.prizeGap, y: prizeY + prizeHeight / 2, width: Math.max(0, innerW - (prizeX - padX) - ORDER_RULE.prizeIcon - ORDER_RULE.prizeGap) }} lift={1} material={material}>
            {itemPrizeText}
          </SpatialText>
        </>
      )}
      <SpatialButton
        label={labels.deliver}
        variant="success"
        size="sm"
        disabled={!ready}
        box={{ x: padX, y: deliverY, width: innerW, height: ORDER_RULE.deliverMinHeight }}
        material={material}
        onPress={() => { if (ready) onDeliver?.(order); }}
      />
      {discardable && (
        <group position={frame.place({ x: width - ORDER_RULE.discard - ORDER_RULE.discardInset, y: ORDER_RULE.discardInset, width: ORDER_RULE.discard, height: ORDER_RULE.discard }, 1)}>
          <DiscardControl id={`${id}-discard`} label={fillOrderText(labels.discard, { name })} size={ORDER_RULE.discard} onPress={() => onDiscard?.(order)} material={material} />
        </group>
      )}
    </>
  );
}

/** One order as a note: its pin, its face (the surface, with NoteFace on it), and its stamp once it is closed. Its mirror
 * node is a listitem named by its customer and its needs. */
function OrderNote<T>({
  id, order, index, box, have, currencies, labels, now, urgentBelow, onDeliver, onDiscard, material, prizeHeight, labelHeight,
}: {
  id: string;
  order: OrderLike<T>;
  index: number;
  box: SpatialBox;
  have: Record<string, number>;
  currencies: Record<string, Currency>;
  labels: OrderBoardLabels;
  now: number;
  urgentBelow: number;
  onDeliver?: (order: OrderLike<T>) => void;
  onDiscard?: (order: OrderLike<T>) => void;
  material?: GoozzSpatialMaterial;
  prizeHeight: number;
  labelHeight: number;
}) {
  const frame = useSpatialFrame();
  const { tokens, read, colors, px } = useGoozzSpatialTheme(material);
  const glass = colors.isGlass;
  const status: OrderStatus = orderStatus(order, now);
  const left = timeLeftOf(order, now);
  const ready = status === "open" && canDeliver(order, have);
  const urgent = isUrgent(status, left, urgentBelow);
  const name = order.customer.name;
  const closed = status !== "open";
  const stampLabel = status === "delivered" ? labels.delivered : labels.expired;
  useSpatialNote(id, "listitem", name, `${name}, ${labels.needs}`);
  if (!frame) return null;
  const width = box.width;
  const height = box.height;
  const border = tokens.border.thick;
  const radius = tokens.radius.md;
  const tilt = (tiltOf(index) * Math.PI) / 180;
  return (
    <>
      <group position={frame.place(box, 0)} rotation={[0, 0, tilt]}>
        <SpatialSurface
          size={[px(width), px(height)]}
          tone={closed ? "sunken" : "surface"}
          finish="plain"
          relief={glass ? "flat" : "raised"}
          depth={glass ? 0 : ORDER_RULE.noteDrop}
          border={glass ? 0 : border}
          radius={radius}
          band={0}
          animate={false}
          material={material}
          paint={glass ? undefined : notePaint(closed, width, height, border, radius, read)}
        >
          <NoteFace
            id={id}
            order={order}
            have={have}
            currencies={currencies}
            labels={labels}
            status={status}
            left={left}
            urgent={urgent}
            ready={ready}
            width={width}
            prizeHeight={prizeHeight}
            labelHeight={labelHeight}
            onDeliver={onDeliver}
            onDiscard={onDiscard}
            material={material}
          />
          {closed && <OrderStamp id={`${id}-stamp`} label={stampLabel} status={status} width={width} height={height} material={material} />}
        </SpatialSurface>
      </group>
    </>
  );
}

/** A board of delivery orders as pinned notes, with its clock and its Deliver buttons. */
function SpatialOrderBoard<T = unknown>({
  orders, have, currencies = {}, onDeliver, onDiscard, refreshAt, onRefresh, urgentBelow = 120_000, title, cardSize = 260, emptyText, labels: labelsProp, id, material, box, lift = 0,
  position = [0, 0, 0], rotation = [0, 0, 0], scale = 1,
}: SpatialOrderBoardProps<T>) {
  const parent = useSpatialFrame();
  const { tokens, px } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const labels: OrderBoardLabels = { ...DEFAULT_ORDER_BOARD_LABELS, ...labelsProp };
  const groupId = id ?? `spatial-order-board-${React.useId()}`;
  const group = useSpatialGroup(groupId, labels.board, "group");
  const timed = refreshAt != null || orders.some((o) => o.endsAt != null && (o.status ?? "open") === "open");
  const now = useSpatialNow(1000, timed);
  // The next batch of orders arrives once: the refresh is told when its time comes (the 2D effect).
  const onRefreshRef = React.useRef(onRefresh);
  onRefreshRef.current = onRefresh;
  const firedFor = React.useRef<number | null>(null);
  React.useEffect(() => {
    if (refreshAt != null && refreshAt <= now && firedFor.current !== refreshAt) {
      firedFor.current = refreshAt;
      onRefreshRef.current?.();
    }
  }, [refreshAt, now]);
  // The board is given the box it stands in (or the whole face it is on); it lays out in its own frame, centred on its
  // size, as the breadcrumb does, so its children place from the board's top-left corner.
  const board: SpatialBox = box ?? { x: 0, y: 0, width: parent?.width ?? 0, height: parent?.height ?? 0 };
  const own = React.useMemo(() => centredFrame(board.width, board.height, px(1)), [board.width, board.height, px]);
  if (board.width <= 0 || board.height <= 0) return null;
  const at: [number, number, number] = parent && box ? parent.place(board, lift) : [0, 0, px(lift)];
  const innerW = board.width - 2 * ORDER_RULE.padX;
  const columns = noteColumns(innerW, cardSize, ORDER_RULE.gapX);
  const width = noteWidth(innerW, columns, ORDER_RULE.gapX);
  const labelHeight = measure(labels.needs.toUpperCase(), textStyle(ORDER_RULE.labelFontPx, tokens.font.weightRegular)).height;
  const prizeHeight = ORDER_RULE.prizeIcon;
  const heightOf = (order: OrderLike<T>) => orderNoteHeight(order.items.length, labelHeight, prizeHeight);
  const rows = rowsOfNotes(orders, columns);

  // The header: the title at its own size, the countdown to the next orders as a chip on the right.
  const titleStyle = textStyle(ORDER_RULE.titleFontPx, tokens.font.weightRegular);
  const titleText = typeof title === "string" || typeof title === "number" ? String(title) : null;
  const titleH = title != null ? ORDER_RULE.titleFontPx * ORDER_RULE.textLineHeight : 0;
  const refresh = refreshAt != null && refreshAt > now ? refreshText(refreshAt, now, labels) : null;
  const refreshStyle = textStyle(ORDER_RULE.refreshFontPx, tokens.font.weightRegular);
  const refreshTextW = refresh ? measure(refresh, refreshStyle).width : 0;
  const refreshW = refresh ? refreshTextW + 2 * ORDER_RULE.refreshPadX : 0;
  const refreshH = refresh ? ORDER_RULE.refreshFontPx * ORDER_RULE.textLineHeight + 2 * ORDER_RULE.refreshPadY : 0;
  const headH = Math.max(titleH, refreshH);
  const bodyY = headH > 0 ? headH + ORDER_RULE.headGap : 0;

  return (
    <SpatialGroupContext.Provider value={group}>
      <group position={position} rotation={rotation} scale={scale}>
      <group position={at}>
        <SpatialSurfaceFrameContext.Provider value={own}>
        {title != null && (
          <SpatialText variant={titleStyle} tone="auto" box={{ x: 0, y: titleH / 2 }} lift={1} material={material} maxWidth={board.width - refreshW}>
            {titleText ?? ""}
          </SpatialText>
        )}
        {refresh && (
          <group position={own.place({ x: board.width - refreshW, y: 0, width: refreshW, height: refreshH }, 1)}>
            <SpatialSurface size={[px(refreshW), px(refreshH)]} tone="sunken" finish="plain" relief="flat" depth={0} border={tokens.border.thin} radius={tokens.radius.full} band={0} animate={false} material={material}>
              <SpatialText variant={refreshStyle} box={{ x: ORDER_RULE.refreshPadX, y: refreshH / 2 }} lift={1} material={material}>
                {refresh}
              </SpatialText>
            </SpatialSurface>
          </group>
        )}
        {orders.length === 0 ? (
          <SpatialText variant={textStyle(ORDER_RULE.nameFontPx, tokens.font.weightRegular)} tone="muted" box={{ x: board.width / 2, y: bodyY + ORDER_RULE.padTop }} align="center" lift={1} material={material}>
            {typeof emptyText === "string" ? emptyText : labels.empty}
          </SpatialText>
        ) : (
          <SpatialScroller box={{ x: ORDER_RULE.padX, y: bodyY, width: innerW, height: Math.max(0, board.height - bodyY) }} material={material}>
            <SpatialList
              items={rows}
              itemSize={(row) => orderRowHeight(row.map(heightOf)) + ORDER_RULE.padTop}
              keyOf={(row) => row[0]?.id ?? ""}
            >
              {(row, rowIndex, rowBox) => (
                <>
                  {row.map((order, column) => {
                    const noteBox = { x: rowBox.x + column * (width + ORDER_RULE.gapX), y: rowBox.y + ORDER_RULE.padTop, width, height: heightOf(order) };
                    return (
                      <OrderNote
                        key={order.id}
                        id={`${groupId}-note-${order.id}`}
                        order={order}
                        index={rowIndex * columns + column}
                        box={noteBox}
                        have={have}
                        currencies={currencies}
                        labels={labels}
                        now={now}
                        urgentBelow={urgentBelow}
                        onDeliver={onDeliver}
                        onDiscard={onDiscard}
                        material={material}
                        prizeHeight={prizeHeight}
                        labelHeight={labelHeight}
                      />
                    );
                  })}
                </>
              )}
            </SpatialList>
          </SpatialScroller>
        )}
        </SpatialSurfaceFrameContext.Provider>
      </group>
      </group>
    </SpatialGroupContext.Provider>
  );
}

export { SpatialOrderBoard };
```

npm: `import { SpatialOrderBoard } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
