var e=`// The interactive card's rule words (.gz-card and .gz-card--interactive in components.css, drawn in 2D by the card and its
// hover and press): a card that rises a little under the pointer and sinks when it is pressed. Dependency-free: the numbers the
// rule writes, and what a card's state turns its depth and its height into.

/** .gz-card--interactive:hover: translate 0 -4px, and its shadow stands 2px further down (depth lift + 2px). */
export const CARD_HOVER = { riseY: 4, depthAdd: 2 } as const;

/** .gz-card--interactive:active: translate 0 3px (it sinks), and the press is not animated (motion-instant). */
export const CARD_ACTIVE = { sinkY: 3 } as const;

export type CardPhase = "rest" | "hover" | "pressed";

/** The card's phase from the control's: pressed wins over hovered, as :active does over :hover. */
export function cardPhase(hovered: boolean, pressed: boolean): CardPhase {
  return pressed ? "pressed" : hovered ? "hover" : "rest";
}

/**
 * The card's depth (its wall under the face, in design px) and its height off the board (in design px, + up): at rest the
 * card stands at the rule's own lift; under the pointer it stands CARD_HOVER.depthAdd deeper and rises; pressed it sinks
 * to the press depth and goes down CARD_ACTIVE.sinkY.
 */
export function cardStance(phase: CardPhase, lift: number, press: number): { depth: number; y: number } {
  if (phase === "hover") return { depth: lift + CARD_HOVER.depthAdd, y: CARD_HOVER.riseY };
  if (phase === "pressed") return { depth: press, y: -CARD_ACTIVE.sinkY };
  return { depth: lift, y: 0 };
}
`;export{e as default};