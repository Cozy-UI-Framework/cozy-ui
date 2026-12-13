var e=`// The arithmetic of the kit's collectible card (.gz-tcard in components.css, its Liquid Glass half in glass.css,
// drawn in 2D by src/components/ui/item-card.tsx on the shared pieces of game-core.tsx): the sizes the 2D \`size\`
// prop stands for, the 5/7 shape, and every length of the front face — which the rule writes in cqw, hundredths
// of the card's own width — held once as the rule's own words and resolved against the container width by
// cardMetrics; the layout of the front's five rows (head, art, type, body, foot) and the pieces of each; the
// flip's and the tilt's own durations and turns; the foil's and the glare's words, whose mix-blend-mode the
// face's one canvas carries with its own composite operations; and what the card says of itself. Dependency-free:
// pnpm test.
import { cssPx, withContainer, type CssRead } from "./css";
import type { LayoutBox } from "./layout";

/** The sizes of the 2D \`size\` prop ("sm" 160px, "md" 240px, "lg" 320px, or a width in px). */
export const TCARD_SIZES = { sm: 160, md: 240, lg: 320 } as const;
export type CardSizeName = keyof typeof TCARD_SIZES;

/** The numbers of .gz-tcard that are not lengths of the rule: the shape, the states, the motion. */
export const TCARD = {
  /** aspect-ratio: 5 / 7 — the height is the width times this. */
  aspect: 7 / 5,
  /** .gz-tcard__inner: transition transform 520ms var(--gz-motion-ease-bounce) — the flip, and the tilt's way home. */
  flipDuration: 520,
  /** .gz-tcard[data-active] .gz-tcard__inner: transition transform 90ms linear — the tilt following the pointer. */
  tiltDuration: 90,
  /** The 2D onMove: (0.5 - y) * 14deg of rotateX, (x - 0.5) * 18deg of rotateY. */
  tiltX: 14,
  tiltY: 18,
  /** .gz-tcard[role="button"]:hover:not([data-disabled]) — translate: 0 -4px. */
  hoverLift: 4,
  /** .gz-tcard[data-selected] — translate: 0 -8px. */
  selectedLift: 8,
  /** .gz-tcard[data-disabled] — opacity: 0.55 (the rule's filter: grayscale(0.6) is not carried). */
  disabledAlpha: 0.55,
} as const;

/** What the front's five rows and their pieces are laid out with, in design px: cardMetrics' answer. */
export type CardMetrics = {
  /** The card's width, the 100cqw the lengths are shares of. */
  width: number;
  /** The kit's own line for the small texts whose rules say no line of their own. */
  line: number;
  /** .gz-tcard__front: padding 3.4cqw, gap 2cqw, radius 6cqw, border 1.6cqw, and the solid drop its own and
     the back's box-shadows throw (0 3cqw 0 var(--gz-outline)). */
  pad: number;
  gap: number;
  radius: number;
  border: number;
  drop: number;
  /** .gz-tcard__head: padding 1.4cqw 2.8cqw, radius 3.4cqw, border 0.9cqw, gap 2cqw. */
  headPadY: number;
  headPadX: number;
  headRadius: number;
  headBorder: number;
  headGap: number;
  /** .gz-tcard__name: 6.8cqw on a 1.15 line. .gz-tcard__stat: 7cqw, its small 3.8cqw, 1cqw before it. */
  nameSize: number;
  nameLine: number;
  statSize: number;
  statLabelSize: number;
  statGap: number;
  /** .gz-tcard__art: radius 3.6cqw, border 1.2cqw, aspect 4/3; the icon fills 70% of it across and 82% down,
     an image fills the window cropped, on its 2.4cqw of radius. */
  artRadius: number;
  artBorder: number;
  artIconW: number;
  artIconH: number;
  imgRadius: number;
  /** .gz-tcard__badge: right 2cqw top 2cqw, padding 0.6cqw 2.4cqw, border 0.8cqw, at 3.8cqw. */
  badgeRight: number;
  badgeTop: number;
  badgePadY: number;
  badgePadX: number;
  badgeBorder: number;
  badgeSize: number;
  /** .gz-tcard__type: padding 0.8cqw 2.6cqw, at 4cqw, 2cqw between its halves. */
  typePadY: number;
  typePadX: number;
  typeSize: number;
  typeGap: number;
  /** .gz-tcard__element: padding 0.2cqw 2cqw, border 0.6cqw, at 3.6cqw, 1cqw before its label, its icon 4cqw. */
  elementPadY: number;
  elementPadX: number;
  elementBorder: number;
  elementSize: number;
  elementGap: number;
  elementIcon: number;
  /** .gz-tcard__body: padding 2.6cqw 3cqw, radius 3.4cqw, border 0.9cqw, gap 2cqw, at 4.2cqw on a 1.32 line. */
  bodyPadY: number;
  bodyPadX: number;
  bodyRadius: number;
  bodyBorder: number;
  bodyGap: number;
  bodySize: number;
  bodyLine: number;
  /** .gz-tcard__ability: 0.6cqw between its head and its text; the head's halves 1.6cqw apart. */
  abilityGap: number;
  abilityHeadGap: number;
  /** .gz-tcard__ability + .gz-tcard__ability: 1.6cqw of padding and a 0.6cqw rule above. */
  sepPad: number;
  sepBorder: number;
  /** .gz-tcard__cost: 6cqw round, 1.4cqw of side padding, border 0.7cqw, at 3.8cqw. */
  costSide: number;
  costPadX: number;
  costBorder: number;
  costSize: number;
  /** .gz-tcard__ability-name: 5cqw. .gz-tcard__ability-value: 6.2cqw. */
  abilityNameSize: number;
  abilityValueSize: number;
  /** .gz-tcard__flavor: 1.4cqw of padding and a 0.6cqw rule above, at 3.7cqw. */
  flavorPad: number;
  flavorBorder: number;
  flavorSize: number;
  /** .gz-tcard__foot: 1.4cqw of side padding, 2cqw between its halves, at 3.3cqw; the gem 3.4cqw, border 0.6cqw. */
  footPadX: number;
  footGap: number;
  footSize: number;
  gemSide: number;
  gemBorder: number;
  /** .gz-tcard__back-art: inset 3cqw and radius 4cqw; .gz-tcard__back-mark: 34cqw round. */
  backInset: number;
  backArtRadius: number;
  markSide: number;
};

/**
 * Every length of the front face, resolved at \`width\` design px (one cqw is a hundredth of it). Throws naming
 * the word it cannot read, as the painters do: nothing is guessed.
 */
export function cardMetrics(width: number, read: CssRead, line: number): CardMetrics {
  const r = withContainer(read, width);
  const at = (words: string): number => {
    const value = cssPx(words, r);
    if (value === null) throw new Error(\`Goozz Spatial: "\${words}" cannot be read as a length of the item card\`);
    return value;
  };
  return {
    width,
    line,
    pad: at("3.4cqw"),
    gap: at("2cqw"),
    radius: at("6cqw"),
    border: at("1.6cqw"),
    drop: at("3cqw"),
    /** .gz-tcard__back-art: inset 3cqw, radius 4cqw; .gz-tcard__back-mark: 34cqw round — each read off its own word. */
    backInset: at(TCARD_BACK_ART.inset),
    backArtRadius: at(TCARD_BACK_ART.radius),
    markSide: at(TCARD_BACK_MARK.side),
    headPadY: at("1.4cqw"),
    headPadX: at("2.8cqw"),
    headRadius: at("3.4cqw"),
    headBorder: at("0.9cqw"),
    headGap: at("2cqw"),
    nameSize: at("6.8cqw"),
    nameLine: 1.15,
    statSize: at("7cqw"),
    statLabelSize: at("3.8cqw"),
    statGap: at("1cqw"),
    artRadius: at("3.6cqw"),
    artBorder: at("1.2cqw"),
    artIconW: 0.7,
    artIconH: 0.82,
    imgRadius: at("2.4cqw"),
    badgeRight: at("2cqw"),
    badgeTop: at("2cqw"),
    badgePadY: at("0.6cqw"),
    badgePadX: at("2.4cqw"),
    badgeBorder: at("0.8cqw"),
    badgeSize: at("3.8cqw"),
    typePadY: at("0.8cqw"),
    typePadX: at("2.6cqw"),
    typeSize: at("4cqw"),
    typeGap: at("2cqw"),
    elementPadY: at("0.2cqw"),
    elementPadX: at("2cqw"),
    elementBorder: at("0.6cqw"),
    elementSize: at("3.6cqw"),
    elementGap: at("1cqw"),
    elementIcon: at("4cqw"),
    bodyPadY: at("2.6cqw"),
    bodyPadX: at("3cqw"),
    bodyRadius: at("3.4cqw"),
    bodyBorder: at("0.9cqw"),
    bodyGap: at("2cqw"),
    bodySize: at("4.2cqw"),
    bodyLine: 1.32,
    abilityGap: at("0.6cqw"),
    abilityHeadGap: at("1.6cqw"),
    sepPad: at("1.6cqw"),
    sepBorder: at("0.6cqw"),
    costSide: at("6cqw"),
    costPadX: at("1.4cqw"),
    costBorder: at("0.7cqw"),
    costSize: at("3.8cqw"),
    abilityNameSize: at("5cqw"),
    abilityValueSize: at("6.2cqw"),
    flavorPad: at("1.4cqw"),
    flavorBorder: at("0.6cqw"),
    flavorSize: at("3.7cqw"),
    footPadX: at("1.4cqw"),
    footGap: at("2cqw"),
    footSize: at("3.3cqw"),
    gemSide: at("3.4cqw"),
    gemBorder: at("0.6cqw"),
  };
}

/* ------------------------------------------------------------------ the words the faces paint with */

/** The rule sets --frame on its own element; --element falls back on the reward when the card carries none. */
export const TCARD_FRAME = "color-mix(in srgb, var(--element) 55%, var(--gz-surface-top))" as const;
export const TCARD_ELEMENT_FALLBACK = "var(--gz-reward)" as const;

/** .gz-tcard__front, as its rule paints it in plastic: the light in the top-left corner over the element's frame. */
export const TCARD_FRONT = {
  border: "1.6cqw solid var(--gz-outline)",
  background:
    "radial-gradient(120% 60% at 20% 0%, rgb(255 255 255 / 0.55), transparent 60%), linear-gradient(160deg, var(--frame), color-mix(in srgb, var(--element) 75%, var(--gz-outline)) 140%)",
  boxShadow:
    "inset 0 0 0 1.2cqw color-mix(in srgb, var(--rarity, transparent) 85%, transparent), 0 3cqw 0 var(--gz-outline), 0 8cqw 10cqw -4cqw var(--gz-contact)",
} as const;

/** .gz-tcard[data-selected] .gz-tcard__front: the rarity ring again, the reward ring round it, the same drop. */
export const TCARD_SELECTED = {
  boxShadow:
    "inset 0 0 0 1.2cqw var(--rarity, transparent), 0 0 0 1.6cqw var(--gz-reward), 0 3cqw 0 var(--gz-outline), 0 8cqw 10cqw -4cqw var(--gz-contact)",
} as const;

/** .gz-tcard[data-unowned] .gz-tcard__front: the sunken silhouette (its dashed border-style is not carried). */
export const TCARD_UNOWNED = {
  background: "var(--gz-surface-sunken)",
  boxShadow: "none",
  /** .gz-tcard[data-unowned] .gz-tcard__head, .gz-tcard[data-unowned] .gz-tcard__type. */
  ink: "var(--gz-text-muted)",
} as const;

/** The panels of the front in plastic: the head, the art window, the type pill, the body. */
export const TCARD_HEAD = {
  border: "0.9cqw solid var(--gz-outline)",
  background: "linear-gradient(180deg, var(--gz-surface-top), var(--gz-surface))",
  boxShadow: "0 1cqw 0 color-mix(in srgb, var(--gz-outline) 70%, transparent)",
} as const;
export const TCARD_STAT_LABEL = { color: "var(--gz-text-muted)" } as const;

export const TCARD_ART = {
  border: "1.2cqw solid var(--gz-outline)",
  background: "radial-gradient(circle at 50% 42%, rgb(255 255 255 / 0.85), color-mix(in srgb, var(--element) 30%, var(--gz-surface-top)) 70%)",
  boxShadow: "inset 0 -1.6cqw 0 color-mix(in srgb, var(--element) 25%, transparent)",
} as const;

export const TCARD_BADGE = {
  border: "0.8cqw solid var(--gz-outline)",
  background: "var(--gz-reward)",
  color: "var(--gz-reward-text)",
} as const;

export const TCARD_TYPE = {
  background: "color-mix(in srgb, var(--gz-surface-top) 82%, transparent)",
  color: "var(--gz-text)",
} as const;
export const TCARD_ELEMENT = {
  border: "0.6cqw solid var(--gz-outline)",
  background: "color-mix(in srgb, var(--element) 30%, var(--gz-surface-top))",
} as const;

export const TCARD_BODY = {
  border: "0.9cqw solid var(--gz-outline)",
  background: "var(--gz-surface)",
} as const;
/** .gz-tcard__body--empty. */
export const TCARD_BODY_EMPTY = {
  background: "color-mix(in srgb, var(--gz-surface) 70%, transparent)",
} as const;
/** .gz-tcard__ability + .gz-tcard__ability, and .gz-tcard__flavor: the rule above each. */
export const TCARD_SEP = {
  border: "0.6cqw dashed color-mix(in srgb, var(--gz-outline) 30%, transparent)",
} as const;
export const TCARD_COST = {
  border: "0.7cqw solid var(--gz-outline)",
  background: "color-mix(in srgb, var(--element) 35%, var(--gz-surface-top))",
} as const;
export const TCARD_MUTED = { color: "var(--gz-text-muted)" } as const;
/** .gz-tcard__foot: the ink pulled toward the element. */
export const TCARD_FOOT = {
  color: "color-mix(in srgb, var(--gz-text) 85%, var(--element))",
} as const;
export const TCARD_GEM = {
  border: "0.6cqw solid var(--gz-outline)",
  background: "var(--rarity, var(--gz-surface))",
} as const;

/** The foil, as each of its two finishes paints it: the rule's own gradient, where it stands, how large it is,
   the blend the face's one canvas carries with its own composite operation, and the animation the rule plays.
   The gz-foil drift of the background-position is what a static face canvas cannot carry; the shorthand is kept
   here and named, never dropped in silence. */
export const TCARD_FOIL = {
  holo: {
    background:
      "linear-gradient(115deg, transparent 18%, rgb(255 90 200 / 0.55) 32%, rgb(90 220 255 / 0.55) 44%, rgb(255 236 90 / 0.55) 56%, rgb(140 255 160 / 0.5) 66%, transparent 80%)",
    position: "var(--mx, 30%) var(--my, 30%)",
    size: "260% 260%",
    blend: "color-dodge",
    opacity: 0.35,
    animation: "gz-foil 6s ease-in-out infinite alternate",
  },
  shimmer: {
    background: "linear-gradient(105deg, transparent 38%, rgb(255 255 255 / 0.7) 50%, transparent 62%)",
    position: "var(--mx, 0%) 0",
    size: "300% 100%",
    blend: "soft-light",
    opacity: 0.6,
    animation: "gz-foil 5s ease-in-out infinite alternate",
  },
} as const;
/** .gz-tcard[data-active] .gz-tcard__foil. */
export const TCARD_FOIL_ACTIVE = 0.8;

/** .gz-tcard__glare: the light round the pointer, over the face in the canvas's own overlay. */
export const TCARD_GLARE = {
  background: "radial-gradient(circle at var(--mx, 50%) var(--my, 50%), rgb(255 255 255 / 0.5), transparent 46%)",
  blend: "overlay",
  transition: "opacity var(--gz-motion-base) ease-out",
} as const;

/** .gz-tcard__back, .gz-tcard__back-art and .gz-tcard__back-mark, as the rule paints them in plastic. */
export const TCARD_BACK = {
  border: "1.6cqw solid var(--gz-outline)",
  background: "var(--gz-primary)",
  boxShadow: "0 3cqw 0 var(--gz-outline)",
} as const;
export const TCARD_BACK_ART = {
  inset: "3cqw",
  radius: "4cqw",
  border: "1cqw solid color-mix(in srgb, var(--gz-primary-text) 55%, transparent)",
  background:
    "radial-gradient(circle, color-mix(in srgb, var(--gz-primary-text) 22%, transparent) 1.2cqw, transparent 1.4cqw) 0 0 / 8cqw 8cqw, linear-gradient(160deg, color-mix(in srgb, var(--gz-primary) 80%, #fff), var(--gz-primary-wall))",
} as const;
export const TCARD_BACK_MARK = {
  side: "34cqw",
  border: "1.6cqw solid var(--gz-outline)",
  background: "radial-gradient(circle at 35% 30%, #fff 0 12%, var(--gz-reward) 40%, color-mix(in srgb, var(--gz-reward) 70%, var(--gz-outline)) 100%)",
  boxShadow: "0 2cqw 0 var(--gz-outline)",
} as const;

/* ------------------------------------------------------------------ Liquid Glass */

/** .gz-tcard__front under Liquid Glass: the sheen over the element's wash at half, over the surface at 62%. */
export const TCARD_FRONT_GLASS = {
  border: "color-mix(in srgb, var(--rarity, var(--gz-outline)) 55%, transparent)",
  background:
    "var(--gz-glass-sheen), linear-gradient(160deg, color-mix(in srgb, var(--element) 42%, transparent), color-mix(in srgb, var(--element) 22%, transparent)), color-mix(in srgb, var(--gz-surface) 62%, transparent)",
  boxShadow: "var(--gz-glass-rim), inset 0 0 0 1.2cqw color-mix(in srgb, var(--rarity, transparent) 45%, transparent), 0 6cqw 12cqw -5cqw rgb(0 0 0 / 0.35)",
} as const;

/** .gz-tcard__head, .gz-tcard__body and .gz-tcard__type under Liquid Glass: the frost the rule gives them. */
export const TCARD_PANEL_GLASS = {
  border: "color-mix(in srgb, var(--gz-outline) 22%, transparent)",
  background: "var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent)",
  boxShadow: "var(--gz-glass-rim)",
} as const;

/** .gz-tcard__art under Liquid Glass. */
export const TCARD_ART_GLASS = {
  border: "color-mix(in srgb, var(--gz-outline) 30%, transparent)",
  boxShadow: "var(--gz-glass-rim), inset 0 -1.6cqw 0 color-mix(in srgb, var(--element) 20%, transparent)",
} as const;

/** .gz-tcard__element, .gz-tcard__cost and .gz-tcard__badge under Liquid Glass. */
export const TCARD_CHIP_GLASS = {
  border: "color-mix(in srgb, var(--gz-outline) 35%, transparent)",
  boxShadow: "var(--gz-glass-rim)",
} as const;

/** .gz-tcard__back under Liquid Glass. */
export const TCARD_BACK_GLASS = {
  border: "color-mix(in srgb, var(--gz-outline) 35%, transparent)",
  background: "var(--gz-glass-sheen), color-mix(in srgb, var(--gz-primary) var(--gz-glass-tint), transparent)",
  boxShadow: "var(--gz-glass-rim), 0 6cqw 12cqw -5cqw rgb(0 0 0 / 0.35)",
} as const;

/** .gz-tcard[data-unowned] .gz-tcard__front under Liquid Glass. */
export const TCARD_UNOWNED_GLASS = {
  border: "color-mix(in srgb, var(--gz-outline) 40%, transparent)",
  background: "var(--gz-glass-fill)",
  boxShadow: "var(--gz-glass-rim)",
} as const;

/** .gz-tcard[data-selected] .gz-tcard__front under Liquid Glass. */
export const TCARD_SELECTED_GLASS = {
  boxShadow: "var(--gz-glass-rim), 0 0 0 1.6cqw color-mix(in srgb, var(--gz-reward) 70%, transparent), 0 6cqw 12cqw -5cqw rgb(0 0 0 / 0.35)",
} as const;

/* ------------------------------------------------------------------ the front's five rows */

/** What of the 2D CardData the front reads, everything already read as strings (the React nodes are DOM). */
export type CardSpec = {
  name: string;
  /** The top-right stat, owned cards only. */
  stat: { label: string | null; value: string } | null;
  /** The corner badge over the art, owned cards only. */
  badge: string | null;
  /** The type line under the art: owned, or the 2D "Not collected yet". */
  typeText: string;
  /** The element chip at the type line's right, owned cards only. */
  element: { label: string; icon: boolean } | null;
  abilities: { cost: string | null; name: string; value: string | null; text: string | null }[];
  flavor: string | null;
  /** The card carries neither abilities nor flavour: the body keeps its empty half-clear face. */
  bodyEmpty: boolean;
  foot: { number: string | null; gem: boolean; set: string | null };
  owned: boolean;
};

/** Measures one line the way the front draws it, in design px; a width wraps the line there. */
export type CardMeasure = (text: string, style: { size: number; lineHeight: number }, maxWidth?: number) => { width: number; height: number };

/** One ability of the body, laid out: the cost chip, the name and the value of its head line, its text below. */
export type CardAbilityRow = {
  cost: LayoutBox | null;
  name: LayoutBox;
  value: LayoutBox | null;
  text: LayoutBox | null;
  /** Where the rule above it stands (the second ability and on), and how tall the whole row stands. */
  sep: LayoutBox | null;
  height: number;
};

/** The front face, laid out: the five rows of its grid, the pieces of each, and what the body had no room for. */
export type CardLayout = {
  /** How tall the card stands: the width times the 5/7 shape. */
  height: number;
  head: LayoutBox;
  name: LayoutBox;
  stat: LayoutBox | null;
  statLabel: LayoutBox | null;
  art: LayoutBox;
  badge: LayoutBox | null;
  type: LayoutBox;
  typeText: LayoutBox;
  element: LayoutBox | null;
  elementIcon: LayoutBox | null;
  elementLabel: LayoutBox | null;
  body: LayoutBox;
  rows: CardAbilityRow[];
  flavor: LayoutBox | null;
  flavorSep: LayoutBox | null;
  foot: LayoutBox;
  footNumber: LayoutBox | null;
  gem: LayoutBox | null;
  footSet: LayoutBox | null;
  /** How many ability or flavour rows ran past the body's bottom (the rule's overflow: hidden). */
  clipped: number;
};

/**
 * Lays the front face of a card \`width\` design px wide out: the five rows of the rule's own grid (head, art,
 * type, body, foot, 2cqw apart, inside 3.4cqw of padding), the art at its 4/3, the body taking the room that is
 * left — the rows that run past it are counted, as the rule's overflow hides them. The name runs to the stat;
 * the stat's label sits on the value's line, its bottom at the value's bottom (the rule's baseline, which a
 * canvas line box has no exact half of).
 */
export function layoutCard(width: number, spec: CardSpec, m: CardMetrics, measure: CardMeasure): CardLayout {
  const height = width * TCARD.aspect;
  const inner = Math.max(0, width - 2 * m.pad);
  const nameBlock = measure(spec.name, { size: m.nameSize, lineHeight: m.nameLine });
  const statBlock = spec.stat ? measure(spec.stat.value, { size: m.statSize, lineHeight: m.line }) : null;
  const statLabelBlock = spec.stat?.label ? measure(spec.stat.label, { size: m.statLabelSize, lineHeight: m.line }) : null;
  const headInnerH = Math.max(nameBlock.height, statBlock?.height ?? 0);
  const headHeight = headInnerH + 2 * m.headPadY;
  const head: LayoutBox = { x: m.pad, y: m.pad, width: inner, height: headHeight };
  const headRoom = inner - 2 * m.headPadX;
  const statWidth = statBlock ? (statLabelBlock?.width ?? 0) + (statLabelBlock ? m.statGap : 0) + statBlock.width : 0;
  const name: LayoutBox = { x: m.pad + m.headPadX, y: m.pad + m.headPadY, width: Math.max(0, headRoom - statWidth - m.headGap), height: nameBlock.height };
  const stat: LayoutBox | null = statBlock ? { x: m.pad + inner - m.headPadX - statBlock.width, y: m.pad + m.headPadY + (headInnerH - statBlock.height) / 2, width: statBlock.width, height: statBlock.height } : null;
  const statLabel: LayoutBox | null = stat && statLabelBlock ? { x: stat.x - m.statGap - statLabelBlock.width, y: stat.y + stat.height - statLabelBlock.height, width: statLabelBlock.width, height: statLabelBlock.height } : null;

  const artW = inner;
  const art: LayoutBox = { x: m.pad, y: head.y + headHeight + m.gap, width: artW, height: artW * 0.75 };
  const badgeText = spec.badge ? measure(spec.badge, { size: m.badgeSize, lineHeight: m.line }) : null;
  const badge: LayoutBox | null = badgeText
    ? {
        x: art.x + art.width - m.badgeRight - (badgeText.width + 2 * m.badgePadX),
        y: art.y + m.badgeTop,
        width: badgeText.width + 2 * m.badgePadX,
        height: badgeText.height + 2 * m.badgePadY,
      }
    : null;

  const typeTextBlock = measure(spec.typeText, { size: m.typeSize, lineHeight: m.line });
  const elementText = spec.element ? measure(spec.element.label, { size: m.elementSize, lineHeight: m.line }) : null;
  const elementIconWide = spec.element?.icon === true;
  const elementW = elementText ? 2 * m.elementPadX + elementText.width + (elementIconWide ? m.elementIcon + m.elementGap : 0) : 0;
  const typeInnerH = Math.max(typeTextBlock.height, elementText?.height ?? 0);
  const typeHeight = typeInnerH + 2 * m.typePadY;
  const type: LayoutBox = { x: m.pad, y: art.y + art.height + m.gap, width: inner, height: typeHeight };
  const typeText: LayoutBox = { x: m.pad + m.typePadX, y: type.y + (typeHeight - typeTextBlock.height) / 2, width: typeTextBlock.width, height: typeTextBlock.height };
  const element: LayoutBox | null = elementText ? { x: m.pad + inner - m.elementPadX - elementW, y: type.y + (typeHeight - (elementText.height + 2 * m.elementPadY)) / 2, width: elementW, height: elementText.height + 2 * m.elementPadY } : null;
  const elementIcon: LayoutBox | null = element && elementText && elementIconWide ? { x: element.x + m.elementPadX, y: element.y + (element.height - m.elementIcon) / 2, width: m.elementIcon, height: m.elementIcon } : null;
  const elementLabel: LayoutBox | null = element && elementText ? { x: element.x + m.elementPadX + (elementIconWide ? m.elementIcon + m.elementGap : 0), y: element.y + (element.height - elementText.height) / 2, width: elementText.width, height: elementText.height } : null;

  const numberBlock = spec.foot.number ? measure(spec.foot.number, { size: m.footSize, lineHeight: m.line }) : null;
  const setBlock = spec.foot.set ? measure(spec.foot.set, { size: m.footSize, lineHeight: m.line }, Math.max(0, inner - 2 * m.footPadX - (numberBlock?.width ?? 0) - m.gemSide - 2 * m.footGap)) : null;
  const footHeight = Math.max(numberBlock?.height ?? 0, setBlock?.height ?? 0, m.gemSide);
  const foot: LayoutBox = { x: m.pad, y: height - m.pad - footHeight, width: inner, height: footHeight };
  const footNumber: LayoutBox | null = numberBlock ? { x: m.pad + m.footPadX, y: foot.y + (footHeight - numberBlock.height) / 2, width: numberBlock.width, height: numberBlock.height } : null;
  const gem: LayoutBox | null = spec.foot.gem ? { x: m.pad + m.footPadX + (numberBlock?.width ?? 0) + m.footGap, y: foot.y + (footHeight - m.gemSide) / 2, width: m.gemSide, height: m.gemSide } : null;
  const footSet: LayoutBox | null = setBlock ? { x: m.pad + inner - m.footPadX - setBlock.width, y: foot.y + (footHeight - setBlock.height) / 2, width: setBlock.width, height: setBlock.height } : null;

  const bodyTop = type.y + typeHeight + m.gap;
  const body: LayoutBox = { x: m.pad, y: bodyTop, width: inner, height: Math.max(0, foot.y - m.gap - bodyTop) };
  const bodyInnerW = Math.max(0, body.width - 2 * m.bodyPadX);
  const bottom = body.y + body.height - m.bodyPadY;

  const rows: CardAbilityRow[] = [];
  let y = body.y + m.bodyPadY;
  let clipped = 0;
  spec.abilities.forEach((ability, i) => {
    const costW = ability.cost ? Math.max(m.costSide, measure(ability.cost, { size: m.costSize, lineHeight: m.line }).width + 2 * m.costPadX) : 0;
    const nameBlockA = measure(ability.name, { size: m.abilityNameSize, lineHeight: m.line }, Math.max(0, bodyInnerW - costW - (ability.value ? m.abilityHeadGap : 0)));
    const valueBlock = ability.value ? measure(ability.value, { size: m.abilityValueSize, lineHeight: m.line }) : null;
    const headH = Math.max(m.costSide, nameBlockA.height, valueBlock?.height ?? 0);
    const textBlock = ability.text ? measure(ability.text, { size: m.bodySize, lineHeight: m.bodyLine }, bodyInnerW) : null;
    const height = headH + (textBlock ? m.abilityGap + textBlock.height : 0);
    const sep = i > 0 ? { x: body.x + m.bodyPadX, y, width: bodyInnerW, height: m.sepBorder + m.sepPad } : null;
    const top = y + (sep ? m.sepBorder + m.sepPad : 0);
    const row: CardAbilityRow = {
      cost: ability.cost ? { x: body.x + m.bodyPadX, y: top, width: costW, height: m.costSide } : null,
      name: { x: body.x + m.bodyPadX + (costW ? costW + m.abilityHeadGap : 0), y: top + (headH - nameBlockA.height) / 2, width: nameBlockA.width, height: nameBlockA.height },
      value: valueBlock ? { x: body.x + body.width - m.bodyPadX - valueBlock.width, y: top + (headH - valueBlock.height) / 2, width: valueBlock.width, height: valueBlock.height } : null,
      text: textBlock ? { x: body.x + m.bodyPadX, y: top + headH + m.abilityGap, width: bodyInnerW, height: textBlock.height } : null,
      sep,
      height: height + (sep ? m.sepBorder + m.sepPad : 0),
    };
    if (top + height > bottom) clipped++;
    rows.push(row);
    y = top + height;
  });
  let flavor: LayoutBox | null = null;
  let flavorSep: LayoutBox | null = null;
  if (spec.flavor != null) {
    const textBlock = measure(spec.flavor, { size: m.flavorSize, lineHeight: m.line }, bodyInnerW);
    if (rows.length > 0) y += m.bodyGap;
    flavorSep = { x: body.x + m.bodyPadX, y, width: bodyInnerW, height: m.sepBorder + m.flavorPad };
    const top = y + m.sepBorder + m.flavorPad;
    flavor = { x: body.x + m.bodyPadX, y: top, width: bodyInnerW, height: textBlock.height };
    if (top + textBlock.height > bottom) clipped++;
    y = top + textBlock.height;
  }

  return {
    height,
    head,
    name,
    stat,
    statLabel,
    art,
    badge,
    type,
    typeText,
    element,
    elementIcon,
    elementLabel,
    body,
    rows,
    flavor,
    flavorSep,
    foot,
    footNumber,
    gem,
    footSet,
    clipped,
  };
}

/* ------------------------------------------------------------------ what the card says */

/**
 * What the 2D card says of itself, as its aria-label is written: the name and its rarity — ", back" while the
 * back shows — or, uncollected, what the 2D one says of that instead.
 */
export function cardLabel(plain: string, rarityLabelText: string | undefined, flipped: boolean, owned: boolean): string {
  if (!owned) return "Card not collected yet";
  return \`\${plain}\${rarityLabelText ? \`, \${rarityLabelText}\` : ""}\${flipped ? ", back" : ""}\`;
}

/** The 2D card's own foil default: holo for an epic or a legendary, shimmer for a rare, none otherwise. */
export function foilOf(rarity: string | undefined, owned: boolean, asked?: "holo" | "shimmer" | "none"): "holo" | "shimmer" | "none" {
  if (!owned) return "none";
  return asked ?? (rarity === "epic" || rarity === "legendary" ? "holo" : rarity === "rare" ? "shimmer" : "none");
}

/**
 * Where the tilt puts the card, as the 2D onMove aims it: the pointer at \`x\`, \`y\` shares of the face turns it
 * (0.5 - y) * 14deg about x and (x - 0.5) * 18deg about y, in degrees.
 */
export function tiltOf(x: number, y: number): { rx: number; ry: number } {
  return { rx: (0.5 - y) * TCARD.tiltX, ry: (x - 0.5) * TCARD.tiltY };
}

/** Which face the card shows at \`flipDeg\`: the 2D rule hides the one it is not looking at halfway through (at 260ms of the 520ms). */
export function showsBack(flipDeg: number): boolean {
  return flipDeg >= 90;
}
`;export{e as default};