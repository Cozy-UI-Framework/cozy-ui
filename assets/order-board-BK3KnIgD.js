var e=`import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { DEFAULT_CURRENCIES, PriceTag, type Currency, type Wallet } from "./economy-core";
import { formatDuration, GameIcon, ItemSlot, useNow } from "./game-core";

/* A board of delivery orders pinned like paper notes: who asked, what they
   need (have / need per item), what they pay, how long is left, and a Deliver
   button that is only on when everything is in stock. It only draws the
   board. The game owns the stock and the orders: take the items and pay the
   reward from \`onDeliver\`, mark the order "delivered", and remove it later. */

export type OrderItem = {
  /** Item id; the key into \`have\`. */
  id: string;
  name: string;
  /** A React node (SVG, sprite) or an image URL. */
  icon?: React.ReactNode;
  qty: number;
};

export type OrderReward = {
  /** Currency amounts by currency id, like a wallet: \`{ coin: 120, gem: 2 }\`. */
  currencies?: Wallet;
  /** Item rewards. */
  items?: OrderItem[];
};

export type Order<T = unknown> = {
  /** Stable id. */
  id: string;
  customer: {
    name: string;
    /** A React node (SVG, sprite) or an image URL. Without one the first letter of the name is shown. */
    portrait?: React.ReactNode;
  };
  /** What the customer wants. */
  items: OrderItem[];
  reward: OrderReward;
  /** When the order runs out, in epoch ms (Date.now() scale). Missing means no time limit. */
  endsAt?: number;
  /** "open" (default), "delivered" (shows a stamp) or "expired". An open order whose \`endsAt\` has passed counts as expired. */
  status?: "open" | "delivered" | "expired";
  /** Your own object; passed back in callbacks. */
  data?: T;
};

/** Every built-in string. \`{time}\` and \`{name}\` are replaced. */
export type OrderBoardLabels = {
  /** Accessible name of the board. Default "Orders". */
  board: string;
  /** Default "Deliver". */
  deliver: string;
  /** Default "Needs". */
  needs: string;
  /** Default "Reward". */
  reward: string;
  /** Default "{time} left". */
  timeLeft: string;
  /** Default "No time limit". */
  noLimit: string;
  /** Stamp on delivered orders. Default "Delivered". */
  delivered: string;
  /** Stamp on expired orders. Default "Expired". */
  expired: string;
  /** Accessible name of the discard button. Default "Discard order from {name}". */
  discard: string;
  /** Hint when something is missing. Default "Missing items". */
  missing: string;
  /** Header text. Default "New orders in {time}". */
  newOrdersIn: string;
  /** Default "No orders right now." */
  empty: string;
};

const DEFAULT_LABELS: OrderBoardLabels = {
  board: "Orders", deliver: "Deliver", needs: "Needs", reward: "Reward", timeLeft: "{time} left", noLimit: "No time limit", delivered: "Delivered", expired: "Expired",
  discard: "Discard order from {name}", missing: "Missing items", newOrdersIn: "New orders in {time}", empty: "No orders right now.",
};
const fill = (text: string, vars: Record<string, string | number>) => text.replace(/\\{(\\w+)\\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

/** True when \`have\` covers every item of the order. */
export function canDeliver(order: Pick<Order<any>, "items">, have: Record<string, number>): boolean {
  return order.items.every((it) => (have[it.id] ?? 0) >= it.qty);
}

type OrderBoardProps<T = unknown> = Omit<React.ComponentProps<"div">, "children" | "title"> & {
  orders: Order<T>[];
  /** What the player has, keyed by item id: { rice: 12 }. */
  have: Record<string, number>;
  /** Names and icons of your currencies (coins and gems by default). */
  currencies?: Record<string, Currency>;
  /** Deliver was pressed. Only called when everything is in stock. Take the items and pay the reward in your game. */
  onDeliver?: (order: Order<T>) => void;
  /** Shows a small discard button on open orders. */
  onDiscard?: (order: Order<T>) => void;
  /** Epoch ms when new orders arrive. The header counts down to it. */
  refreshAt?: number;
  /** Called once when \`refreshAt\` is reached. Set a new \`refreshAt\` and new orders. */
  onRefresh?: () => void;
  /** Time left under which the countdown turns urgent, in ms. Default 120000 (2 minutes). */
  urgentBelow?: number;
  /** Header text. */
  title?: React.ReactNode;
  /** Smallest note width in px; notes grow to fill the row. Default 260. */
  cardSize?: number;
  /** Shown when there are no orders. */
  emptyText?: React.ReactNode;
  /** Override built-in text for translation. */
  labels?: Partial<OrderBoardLabels>;
};

/** A board of delivery orders as pinned paper notes. */
function OrderBoard<T = unknown>({
  orders, have, currencies = DEFAULT_CURRENCIES, onDeliver, onDiscard, refreshAt, onRefresh, urgentBelow = 120_000, title, cardSize = 260, emptyText, labels: labelsProp, className, style, ...props
}: OrderBoardProps<T>) {
  const L = { ...DEFAULT_LABELS, ...labelsProp };
  const timed = refreshAt != null || orders.some((o) => o.endsAt != null && (o.status ?? "open") === "open");
  const now = useNow(1000, timed);

  const onRefreshRef = React.useRef(onRefresh);
  onRefreshRef.current = onRefresh;
  const firedFor = React.useRef<number | null>(null);
  React.useEffect(() => {
    if (refreshAt != null && refreshAt <= now && firedFor.current !== refreshAt) {
      firedFor.current = refreshAt;
      onRefreshRef.current?.();
    }
  }, [refreshAt, now]);

  const rewardRow = (o: Order<T>) => {
    const cur = Object.entries(o.reward.currencies ?? {}).filter(([, n]) => n > 0);
    const items = o.reward.items ?? [];
    return (
      <div className="gz-orders__reward">
        <span className="gz-orders__label">{L.reward}</span>
        <span className="gz-orders__prizes">
          {cur.map(([id, amount]) => <PriceTag key={id} price={{ currency: id, amount }} currencies={currencies} size="sm" />)}
          {items.map((it) => (
            <span key={it.id} className="gz-orders__prize">
              <span className="gz-orders__prize-icon" aria-hidden><GameIcon icon={it.icon} alt="" /></span>
              <span>{it.qty > 1 ? \`\${it.qty}× \` : ""}{it.name}</span>
            </span>
          ))}
        </span>
      </div>
    );
  };

  return (
    <div data-slot="order-board" className={cn("gz-orders", className)} style={{ "--card": \`\${cardSize}px\`, ...style } as React.CSSProperties} {...props}>
      {(title != null || refreshAt != null) && (
        <div className="gz-orders__head">
          {title != null && <div className="gz-orders__title">{title}</div>}
          {refreshAt != null && refreshAt > now && <span className="gz-orders__refresh">{fill(L.newOrdersIn, { time: formatDuration(refreshAt - now, "short") })}</span>}
        </div>
      )}
      {orders.length === 0 ? (
        <div className="gz-orders__empty" role="status">{emptyText ?? L.empty}</div>
      ) : (
        <ul className="gz-orders__grid" aria-label={L.board}>
          {orders.map((o, i) => {
            const left = o.endsAt != null ? o.endsAt - now : null;
            const status = o.status === "delivered" ? "delivered" : o.status === "expired" || (left != null && left <= 0) ? "expired" : "open";
            const ready = status === "open" && canDeliver(o, have);
            const urgent = status === "open" && left != null && left < urgentBelow;
            const name = o.customer.name;
            return (
              <li
                key={o.id}
                data-slot="order"
                data-status={status}
                data-ready={ready || undefined}
                data-urgent={urgent || undefined}
                className="gz-orders__note"
                style={{ "--tilt": \`\${[-1.2, 0.8, -0.5, 1.1, -0.9, 0.5][i % 6]}deg\` } as React.CSSProperties}
              >
                <span className="gz-orders__pin" aria-hidden />
                {onDiscard && status !== "delivered" && (
                  <button type="button" className="gz-orders__discard" aria-label={fill(L.discard, { name })} onClick={() => onDiscard(o)}>
                    <svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>
                  </button>
                )}
                <div className="gz-orders__who">
                  <span className="gz-orders__portrait" aria-hidden>{o.customer.portrait != null ? <GameIcon icon={o.customer.portrait} alt="" /> : name.charAt(0).toUpperCase()}</span>
                  <div className="gz-orders__who-text">
                    <span className="gz-orders__customer">{name}</span>
                    <span className="gz-orders__time" data-urgent={urgent || undefined}>
                      {left != null ? (status === "open" ? fill(L.timeLeft, { time: formatDuration(left, "short") }) : "") : L.noLimit}
                    </span>
                  </div>
                </div>

                <div className="gz-orders__label">{L.needs}</div>
                <ul className="gz-orders__items">
                  {o.items.map((it) => {
                    const got = have[it.id] ?? 0;
                    const short = got < it.qty;
                    return (
                      <li key={it.id} className="gz-orders__item" data-short={short || undefined} aria-label={\`\${it.name}, \${got} of \${it.qty}\${short ? \`, \${L.missing}\` : ""}\`}>
                        <ItemSlot item={{ id: it.id, name: it.name, icon: it.icon }} size={44} tabIndex={-1} aria-hidden className="gz-orders__slot" />
                        <span className="gz-orders__item-name" aria-hidden>{it.name}</span>
                        <span className="gz-orders__item-count" aria-hidden><b>{got}</b>/{it.qty}</span>
                      </li>
                    );
                  })}
                </ul>

                {rewardRow(o)}

                <Button variant="success" size="sm" className="gz-orders__deliver" disabled={!ready} onClick={() => ready && onDeliver?.(o)}>
                  {L.deliver}
                </Button>

                {status !== "open" && (
                  <div className="gz-orders__stamp" data-status={status} role="status">
                    <span>{status === "delivered" ? L.delivered : L.expired}</span>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export { OrderBoard, DEFAULT_LABELS as DEFAULT_ORDER_BOARD_LABELS };
export type { OrderBoardProps };
`;export{e as default};