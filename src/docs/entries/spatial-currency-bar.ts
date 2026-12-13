import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-currency-bar",
  title: "Spatial Currency Bar",
  file: "spatial-currency-bar",
  section: "Game kit",
  order: 90,
  short: "3D Goozz wallet bar: a sunken pill chip per currency with its icon and a heavy amount that counts to its new value, optional caps, a + button, rising deltas and a not-enough shake.",
  card: {
    what: "The kit's wallet in depth: sunken pill chips on a 3px drop, the amount counting up while a delta pill rises off the chip.",
    props: "wallet, currencies, caps, onAdd, onCurrencySelect, highlight, compact, size, orientation, maxWidth",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz wallet, the .gz-currency-bar of the kit with real depth: one pill chip for each currency in the wallet, with the currency's icon and its amount in the kit's heaviest weight. An amount that changes counts to its new value while a delta pill rises off the chip; a capped currency shows \"35 / 60\" and a thin bar; a chip is a button when you give onCurrencySelect, and carries a green + when you give onAdd. highlight turns one chip danger and shakes it, for \"not enough\". It reads to screen readers as a status that says each amount.",
  examples: [
    {
      id: "spatial-currency-bar-demo",
      description: "Earn and spend coins and watch the amount count and the delta rise; press a + to add to a currency, press a chip, and press Not enough to shake the gems. Switch Vertical for the column.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialCurrencyBar } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialCurrencyBar wallet={{ coin: 1250, gem: 40 }} caps={{ gem: 100 }} onAdd={(id) => buyMore(id)} />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "wallet", type: "Record<string, number>", default: "required", description: "How much of each currency the player has: { coin: 1250, gem: 40 }." },
    { name: "currencies", type: "Record<string, Currency>", default: "coin and gem", description: "Currency definitions by id: label, icon (a React node that renders one <svg>, or an image URL) and color. The kit's own art, which draws with var(--gz-outline), keeps its outline." },
    { name: "show", type: "string[]", default: "the wallet's keys", description: "Which currencies to show, in this order." },
    { name: "onAdd / addable", type: "(id) => void / string[]", default: "", description: "Puts a green + on each chip (or those in addable). Gets the currency id." },
    { name: "caps", type: "Record<string, number>", default: "", description: "Upper limit per currency: shows \"35 / 60\" and a thin bar, which turns success-green when full." },
    { name: "highlight / onHighlightEnd", type: "string | null / (id) => void", default: "null", description: "Turns this chip danger and shakes it, once each time it changes to a currency id. Set it back to null in onHighlightEnd so the same id can fire again." },
    { name: "compact", type: "boolean", default: "false", description: "Short amounts: 12500 shows as 12.5K." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "The bar's font size (--cb-fs 14, 16 or 20px); every length of a chip is in em of it." },
    { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "Chips in a row, or in a column stretched to the widest." },
    { name: "maxWidth", type: "number", default: "one line", description: "The widest a row of chips may be, in design px (the 2D bar's max-width: 100%): a chip that would pass it begins a new line. On a board (`box`) it is the box's width." },
    { name: "onCurrencySelect", type: "(id) => void", default: "", description: "Makes each chip a button (to open the shop on that currency)." },
    { name: "labels", type: "Partial<CurrencyBarLabels>", default: "the 2D strings", description: "Overrides any built-in string: label, add, amount, amountOfMax, gained, lost." },
    { name: "id", type: "string", default: "auto", description: "Stable id for SpatialA11yMirror; every chip takes `${id}-${currencyId}`." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass: a floating pill of frosted glass." },
    { name: "position / rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform in scene units (meters)." },
    { name: "box / lift", type: "SpatialBox / number", default: "", description: "Where the bar stands on a board, in design px, centred on the box; how far it stands off the face. `position` is then not read." },
  ],
  notes: [
    "Built from the same numbers as the 2D `.gz-currency`: every length the rule writes in em is held in `currency-bar-state.ts` and resolved against the bar's font size (--cb-fs), the chip is 2.75em tall at least, and the icon is 1.7em.",
    "A chip is as wide as its final amount: the count runs inside it, so the bar does not shift while a number counts (the 2D chip grows with its digits). Under `prefers-reduced-motion` the amount is simply the new one.",
    "Each animation is the rule's own shorthand read by `kitAnimation`: `gz-currency-rise` for the delta pill, `gz-currency-shake-a` and `-b` for the alert.",
    "On the SpatialA11yMirror the bar is a `role=\"group\"` named \"Wallet\" (`labels.label`) and each chip in it is a status that says its amount and, once the changes have settled, what changed (\"Coins up 50, now 1,300\"); a chip with onCurrencySelect is a button, the + a button named \"Get more Coins\".",
    "Chips wrap and centre as the 2D bar's do: a horizontal row that would pass `maxWidth` (or the width of the `box` it stands in) begins a new line, the chips of a line are centred on it, and a vertical bar stacks them. With neither `maxWidth` nor `box` the row is one line.",
    "The wallet is a bar of a few chips, not a `SpatialList` in a `SpatialScroller` (PLAYBOOK section 4): it is not a list a player scrolls, and a wallet holds a handful of currencies. A game with a long list of currencies shows them in a list of its own.",
    "The + button carries the rule's drop (3px hovered, none pressed) but not its 1px lift and 2px sink.",
    "A chip whose icon is an image URL draws it with SpatialImage; an icon that is a React node must render one <svg>.",
  ],
};
