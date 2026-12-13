# Spatial Item Card

3D collectible card, the `.gz-tcard` of the kit with real depth: a real mesh of two faces. The front is the rule's own grid — head, art window, type pill, abilities, flavour and foot — every length read against the card's own width, so one `size` (sm 160, md 240, lg 320 or a width) scales the whole card; the back is the primary slab, standing turned round. It flips on the rule's 520ms bounce and leans toward the pointer, its foil and glare following. An unowned card is the rule's sunken silhouette.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-item-card/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-item-card`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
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
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| card | `SpatialCardData` | – | What the card shows, the 2D CardData read as strings: name (and label for the accessible name), icon (one <svg>) or artImage (a URL, cover), rarity, element (a key into elements), stat { label, value }, type, abilities { name, cost, value, text }, flavor, footer { number, set, artist }, foil ("holo" | "shimmer" | "none"), badge, and data, handed back in onSelect. |
| size | `"sm" \| "md" \| "lg" \| number` | `"md"` | The card's width in design px — sm 160, md 240, lg 320, or any width — the --card-w of the rule. Height follows the 5/7 shape, and every length of the front, written in cqw by the rule, is read against the width, so the whole card scales with it. |
| flipped, defaultFlipped, onFlippedChange | `boolean, boolean, (flipped) => void` | `uncontrolled` | Show the back. Controlled, or from defaultFlipped; the card is told when it turned, as the 2D onFlippedChange is. |
| flipOnClick | `boolean` | `false` | Pressing the card flips it instead of selecting it, as the 2D one does. |
| tilt | `boolean` | `true` | Lean toward the pointer with the foil shine — ±14° about x, ±18° about y, on the rule's 90ms while the pointer moves and home on its 520ms bounce. Off under reduced motion, as the 2D tilt is. |
| owned | `boolean` | `true` | false is the silhouette of a card not collected yet: the sunken face, "???" for the name, "Not collected yet" on the type line, the art in brightness(0) with no foil. |
| selected, onSelect | `boolean, (card) => void` | – | The chosen card stands 8px up on its reward ring and says it is pressed on the mirror (the 2D aria-pressed); pressing a card — pointer, touch, controller ray or the mirror — hands the card back. |
| disabled | `boolean` | – | The card dims to the rule's 55% and takes no press. The rule's grayscale(0.6) filter is not carried. |
| elements | `Record<string, { label, color, icon? }>` | `the 2D DEFAULT_ELEMENTS` | What each element is called and what colour tints the frame, the art and the chips — set as --element on the faces, as the 2D style is — and its one <svg> at the chip and the cost. |
| rarities | `Record<string, { label, color }>` | `game-core's five` | What each rarity is called and what colour it is: the gem, the inner ring and the accessible name read their rules through --rarity. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic: the raised faces on their outline walls, the panels' solid drops. Liquid Glass: the faces are glass slabs at the shares the rule mixes, the panels frost over, and the soft drops are cast behind — no backdrop blur, which a 3D scene has nothing to blur. |
| position, rotation, scale | `[x, y, z], [x, y, z], number` | `[0, 0, 0]` | Where the card stands, turned and sized. |

Every length of the front is a cqw of the card's own width, read with withContainer against the width the `size` prop gives — the rule's own words (3.4cqw of padding, 2cqw of gap, 6.8cqw of name, all of it), never numbers retyped. That is what makes one width scale the whole card, as the 2D container units do.

The flip is a mesh turning: the 2D inner div's rotateY(0 → 180deg) on its 520ms ease-bounce is the card group's turn, and the face the card is not looking at hides at half the turn, where the 2D rule's visibility transition (0s linear 260ms) hides it. Under reduced motion the tween stands still, as every tween of the kit does; the 2D card also stops its tilt there.

The foil and the glare are painted into the face's one canvas, the rule's mix-blend-mode carried by the canvas's own composite operations (holo color-dodge, shimmer soft-light, glare overlay) — that is what section 14 asks of a mix-blend-mode. What the canvas cannot carry is the gz-foil drift of the foil's background-position (0% 0% → 100% 100% over its 6s or 5s alternate): the face paints once per state, not per frame, so the foil stands where the rule's --mx/--my put it — the pointer's place while it rests on the card, the rule's own fallback (30% 30% holo, 0% shimmer) when it does not. The glare's fade of opacity (0 → 1 on var(--gz-motion-base) ease-out) is a DOM transition and is not carried: the glare shows at its own strength while the pointer is on the card.

Not carried yet, said plainly: the 2D renderers and the custom back — renderArt, renderAbility, renderFooter and `back` are React nodes, which a canvas face has no half of; the art carries the app's one <svg> or an image URL. The dashed border-style of an unowned card's front (a DOM border, which a canvas stroke has no rule-given pattern of — the sunken face and the muted ink carry the state, as the inventory's locked tiles do); the disabled card's grayscale(0.6) (a filter over the whole card, not over an image); the flavour's font-style: italic (the canvas takes no slant in the kit's face); font-variant-numeric: tabular-nums on the stat and the value; the cost's small icons — `cost` is the 2D cost read as a string, so an icon cost has no place yet; the art icon's brightness(0) on an unowned card is carried only for an image (SpatialImage's filter — the rule's brightness(0) and its opacity 0.3 in the one filter the canvas takes), an <svg> icon has no filter of its own and shows undimmed; and the 2D card's `data-*` attributes (a scene has no DOM to mark).

To assistive technology the card is what the 2D role makes of it: with onSelect or flipOnClick it is a toggle on the mirror under the 2D aria-label's own words ("Moon Gem, Legendary, back" — the rarity's own name, ", back" while the back shows), pressed while chosen; without them it is the picture the 2D role="img" is, under the same name. The 2D keyboard (Enter or Space presses the button) is the mirror's activation; the flip's own "turns to its back" is said where the 2D aria-label says it.

In detail: 3D collectible card, the `.gz-tcard` of the kit with real depth: a real mesh of two faces. The front is the rule's own grid of five rows — the head (the name at its 6.8cqw on its 1.15 line, the stat's small label before its 7cqw value), the art window at its 4/3 (the app's icon at 70% by 82% of it, an image cropped to it on its 2.4cqw of radius, the reward badge in its corner), the type pill with the element chip at its right, the body of abilities (the cost chip, the 5cqw name, the 6.2cqw value, the wrapped text) and the flavour under its rule, and the foot with the card number, the rarity's gem on its corner and the set — every length of it one the rule writes in cqw, read against the card's own width, so one `size` — sm 160, md 240, lg 320 or a width — scales the whole card. The back is the primary slab with its dotted art inset 3cqw and its round mark, standing turned round as the 2D back face is. The 2D flip is CSS 3D (perspective, transform-style, rotateY): here the card's own group turns by it, on the rule's 520ms bounce, the face it is not looking at hiding halfway through, as the rule's visibility does; `flipOnClick` presses the card into a flip, and `onFlippedChange` is told. The tilt leans the mesh toward the pointer — (0.5 − y)·14° about x, (x − 0.5)·18° about y, on the rule's 90ms while it follows and home on the 520ms — and with it the foil and the glare follow the pointer's --mx/--my. The foil is painted into the face's one canvas: the rule's own gradient, at the rule's own opacity (0.8 while the pointer is on the card), in the canvas's own composite operation standing for the rule's mix-blend-mode — holo color-dodge, shimmer soft-light; the glare rides the canvas's overlay. The face's rarity ring (inset 0 0 0 1.2cqw), the chosen card's reward ring (0 0 0 1.6cqw) and the solid drops of the panels are the rule's own box-shadows read whole; under Liquid Glass the drops are cast behind the glass slab and the panels frost over, as glass.css says. An unowned card is the rule's sunken silhouette — "???" on the head, "Not collected yet" on the type line, the art in brightness(0), the foil none. To assistive technology the card is the 2D one: a pressed-able button under its own name ("Moon Gem, Legendary, back") where the 2D role is a button — pressed for chosen, flipOnClick making the press a flip — and the picture (role="img") where the 2D one is.

### Example

```tsx
import * as React from "react";
import { SpatialItemCard, type SpatialCardData } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";
import { Fish, Pumpkin, Sprout } from "@/docs/art";
import { Gem, Lantern } from "@/docs/art/game";

/** The kit's metres per design px. */
const CARD_PX = 0.00375;

/** A card is 7/5 as tall as it is wide; `width` in design px. */
const cardHeight = (width: number) => (width * 7) / 5;

/** The cards of the row, each at its width in design px: the 2D demo's four, and the unowned silhouette at its end. */
const ROW = [240, 240, 240, 320, 160];
/** The gap the 2D demo keeps between its cards (.flex gap-6: --gz-space-6), in design px. */
const GAP = 24;
/** The row as one board, in design px: as wide as its cards and their gaps, as tall as its tallest card. */
const ROW_WIDTH = ROW.reduce((sum, one) => sum + one, 0) + (ROW.length - 1) * GAP;
const ROW_HEIGHT = Math.max(...ROW.map(cardHeight));
/** The row fills the stage by the rule every board the demos show follows (stage-fit.ts): it stands on the console,
 * as far as the camera stands back, and is shrunk only as far as that rule shrinks a board. */
const STAGE = fitStage(ROW_WIDTH, ROW_HEIGHT);

/** The village set of the 2D demo, its pieces read as strings. */
const CARP: SpatialCardData = {
  id: "carp",
  name: "River Carp",
  icon: <Fish />,
  rarity: "uncommon",
  element: "water",
  stat: { label: "HP", value: "60" },
  type: "Fish · River",
  abilities: [{ name: "Splash", cost: "1", value: "20", text: "Water two plots next to this card." }],
  flavor: "Jumps highest at dawn, near the bamboo bridge.",
  footer: { number: "012/060", set: "Village Set" },
};
const LANTERN: SpatialCardData = {
  id: "lantern",
  name: "Paper Lantern",
  icon: <Lantern />,
  rarity: "epic",
  element: "ember",
  stat: { label: "HP", value: "80" },
  type: "Decor · Festival",
  abilities: [
    { name: "Warm Glow", cost: "1", text: "Friends who visit stay one more turn." },
    { name: "Night Market", cost: "3", value: "50", text: "Earn 50 coins after sunset." },
  ],
  footer: { number: "041/060", set: "Village Set" },
};
const GEM: SpatialCardData = {
  id: "gem",
  name: "Moon Gem",
  icon: <Gem />,
  rarity: "legendary",
  element: "moon",
  stat: { label: "HP", value: "150" },
  type: "Treasure",
  abilities: [{ name: "Full Moon", cost: "3", value: "99", text: "Once a game: every crop grows at once." }],
  flavor: "Only appears when the moon is full.",
  footer: { number: "060/060", set: "Village Set" },
  badge: "New",
};
const SPROUT: SpatialCardData = {
  id: "sprout",
  name: "Corn Sprout",
  icon: <Sprout />,
  rarity: "common",
  element: "leaf",
  stat: { label: "HP", value: "40" },
  type: "Seed · Summer",
  abilities: [{ name: "Grow", cost: "1", value: "10", text: "Draw a card." }],
  footer: { number: "003/060", set: "Village Set" },
};
const PUMPKIN: SpatialCardData = {
  id: "pumpkin",
  name: "Giant Pumpkin",
  icon: <Pumpkin />,
  rarity: "rare",
  element: "earth",
  stat: { label: "HP", value: "120" },
  type: "Crop · Autumn",
  abilities: [{ name: "Heavy Harvest", cost: "2", value: "×3", text: "Your next harvest gives three times the coins." }],
  flavor: "Took a whole season and a lot of patience.",
  footer: { number: "027/060", set: "Village Set" },
};

/** The row of cards on the console: each at its own width, the 2D demo's gap between them, every card on the row's foot. */
function OnDesk({ children }: { children: React.ReactNode[] }) {
  let left = -ROW_WIDTH / 2;
  return (
    <group position={STAGE.position} scale={STAGE.scale}>
      {React.Children.map(children, (child, i) => {
        const width = ROW[i];
        const centre = left + width / 2;
        left += width + GAP;
        const foot = (cardHeight(width) - ROW_HEIGHT) / 2;
        return <group position={[centre * CARD_PX, foot * CARD_PX, 0]}>{child}</group>;
      })}
    </group>
  );
}

export default function SpatialItemCardDemo() {
  const [tilt, setTilt] = React.useState(true);
  const [picked, setPicked] = React.useState("lantern");
  const [log, setLog] = React.useState("");
  return (
    <SpatialDemoFrame
      toggles={[{ id: "tilt", label: "Tilt", checked: tilt, onChange: setTilt }]}
      status={log || `Chosen: ${picked}`}
      camera={STAGE.camera}
      target={STAGE.target}
      orbit={STAGE.orbit}
    >
      <GoozzConsole />
      {/* The village set, its states side by side: the epic lantern chosen (its reward ring and its 8px rise, its
         holo foil over the face), the legendary moon gem turned to its back, the rare pumpkin at lg — every part of
         it scaled by its width — and, at the end, the corn sprout's silhouette for a card that is not collected
         yet. Rest on a card and it leans toward the pointer, its foil and glare following; press one and it is
         chosen (or, with Flip on the console, it turns over). */}
      <OnDesk>
        <SpatialItemCard card={CARP} tilt={tilt} onSelect={(c) => setLog(`Played ${c.name}.`)} />
        <SpatialItemCard card={LANTERN} tilt={tilt} selected={picked === "lantern"} onSelect={(c) => { setPicked(c.id); setLog(`Chose ${c.name}.`); }} />
        <SpatialItemCard card={GEM} tilt={tilt} defaultFlipped onFlippedChange={(f) => setLog(f ? "The Moon Gem turns to its back." : "The Moon Gem turns face up.")} flipOnClick />
        <SpatialItemCard card={PUMPKIN} size={320} tilt={tilt} onSelect={(c) => setLog(`Played ${c.name}.`)} />
        {/* The silhouette: the sunken face, the dashed edge carried by its wash, the "???" and "Not collected
            yet" of the rule, the art in brightness(0). */}
        <SpatialItemCard card={SPROUT} size="sm" owned={false} />
      </OnDesk>
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-item-card.tsx)

```tsx
// The kit's collectible card with real depth (.gz-tcard in components.css, its Liquid Glass half in glass.css,
// drawn in 2D by src/components/ui/item-card.tsx on the shared pieces of game-core.tsx): a real mesh of two
// faces — the front's five rows (the head with the name and the stat, the art window with its badge, the type
// pill with the element chip, the body of abilities and flavour, the foot with its rarity gem) and the back's
// primary slab with its dotted art and round mark. Every length of the front is one the rule writes in cqw,
// read against the card's own width (withContainer, item-card-state.ts); one `size` — sm, md, lg or a width —
// scales the whole. The 2D flip is CSS 3D (perspective, transform-style, rotateY): here the card's own group
// turns by it, on the rule's 520ms bounce, the face it is not looking at hiding halfway through, as the rule's
// visibility does. The tilt leans the mesh toward the pointer (±14deg about x, ±18deg about y, on the rule's
// 90ms while it follows and home on the 520ms), and the foil and the glare are painted in the face's one
// canvas, the rule's mix-blend-mode carried by the canvas's own composite operations. An owned card presses
// like the 2D button (flipOnClick flips instead of selecting, onFlippedChange is told, the chosen one stands
// 8px up on its reward ring); an unowned one is the rule's sunken silhouette that says "Card not collected yet".
import * as React from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { RarityConfig } from "@/components/ui/game-core";
import { DEFAULT_ELEMENTS, type ElementConfig } from "@/components/ui/item-card";
import {
  TCARD,
  TCARD_ART,
  TCARD_ART_GLASS,
  TCARD_BACK,
  TCARD_BACK_ART,
  TCARD_BACK_GLASS,
  TCARD_BACK_MARK,
  TCARD_BADGE,
  TCARD_BODY,
  TCARD_BODY_EMPTY,
  TCARD_CHIP_GLASS,
  TCARD_COST,
  TCARD_ELEMENT,
  TCARD_ELEMENT_FALLBACK,
  TCARD_FOIL,
  TCARD_FOIL_ACTIVE,
  TCARD_FOOT,
  TCARD_FRAME,
  TCARD_FRONT,
  TCARD_FRONT_GLASS,
  TCARD_GLARE,
  TCARD_GEM,
  TCARD_HEAD,
  TCARD_MUTED,
  TCARD_PANEL_GLASS,
  TCARD_SELECTED,
  TCARD_SELECTED_GLASS,
  TCARD_SEP,
  TCARD_SIZES,
  TCARD_STAT_LABEL,
  TCARD_TYPE,
  TCARD_UNOWNED,
  TCARD_UNOWNED_GLASS,
  cardLabel,
  cardMetrics,
  foilOf,
  layoutCard,
  showsBack,
  tiltOf,
  type CardLayout,
  type CardMetrics,
  type CardSizeName,
  type CardSpec,
} from "../item-card-state";
import { cssBackground, cssColor, cssColorText, cssInsetShadows, cssOuterShadows, withContainer, withVars, type CssRead } from "../css";
import { SpatialCast } from "../cast";
import { paintBackground } from "../gradient";
import { useSpatialFontsReady } from "../fonts";
import { SpatialIcon } from "../icon";
import { SpatialImage } from "../image";
import { useOptionalSpatialContext, useSpatialControl, type UseSpatialControlOptions } from "../input";
import { rarityColour, rarityLabel } from "../item-info-state";
import { colorWithAlpha, prefersReducedMotion, type GoozzSpatialMaterial } from "../material";
import { SPATIAL_EASINGS } from "../motion";
import { drawRoundedRect, measureTextBlock, paintTextBlock, type TextBlock } from "../paint";
import { paintInsetShadows } from "../shadows";
import { SPATIAL_PLANE_GAP, SpatialSurface, useSpatialFrame, type SpatialBox, type SpatialSurfaceHandlers, type SpatialSurfacePointerEvent } from "../surface";
import { SpatialMaterialContext, useGoozzSpatialTheme } from "../theme";
import { useSpatialTween } from "../use-motion";

/** What of the 2D CardData one ability carries, read as strings (the React nodes are DOM). */
export type SpatialCardAbility = {
  name: string;
  /** Cost shown before the name, as the 2D cost is ("2", "3 Energy"). */
  cost?: string;
  text?: string;
  /** The big number on the right, e.g. damage or yield. */
  value?: string;
};

/** What of the 2D CardData the card reads, everything already read as strings. */
export type SpatialCardData = {
  id: string;
  name: string;
  /** Plain-text name for the accessible label (defaults to the name). */
  label?: string;
  /** The art as one <svg> (a lucide icon, a piece of the app's art), at 70% by 82% of the window. */
  icon?: React.ReactNode;
  /** The art as an image URL, filling the window cropped (object-fit: cover), as the 2D GameIcon draws a string. */
  artImage?: string;
  rarity?: string;
  /** Key into `elements` for the frame tint and the chip, e.g. "water". */
  element?: string;
  /** Top-right stat, e.g. { label: "HP", value: "120" }. */
  stat?: { label?: string; value: string };
  /** Type line under the art, e.g. "Tool · Spring". */
  type?: string;
  abilities?: SpatialCardAbility[];
  flavor?: string;
  /** Bottom line: card number, set name, artist. */
  footer?: { number?: string; set?: string; artist?: string };
  /** Foil finish. Default: "holo" for epic and legendary, "shimmer" for rare, none otherwise. */
  foil?: "holo" | "shimmer" | "none";
  /** Small corner badge, e.g. "×2" or "New". */
  badge?: string;
  /** Anything the app needs, handed back in onSelect, as the 2D data is. */
  data?: unknown;
};

export type SpatialItemCardProps = {
  /** Stable id for SpatialA11yMirror: automatic when omitted. */
  id?: string;
  card: SpatialCardData;
  /** "sm" 160px, "md" 240px (default), "lg" 320px, or a width in design px. Height follows the 5/7 shape. */
  size?: CardSizeName | number;
  /** Show the back. Controlled with onFlippedChange, or from defaultFlipped. */
  flipped?: boolean;
  defaultFlipped?: boolean;
  onFlippedChange?: (flipped: boolean) => void;
  /** Pressing the card flips it instead of selecting it. */
  flipOnClick?: boolean;
  /** Lean toward the pointer with the foil shine. Off under reduced motion. Default true, as the 2D tilt is. */
  tilt?: boolean;
  /** false shows the sunken silhouette with "???" and "Not collected yet". Default true. */
  owned?: boolean;
  /** The chosen card stands 8px up on its reward ring (aria-pressed on the mirror). */
  selected?: boolean;
  disabled?: boolean;
  /** Pressing the card (pointer, touch, controller ray or the mirror) hands the card back. */
  onSelect?: (card: SpatialCardData) => void;
  /** What each element is called, what colour it is, and its one <svg>; the 2D DEFAULT_ELEMENTS when not given. */
  elements?: Record<string, ElementConfig>;
  /** What each rarity is called and what colour it is; the five defaults of game-core when not given. */
  rarities?: Record<string, RarityConfig>;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
};

/* ------------------------------------------------------------------ painters */

/** The rule's own outer shadows, resolved through `reads` (color-mix and all), as SpatialCast takes one. */
function castOf(words: string, reads: CssRead): string {
  const shadows = cssOuterShadows(words, reads);
  if (!shadows) throw new Error(`Goozz Spatial: "${words}" cannot be read as a shadow of the item card`);
  return shadows.map(({ x, y, blur, spread, color, alpha }) => `${x}px ${y}px ${blur}px ${spread}px ${colorWithAlpha(color, alpha)}`).join(", ");
}

/** The ink a rule's word names, read whole; what cannot be read is named, never guessed. */
function inkOf(words: string, reads: CssRead, what: string): string {
  const ink = cssColorText(words, reads);
  if (!ink) throw new Error(`Goozz Spatial: "${words}" cannot be read as ${what}`);
  return ink;
}

/** The colour of a border word: what follows the rule's "solid", where the word is a whole border shorthand. */
function borderInk(word: string): string {
  return word.includes(" solid ") ? word.slice(word.indexOf(" solid ") + " solid ".length) : word;
}

/** One solid drop of a box-shadow (0 1cqw 0 …): filled in at its offset, behind the piece it is under. */
function paintSolidDrop(ctx: CanvasRenderingContext2D, words: string, reads: CssRead, box: SpatialBox, radius: number, k: number) {
  const drops = cssOuterShadows(words, reads);
  if (!drops) throw new Error(`Goozz Spatial: "${words}" cannot be read as the drop of a piece of the item card`);
  const drop = drops.find((one) => one.blur === 0);
  if (!drop) return;
  drawRoundedRect(ctx, (box.x + drop.x) * k, (box.y + drop.y) * k, box.width * k, box.height * k, radius * k);
  ctx.fillStyle = colorWithAlpha(drop.color, drop.alpha);
  ctx.fill();
}

/** One inner ring of a box-shadow (inset 0 0 0 1.2cqw …): stroked round the inside, at its spread. */
function paintInnerRing(ctx: CanvasRenderingContext2D, words: string, reads: CssRead, box: { x: number; y: number; w: number; h: number }, radius: number, k: number) {
  const insets = cssInsetShadows(words, reads);
  if (!insets) throw new Error(`Goozz Spatial: "${words}" cannot be read as the inner shadow of a face of the item card`);
  const ring = insets.find((one) => one.x === 0 && one.y === 0 && one.blur === 0 && one.spread > 0);
  if (!ring) return;
  const half = (ring.spread / 2) * k;
  ctx.lineWidth = ring.spread * k;
  ctx.strokeStyle = colorWithAlpha(ring.color, ring.alpha);
  drawRoundedRect(ctx, box.x * k + half, box.y * k + half, box.w * k - ring.spread * k, box.h * k - ring.spread * k, radius * k - half);
  ctx.stroke();
}

/** A panel of the front (the head, the body): its gradient face, its border, and the solid drop its box-shadow throws. */
function paintPanel(
  ctx: CanvasRenderingContext2D,
  k: number,
  box: SpatialBox,
  look: { border: string; background: string; boxShadow?: string },
  reads: CssRead,
  radius: number,
  border: number,
) {
  if (look.boxShadow) paintSolidDrop(ctx, look.boxShadow, reads, box, radius, k);
  const line = border * k;
  ctx.save();
  drawRoundedRect(ctx, (box.x + border / 2) * k, (box.y + border / 2) * k, (box.width - border) * k, (box.height - border) * k, (radius - border / 2) * k);
  ctx.clip();
  paintBackground(ctx, look.background, reads, { x: (box.x + border) * k, y: (box.y + border) * k, w: (box.width - 2 * border) * k, h: (box.height - 2 * border) * k }, k);
  ctx.restore();
  ctx.lineWidth = line;
  ctx.strokeStyle = inkOf(borderInk(look.border), reads, "the border of a panel of the item card");
  drawRoundedRect(ctx, (box.x + border / 2) * k, (box.y + border / 2) * k, (box.width - border) * k, (box.height - border) * k, (radius - border / 2) * k);
  ctx.stroke();
}

/** A pill of the front (the type line, the element chip, the cost, the badge): its face, its border. */
function paintPill(ctx: CanvasRenderingContext2D, k: number, box: SpatialBox, background: string, border: string, reads: CssRead, borderWidth: number) {
  drawRoundedRect(ctx, box.x * k, box.y * k, box.width * k, box.height * k, (box.height / 2) * k);
  ctx.fillStyle = inkOf(background, reads, "the face of a chip of the item card");
  ctx.fill();
  if (borderWidth > 0) {
    ctx.lineWidth = borderWidth * k;
    ctx.strokeStyle = inkOf(borderInk(border), reads, "the border of a chip of the item card");
    drawRoundedRect(ctx, (box.x + borderWidth / 2) * k, (box.y + borderWidth / 2) * k, (box.width - borderWidth) * k, (box.height - borderWidth) * k, (box.height / 2 - borderWidth / 2) * k);
    ctx.stroke();
  }
}

/** Measures one line of the front, at the rule's own size and line. */
type CardMeasure = (text: string, style: { size: number; lineHeight: number }, maxWidth?: number) => TextBlock;

/** Where the front keeps every line it draws, measured once: what the paint reads instead of re-measuring. */
type CardBlocks = {
  name: TextBlock;
  stat: TextBlock | null;
  statLabel: TextBlock | null;
  type: TextBlock;
  element: TextBlock | null;
  badge: TextBlock | null;
  costs: (TextBlock | null)[];
  names: TextBlock[];
  values: (TextBlock | null)[];
  texts: (TextBlock | null)[];
  flavor: TextBlock | null;
  number: TextBlock | null;
  set: TextBlock | null;
};

function blocksOf(spec: CardSpec, layout: CardLayout, m: CardMetrics, line: number, measure: CardMeasure): CardBlocks {
  return {
    name: measure(spec.name, { size: m.nameSize, lineHeight: m.nameLine }),
    stat: spec.stat ? measure(spec.stat.value, { size: m.statSize, lineHeight: line }) : null,
    statLabel: spec.stat?.label ? measure(spec.stat.label, { size: m.statLabelSize, lineHeight: line }) : null,
    type: measure(spec.typeText, { size: m.typeSize, lineHeight: line }),
    element: spec.element ? measure(spec.element.label, { size: m.elementSize, lineHeight: line }) : null,
    badge: spec.badge ? measure(spec.badge, { size: m.badgeSize, lineHeight: line }) : null,
    costs: spec.abilities.map((ability) => (ability.cost ? measure(ability.cost, { size: m.costSize, lineHeight: line }) : null)),
    names: spec.abilities.map((ability) => measure(ability.name, { size: m.abilityNameSize, lineHeight: line })),
    values: spec.abilities.map((ability) => (ability.value ? measure(ability.value, { size: m.abilityValueSize, lineHeight: line }) : null)),
    texts: spec.abilities.map((ability) => (ability.text ? measure(ability.text, { size: m.bodySize, lineHeight: m.bodyLine }, layout.body.width - 2 * m.bodyPadX) : null)),
    flavor: spec.flavor != null ? measure(spec.flavor, { size: m.flavorSize, lineHeight: line }, layout.body.width - 2 * m.bodyPadX) : null,
    number: spec.foot.number ? measure(spec.foot.number, { size: m.footSize, lineHeight: line }) : null,
    set: spec.foot.set ? measure(spec.foot.set, { size: m.footSize, lineHeight: line }) : null,
  };
}

/* ------------------------------------------------------------------ the mesh */

/** What the mesh is told of the control round it: its handlers, its focus, and whether the pointer rests on it. */
type CardControl = {
  handlers: SpatialSurfaceHandlers;
  focus: boolean;
  hovered: boolean;
};

/**
 * The two faces of one card, as a mesh: the front's five rows painted from the rule's own words into its face
 * canvas — the foil and the glare over them, in the canvas's own composite operations — and the back's slab
 * behind it, turned round. The group turns by the flip and leans by the tilt; the whole stands as far up as
 * the rule's own hover and chosen rises put it.
 */
function CardMesh({
  name,
  card,
  width,
  flipped,
  owned,
  selected,
  disabled,
  tilt,
  element,
  rarities,
  control,
  material,
  position,
  rotation,
  scale,
}: {
  name: string;
  card: SpatialCardData;
  width: number;
  flipped: boolean;
  owned: boolean;
  selected: boolean;
  disabled: boolean;
  tilt: boolean;
  element: ElementConfig | undefined;
  rarities?: Record<string, RarityConfig>;
  control: CardControl;
  material?: GoozzSpatialMaterial;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
}) {
  const { tokens, px, colors, read } = useGoozzSpatialTheme(material);
  const glass = colors.isGlass;
  const unit = px(1);
  const family = tokens.font.family;
  const fontsReady = useSpatialFontsReady(family, [tokens.font.weightRegular, tokens.font.weightStrong, tokens.font.weightThin]);
  const foil = foilOf(card.rarity, owned, card.foil);

  // What the faces read the rule through: --element of the card's own element (the reward where it carries
  // none, as the rule falls back), --frame the rule sets on its own element, and --rarity where it has one —
  // all inside the container the cqw lengths are shares of.
  const reads: CssRead = React.useMemo(() => {
    const rarity = rarityColour(card.rarity, rarities);
    return withContainer(
      withVars(read, {
        "--element": element?.color ?? TCARD_ELEMENT_FALLBACK,
        "--frame": TCARD_FRAME,
        ...(rarity ? { "--rarity": rarity } : {}),
      }),
      width,
    );
  }, [read, element, card.rarity, rarities, width]);

  const metrics: CardMetrics = React.useMemo(() => cardMetrics(width, read, tokens.font.lineHeight), [width, read, tokens]);
  const measure: CardMeasure = React.useCallback(
    (text, style, maxWidth) => measureTextBlock(text, { size: style.size, weight: tokens.font.weightRegular, lineHeight: style.lineHeight }, family, maxWidth),
    // fontsReady re-measures once the real face has loaded.
    [tokens, family, fontsReady],
  );
  const spec: CardSpec = React.useMemo(
    () => ({
      name: owned ? card.name : "???",
      stat: owned && card.stat ? { label: card.stat.label ?? null, value: card.stat.value } : null,
      badge: owned && card.badge != null ? card.badge : null,
      typeText: owned ? card.type ?? "" : "Not collected yet",
      element: owned && element ? { label: element.label, icon: element.icon != null } : null,
      abilities: owned ? (card.abilities ?? []).map((ability) => ({ cost: ability.cost ?? null, name: ability.name, value: ability.value ?? null, text: ability.text ?? null })) : [],
      flavor: owned && card.flavor != null ? card.flavor : null,
      bodyEmpty: !owned || (!(card.abilities?.length ?? 0) && card.flavor == null),
      foot: {
        number: card.footer?.number ?? null,
        gem: Boolean(card.rarity),
        set: [card.footer?.set, card.footer?.artist].filter((one) => one != null).join(" · ") || null,
      },
      owned,
    }),
    [card, element, owned],
  );
  const layout: CardLayout = React.useMemo(() => layoutCard(width, spec, metrics, measure), [width, spec, metrics, measure]);
  const blocks = React.useMemo(() => blocksOf(spec, layout, metrics, tokens.font.lineHeight, measure), [spec, layout, metrics, tokens, measure]);

  // ---- the tilt and the flip, on the rule's own durations

  const outerRef = React.useRef<THREE.Group>(null);
  const tiltRef = React.useRef<THREE.Group>(null);
  const liftRef = React.useRef<THREE.Group>(null);
  const [pointer, setPointer] = React.useState<{ x: number; y: number } | null>(null);
  const leanable = tilt && !prefersReducedMotion();
  const target = pointer && leanable ? tiltOf(pointer.x, pointer.y) : { rx: 0, ry: 0 };
  const active = pointer != null && leanable;
  // While the pointer is on the card both pairs track it — the one the rule's 90ms linear follows, the one the
  // rule's 520ms bounce keeps in step for the way home. On leaving, the follow stops and the settle glides back.
  const followX = useSpatialTween(target.rx, TCARD.tiltDuration, SPATIAL_EASINGS.linear);
  const followY = useSpatialTween(target.ry, TCARD.tiltDuration, SPATIAL_EASINGS.linear);
  const settleX = useSpatialTween(target.rx, TCARD.flipDuration, tokens.motion.easeBounce);
  const settleY = useSpatialTween(target.ry, TCARD.flipDuration, tokens.motion.easeBounce);
  const flip = useSpatialTween(flipped ? 180 : 0, TCARD.flipDuration, tokens.motion.easeBounce);
  const lift = useSpatialTween(selected ? TCARD.selectedLift : control.hovered && !disabled ? TCARD.hoverLift : 0, tokens.motion.base, tokens.motion.easeBounce);

  const [pastHalf, setPastHalf] = React.useState(showsBack(flipped ? 180 : 0));
  const live = React.useRef({ active, width, height: layout.height, unit, seen: pastHalf });
  live.current = { active, width, height: layout.height, unit, seen: pastHalf };
  useFrame(() => {
    const tiltGroup = tiltRef.current;
    if (!tiltGroup) return;
    const follow = live.current.active;
    const rx = ((follow ? followX.current : settleX.current) * Math.PI) / 180;
    const ry = ((follow ? followY.current : settleY.current) * Math.PI) / 180;
    // CSS turns the top and the right edge away from the viewer where its angles run positive; a mesh's
    // right-handed turns run the other way.
    tiltGroup.rotation.x = -rx;
    tiltGroup.rotation.y = -(ry + (flip.current * Math.PI) / 180);
    if (liftRef.current) liftRef.current.position.y = lift.current * unit;
    const seen = showsBack(flip.current);
    if (seen !== live.current.seen) setPastHalf(seen);
  });

  const pointOf = (event: SpatialSurfacePointerEvent): { x: number; y: number } | null => {
    const root = outerRef.current;
    if (!root || !event.point) return null;
    const at = new THREE.Vector3(event.point.x, event.point.y, event.point.z);
    root.updateWorldMatrix(true, false);
    root.worldToLocal(at);
    const now = live.current;
    return { x: at.x / (now.width * now.unit) + 0.5, y: 0.5 - at.y / (now.height * now.unit) };
  };
  // The 2D card takes the pointer on its whole element: the tilt follows it, and with it the foil's --mx/--my
  // and the glare. Leaving lets both go home; the foil stays where the pointer last stood, as the 2D vars do.
  const faceHandlers: SpatialSurfaceHandlers = React.useMemo(
    () => ({
      ...control.handlers,
      onPointerMove: (event) => {
        control.handlers.onPointerMove?.(event);
        const at = pointOf(event);
        if (at && leanable) setPointer(at);
      },
      onPointerOut: (event) => {
        control.handlers.onPointerOut?.(event);
        setPointer(null);
      },
    }),
    [control.handlers, leanable],
  );

  // ---- what the faces read of their states

  const isUnowned = !owned;
  const frontWords = glass ? TCARD_FRONT_GLASS : TCARD_FRONT;
  const frontShadow = selected ? (glass ? TCARD_SELECTED_GLASS.boxShadow : TCARD_SELECTED.boxShadow) : frontWords.boxShadow;
  const frontBackground = isUnowned ? (glass ? TCARD_UNOWNED_GLASS.background : TCARD_UNOWNED.background) : frontWords.background;
  const frontBorder = isUnowned && glass ? TCARD_UNOWNED_GLASS.border : glass ? TCARD_FRONT_GLASS.border : borderInk(TCARD_FRONT.border);
  const unownedGlassFace = glass && isUnowned;
  // The glass slab keeps the share of surface the rule's own last layer mixes: read off its colour, never guessed.
  const faceAlpha = React.useMemo(() => {
    if (!glass || unownedGlassFace) return undefined;
    const layers = cssBackground(TCARD_FRONT_GLASS.background, reads);
    if (!layers) throw new Error(`Goozz Spatial: the glass front of the item card cannot be read as a background`);
    const slab = layers[layers.length - 1];
    if (!slab || slab.gradient != null || !slab.color) return undefined;
    const mixed = cssColor(slab.color, reads);
    return mixed ? mixed[3] : undefined;
  }, [glass, unownedGlassFace, reads]);
  const mx = pointer ? `${pointer.x * 100}%` : undefined;
  const my = pointer ? `${pointer.y * 100}%` : undefined;
  const readsPointer: CssRead = React.useMemo(() => withVars(reads, { ...(mx ? { "--mx": mx } : {}), ...(my ? { "--my": my } : {}) }), [reads, mx, my]);
  const foilWords = foil === "none" ? null : TCARD_FOIL[foil];
  const foilLayers = React.useMemo(() => {
    if (!foilWords) return null;
    const layers = cssBackground(`${foilWords.background} ${foilWords.position} / ${foilWords.size}`, readsPointer);
    if (!layers) throw new Error(`Goozz Spatial: the ${foil} foil of the item card cannot be read as a background`);
    return layers;
  }, [foilWords, readsPointer]);
  const glareLayers = React.useMemo(() => {
    if (!active) return null;
    const layers = cssBackground(TCARD_GLARE.background, readsPointer);
    if (!layers) throw new Error(`Goozz Spatial: the glare of the item card cannot be read as a background`);
    return layers;
  }, [active, readsPointer]);

  // ---- the front's paint

  const paintFront = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      const tall = layout.height;
      const muted = inkOf(TCARD_MUTED.color, readsPointer, "the muted ink of the item card");
      const headInk = isUnowned ? muted : inkOf("var(--gz-text)", readsPointer, "the ink of the item card");
      // The face, clipped once: everything of the front paints inside its radius.
      ctx.save();
      drawRoundedRect(ctx, 0, 0, width * k, tall * k, metrics.radius * k);
      ctx.clip();
      // The background: the rule's own layers — the sunken silhouette on an unowned card, the element's frame
      // otherwise. The glass face's sheen is the material's own, and its surface layer is the slab itself.
      paintBackground(ctx, frontBackground, readsPointer, { x: 0, y: 0, w: width * k, h: tall * k }, k);
      // The inner ring of the rarity (the rule's inset 0 0 0 1.2cqw), where the face carries one.
      if (!unownedGlassFace) paintInnerRing(ctx, frontShadow, readsPointer, { x: 0, y: 0, w: width, h: tall }, metrics.radius, k);
      ctx.restore();
      // The border of the face: the outline's in plastic, the rarity's own under glass.
      const line = metrics.border * k;
      ctx.lineWidth = line;
      ctx.strokeStyle = inkOf(frontBorder, readsPointer, "the border of the front of the item card");
      drawRoundedRect(ctx, line / 2, line / 2, width * k - line, tall * k - line, (metrics.radius - metrics.border / 2) * k);
      ctx.stroke();

      // The head: its drop, its frost or gradient, its border, and the name and the stat on it.
      paintPanel(ctx, k, layout.head, glass ? TCARD_PANEL_GLASS : TCARD_HEAD, readsPointer, metrics.headRadius, metrics.headBorder);
      paintTextBlock(ctx, blocks.name, { size: metrics.nameSize, weight: tokens.font.weightRegular, lineHeight: metrics.nameLine }, family, headInk, { x: layout.name.x * k, y: layout.name.y * k }, "left", k);
      if (layout.stat && blocks.stat) {
        if (layout.statLabel && blocks.statLabel) {
          paintTextBlock(ctx, blocks.statLabel, { size: metrics.statLabelSize, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeight }, family, inkOf(TCARD_STAT_LABEL.color, readsPointer, "the stat's small ink"), { x: layout.statLabel.x * k, y: layout.statLabel.y * k }, "left", k);
        }
        paintTextBlock(ctx, blocks.stat, { size: metrics.statSize, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeight }, family, headInk, { x: layout.stat.x * k, y: layout.stat.y * k }, "left", k);
      }

      // The art window: its wash (the rule's own under glass too, which says nothing of it), its inner light
      // of element at the bottom, its border.
      const artLook = {
        background: TCARD_ART.background,
        border: glass ? TCARD_ART_GLASS.border : TCARD_ART.border,
        boxShadow: glass ? TCARD_ART_GLASS.boxShadow : TCARD_ART.boxShadow,
      };
      const artBorder = metrics.artBorder;
      const artBox: SpatialBox = { x: layout.art.x + artBorder, y: layout.art.y + artBorder, width: layout.art.width - 2 * artBorder, height: layout.art.height - 2 * artBorder };
      // A background is laid out on the padding box and covers the border box to its rounded edge, as a browser
      // clips one: to the corners of a square it showed past the rounded border.
      ctx.save();
      drawRoundedRect(ctx, layout.art.x * k, layout.art.y * k, layout.art.width * k, layout.art.height * k, metrics.artRadius * k);
      ctx.clip();
      paintBackground(ctx, artLook.background, readsPointer, { x: artBox.x * k, y: artBox.y * k, w: artBox.width * k, h: artBox.height * k }, k);
      ctx.restore();
      const artInner = cssInsetShadows(artLook.boxShadow, readsPointer);
      if (!artInner) throw new Error(`Goozz Spatial: the art's inner light of the item card cannot be read`);
      paintInsetShadows(ctx, artInner, { x: artBox.x * k, y: artBox.y * k, w: artBox.width * k, h: artBox.height * k }, k, (metrics.artRadius - artBorder) * k);
      ctx.lineWidth = artBorder * k;
      ctx.strokeStyle = inkOf(borderInk(artLook.border), readsPointer, "the border of the art of the item card");
      // The border is the window's own, 1.2cqw wide, at the box's edge (flush with the head's, as the grid stretches
      // both to one column): a border's width inside it, the window stood narrower than the rule draws it.
      drawRoundedRect(ctx, (layout.art.x + artBorder / 2) * k, (layout.art.y + artBorder / 2) * k, (layout.art.width - artBorder) * k, (layout.art.height - artBorder) * k, (metrics.artRadius - artBorder / 2) * k);
      ctx.stroke();
      // The badge over the art: the reward chip of the rule.
      if (layout.badge && blocks.badge) {
        paintPill(ctx, k, layout.badge, TCARD_BADGE.background, glass ? TCARD_CHIP_GLASS.border : TCARD_BADGE.border, readsPointer, metrics.badgeBorder);
        paintTextBlock(ctx, blocks.badge, { size: metrics.badgeSize, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeight }, family, inkOf(TCARD_BADGE.color, readsPointer, "the badge's ink"), { x: (layout.badge.x + metrics.badgePadX) * k, y: (layout.badge.y + metrics.badgePadY) * k }, "left", k);
      }

      // The type pill and the element chip.
      paintPill(ctx, k, layout.type, TCARD_TYPE.background, "", readsPointer, 0);
      paintTextBlock(ctx, blocks.type, { size: metrics.typeSize, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeight }, family, isUnowned ? muted : inkOf(TCARD_TYPE.color, readsPointer, "the type pill's ink"), { x: layout.typeText.x * k, y: layout.typeText.y * k }, "left", k);
      if (layout.element && layout.elementLabel && blocks.element) {
        paintPill(ctx, k, layout.element, TCARD_ELEMENT.background, glass ? TCARD_CHIP_GLASS.border : TCARD_ELEMENT.border, readsPointer, metrics.elementBorder);
        paintTextBlock(ctx, blocks.element, { size: metrics.elementSize, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeight }, family, headInk, { x: layout.elementLabel.x * k, y: layout.elementLabel.y * k }, "left", k);
      }

      // The body: its face (the empty one at 70% where the card carries neither abilities nor flavour), its
      // border, and the rule between the abilities and above the flavour — its dashed style is a DOM border,
      // which a canvas stroke has no rule-given pattern of: the hairline carries the rule's colour and width.
      const bodyLook = glass ? TCARD_PANEL_GLASS : { ...TCARD_BODY, background: spec.bodyEmpty ? TCARD_BODY_EMPTY.background : TCARD_BODY.background };
      paintPanel(ctx, k, layout.body, bodyLook, readsPointer, metrics.bodyRadius, metrics.bodyBorder);
      const sepInk = inkOf(TCARD_SEP.border.split(" dashed ")[1] ?? "", readsPointer, "the rule between two abilities of the item card");
      const sep = metrics.sepBorder * k;
      ctx.fillStyle = sepInk;
      if (layout.flavorSep) ctx.fillRect(layout.flavorSep.x * k, layout.flavorSep.y * k, layout.flavorSep.width * k, sep);
      for (const row of layout.rows) {
        if (row.sep) ctx.fillRect(row.sep.x * k, (row.sep.y + metrics.sepPad) * k, row.sep.width * k, sep);
      }

      // The abilities: the cost chip and its mark, the name, the value, and the text — what runs past the
      // body's bottom stays unpainted, as the rule's overflow hides it.
      const bodyBottom = layout.body.y + layout.body.height - metrics.bodyPadY;
      layout.rows.forEach((row, i) => {
        const ability = spec.abilities[i];
        if (!ability) return;
        if (row.cost && blocks.costs[i]) {
          paintPill(ctx, k, row.cost, TCARD_COST.background, glass ? TCARD_CHIP_GLASS.border : TCARD_COST.border, readsPointer, metrics.costBorder);
          const cost = blocks.costs[i]!;
          paintTextBlock(ctx, cost, { size: metrics.costSize, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeight }, family, headInk, { x: (row.cost.x + (row.cost.width - cost.width) / 2) * k, y: (row.cost.y + (row.cost.height - cost.height) / 2) * k }, "left", k);
        }
        paintTextBlock(ctx, blocks.names[i], { size: metrics.abilityNameSize, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeight }, family, headInk, { x: row.name.x * k, y: row.name.y * k }, "left", k);
        if (row.value && blocks.values[i]) {
          paintTextBlock(ctx, blocks.values[i]!, { size: metrics.abilityValueSize, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeight }, family, headInk, { x: row.value.x * k, y: row.value.y * k }, "left", k);
        }
        if (row.text && blocks.texts[i] && row.text.y + row.text.height <= bodyBottom) {
          paintTextBlock(ctx, blocks.texts[i]!, { size: metrics.bodySize, weight: tokens.font.weightRegular, lineHeight: metrics.bodyLine }, family, muted, { x: row.text.x * k, y: row.text.y * k }, "left", k);
        }
      });
      if (layout.flavor && blocks.flavor && layout.flavor.y + layout.flavor.height <= bodyBottom) {
        paintTextBlock(ctx, blocks.flavor, { size: metrics.flavorSize, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeight }, family, muted, { x: layout.flavor.x * k, y: layout.flavor.y * k }, "left", k);
      }

      // The foot: the number, the set, and the rarity's gem on its corner.
      const footInk = inkOf(TCARD_FOOT.color, readsPointer, "the foot's ink of the item card");
      if (layout.footNumber && blocks.number) {
        paintTextBlock(ctx, blocks.number, { size: metrics.footSize, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeight }, family, footInk, { x: layout.footNumber.x * k, y: layout.footNumber.y * k }, "left", k);
      }
      if (layout.footSet && blocks.set) {
        paintTextBlock(ctx, blocks.set, { size: metrics.footSize, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeight }, family, footInk, { x: layout.footSet.x * k, y: layout.footSet.y * k }, "left", k);
      }
      if (layout.gem) {
        const side = metrics.gemSide * k;
        ctx.save();
        ctx.translate((layout.gem.x + metrics.gemSide / 2) * k, (layout.gem.y + metrics.gemSide / 2) * k);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = inkOf(TCARD_GEM.background, readsPointer, "the gem's face");
        ctx.fillRect(-side / 2, -side / 2, side, side);
        ctx.lineWidth = metrics.gemBorder * k;
        ctx.strokeStyle = inkOf(borderInk(TCARD_GEM.border), readsPointer, "the gem's border");
        ctx.strokeRect(-side / 2, -side / 2, side, side);
        ctx.restore();
      }

      // The foil over the face, in the canvas's own composite operation standing for the rule's mix-blend-mode,
      // at the rule's own opacity (0.8 while the pointer is on the card, as data-active says). The gz-foil
      // drift of its background-position is what a static face canvas cannot carry; the shorthand is the rule's own.
      if (foilWords && foilLayers) {
        ctx.save();
        drawRoundedRect(ctx, 0, 0, width * k, tall * k, metrics.radius * k);
        ctx.clip();
        ctx.globalCompositeOperation = foilWords.blend as GlobalCompositeOperation;
        ctx.globalAlpha = active ? TCARD_FOIL_ACTIVE : foilWords.opacity;
        for (const layer of foilLayers) {
          if (!layer.gradient || !layer.size || !layer.at) continue;
          const imageW = ((layer.size[0].percent !== 0 ? layer.size[0].percent : 0) / 100) * width + layer.size[0].px;
          const imageH = ((layer.size[1].percent !== 0 ? layer.size[1].percent : 0) / 100) * tall + layer.size[1].px;
          const atX = ((width - imageW) * layer.at[0].percent) / 100 + layer.at[0].px;
          const atY = ((tall - imageH) * layer.at[1].percent) / 100 + layer.at[1].px;
          paintBackground(ctx, foilWords.background, readsPointer, { x: atX * k, y: atY * k, w: imageW * k, h: imageH * k }, k);
        }
        ctx.restore();
      }
      // The glare over everything, in the canvas's own overlay, while the pointer is on the card — its own
      // 0.5 of white carrying the rule's strength (the rule's fade of opacity is a DOM transition, not carried).
      if (active && glareLayers) {
        ctx.save();
        drawRoundedRect(ctx, 0, 0, width * k, tall * k, metrics.radius * k);
        ctx.clip();
        ctx.globalCompositeOperation = TCARD_GLARE.blend as GlobalCompositeOperation;
        paintBackground(ctx, TCARD_GLARE.background, readsPointer, { x: 0, y: 0, w: width * k, h: tall * k }, k);
        ctx.restore();
      }
    },
    [width, layout, blocks, metrics, readsPointer, glass, isUnowned, unownedGlassFace, frontBackground, frontShadow, frontBorder, spec, tokens, family, foilWords, foilLayers, glareLayers, active],
  );

  // ---- the back's paint: the primary slab, the dotted art, the round mark

  const paintBack = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      const tall = layout.height;
      const backLook = glass ? TCARD_BACK_GLASS : TCARD_BACK;
      ctx.save();
      drawRoundedRect(ctx, 0, 0, width * k, tall * k, metrics.radius * k);
      ctx.clip();
      paintBackground(ctx, backLook.background, readsPointer, { x: 0, y: 0, w: width * k, h: tall * k }, k);
      ctx.restore();
      const line = metrics.border * k;
      ctx.lineWidth = line;
      ctx.strokeStyle = inkOf(borderInk(backLook.border), readsPointer, "the border of the back of the item card");
      drawRoundedRect(ctx, line / 2, line / 2, width * k - line, tall * k - line, (metrics.radius - metrics.border / 2) * k);
      ctx.stroke();
      // The dotted art, inset 3cqw of the face, its border of primary text, on its radius of 4cqw.
      const inset = metrics.backInset;
      const artBox: SpatialBox = { x: inset, y: inset, width: width - 2 * inset, height: tall - 2 * inset };
      paintBackground(ctx, TCARD_BACK_ART.background, readsPointer, { x: artBox.x * k, y: artBox.y * k, w: artBox.width * k, h: artBox.height * k }, k);
      const artLine = metrics.artBorder * k;
      ctx.lineWidth = artLine;
      ctx.strokeStyle = inkOf(borderInk(TCARD_BACK_ART.border), readsPointer, "the back art's border");
      drawRoundedRect(ctx, (artBox.x + metrics.artBorder / 2) * k, (artBox.y + metrics.artBorder / 2) * k, (artBox.width - metrics.artBorder) * k, (artBox.height - metrics.artBorder) * k, (metrics.backArtRadius - metrics.artBorder / 2) * k);
      ctx.stroke();
      // The round mark, centred in the art: its drop of outline (0 2cqw 0), its radial, its border.
      const side = metrics.markSide;
      const centreX = (artBox.x + artBox.width / 2) * k;
      const centreY = (artBox.y + artBox.height / 2) * k;
      const markDrops = cssOuterShadows(TCARD_BACK_MARK.boxShadow, readsPointer);
      if (!markDrops) throw new Error(`Goozz Spatial: the back mark's drop cannot be read`);
      const drop = markDrops.find((one) => one.blur === 0);
      if (drop) {
        ctx.beginPath();
        ctx.arc(centreX + drop.x * k, centreY + drop.y * k, (side / 2) * k, 0, Math.PI * 2);
        ctx.fillStyle = colorWithAlpha(drop.color, drop.alpha);
        ctx.fill();
      }
      ctx.save();
      ctx.beginPath();
      ctx.arc(centreX, centreY, (side / 2) * k, 0, Math.PI * 2);
      ctx.clip();
      paintBackground(ctx, TCARD_BACK_MARK.background, readsPointer, { x: (centreX - side / 2) * k, y: (centreY - side / 2) * k, w: side * k, h: side * k }, k);
      ctx.restore();
      ctx.beginPath();
      ctx.arc(centreX, centreY, (side / 2 - metrics.border / 2) * k, 0, Math.PI * 2);
      ctx.lineWidth = metrics.border * k;
      ctx.strokeStyle = inkOf(borderInk(TCARD_BACK_MARK.border), readsPointer, "the back mark's border");
      ctx.stroke();
    },
    [width, layout.height, metrics, readsPointer, glass],
  );

  const size: [number, number] = [width * unit, layout.height * unit];
  const castWords = glass ? (selected ? TCARD_SELECTED_GLASS.boxShadow : TCARD_FRONT_GLASS.boxShadow) : null;

  return (
    <group ref={outerRef} position={position} rotation={rotation} scale={scale} name={name} userData={{ spatialLabel: name }}>
      <group ref={liftRef}>
        <group ref={tiltRef}>
          {/* The front, hidden halfway through the flip as the rule's visibility hides it. */}
          <group visible={!pastHalf}>
            {castWords && <SpatialCast size={size} radius={metrics.radius} shadow={castOf(castWords, readsPointer)} position={[0, 0, -SPATIAL_PLANE_GAP / 2]} />}
            <SpatialSurface
              size={size}
              tone="surface"
              finish={glass ? "plain" : "none"}
              relief={glass ? "flat" : "raised"}
              depth={glass ? undefined : metrics.drop}
              wall={glass ? undefined : colors.outline}
              band={0}
              border={0}
              radius={metrics.radius}
              fillAlpha={unownedGlassFace ? tokens.glass.fillAlpha : glass ? faceAlpha ?? tokens.glass.board : undefined}
              animate={false}
              opacity={disabled ? TCARD.disabledAlpha : undefined}
              handlers={faceHandlers}
              focus={control.focus}
              paint={paintFront}
            >
              {/* The art: the app's own icon at 70% by 82% of the window, or an image cropped to it — an
                 unowned card's art in the rule's brightness(0) and its 30% of itself, in the one filter the
                 canvas takes (an icon has no filter of its own, and shows undimmed; nothing is invented). */}
              {card.artImage != null ? (
                <ArtImage layout={layout} metrics={metrics} owned={owned} src={card.artImage} />
              ) : (
                owned && card.icon != null && <ArtIcon layout={layout} metrics={metrics} icon={card.icon} />
              )}
              {owned && layout.elementIcon && element?.icon != null && <ElementIcon box={layout.elementIcon} side={metrics.elementIcon} icon={element.icon} />}
            </SpatialSurface>
          </group>
          {/* The back, standing turned round as the 2D back face is, hidden while the front shows. */}
          <group rotation={[0, Math.PI, 0]} visible={pastHalf}>
            {glass && <SpatialCast size={size} radius={metrics.radius} shadow={castOf(TCARD_BACK_GLASS.boxShadow, readsPointer)} position={[0, 0, -SPATIAL_PLANE_GAP / 2]} />}
            <SpatialSurface
              size={size}
              tone="surface"
              finish={glass ? "plain" : "none"}
              relief={glass ? "flat" : "raised"}
              depth={glass ? undefined : metrics.drop}
              wall={glass ? undefined : colors.outline}
              band={0}
              border={0}
              radius={metrics.radius}
              fillAlpha={glass ? tokens.glass.tint : undefined}
              animate={false}
              opacity={disabled ? TCARD.disabledAlpha : undefined}
              handlers={faceHandlers}
              focus={control.focus}
              paint={paintBack}
            />
          </group>
        </group>
      </group>
    </group>
  );
}

/** The art's icon: the app's own <svg> at 70% of the window across and 82% down, centred, as the rule's place-items centre puts it. */
function ArtIcon({ layout, metrics, icon }: { layout: CardLayout; metrics: CardMetrics; icon: React.ReactNode }) {
  const frame = useSpatialFrame();
  if (!frame) return null;
  const side = Math.min(layout.art.width * metrics.artIconW, layout.art.height * metrics.artIconH);
  return (
    <group position={frame.place({ x: layout.art.x + (layout.art.width - side) / 2, y: layout.art.y + (layout.art.height - side) / 2, width: side, height: side })}>
      <SpatialIcon icon={icon} size={side} />
    </group>
  );
}

/** The art's image: the whole window, cropped as object-fit: cover crops it, on its 2.4cqw of radius. */
function ArtImage({ layout, metrics, owned, src }: { layout: CardLayout; metrics: CardMetrics; owned: boolean; src: string }) {
  const frame = useSpatialFrame();
  if (!frame) return null;
  const width = layout.art.width - 2 * metrics.artBorder;
  const height = layout.art.height - 2 * metrics.artBorder;
  return (
    <group position={frame.place({ x: layout.art.x + metrics.artBorder, y: layout.art.y + metrics.artBorder, width, height })}>
      {/* The unowned silhouette: the rule's filter brightness(0) and its opacity 0.3, in the one filter the
         canvas takes (the rule carries them as two declarations of the same piece). */}
      <SpatialImage src={src} fit="cover" radius={metrics.imgRadius} size={{ width, height }} filter={!owned ? "brightness(0) opacity(0.3)" : undefined} />
    </group>
  );
}

/** The element's own icon, 4cqw of the card, at the chip's left. */
function ElementIcon({ box, side, icon }: { box: SpatialBox; side: number; icon: React.ReactNode }) {
  const frame = useSpatialFrame();
  if (!frame) return null;
  return (
    <group position={frame.place({ x: box.x, y: box.y + (box.height - side) / 2, width: side, height: side })}>
      <SpatialIcon icon={icon} size={side} />
    </group>
  );
}

/* ------------------------------------------------------------------ the mirror */

/**
 * One collectible card, the .gz-tcard of the kit with real depth. Press it to select it — or, with flipOnClick,
 * to turn it over; press it on the mirror and Enter does the same. A card that takes no press and no key is
 * the picture the 2D role="img" makes of it.
 */
function SpatialItemCard({
  id,
  card,
  size = "md",
  flipped: flippedProp,
  defaultFlipped = false,
  onFlippedChange,
  flipOnClick = false,
  tilt = true,
  owned = true,
  selected,
  disabled,
  onSelect,
  elements = DEFAULT_ELEMENTS,
  rarities,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}: SpatialItemCardProps) {
  const controlId = id ?? `spatial-item-card-${React.useId()}`;
  const parentMaterial = React.useContext(SpatialMaterialContext);
  const inherited = material ?? parentMaterial;
  const width = typeof size === "number" ? size : TCARD_SIZES[size];
  const element = card.element ? elements[card.element] : undefined;
  const rarityLabelText = rarityLabel(card.rarity, rarities);
  const [innerFlipped, setInnerFlipped] = React.useState(defaultFlipped);
  const flipped = flippedProp ?? innerFlipped;
  const interactive = !!onSelect || flipOnClick;
  const plain = card.label ?? card.name;
  const a11y = cardLabel(plain, rarityLabelText, flipped, owned);
  const { registerMirror, unregisterMirror } = useOptionalSpatialContext() ?? {};

  const setFlip = (next: boolean) => {
    if (flippedProp === undefined) setInnerFlipped(next);
    onFlippedChange?.(next);
  };
  const activate = () => {
    if (disabled) return;
    if (flipOnClick) setFlip(!flipped);
    else onSelect?.(card);
  };

  const shared = { name: controlId, card, width, flipped, owned, selected: Boolean(selected), disabled: Boolean(disabled), tilt, element, rarities, material, position, rotation, scale };

  // A card that takes no press and no key is the picture the 2D role="img" makes of it, on the mirror under
  // its own name; one that presses is the button below.
  React.useEffect(() => {
    if (interactive || !registerMirror || !unregisterMirror) return;
    registerMirror({ id: controlId, kind: "image", label: a11y });
    return () => unregisterMirror(controlId);
  }, [interactive, controlId, a11y, registerMirror, unregisterMirror]);

  if (interactive) {
    return (
      <SpatialMaterialContext.Provider value={inherited}>
        <PressableCard {...shared} label={a11y} onPress={activate} />
      </SpatialMaterialContext.Provider>
    );
  }
  return (
    <SpatialMaterialContext.Provider value={inherited}>
      <CardMesh {...shared} control={{ handlers: {}, focus: false, hovered: false }} />
    </SpatialMaterialContext.Provider>
  );
}

/** The pressed-able half: the 2D card's button on the mirror, its press and its focus wired to the mesh. */
function PressableCard({
  label,
  onPress,
  ...mesh
}: Omit<React.ComponentProps<typeof CardMesh>, "control"> & { label: string; onPress: () => void }) {
  const options: UseSpatialControlOptions = {
    id: mesh.name,
    label,
    disabled: mesh.disabled,
    role: "toggle",
    checked: mesh.selected,
    onPress,
  };
  const { state, pointerHandlers } = useSpatialControl(options);
  return <CardMesh {...mesh} control={{ handlers: pointerHandlers, focus: state.focused, hovered: state.phase === "hovered" }} />;
}

export { SpatialItemCard };
```

npm: `import { SpatialItemCard } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { SpatialCardAbility, SpatialCardData } from "@0xtrou/goozz-ui/spatial"`
