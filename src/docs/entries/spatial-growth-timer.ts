import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-growth-timer",
  title: "Spatial Growth Timer",
  file: "spatial-growth-timer",
  section: "Game kit",
  order: 61,
  short: "3D Goozz growth timer: a countdown for crops, crafting and building, as a ring, a bar or a chip, with a paid speed-up.",
  card: {
    what: "The kit's countdown in depth: a ring that runs round as the time passes, a bar, or a chip, each with its time and a speed-up at a price.",
    props: "startedAt, endsAt, variant, size, paused, label, icon, format, onComplete, speedUp, onSpeedUp, wallet, currencies",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz growth timer: the countdown of anything that takes time, a crop growing, a thing crafted, a building raised. It shows the progress between its start and its end as a ring that runs round, a bar that fills, or a chip; it updates live, says \"Ready!\" when it is done, and can offer a paid speed-up. It takes absolute end times in epoch milliseconds, as the buff bar does. The game owns what happens when it finishes.",
  examples: [{ id: "spatial-growth-timer-demo", description: "Three timers: a ring, a bar and a chip. Press a speed-up to finish one early, pause the ring, and see that a speed-up the wallet cannot cover is disabled." }],
  usage: `import { Canvas } from "@react-three/fiber"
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
</SpatialProvider>`,
  props: [
    { name: "startedAt", type: "number", default: "required", description: "When the timer started, epoch ms." },
    { name: "endsAt", type: "number", default: "required", description: "When it ends, epoch ms. Push it back by the paused time when you resume." },
    { name: "variant", type: '"ring" | "bar" | "chip"', default: '"ring"', description: "A round dial with the countdown in its centre, a progress track, or one pill." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "The ring 56, 72 or 104 px; the bar and the chip are 10, 14 or 20 px and 30, 36 or 44 px high." },
    { name: "paused", type: "boolean", default: "false", description: "Freezes the display where it was paused: the ring's arc is dashed." },
    { name: "label", type: "string", default: "", description: "What is growing, e.g. \"Rice paddy\". Also names the timer for screen readers." },
    { name: "ariaLabel", type: "string", default: "the label", description: "Plain-text name for the mirror." },
    { name: "icon", type: "ReactNode", default: "", description: "An icon of one svg, shown in the ring while it runs (not on sm)." },
    { name: "format", type: "(msLeft) => string", default: "4:32, or 2d 4h over a day", description: "Your own text for the time left." },
    { name: "onComplete", type: "() => void", default: "", description: "Called once when the timer reaches 0 while shown. Not called for a timer already over when it first appears." },
    { name: "speedUp", type: "{ cost, label? }", default: "", description: "Offers to finish early for a price. Hidden when done. The button is disabled while the wallet cannot cover the cost." },
    { name: "onSpeedUp", type: "() => void", default: "", description: "Called when the speed-up is pressed. Take the payment and move endsAt to now." },
    { name: "wallet / currencies", type: "Wallet / Record<string, Currency>", default: "", description: "Used to mark an unaffordable speed-up, and for the currency icons of its price." },
    { name: "labels", type: "Partial<GrowthTimerLabels>", default: "the 2D strings", description: "Overrides any built-in string: ready, timeLeft, paused, speedUp, announce." },
    { name: "id / material", type: "string / \"plastic\" | \"glass\"", default: "auto / inherits", description: "Stable id for SpatialA11yMirror; plastic or Liquid Glass." },
    { name: "position / rotation / scale / box / lift", type: "", default: "", description: "Placement, as every Spatial piece: in metres, or centred on a box of a board in design px." },
  ],
  notes: [
    "The ring's arc is the 2D svg's circle (r 18 of 44, stroke 5, from the top, clockwise) painted by `ring-paint.ts`; its track is --gz-text at 14%, its arc --gz-success, and --gz-reward once done. Paused, the arc is dashed `4 3.2`.",
    "The speed-up is a SpatialButton (variant reward, size sm) with the price beside it, not inside it as the 2D button has it. A speed-up the wallet cannot cover is disabled, and the press does nothing.",
    "Not carried: the pop of the ring when it finishes (gz-pop), and the glass tint of the bar's fill. The bar has no width of its own in the 2D page; here it is 240 px unless its box says otherwise.",
    "On the SpatialA11yMirror the timer is a `timer` group named \"Rice paddy: 4:32 left\" (or \"Ready!\", or \"left, paused\"), holding its speed-up button.",
  ],
};
