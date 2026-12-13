import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-item-card",
  title: "Spatial Item Card",
  file: "spatial-item-card",
  section: "Game kit",
  order: 41,
  short: "3D collectible card: a real mesh of two faces — the front's five rows (head, art, type, body, foot) and the back's slab — that flips by turning its group, leans toward the pointer with its foil, and scales every part with its width.",
  card: {
    what: "The kit's collectible card in depth: two faces on one mesh, the flip and the tilt of the rule, the foil painted into the face, one width scaling the whole.",
    props: "card, size, flipped, flipOnClick, tilt, owned, selected, onSelect, elements, rarities",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz collectible card, the `.gz-tcard` of the kit with real depth: a real mesh of two faces. The front is the rule's own grid — head, art window, type pill, abilities, flavour and foot — every length read against the card's own width, so one `size` (sm 160, md 240, lg 320 or a width) scales the whole card; the back is the primary slab, standing turned round. It flips on the rule's 520ms bounce and leans toward the pointer, its foil and glare following. An unowned card is the rule's sunken silhouette.",
  examples: [
    {
      id: "spatial-item-card-demo",
      description:
        "The village set at md on the console: the river carp, the epic paper lantern chosen (its reward ring, its 8px rise, its holo foil), the legendary moon gem turned to its back, and the rare giant pumpkin at lg — every part of it grown by its width. At the end of the row the corn sprout stands as the silhouette of a card not collected yet. Rest on a card to see it lean, its foil and glare following the pointer; press one to choose it; the moon gem flips on its own press.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialItemCard } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0.1, 1.5, 4.4], fov: 38 }}>
    <SpatialItemCard
      card={moonGem}
      size="md"
      selected={picked === "gem"}
      onSelect={(card) => pick(card)}
    />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "card", type: "SpatialCardData", default: "", description: "What the card shows, the 2D CardData read as strings: name (and label for the accessible name), icon (one <svg>) or artImage (a URL, cover), rarity, element (a key into elements), stat { label, value }, type, abilities { name, cost, value, text }, flavor, footer { number, set, artist }, foil (\"holo\" | \"shimmer\" | \"none\"), badge, and data, handed back in onSelect." },
    { name: "size", type: '"sm" | "md" | "lg" | number', default: '"md"', description: "The card's width in design px — sm 160, md 240, lg 320, or any width — the --card-w of the rule. Height follows the 5/7 shape, and every length of the front, written in cqw by the rule, is read against the width, so the whole card scales with it." },
    { name: "flipped, defaultFlipped, onFlippedChange", type: "boolean, boolean, (flipped) => void", default: "uncontrolled", description: "Show the back. Controlled, or from defaultFlipped; the card is told when it turned, as the 2D onFlippedChange is." },
    { name: "flipOnClick", type: "boolean", default: "false", description: "Pressing the card flips it instead of selecting it, as the 2D one does." },
    { name: "tilt", type: "boolean", default: "true", description: "Lean toward the pointer with the foil shine — ±14° about x, ±18° about y, on the rule's 90ms while the pointer moves and home on its 520ms bounce. Off under reduced motion, as the 2D tilt is." },
    { name: "owned", type: "boolean", default: "true", description: "false is the silhouette of a card not collected yet: the sunken face, \"???\" for the name, \"Not collected yet\" on the type line, the art in brightness(0) with no foil." },
    { name: "selected, onSelect", type: "boolean, (card) => void", default: "", description: "The chosen card stands 8px up on its reward ring and says it is pressed on the mirror (the 2D aria-pressed); pressing a card — pointer, touch, controller ray or the mirror — hands the card back." },
    { name: "disabled", type: "boolean", default: "", description: "The card dims to the rule's 55% and takes no press. The rule's grayscale(0.6) filter is not carried." },
    { name: "elements", type: "Record<string, { label, color, icon? }>", default: "the 2D DEFAULT_ELEMENTS", description: "What each element is called and what colour tints the frame, the art and the chips — set as --element on the faces, as the 2D style is — and its one <svg> at the chip and the cost." },
    { name: "rarities", type: "Record<string, { label, color }>", default: "game-core's five", description: "What each rarity is called and what colour it is: the gem, the inner ring and the accessible name read their rules through --rarity." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic: the raised faces on their outline walls, the panels' solid drops. Liquid Glass: the faces are glass slabs at the shares the rule mixes, the panels frost over, and the soft drops are cast behind — no backdrop blur, which a 3D scene has nothing to blur." },
    { name: "position, rotation, scale", type: "[x, y, z], [x, y, z], number", default: "[0, 0, 0]", description: "Where the card stands, turned and sized." },
  ],
  notes: [
    "Every length of the front is a cqw of the card's own width, read with withContainer against the width the `size` prop gives — the rule's own words (3.4cqw of padding, 2cqw of gap, 6.8cqw of name, all of it), never numbers retyped. That is what makes one width scale the whole card, as the 2D container units do.",
    "The flip is a mesh turning: the 2D inner div's rotateY(0 → 180deg) on its 520ms ease-bounce is the card group's turn, and the face the card is not looking at hides at half the turn, where the 2D rule's visibility transition (0s linear 260ms) hides it. Under reduced motion the tween stands still, as every tween of the kit does; the 2D card also stops its tilt there.",
    "The foil and the glare are painted into the face's one canvas, the rule's mix-blend-mode carried by the canvas's own composite operations (holo color-dodge, shimmer soft-light, glare overlay) — that is what section 14 asks of a mix-blend-mode. What the canvas cannot carry is the gz-foil drift of the foil's background-position (0% 0% → 100% 100% over its 6s or 5s alternate): the face paints once per state, not per frame, so the foil stands where the rule's --mx/--my put it — the pointer's place while it rests on the card, the rule's own fallback (30% 30% holo, 0% shimmer) when it does not. The glare's fade of opacity (0 → 1 on var(--gz-motion-base) ease-out) is a DOM transition and is not carried: the glare shows at its own strength while the pointer is on the card.",
    "Not carried yet, said plainly: the 2D renderers and the custom back — renderArt, renderAbility, renderFooter and `back` are React nodes, which a canvas face has no half of; the art carries the app's one <svg> or an image URL. The dashed border-style of an unowned card's front (a DOM border, which a canvas stroke has no rule-given pattern of — the sunken face and the muted ink carry the state, as the inventory's locked tiles do); the disabled card's grayscale(0.6) (a filter over the whole card, not over an image); the flavour's font-style: italic (the canvas takes no slant in the kit's face); font-variant-numeric: tabular-nums on the stat and the value; the cost's small icons — `cost` is the 2D cost read as a string, so an icon cost has no place yet; the art icon's brightness(0) on an unowned card is carried only for an image (SpatialImage's filter — the rule's brightness(0) and its opacity 0.3 in the one filter the canvas takes), an <svg> icon has no filter of its own and shows undimmed; and the 2D card's `data-*` attributes (a scene has no DOM to mark).",
    "To assistive technology the card is what the 2D role makes of it: with onSelect or flipOnClick it is a toggle on the mirror under the 2D aria-label's own words (\"Moon Gem, Legendary, back\" — the rarity's own name, \", back\" while the back shows), pressed while chosen; without them it is the picture the 2D role=\"img\" is, under the same name. The 2D keyboard (Enter or Space presses the button) is the mirror's activation; the flip's own \"turns to its back\" is said where the 2D aria-label says it.",
    "In detail: 3D Goozz collectible card, the `.gz-tcard` of the kit with real depth: a real mesh of two faces. The front is the rule's own grid of five rows — the head (the name at its 6.8cqw on its 1.15 line, the stat's small label before its 7cqw value), the art window at its 4/3 (the app's icon at 70% by 82% of it, an image cropped to it on its 2.4cqw of radius, the reward badge in its corner), the type pill with the element chip at its right, the body of abilities (the cost chip, the 5cqw name, the 6.2cqw value, the wrapped text) and the flavour under its rule, and the foot with the card number, the rarity's gem on its corner and the set — every length of it one the rule writes in cqw, read against the card's own width, so one `size` — sm 160, md 240, lg 320 or a width — scales the whole card. The back is the primary slab with its dotted art inset 3cqw and its round mark, standing turned round as the 2D back face is. The 2D flip is CSS 3D (perspective, transform-style, rotateY): here the card's own group turns by it, on the rule's 520ms bounce, the face it is not looking at hiding halfway through, as the rule's visibility does; `flipOnClick` presses the card into a flip, and `onFlippedChange` is told. The tilt leans the mesh toward the pointer — (0.5 − y)·14° about x, (x − 0.5)·18° about y, on the rule's 90ms while it follows and home on the 520ms — and with it the foil and the glare follow the pointer's --mx/--my. The foil is painted into the face's one canvas: the rule's own gradient, at the rule's own opacity (0.8 while the pointer is on the card), in the canvas's own composite operation standing for the rule's mix-blend-mode — holo color-dodge, shimmer soft-light; the glare rides the canvas's overlay. The face's rarity ring (inset 0 0 0 1.2cqw), the chosen card's reward ring (0 0 0 1.6cqw) and the solid drops of the panels are the rule's own box-shadows read whole; under Liquid Glass the drops are cast behind the glass slab and the panels frost over, as glass.css says. An unowned card is the rule's sunken silhouette — \"???\" on the head, \"Not collected yet\" on the type line, the art in brightness(0), the foil none. To assistive technology the card is the 2D one: a pressed-able button under its own name (\"Moon Gem, Legendary, back\") where the 2D role is a button — pressed for chosen, flipOnClick making the press a flip — and the picture (role=\"img\") where the 2D one is."
  ],
};
