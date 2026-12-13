import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-purchase-dialog",
  title: "Spatial Purchase Dialog",
  file: "spatial-purchase-dialog",
  section: "Game kit",
  order: 92,
  short: "3D Goozz purchase dialog: the confirm step of a purchase, with a quantity stepper, the total, the balance before and after, and what is missing.",
  card: {
    what: "The kit's purchase dialog in depth: the item, a stepper that a held press repeats, the total as price tags, the balances, and Buy.",
    props: "item, wallet, maxQuantity, onConfirm, onGetMore, status",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz purchase dialog, the .gz-purchase of the kit on the kit's dialog: the confirm step of any purchase. It shows the item and its rarity, a quantity stepper (a press adds one, a held press adds ten and repeats), the total as price tags, the balance before and after for each currency, and what is missing with a Get more button. Buy is off while the wallet falls short. onConfirm may return a Promise: the dialog shows a busy state, then a success view, or the error with a retry. It charges nothing: your game does that in onConfirm.",
  examples: [
    {
      id: "spatial-purchase-dialog-demo",
      description: "A purchase of charms over the console: press the trigger, change the quantity (hold a stepper to repeat it), then Buy, Cancel or Escape.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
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
</SpatialProvider>`,
  props: [
    { name: "item", type: "SpatialPurchaseItem<T>", default: "required", description: "What is bought: { id, name, label?, icon?, description?, price, rarity?, quantity?, data? }." },
    { name: "open / defaultOpen", type: "boolean", default: "false", description: "Open state. Controlled with open, or uncontrolled from defaultOpen." },
    { name: "onOpenChange", type: "(open) => void", default: "", description: "Called when the dialog asks to open or close. It never asks to close while a purchase is pending." },
    { name: "wallet", type: "Record<string, number>", default: "", description: "What the player has. Enables the balances and the 'not enough' state; without it the button is never blocked." },
    { name: "currencies", type: "Record<string, Currency>", default: "{}", description: "Names and icons of your currencies, for the price tags and the balances." },
    { name: "maxQuantity", type: "number", default: "1", description: "Most purchases at once; the stepper shows above 1. A real-money price is one." },
    { name: "quantity / defaultQuantity", type: "number", default: "1", description: "Purchases chosen (not units). Controlled, or the start of the uncontrolled stepper." },
    { name: "onQuantityChange", type: "(quantity) => void", default: "", description: "Called when the stepper changes." },
    { name: "onConfirm", type: "(item, quantity) => void | Promise<unknown>", default: "", description: "Buy was pressed. A Promise shows busy, then success or error. Charge here." },
    { name: "status", type: '"idle" | "pending" | "success" | "error"', default: "from onConfirm", description: "Drive the state yourself." },
    { name: "error", type: "string", default: "the rejection's message", description: "Message for the error state." },
    { name: "onDone", type: "() => void", default: "", description: "Called when the success view closes." },
    { name: "onGetMore", type: "(currencyId, missing) => void", default: "", description: "Shows a Get more button next to each missing amount." },
    { name: "realMoneyNote", type: "string", default: "", description: "Shown under the total for real-money prices." },
    { name: "trigger", type: "ReactElement", default: "", description: "The one control that opens the dialog, a SpatialButton." },
    { name: "labels", type: "Partial<PurchaseDialogLabels>", default: "the 2D strings", description: "Overrides any built-in string, for translation." },
    { name: "className", type: "string", default: "", description: "Accepted for parity with 2D; a 3D piece has no class name." },
    { name: "id", type: "string", default: "auto", description: "Stable id for the mirror; the controls take it as their own." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass." },
  ],
  notes: [
    "Built from the numbers of the 2D `.gz-purchase`: the item, the icon, the total, the balances, the need box, the error, the success pop and the stepper's glyph, all held in `purchase-dialog-state.ts` and the stylesheet by the test.",
    "The stepper's hold: a press that lasts past 500 ms adds ten and repeats every 120 ms while it is held (the 2D long press adds ten once). The mirror and the pointer both press it.",
    "Each stepper button, Buy, Cancel and Get more is a control on the mirror, named as the 2D button is; the quantity is read as the stepper's own text.",
    "Not carried yet: `renderDetails` (a 3D piece lays out its own rows, and cannot measure a node the app gives), `rarities` (the kit's rarity colours: the item's rarity is shown as its word), the rarity gradient of the item and the icon's frame (the faces are the flat tones of the kit), Shift+click for ten (a 3D press has no modifier keys here), and the 2D description as a node (it is the string the dialog shows).",
  ],
};
