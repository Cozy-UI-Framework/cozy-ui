import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-order-board",
  title: "Spatial Order Board",
  file: "spatial-order-board",
  section: "Game kit",
  order: 94,
  short: "3D Goozz order board: delivery orders pinned like paper notes, each with its customer, its clock, what it needs and what it pays, and a Deliver button that is on only when the stock covers it.",
  card: {
    what: "The kit's order board in depth: tilted paper notes on pins, each with a countdown, the items it needs as have over need, its reward, and a Deliver button.",
    props: "orders, have, onDeliver, onDiscard, refreshAt, onRefresh, urgentBelow, title, cardSize, labels",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz order board, the .gz-orders of the kit with real depth: each order is a note pinned to the board, tilted by its place, with the customer's portrait and the time left, the items it needs with what the player has of each (short ones in danger), its reward as price tags and item icons, and a Deliver button. A note is ready when the stock covers it, and closes with a stamp once it is delivered or runs out. The notes are rows of a list in a scroller, as many to a row as the board is wide.",
  examples: [
    {
      id: "spatial-order-board-demo",
      description: "Three orders with their countdowns. Deliver one that the stock covers, discard one, and refresh the board when its new batch is due.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialOrderBoard } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialOrderBoard orders={orders} have={stock} onDeliver={(order) => deliver(order)} />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "orders", type: "Order<T>[]", default: "required", description: "The orders, in the order the board shows them: { id, customer: { name, portrait? }, items: [{ id, name, icon?, qty }], reward: { currencies?, items? }, endsAt?, status? }." },
    { name: "have", type: "Record<string, number>", default: "required", description: "What the player has, keyed by item id: { rice: 12 }." },
    { name: "currencies", type: "Record<string, Currency>", default: "coin and gem", description: "Names and icons of your currencies, for the reward's price tags." },
    { name: "onDeliver", type: "(order) => void", default: "", description: "Deliver was pressed. Only called when everything is in stock. Take the items and pay the reward in your game." },
    { name: "onDiscard", type: "(order) => void", default: "", description: "Shows a small discard button on open orders." },
    { name: "refreshAt", type: "number", default: "", description: "Epoch ms when new orders arrive. The header counts down to it." },
    { name: "onRefresh", type: "() => void", default: "", description: "Called once when `refreshAt` is reached. Set a new `refreshAt` and new orders." },
    { name: "urgentBelow", type: "number", default: "120000", description: "Time left under which the countdown turns urgent, in ms." },
    { name: "title", type: "string", default: "", description: "Header text, at the title's size." },
    { name: "cardSize", type: "number", default: "260", description: "Smallest note width in design px; notes grow to fill the row." },
    { name: "emptyText", type: "string", default: "No orders right now.", description: "Shown when there are no orders." },
    { name: "labels", type: "Partial<OrderBoardLabels>", default: "the 2D strings", description: "Overrides any built-in string: board, deliver, needs, reward, timeLeft, noLimit, delivered, expired, discard, missing, newOrdersIn, empty." },
    { name: "id", type: "string", default: "auto", description: "Stable id for SpatialA11yMirror: the board's group, and each note's listitem as `${id}-note-${orderId}`." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass." },
    { name: "box / lift", type: "SpatialBox / number", default: "", description: "Where the board stands in the frame around it, in design px; how far it stands off the face. Default: the whole frame." },
    { name: "position / rotation / scale", type: "[x, y, z] / [x, y, z] / number", default: "[0, 0, 0] / [0, 0, 0] / 1", description: "Where the board's centre stands, in metres, how it is turned, and its scale: what fitStage gives a demo." },
  ],
  notes: [
    "Built from the same numbers as the 2D `.gz-orders`: the grid's gaps and padding, the note's padding, drop and border, the pin, the portrait, the item slots, the dashed rule of the reward and the stamp are held in `order-board-state.ts`, each checked against the stylesheet by `tests/spatial-order-board.test.mjs`.",
    "The notes lay out as the 2D grid does: `repeat(auto-fill, minmax(cardSize, 1fr))`, so a wide board holds more notes to a row. Each row is a `SpatialList` row in a `SpatialScroller`.",
    "Each note is tilted by its place, as the 2D `--tilt` is; the countdown runs on the kit's clock (`useSpatialNow`) and turns urgent under `urgentBelow`.",
    "On the SpatialA11yMirror the board is a group named \"Orders\" (`labels.board`); each note is a listitem named by its customer with its needs; each item is a listitem that says what the player has of it; a closed note is a status that says Delivered or Expired.",
    "Not carried yet: the 2D note's readiness border (a tint of --gz-success), the 45% of a closed note's contents (the surface has no opacity), the rule's glass tint of a note under Liquid Glass (the surface's own glass is shown), and a non-text title (the header takes a string).",
  ],
};
