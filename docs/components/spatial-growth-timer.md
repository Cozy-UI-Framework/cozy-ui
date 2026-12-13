# Spatial Growth Timer

3D growth timer: the countdown of anything that takes time, a crop growing, a thing crafted, a building raised. It shows the progress between its start and its end as a ring that runs round, a bar that fills, or a chip; it updates live, says "Ready!" when it is done, and can offer a paid speed-up. It takes absolute end times in epoch milliseconds, as the buff bar does. The game owns what happens when it finishes.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-growth-timer/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-growth-timer`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialGrowthTimer } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialGrowthTimer
      label="Rice paddy"
      startedAt={planted}
      endsAt={ready}
      speedUp={{ cost: { currency: "coin", amount: 20 }, label: "Speed up" }}
      wallet={wallet}
      currencies={CURRENCIES}
      onSpeedUp={() => finishNow()}
      onComplete={() => harvest()}
    />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| startedAt | `number` | `required` | When the timer started, epoch ms. |
| endsAt | `number` | `required` | When it ends, epoch ms. Push it back by the paused time when you resume. |
| variant | `"ring" \| "bar" \| "chip"` | `"ring"` | A round dial with the countdown in its centre, a progress track, or one pill. |
| size | `"sm" \| "md" \| "lg"` | `"md"` | The ring 56, 72 or 104 px; the bar and the chip are 10, 14 or 20 px and 30, 36 or 44 px high. |
| paused | `boolean` | `false` | Freezes the display where it was paused: the ring's arc is dashed. |
| label | `string` | – | What is growing, e.g. "Rice paddy". Also names the timer for screen readers. |
| ariaLabel | `string` | `the label` | Plain-text name for the mirror. |
| icon | `ReactNode` | – | An icon of one svg, shown in the ring while it runs (not on sm). |
| format | `(msLeft) => string` | `4:32, or 2d 4h over a day` | Your own text for the time left. |
| onComplete | `() => void` | – | Called once when the timer reaches 0 while shown. Not called for a timer already over when it first appears. |
| speedUp | `{ cost, label? }` | – | Offers to finish early for a price. Hidden when done. The button is disabled while the wallet cannot cover the cost. |
| onSpeedUp | `() => void` | – | Called when the speed-up is pressed. Take the payment and move endsAt to now. |
| wallet / currencies | `Wallet / Record<string, Currency>` | – | Used to mark an unaffordable speed-up, and for the currency icons of its price. |
| labels | `Partial<GrowthTimerLabels>` | `the 2D strings` | Overrides any built-in string: ready, timeLeft, paused, speedUp, announce. |
| id / material | `string / "plastic" \| "glass"` | `auto / inherits` | Stable id for SpatialA11yMirror; plastic or Liquid Glass. |
| position / rotation / scale / box / lift | `` | – | Placement, as every Spatial piece: in metres, or centred on a box of a board in design px. |

The ring's arc is the 2D svg's circle (r 18 of 44, stroke 5, from the top, clockwise) painted by `ring-paint.ts`; its track is --gz-text at 14%, its arc --gz-success, and --gz-reward once done. Paused, the arc is dashed `4 3.2`.

The speed-up is a SpatialButton (variant reward, size sm) with the price beside it, not inside it as the 2D button has it. A speed-up the wallet cannot cover is disabled, and the press does nothing.

Not carried: the pop of the ring when it finishes (gz-pop), and the glass tint of the bar's fill. The bar has no width of its own in the 2D page; here it is 240 px unless its box says otherwise.

On the SpatialA11yMirror the timer is a `timer` group named "Rice paddy: 4:32 left" (or "Ready!", or "left, paused"), holding its speed-up button.

### Example

```tsx
import * as React from "react";
import { SpatialButton, SpatialGrowthTimer } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { lookAtWall } from "@/docs/spatial/stage-fit";
import { CURRENCIES, START_WALLET } from "@/docs/examples/economy-data";

/** The camera: 1.5 m in front of the wall, where the stage shows the wall and the desk, and no page beyond the wall. */
const STAGE = lookAtWall(1.5);
const ROW_Y = (k: number) => STAGE.floor + (STAGE.top - STAGE.floor) * (0.62 - k * 0.2);

const MINUTE = 60_000;
const start = () => {
  const now = Date.now();
  return {
    paddy: { startedAt: now, endsAt: now + 3 * MINUTE },
    bread: { startedAt: now, endsAt: now + 90_000 },
    tea: { startedAt: now, endsAt: now + 25_000 },
  };
};

export default function SpatialGrowthTimerDemo() {
  const [timers, setTimers] = React.useState(start);
  const [wallet, setWallet] = React.useState(START_WALLET);
  const [paused, setPaused] = React.useState(false);
  const [status, setStatus] = React.useState("Rice paddy is growing. Speed it up, or pause it");
  const finish = (key: keyof ReturnType<typeof start>, name: string) => {
    setTimers((t) => ({ ...t, [key]: { ...t[key], endsAt: Date.now() } }));
    setStatus(`${name} is finished`);
  };
  const cost = { currency: "coin", amount: 20 };
  const cannot = wallet.coin === undefined || wallet.coin < cost.amount;
  return (
    <SpatialDemoFrame toggles={[{ id: "pause", label: "Pause the paddy", checked: paused, onChange: setPaused }]} status={status} camera={STAGE.camera} target={STAGE.target} orbit={{ minDistance: 0.6, maxDistance: 4.8 }}>
      <GoozzConsole />
      <SpatialGrowthTimer
        id="demo-timer-paddy"
        label="Rice paddy"
        startedAt={timers.paddy.startedAt}
        endsAt={timers.paddy.endsAt}
        paused={paused}
        speedUp={{ cost, label: "Speed up" }}
        wallet={wallet}
        currencies={CURRENCIES}
        position={[-0.45, ROW_Y(0), 0.02]}
        onSpeedUp={() => {
          setWallet((w) => ({ ...w, coin: (w.coin ?? 0) - cost.amount }));
          finish("paddy", "Rice paddy");
        }}
        onComplete={() => setStatus("Rice paddy is ready")}
      />
      <SpatialGrowthTimer
        id="demo-timer-bread"
        variant="bar"
        label="Bread"
        startedAt={timers.bread.startedAt}
        endsAt={timers.bread.endsAt}
        position={[0.2, ROW_Y(0), 0.02]}
        onComplete={() => setStatus("Bread is ready")}
      />
      <SpatialGrowthTimer
        id="demo-timer-tea"
        variant="chip"
        size="sm"
        label="Tea"
        startedAt={timers.tea.startedAt}
        endsAt={timers.tea.endsAt}
        position={[0.3, ROW_Y(1), 0.02]}
        onComplete={() => setStatus("Tea is ready")}
      />
      <SpatialButton id="demo-timer-reset" label={cannot ? "Coins are short" : "Start again"} variant="outline" width={0.5} position={[0.36, ROW_Y(2), 0.02]} onPress={() => (setTimers(start()), setWallet(START_WALLET), setStatus("Started again"))} />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-growth-timer.tsx)

```tsx
// The kit's growth timer with real depth (.gz-timer in components.css, glass.css, drawn in 2D by
// src/components/ui/growth-timer.tsx): a countdown for crops, crafting and building, in three shapes. The ring is a round
// dial with its countdown arc, the time in its centre (or "Ready!" when done); the bar is a progress track with the time
// on its head; the chip is one pill with a mini ring, the label and the time. Each can offer a paid speed-up: a button
// with its price, that reads "not enough" (disabled) while the wallet cannot cover it. The timer is a `timer` group on the
// mirror, named as the 2D one is ("Rice paddy: 4:32 left"). onComplete fires once per end time.
import * as React from "react";
import { BUTTON } from "../button-state";
import { formatDuration } from "../game-time";
import { SpatialGroupContext, useSpatialGroup } from "../input";
import { SpatialIcon } from "../icon";
import { SpatialButton } from "./spatial-button";
import { SpatialProgress } from "./spatial-progress";
import { SpatialPriceTag, usePriceTagSize } from "../price-tag";
import { canAfford, type CurrencyPrice, type Price, type Wallet } from "../economy-state";
import type { Currency } from "@/components/ui/economy-core";
import {
  GROWTH_TIMER_BAR, GROWTH_TIMER_CHIP_PAD, GROWTH_TIMER_DIAL, GROWTH_TIMER_GAP, GROWTH_TIMER_MINI, GROWTH_TIMER_RING,
  barFraction, growthTimerChipPx, stepCompletion, timerDone, timerLeft, timerNow, timerProgress, timerSpoken, type CompletionTrack,
  type GrowthTimerSpatialSize, type GrowthTimerSpatialVariant,
} from "../growth-timer-state";
import { TimerDial } from "../growth-timer-parts";
import type { GoozzSpatialMaterial } from "../material";
import { SpatialSurface, useSpatialFrame, useSpatialPlacement, type SpatialBox } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import { useGoozzSpatialTheme } from "../theme";
import { useSpatialNow } from "../use-now";

/** Every built-in string. `{time}` and `{cost}` are replaced. The keys of the 2D GrowthTimerLabels. */
export type SpatialGrowthTimerLabels = { ready: string; timeLeft: string; paused: string; speedUp: string; announce: string };

const DEFAULT_LABELS: SpatialGrowthTimerLabels = {
  ready: "Ready!", timeLeft: "{time} left", paused: "{time} left, paused", speedUp: "Speed up", announce: "{label} is ready",
};

/** The bar takes the width its box gives it; without a box, a bar is this wide in design px. */
const BAR_WIDTH = 240;

export type SpatialGrowthTimerProps = {
  /** Stable id for SpatialA11yMirror: automatic when omitted. */
  id?: string;
  /** When the timer started, epoch ms (Date.now() scale). */
  startedAt: number;
  /** When it ends, epoch ms. */
  endsAt: number;
  /** Default "ring". */
  variant?: GrowthTimerSpatialVariant;
  /** ring: 56, 72 or 104 px. bar and chip: text and track height. Default "md". */
  size?: GrowthTimerSpatialSize;
  /** Freezes the display at the moment it was paused. Push `endsAt` back by the paused time when you resume. */
  paused?: boolean;
  /** What is growing, e.g. "Rice paddy". Also names the timer for screen readers. */
  label?: string;
  /** Plain-text name for aria. Falls back to `label`. */
  ariaLabel?: string;
  /** An icon node (one <svg>) shown in the ring while running, or beside the label. */
  icon?: React.ReactNode;
  /** Custom text for the time. Default "4:32", or "2h 5m" over a day. Not used when done: that shows "Ready!". */
  format?: (msLeft: number) => string;
  /** Called once when the timer reaches 0 while shown. Not called for a timer that was already over when it first appeared. */
  onComplete?: () => void;
  /** Offers to finish early for a price. Hidden when done. The button is disabled while `wallet` cannot cover the cost. */
  speedUp?: { cost: CurrencyPrice; label?: string };
  /** Called when the speed-up button is pressed. Take the payment and move `endsAt` to now. */
  onSpeedUp?: () => void;
  /** Used to mark an unaffordable speed-up. */
  wallet?: Wallet;
  /** Currency icons and names for the speed-up price. */
  currencies?: Record<string, Currency>;
  /** Override built-in text for translation. */
  labels?: Partial<SpatialGrowthTimerLabels>;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Where the timer stands in the frame around it, in design px: its centre. `position` is then not read. */
  box?: SpatialBox;
  /** How far the timer stands off the face it is on, in design px, when `box` places it. */
  lift?: number;
};

/** A dial of the timer at a point of the frame it stands in (its centre), as a child of the timer's face. */
function DialAt({ side, x, y, fraction, done, paused, material }: { side: number; x: number; y: number; fraction: number; done: boolean; paused: boolean; material?: GoozzSpatialMaterial }) {
  const frame = useSpatialFrame();
  if (!frame) return null;
  return (
    <group position={frame.place({ x: x - side / 2, y: y - side / 2, width: side, height: side })}>
      <TimerDial side={side} fraction={fraction} done={done} paused={paused} material={material} />
    </group>
  );
}

/** The speed-up button, and its price beside it, in the frame of the timer's face. */
function SpeedRow({ id, label, disabled, onPress, price, currencies, wallet, box, material }: {
  id: string; label: string; disabled: boolean; onPress: () => void; price: CurrencyPrice; currencies: Record<string, Currency>; wallet?: Wallet; box: SpatialBox; material?: GoozzSpatialMaterial;
}) {
  return (
    <>
      <SpatialButton id={id} label={label} variant="reward" size="sm" disabled={disabled} onPress={onPress} box={box} />
      <SpatialPriceTag price={price} currencies={currencies} wallet={wallet} size="sm" material={material} at={{ x: box.x + box.width + GROWTH_TIMER_GAP.column, y: box.y + box.height / 2 }} />
    </>
  );
}

/**
 * 3D growth timer: a countdown in a ring, a bar or a chip, with its paid speed-up.
 */
function SpatialGrowthTimer({
  id,
  startedAt,
  endsAt,
  variant = "ring",
  size = "md",
  paused = false,
  label,
  ariaLabel,
  icon,
  format,
  onComplete,
  speedUp,
  onSpeedUp,
  wallet,
  currencies = {},
  labels: labelsProp,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  box,
  lift = 0,
}: SpatialGrowthTimerProps) {
  const { px } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const L = { ...DEFAULT_LABELS, ...labelsProp };
  const generated = React.useId();
  const timerId = id ?? `spatial-growth-timer-${generated}`;
  const live = useSpatialNow(250, !paused);
  const [pausedAt, setPausedAt] = React.useState<number | null>(null);
  React.useEffect(() => { setPausedAt(paused ? Date.now() : null); }, [paused]);
  const now = timerNow(paused, pausedAt, live);
  const progress = timerProgress(startedAt, endsAt, now);
  const left = timerLeft(endsAt, now);
  const done = timerDone(endsAt, now);
  const fraction = barFraction(progress, done);

  // onComplete once per end time, and only when the timer was still running when first shown: the 2D `track` step.
  const track = React.useRef<CompletionTrack | null>(null);
  const onCompleteRef = React.useRef(onComplete);
  onCompleteRef.current = onComplete;
  React.useEffect(() => {
    const step = stepCompletion(track.current, endsAt, done);
    track.current = step.track;
    if (step.fire) onCompleteRef.current?.();
  }, [done, endsAt]);

  const plain = ariaLabel ?? label;
  const timeText = done ? L.ready : format ? format(left) : formatDuration(left, "clock");
  const spoken = timerSpoken(plain, { done, time: formatDuration(left, "short"), paused, ready: L.ready, timeLeft: L.timeLeft, pausedText: L.paused });
  const short = speedUp && wallet !== undefined && !canAfford(speedUp.cost, wallet);
  const group = useSpatialGroup(timerId, spoken, "timer");
  const placed = useSpatialPlacement(box, lift, position, px(1));

  const speedLabel = speedUp?.label ?? L.speedUp;
  const showSpeed = !!speedUp && !done;
  const speedW = measure(speedLabel, "label-sm").width + 2 * BUTTON.padX.sm;
  const speedH = BUTTON.minHeight.sm;

  // The width the speed-up price takes, measured once for the timer's size (the 2D button's price is "sm").
  const priceW = usePriceTagSize(speedUp?.cost ?? ("free" as Price), "sm", "Free", material).width;
  const rowW = showSpeed ? speedW + GROWTH_TIMER_GAP.column + priceW : 0;

  if (variant === "ring") {
    const ring = GROWTH_TIMER_RING[size];
    const labelH = label != null ? measure(label, "small").height : 0;
    const timeSize = ring * GROWTH_TIMER_DIAL.timeShare;
    const W = Math.max(ring, rowW, label != null ? measure(label, "small").width : 0);
    const H = ring + (label != null ? GROWTH_TIMER_GAP.column + labelH : 0) + (showSpeed ? GROWTH_TIMER_GAP.column + speedH : 0);
    const cx = W / 2;
    const inset = ring * GROWTH_TIMER_DIAL.insetShare;
    return (
      <group position={placed.at} rotation={rotation} scale={scale}>
        <SpatialGroupContext.Provider value={group}>
          <SpatialSurface size={[W * px(1), H * px(1)]} finish="none" relief="flat" border={0} band={0} name={timerId} userData={{ spatialLabel: spoken }}>
            <DialAt side={ring} x={cx} y={ring / 2} fraction={fraction} done={done} paused={paused} material={material} />
            {icon != null && !done && size !== "sm" && (
              <SpatialIcon icon={icon} size={ring * GROWTH_TIMER_DIAL.iconShare} lift={1} at={{ x: cx, y: ring / 2 - timeSize * 0.6 }} />
            )}
            <SpatialText variant={{ size: timeSize, weight: GROWTH_TIMER_DIAL.timeWeight, lineHeight: GROWTH_TIMER_DIAL.timeLineHeight }} align="center" lift={1} box={{ x: (W - ring) / 2 + inset, y: inset, width: ring - 2 * inset, height: ring - 2 * inset }}>{timeText}</SpatialText>
            {label != null && <SpatialText variant="small" align="center" box={{ x: 0, y: ring + GROWTH_TIMER_GAP.column, width: W, height: labelH }}>{label}</SpatialText>}
            {showSpeed && (
              <SpeedRow id={`${timerId}-speed`} label={speedLabel} disabled={!!short} onPress={() => { if (!short) onSpeedUp?.(); }} price={speedUp!.cost} currencies={currencies} wallet={wallet} material={material} box={{ x: (W - rowW) / 2, y: H - speedH, width: speedW, height: speedH }} />
            )}
          </SpatialSurface>
        </SpatialGroupContext.Provider>
      </group>
    );
  }

  if (variant === "bar") {
    const barH = GROWTH_TIMER_BAR[size];
    const headH = Math.max(measure(timeText, "small").height, label != null ? measure(label, "small").height : 0);
    const W = BAR_WIDTH;
    const y1 = headH + GROWTH_TIMER_GAP.column;
    const H = y1 + barH + (showSpeed ? GROWTH_TIMER_GAP.column + speedH : 0);
    return (
      <group position={placed.at} rotation={rotation} scale={scale}>
        <SpatialGroupContext.Provider value={group}>
          <SpatialSurface size={[W * px(1), H * px(1)]} finish="none" relief="flat" border={0} band={0} name={timerId} userData={{ spatialLabel: spoken }}>
            {label != null && <SpatialText variant="small" box={{ x: 0, y: 0, width: W - measure(timeText, "small").width - GROWTH_TIMER_GAP.head, height: headH }}>{label}</SpatialText>}
            <SpatialText variant="small" align="right" lift={1} box={{ x: W - measure(timeText, "small").width, y: 0, width: measure(timeText, "small").width, height: headH }}>{timeText}</SpatialText>
            <SpatialProgress id={`${timerId}-bar`} label={plain ?? spoken} value={Math.round(fraction * 100)} max={100} tone={done ? "reward" : "success"} size={size === "sm" ? "sm" : "default"} box={{ x: 0, y: y1, width: W, height: barH }} />
            {showSpeed && (
              <SpeedRow id={`${timerId}-speed`} label={speedLabel} disabled={!!short} onPress={() => { if (!short) onSpeedUp?.(); }} price={speedUp!.cost} currencies={currencies} wallet={wallet} material={material} box={{ x: W - rowW, y: H - speedH, width: speedW, height: speedH }} />
            )}
          </SpatialSurface>
        </SpatialGroupContext.Provider>
      </group>
    );
  }

  // The chip: one pill, a mini ring, the label, the time, and the speed-up.
  const chipH = growthTimerChipPx(size);
  const mini = GROWTH_TIMER_MINI[size];
  const timeW = measure(timeText, "small").width;
  const labelW = label != null ? measure(label, "small").width : 0;
  const W = GROWTH_TIMER_CHIP_PAD.left + mini + GROWTH_TIMER_CHIP_PAD.gap + labelW + (label != null ? GROWTH_TIMER_CHIP_PAD.gap : 0) + timeW + (showSpeed ? GROWTH_TIMER_CHIP_PAD.gap + rowW : 0) + GROWTH_TIMER_CHIP_PAD.right;
  return (
    <group position={placed.at} rotation={rotation} scale={scale}>
      <SpatialGroupContext.Provider value={group}>
        <SpatialSurface size={[W * px(1), chipH * px(1)]} finish="tag" relief="raised" radius={chipH / 2} border={0} band={0} name={timerId} userData={{ spatialLabel: spoken }}>
          <DialAt side={mini} x={GROWTH_TIMER_CHIP_PAD.left + mini / 2} y={chipH / 2} fraction={fraction} done={done} paused={paused} material={material} />
          {label != null && <SpatialText variant="small" box={{ x: GROWTH_TIMER_CHIP_PAD.left + mini + GROWTH_TIMER_CHIP_PAD.gap, y: 0, width: labelW, height: chipH }}>{label}</SpatialText>}
          <SpatialText variant="small" box={{ x: W - GROWTH_TIMER_CHIP_PAD.right - (showSpeed ? rowW + GROWTH_TIMER_CHIP_PAD.gap : 0) - timeW, y: 0, width: timeW, height: chipH }}>{timeText}</SpatialText>
          {showSpeed && (
            <SpeedRow id={`${timerId}-speed`} label={speedLabel} disabled={!!short} onPress={() => { if (!short) onSpeedUp?.(); }} price={speedUp!.cost} currencies={currencies} wallet={wallet} material={material} box={{ x: W - GROWTH_TIMER_CHIP_PAD.right - rowW, y: (chipH - speedH) / 2, width: speedW, height: speedH }} />
          )}
        </SpatialSurface>
      </SpatialGroupContext.Provider>
    </group>
  );
}

export { SpatialGrowthTimer };
```

npm: `import { SpatialGrowthTimer } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
