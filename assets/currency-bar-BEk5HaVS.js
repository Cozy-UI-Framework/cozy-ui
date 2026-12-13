var e=`import * as React from "react";
import { cn } from "@/lib/utils";
import { DEFAULT_CURRENCIES, formatAmount, type Currency, type Wallet } from "./economy-core";
import { GameIcon } from "./game-core";

/* The HUD wallet: one chip per currency with its icon and amount. Amounts
   count up and down, a small delta floats off the chip, and screen readers
   get one polite announcement per change (not one per frame). The game owns
   the wallet; this only draws it. */

/** Strings used by CurrencyBar. \`{currency}\`, \`{value}\`, \`{max}\` and \`{delta}\` are replaced. */
export type CurrencyBarLabels = {
  /** Accessible name of the whole bar. Default "Wallet". */
  label: string;
  /** Name of the "+" button. Default "Get more {currency}". */
  add: string;
  /** Screen reader text of a chip. Default "{currency}: {value}". */
  amount: string;
  /** Screen reader text of a chip with a cap. Default "{currency}: {value} of {max}". */
  amountOfMax: string;
  /** Announced when an amount goes up. Default "{currency} up {delta}, now {value}". */
  gained: string;
  /** Announced when an amount goes down. Default "{currency} down {delta}, now {value}". */
  lost: string;
};

const DEFAULT_LABELS: CurrencyBarLabels = {
  label: "Wallet",
  add: "Get more {currency}",
  amount: "{currency}: {value}",
  amountOfMax: "{currency}: {value} of {max}",
  gained: "{currency} up {delta}, now {value}",
  lost: "{currency} down {delta}, now {value}",
};

const fill = (tpl: string, vars: Record<string, string>) => tpl.replace(/\\{(\\w+)\\}/g, (_, k: string) => vars[k] ?? "");

type CurrencyBarProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** How much of each currency the player has: \`{ coin: 1250, gem: 40 }\`. */
  wallet: Wallet;
  /** Currency definitions by id (label, icon, color). Default \`DEFAULT_CURRENCIES\` (coin, gem). */
  currencies?: Record<string, Currency>;
  /** Which currencies to show, in this order. Default: the keys of \`wallet\` that exist in \`currencies\`. */
  show?: string[];
  /** Shows a "+" button on each chip (or those in \`addable\`). Gets the currency id. */
  onAdd?: (currencyId: string) => void;
  /** Currency ids that get the "+" button. Default: all shown, when \`onAdd\` is set. */
  addable?: string[];
  /** Upper limit per currency, e.g. \`{ energy: 60 }\`. Shows "35 / 60" and a thin fill bar. */
  caps?: Record<string, number>;
  /** Shakes this chip and turns it red, once each time it changes to a currency id (e.g. "not enough coins"). Set it back to null in \`onHighlightEnd\` so the same id can fire again. Default null. */
  highlight?: string | null;
  /** Called with the currency id when the highlight animation is over. */
  onHighlightEnd?: (currencyId: string) => void;
  /** Short amounts: 12500 shows as "12.5K". Default false. */
  compact?: boolean;
  /** Chip size. Default "md". */
  size?: "sm" | "md" | "lg";
  /** Lay chips out in a row or a column. Default "horizontal". */
  orientation?: "horizontal" | "vertical";
  /** Makes each chip a button (e.g. to open the shop on that currency). Gets the currency id. */
  onCurrencySelect?: (currencyId: string) => void;
  /** Override any built-in string (for translation). */
  labels?: Partial<CurrencyBarLabels>;
};

function useReducedMotion() {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    const m = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!m) return;
    const sync = () => setReduced(m.matches);
    sync();
    m.addEventListener("change", sync);
    return () => m.removeEventListener("change", sync);
  }, []);
  return reduced;
}

/** Eases the shown number toward \`target\`; jumps straight there when \`instant\`. */
function useCountTo(target: number, instant: boolean, duration = 650) {
  const [shown, setShown] = React.useState(target);
  const current = React.useRef(target);
  React.useEffect(() => {
    if (instant) {
      current.current = target;
      setShown(target);
      return;
    }
    const from = current.current;
    if (from === target) return;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      current.current = p >= 1 ? target : from + (target - from) * eased;
      setShown(Math.round(current.current));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, instant, duration]);
  return shown;
}

type Delta = { key: number; amount: number };

type ChipProps = {
  id: string;
  currency: Currency;
  value: number;
  cap?: number;
  compact: boolean;
  alert: number | null;
  instant: boolean;
  canAdd: boolean;
  onAdd?: (id: string) => void;
  onSelect?: (id: string) => void;
  labels: CurrencyBarLabels;
};

function Chip({ id, currency, value, cap, compact, alert, instant, canAdd, onAdd, onSelect, labels }: ChipProps) {
  const shown = useCountTo(value, instant);
  const [deltas, setDeltas] = React.useState<Delta[]>([]);
  const [announcement, setAnnouncement] = React.useState("");
  const prev = React.useRef(value);
  const pending = React.useRef(0);
  const seq = React.useRef(0);
  const timers = React.useRef<number[]>([]);
  const announceTimer = React.useRef<number>(0);

  React.useEffect(() => {
    const diff = value - prev.current;
    prev.current = value;
    if (diff === 0) return;
    const key = ++seq.current;
    setDeltas((d) => [...d.slice(-2), { key, amount: diff }]);
    timers.current.push(window.setTimeout(() => setDeltas((d) => d.filter((x) => x.key !== key)), 1400));
    // one announcement after the changes settle, with the net change
    pending.current += diff;
    window.clearTimeout(announceTimer.current);
    announceTimer.current = window.setTimeout(() => {
      const net = pending.current;
      pending.current = 0;
      if (net === 0) return;
      setAnnouncement(fill(net > 0 ? labels.gained : labels.lost, { currency: currency.label, delta: formatAmount(Math.abs(net)), value: formatAmount(value) }));
    }, 500);
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps

  React.useEffect(() => () => {
    timers.current.forEach(window.clearTimeout);
    window.clearTimeout(announceTimer.current);
  }, []);

  const text = cap != null
    ? fill(labels.amountOfMax, { currency: currency.label, value: formatAmount(value), max: formatAmount(cap) })
    : fill(labels.amount, { currency: currency.label, value: formatAmount(value) });

  const body = (
    <>
      <span className="gz-currency__icon" aria-hidden><GameIcon icon={currency.icon} alt="" /></span>
      <span className="gz-currency__text" aria-hidden>
        <span className="gz-currency__line">
          <span className="gz-currency__value">{formatAmount(shown, compact)}</span>
          {cap != null && <span className="gz-currency__max">/ {formatAmount(cap, compact)}</span>}
        </span>
        {cap != null && (
          <span className="gz-currency__cap"><span className="gz-currency__cap-fill" style={{ width: \`\${cap > 0 ? Math.max(0, Math.min(1, shown / cap)) * 100 : 0}%\` }} /></span>
        )}
      </span>
      <span className="gz-sr-only">{text}</span>
    </>
  );

  return (
    <div
      data-slot="currency-bar-chip"
      data-currency={id}
      data-alert={alert ?? undefined}
      data-full={cap != null && value >= cap ? "" : undefined}
      data-addable={canAdd || undefined}
      className="gz-currency"
      style={currency.color ? ({ "--cur": currency.color } as React.CSSProperties) : undefined}
    >
      {onSelect ? (
        <button type="button" className="gz-currency__main" onClick={() => onSelect(id)}>{body}</button>
      ) : (
        <div className="gz-currency__main">{body}</div>
      )}
      {canAdd && (
        <button type="button" className="gz-currency__add" aria-label={fill(labels.add, { currency: currency.label })} onClick={() => onAdd?.(id)}>
          <svg viewBox="0 0 16 16" aria-hidden><path d="M8 3v10M3 8h10" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>
        </button>
      )}
      <span className="gz-currency__deltas" aria-hidden>
        {deltas.map((d) => (
          <span key={d.key} className="gz-currency__delta" data-sign={d.amount > 0 ? "up" : "down"}>
            {d.amount > 0 ? "+" : "−"}{formatAmount(Math.abs(d.amount), compact)}
          </span>
        ))}
      </span>
      <span className="gz-sr-only" aria-live="polite" aria-atomic="true">{announcement}</span>
    </div>
  );
}

/** The HUD wallet: a chip per currency with animated amounts, floating deltas, optional caps, "+" buttons and a "not enough" shake. */
function CurrencyBar({
  wallet, currencies = DEFAULT_CURRENCIES, show, onAdd, addable, caps, highlight = null, onHighlightEnd,
  compact = false, size = "md", orientation = "horizontal", onCurrencySelect, labels: labelsProp, className, ...props
}: CurrencyBarProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const reduced = useReducedMotion();
  const ids = show ?? Object.keys(wallet).filter((k) => k in currencies);

  // \`n\` flips between 0 and 1 so the shake restarts when the same chip is hit twice
  const [alert, setAlert] = React.useState<{ id: string; n: number } | null>(null);
  const endRef = React.useRef(onHighlightEnd);
  endRef.current = onHighlightEnd;
  const alertTimer = React.useRef(0);
  const reducedRef = React.useRef(reduced);
  reducedRef.current = reduced;
  React.useEffect(() => {
    if (!highlight) return;
    window.clearTimeout(alertTimer.current);
    setAlert((a) => ({ id: highlight, n: a ? 1 - a.n : 0 }));
    alertTimer.current = window.setTimeout(() => {
      setAlert(null);
      endRef.current?.(highlight);
    }, reducedRef.current ? 900 : 700);
  }, [highlight]);
  React.useEffect(() => () => window.clearTimeout(alertTimer.current), []);

  return (
    <div role="group" aria-label={labels.label} data-slot="currency-bar" data-size={size} data-orientation={orientation} className={cn("gz-currency-bar", className)} {...props}>
      {ids.map((id) => (
        <Chip
          key={id}
          id={id}
          currency={currencies[id] ?? { label: id }}
          value={wallet[id] ?? 0}
          cap={caps?.[id]}
          compact={compact}
          alert={alert?.id === id ? alert.n : null}
          instant={reduced}
          canAdd={!!onAdd && (!addable || addable.includes(id))}
          onAdd={onAdd}
          onSelect={onCurrencySelect}
          labels={labels}
        />
      ))}
    </div>
  );
}

export { CurrencyBar };
export type { CurrencyBarProps };
`;export{e as default};