# Growth Timer

A countdown for anything that takes time: crops, crafting, cooking, building. It shows progress between `startedAt` and `endsAt` as a ring, a bar or a chip, updates live, says "Ready!" with a small pop when done and can offer a paid speed-up. Times are absolute epoch ms, like BuffBar.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/growth-timer/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/growth-timer`

### Usage

```tsx
import { GrowthTimer } from "@/components/ui/growth-timer"

<GrowthTimer
  variant="bar"
  label="Rice paddy"
  icon={<Grain />}
  startedAt={plot.plantedAt}
  endsAt={plot.endsAt}
  speedUp={{ cost: { currency: "gem", amount: 2 } }}
  wallet={wallet}
  onSpeedUp={() => game.finishNow(plot.id)}
  onComplete={() => game.markReady(plot.id)}
/>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| startedAt | `number` | – | Start, epoch ms (Date.now() scale). |
| endsAt | `number` | – | End, epoch ms. |
| variant | `"ring" \| "bar" \| "chip"` | `"ring"` | Round dial with the time inside, a labelled progress bar, or a small pill. |
| size | `"sm" \| "md" \| "lg"` | `"md"` | Ring 56, 72 or 104 px; bar thickness; chip height. |
| paused | `boolean` | `false` | Freezes the display at the moment it was paused, with a dashed look. Push `endsAt` back by the paused time when you resume. |
| label | `ReactNode` | – | What is growing. Also names the timer for screen readers (use `ariaLabel` when it is not a string). |
| icon | `ReactNode` | – | A React node or an image URL beside the label (bar, chip) or inside the ring. |
| format | `(msLeft) => ReactNode` | – | Custom time text. Default "4:32", "1:05:09", "2d 4h". |
| onComplete | `() => void` | – | Called once when the timer reaches 0 while shown. Not called for a timer already over when it first appeared. |
| speedUp | `{ cost: CurrencyPrice; label? }` | – | Adds a button with the price (`{ currency: "gem", amount: 2 }`). Hidden when done. |
| onSpeedUp | `() => void` | – | Take the payment and move `endsAt` to now. Not called while `wallet` cannot cover the cost. |
| wallet / currencies | `Wallet / Record<string, Currency>` | – | Mark an unaffordable speed-up; icons and names for the price. Same objects as CurrencyBar and Shop. |
| labels | `Partial<GrowthTimerLabels>` | `English` | ready, timeLeft ("{time} left"), paused, speedUp, announce ("{label} is ready"). |

The element has role="timer" with a spoken summary ("Rice paddy: 4m left"). Seconds are not announced; finishing is announced once through a polite live region.

Changing `endsAt` (a speed-up, a restart) starts a fresh timer: `onComplete` can fire again for the new end time.

Reduced motion stops the pop and the ring transition.

### Example

```tsx
import * as React from "react";
import { Button } from "@/components/ui/button";
import { GrowthTimer } from "@/components/ui/growth-timer";
import { Grain } from "@/docs/art";

const SECONDS = 20;
const span = () => { const n = Date.now(); return { startedAt: n, endsAt: n + SECONDS * 1000 }; };

export default function Demo() {
  const [t, setT] = React.useState(span);
  const [gems, setGems] = React.useState(5);
  const [log, setLog] = React.useState("");
  const speedUp = { cost: { currency: "gem", amount: 2 } };
  const finish = () => { setGems((g) => g - 2); setT((x) => ({ ...x, endsAt: Date.now() })); };
  return (
    <div className="grid w-full max-w-[420px] gap-5">
      <div className="flex flex-wrap items-start gap-6">
        <GrowthTimer variant="ring" size="lg" label="Rice paddy" icon={<Grain />} {...t} speedUp={speedUp} wallet={{ gem: gems }} onSpeedUp={finish} onComplete={() => setLog("Rice paddy is ready")} />
      </div>
      <GrowthTimer variant="bar" label="Rice paddy" icon={<Grain />} {...t} />
      <div><GrowthTimer variant="chip" label="Rice" {...t} speedUp={speedUp} wallet={{ gem: gems }} onSpeedUp={finish} /></div>
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" onClick={() => { setT(span()); setLog(""); }}>Plant again (20 s)</Button>
        <span className="text-sm text-[var(--gz-text-muted)]">Gems: {gems}</span>
        <Button size="sm" variant="secondary" onClick={() => setGems((g) => g + 5)}>Find 5 gems</Button>
      </div>
      <p className="m-0 text-sm text-[var(--gz-text-muted)]" aria-live="polite">{log || "One end time drives all three. Speed up costs 2 gems."}</p>
    </div>
  );
}
```

### Source (components/ui/growth-timer.tsx)

```tsx
import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { CheckGlyph, ChevronsGlyph } from "./glyphs";
import { formatDuration, GameIcon, useNow } from "./game-core";
import { PriceTag, canAfford, priceLabel, type Currency, type CurrencyPrice, type Wallet, DEFAULT_CURRENCIES } from "./economy-core";

/* A countdown for anything that takes time: crops, crafting, building,
   cooking. It shows progress between `startedAt` and `endsAt` as a ring, a bar
   or a chip, updates live, says "Ready!" when done and can offer a paid
   speed-up. Timers use absolute end times (epoch ms), like BuffBar. The game
   owns what happens when it finishes. */

/** Every built-in string. `{time}` and `{cost}` are replaced. */
export type GrowthTimerLabels = {
  /** Shown when the timer has finished. Default "Ready!". */
  ready: string;
  /** Accessible text for the time left. Default "{time} left". */
  timeLeft: string;
  /** Accessible text while paused. Default "{time} left, paused". */
  paused: string;
  /** Speed-up button text when `speedUp.label` is missing. Default "Speed up". */
  speedUp: string;
  /** Announced (aria-live) when the timer finishes. Default "{label} is ready". */
  announce: string;
};

const DEFAULT_LABELS: GrowthTimerLabels = {
  ready: "Ready!", timeLeft: "{time} left", paused: "{time} left, paused", speedUp: "Speed up", announce: "{label} is ready",
};
const fill = (text: string, vars: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

type GrowthTimerProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** When the timer started, epoch ms (Date.now() scale). */
  startedAt: number;
  /** When it ends, epoch ms. */
  endsAt: number;
  /** Default "ring". */
  variant?: "ring" | "bar" | "chip";
  /** ring: 56, 72 or 104 px. bar and chip: text and track height. Default "md". */
  size?: "sm" | "md" | "lg";
  /** Freezes the display at the moment it was paused. Push `endsAt` back by the paused time when you resume. */
  paused?: boolean;
  /** What is growing, e.g. "Rice paddy". Also names the timer for screen readers. */
  label?: React.ReactNode;
  /** Plain-text name for aria. Falls back to `label` when it is a string. */
  ariaLabel?: string;
  /** A React node or an image URL, shown beside the label (bar, chip) or in the ring while running. */
  icon?: React.ReactNode;
  /** Custom text for the time. Default "4:32", or "2h 5m" over a day. Not used when done: that shows "Ready!". */
  format?: (msLeft: number) => React.ReactNode;
  /** Called once when the timer reaches 0 while shown. Not called for a timer that was already over when it first appeared. */
  onComplete?: () => void;
  /** Offers to finish early for a price. Hidden when done. The button does nothing while `wallet` cannot cover the cost. */
  speedUp?: { cost: CurrencyPrice; label?: React.ReactNode };
  /** Called when the speed-up button is pressed. Take the payment and move `endsAt` to now. */
  onSpeedUp?: () => void;
  /** Used to mark an unaffordable speed-up. */
  wallet?: Wallet;
  /** Currency icons and names for the speed-up price. */
  currencies?: Record<string, Currency>;
  /** Override built-in text for translation. */
  labels?: Partial<GrowthTimerLabels>;
};

function Ring({ progress, done, children }: { progress: number; done: boolean; children?: React.ReactNode }) {
  const p = done ? 1 : Math.max(0, Math.min(1, progress));
  return (
    <svg className="gz-timer__ring" viewBox="0 0 44 44" aria-hidden>
      <circle className="gz-timer__track" cx="22" cy="22" r="18" pathLength="100" />
      <circle className="gz-timer__arc" cx="22" cy="22" r="18" pathLength="100" strokeDasharray="100" strokeDashoffset={100 - 100 * p} />
      {children}
    </svg>
  );
}

/** Progress and countdown for crops, crafting and building: ring, bar or chip, with an optional paid speed-up. */
function GrowthTimer({
  startedAt, endsAt, variant = "ring", size = "md", paused = false, label, ariaLabel, icon, format, onComplete, speedUp, onSpeedUp,
  wallet, currencies = DEFAULT_CURRENCIES, labels: labelsProp, className, ...props
}: GrowthTimerProps) {
  const L = { ...DEFAULT_LABELS, ...labelsProp };
  const live = useNow(250, !paused);
  const [pausedAt, setPausedAt] = React.useState<number | null>(null);
  React.useEffect(() => { setPausedAt(paused ? Date.now() : null); }, [paused]);
  const now = paused && pausedAt != null ? pausedAt : live;
  const total = Math.max(1, endsAt - startedAt);
  const left = Math.max(0, endsAt - now);
  const done = left <= 0;
  const progress = Math.max(0, Math.min(1, (now - startedAt) / total));

  // onComplete once per end time, and only when the timer was still running when first shown.
  const track = React.useRef<{ key: number; wasDone: boolean; fired: boolean } | null>(null);
  if (!track.current || track.current.key !== endsAt) track.current = { key: endsAt, wasDone: done, fired: false };
  const [popped, setPopped] = React.useState<number | null>(null);
  const onCompleteRef = React.useRef(onComplete);
  onCompleteRef.current = onComplete;
  React.useEffect(() => {
    const t = track.current;
    if (t && done && !t.wasDone && !t.fired) { t.fired = true; setPopped(endsAt); onCompleteRef.current?.(); }
  }, [done, endsAt]);
  const justDone = popped === endsAt;

  const plain = ariaLabel ?? (typeof label === "string" ? label : undefined);
  const timeText = done ? L.ready : format ? format(left) : formatDuration(left, "clock");
  const spoken = done ? L.ready : fill(paused ? L.paused : L.timeLeft, { time: formatDuration(left, "short") });
  const short = speedUp && wallet !== undefined && !canAfford(speedUp.cost, wallet);
  const costLabel = speedUp ? priceLabel(speedUp.cost, currencies) : "";

  const speed = speedUp && !done && (
    <Button
      type="button"
      size="sm"
      variant="reward"
      className="gz-timer__speed"
      data-short={short || undefined}
      aria-disabled={short || undefined}
      aria-label={`${typeof speedUp.label === "string" ? speedUp.label : L.speedUp}, ${costLabel}${short ? ", not enough" : ""}`}
      onClick={() => { if (!short) onSpeedUp?.(); }}
    >
      <ChevronsGlyph width={16} height={16} aria-hidden />
      {variant !== "chip" && <span>{speedUp.label ?? L.speedUp}</span>}
      <PriceTag price={speedUp.cost} currencies={currencies} wallet={wallet} size="sm" className="gz-timer__cost" />
    </Button>
  );

  const body = variant === "ring" ? (
    <>
      <span className="gz-timer__dial">
        <Ring progress={progress} done={done} />
        <span className="gz-timer__center" aria-hidden>
          {done ? <span className="gz-timer__ready">{L.ready}</span> : (
            <>
              {icon != null && size !== "sm" && <span className="gz-timer__icon"><GameIcon icon={icon} alt="" /></span>}
              <span className="gz-timer__time">{timeText}</span>
            </>
          )}
        </span>
      </span>
      {label != null && <span className="gz-timer__label">{label}</span>}
      {speed}
    </>
  ) : variant === "bar" ? (
    <>
      <span className="gz-timer__head">
        {icon != null && <span className="gz-timer__icon" aria-hidden><GameIcon icon={icon} alt="" /></span>}
        {label != null && <span className="gz-timer__label">{label}</span>}
        <span className="gz-timer__time" aria-hidden>
          {done && <CheckGlyph width={14} height={14} className="gz-timer__check" />}{timeText}
        </span>
      </span>
      <span className="gz-timer__bar" role="progressbar" aria-label={plain} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((done ? 1 : progress) * 100)} aria-valuetext={spoken}>
        <span className="gz-timer__fill" style={{ width: `${(done ? 1 : progress) * 100}%` }} />
      </span>
      {speed}
    </>
  ) : (
    <>
      <span className="gz-timer__mini" aria-hidden>
        {icon != null ? <GameIcon icon={icon} alt="" /> : done ? <CheckGlyph width={14} height={14} /> : <Ring progress={progress} done={done} />}
      </span>
      {label != null && <span className="gz-timer__label">{label}</span>}
      <span className="gz-timer__time" aria-hidden>{timeText}</span>
      {speed}
    </>
  );

  return (
    <div
      role="timer"
      aria-label={`${plain ? `${plain}: ` : ""}${spoken}`}
      data-slot="growth-timer"
      data-variant={variant}
      data-size={size}
      data-done={done || undefined}
      data-paused={paused || undefined}
      data-pop={justDone || undefined}
      className={cn("gz-timer", className)}
      {...props}
    >
      {body}
      <span className="gz-sr-only" role="status">{justDone ? fill(L.announce, { label: plain ?? "" }).trim() : ""}</span>
    </div>
  );
}

export { GrowthTimer };
export type { GrowthTimerProps };
```

npm: `import { GrowthTimer } from "@0xtrou/goozz-ui"` (after `npm install @0xtrou/goozz-ui`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
