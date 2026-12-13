var e=`import * as React from "react";
import { cn } from "@/lib/utils";

/* Shared pieces for the game components: item and rarity types, the item slot
   tile, rarity badges and stat bars. Everything is data in, events out, so a
   game can keep its own state (ECS, store, server) and just render. */

export type Rarity = "common" | "uncommon" | "rare" | "epic" | "legendary" | (string & {});

export type RarityConfig = { label: string; /** Any CSS colour. Defaults use palette roles. */ color: string };

export const DEFAULT_RARITIES: Record<string, RarityConfig> = {
  common: { label: "Common", color: "var(--gz-rarity-common)" },
  uncommon: { label: "Uncommon", color: "var(--gz-rarity-uncommon)" },
  rare: { label: "Rare", color: "var(--gz-rarity-rare)" },
  epic: { label: "Epic", color: "var(--gz-rarity-epic)" },
  legendary: { label: "Legendary", color: "var(--gz-rarity-legendary)" },
};

export type ItemStat = {
  label: React.ReactNode;
  value: React.ReactNode;
  /** Numeric value; used to show +/- against a compared item. */
  amount?: number;
  /** Higher is better (default) or lower is better, for compare colours. */
  better?: "higher" | "lower";
};

export type GameItem = {
  id: string;
  name: string;
  /** A React node (SVG, sprite, <img>) or an image URL. */
  icon?: React.ReactNode;
  quantity?: number;
  /** Largest stack for this item; enables merging when stacks meet. */
  maxStack?: number;
  /** Items with the same stackKey merge. Defaults to the name. */
  stackKey?: string;
  rarity?: Rarity;
  /** Category id for inventory tabs and gallery groups. */
  category?: string;
  /** Free text type line, e.g. "Seed · Spring". */
  type?: React.ReactNode;
  description?: React.ReactNode;
  stats?: ItemStat[];
  /** Price or value, shown with valueLabel. */
  value?: number;
  level?: number;
  /** Cooldown or durability 0–1, drawn as a strip at the bottom of the slot. */
  meter?: number;
  /** Shown in the slot's top-left corner, e.g. "E" for equipped or a hotkey. */
  corner?: React.ReactNode;
  locked?: boolean;
  disabled?: boolean;
  tags?: string[];
  /** Anything your game needs; passed back in callbacks. */
  data?: unknown;
};

export function rarityStyle(rarity: Rarity | undefined, rarities: Record<string, RarityConfig> = DEFAULT_RARITIES): React.CSSProperties | undefined {
  if (!rarity) return undefined;
  const color = rarities[rarity]?.color ?? DEFAULT_RARITIES[rarity]?.color;
  return color ? ({ "--rarity": color } as React.CSSProperties) : undefined;
}

export function rarityLabel(rarity: Rarity | undefined, rarities: Record<string, RarityConfig> = DEFAULT_RARITIES) {
  if (!rarity) return undefined;
  return rarities[rarity]?.label ?? DEFAULT_RARITIES[rarity]?.label ?? String(rarity);
}

/** Renders an icon that may be a node or an image URL. */
export function GameIcon({ icon, alt = "" }: { icon?: React.ReactNode; alt?: string }) {
  if (icon == null) return null;
  if (typeof icon === "string") return <img src={icon} alt={alt} draggable={false} />;
  return <>{icon}</>;
}

function RarityBadge({ rarity, rarities, className, ...props }: { rarity?: Rarity; rarities?: Record<string, RarityConfig> } & React.ComponentProps<"span">) {
  if (!rarity) return null;
  return (
    <span data-slot="rarity-badge" data-rarity={rarity} className={cn("gz-rarity", className)} style={rarityStyle(rarity, rarities)} {...props}>
      {rarityLabel(rarity, rarities)}
    </span>
  );
}

type ItemSlotProps = Omit<React.ComponentProps<"button">, "children"> & {
  item?: GameItem | null;
  /** Slot cannot hold items yet (e.g. bag upgrade needed). */
  locked?: boolean;
  selected?: boolean;
  /** Keyboard "picked up" state while moving with the keyboard. */
  grabbed?: boolean;
  /** Drop target highlight while dragging. */
  dropTarget?: boolean;
  /** Text or icon for an empty slot, e.g. a faint helmet for a head slot. */
  placeholder?: React.ReactNode;
  rarities?: Record<string, RarityConfig>;
  /** Pixel size of the tile. Default 64. */
  size?: number;
  /** Hide the quantity when it is 1 (default true). */
  hideSingleQuantity?: boolean;
};

/** One square tile: icon, stack count, rarity edge, meter and corner mark. */
const ItemSlot = React.forwardRef<HTMLButtonElement, ItemSlotProps>(function ItemSlot(
  { item, locked, selected, grabbed, dropTarget, placeholder, rarities, size, hideSingleQuantity = true, className, style, ...props },
  ref,
) {
  const isLocked = locked || item?.locked;
  const qty = item?.quantity;
  return (
    <button
      ref={ref}
      type="button"
      data-slot="item-slot"
      data-empty={!item || undefined}
      data-locked={isLocked || undefined}
      data-selected={selected || undefined}
      data-grabbed={grabbed || undefined}
      data-drop-target={dropTarget || undefined}
      data-rarity={item?.rarity}
      aria-disabled={isLocked || item?.disabled || undefined}
      className={cn("gz-slot", className)}
      style={{ ...(size ? ({ "--slot": \`\${size}px\` } as React.CSSProperties) : null), ...rarityStyle(item?.rarity, rarities), ...style }}
      {...props}
    >
      {isLocked ? (
        <svg className="gz-slot__lock" viewBox="0 0 24 24" aria-hidden><rect x="5" y="10.5" width="14" height="10" rx="3" fill="currentColor" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg>
      ) : item ? (
        <>
          <span className="gz-slot__icon"><GameIcon icon={item.icon} alt="" /></span>
          {item.corner != null && <span className="gz-slot__corner">{item.corner}</span>}
          {qty != null && !(hideSingleQuantity && qty === 1) && <span className="gz-slot__qty">{qty}</span>}
          {item.meter != null && <span className="gz-slot__meter" style={{ "--meter": \`\${Math.max(0, Math.min(1, item.meter)) * 100}%\` } as React.CSSProperties} />}
        </>
      ) : (
        placeholder != null && <span className="gz-slot__placeholder">{placeholder}</span>
      )}
    </button>
  );
});

type StatBarProps = React.ComponentProps<"div"> & {
  label: React.ReactNode;
  value: number;
  max: number;
  /** success (health), info (energy), reward (xp), primary, danger, or any CSS colour. */
  tone?: "success" | "info" | "reward" | "primary" | "danger" | (string & {});
  icon?: React.ReactNode;
  /** Text on the right; defaults to "value / max". */
  valueText?: React.ReactNode;
};

const TONES = ["success", "info", "reward", "primary", "danger"];

/** A labelled meter for health, energy, mood or experience. */
function StatBar({ label, value, max, tone = "success", icon, valueText, className, style, ...props }: StatBarProps) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  const fill = TONES.includes(tone) ? \`var(--gz-\${tone === "danger" ? "danger" : tone})\` : tone;
  return (
    <div data-slot="stat-bar" className={cn("gz-statbar", className)} style={{ "--fill": fill, ...style } as React.CSSProperties} {...props}>
      <div className="gz-statbar__head">
        {icon != null && <span className="gz-statbar__icon">{icon}</span>}
        <span className="gz-statbar__label">{label}</span>
        <span className="gz-statbar__value">{valueText ?? \`\${value} / \${max}\`}</span>
      </div>
      <div className="gz-statbar__track" role="meter" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-label={typeof label === "string" ? label : undefined}>
        <div className="gz-statbar__fill" style={{ width: \`\${pct}%\` }} />
      </div>
    </div>
  );
}

export { ItemSlot, RarityBadge, StatBar };
export type { ItemSlotProps, StatBarProps };

/* ---------- time helpers (deals, buffs, timers) ---------- */

/** Formats a duration in ms for game timers: "0:45", "4:32", "1:05:09", "2d 4h". Negative values count as 0. */
export function formatDuration(ms: number, style: "clock" | "short" = "clock"): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  if (style === "short" || d > 0) {
    if (d > 0) return h ? \`\${d}d \${h}h\` : \`\${d}d\`;
    if (h > 0) return m ? \`\${h}h \${m}m\` : \`\${h}h\`;
    if (m > 0) return sec && m < 10 ? \`\${m}m \${sec}s\` : \`\${m}m\`;
    return \`\${sec}s\`;
  }
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? \`\${h}:\${pad(m)}:\${pad(sec)}\` : \`\${m}:\${pad(sec)}\`;
}

/** The current time (Date.now()), refreshed every \`intervalMs\` while \`enabled\`. Use it for countdowns. */
export function useNow(intervalMs = 1000, enabled = true): number {
  const [now, setNow] = React.useState(() => Date.now());
  React.useEffect(() => {
    if (!enabled) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs, enabled]);
  return now;
}
`;export{e as default};