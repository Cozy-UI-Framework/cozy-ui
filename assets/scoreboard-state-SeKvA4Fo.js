var e=`// The rule words and arithmetic of the scoreboard and the combo counter (.gz-scoreboard* in components.css 405-428,
// .gz-combo* 400-402; drawn in 2D by src/components/ui/scoreboard.tsx and combo-counter.tsx). Dependency-free: the
// tests run without node_modules. bumpScale and counterScale are the moment arithmetic (moment-state.ts).

/** .gz-scoreboard__name: font-size 1.1em, uppercase; the score: 1.5em, min-width 3.2em, gap 0.15em. */
export const SCOREBOARD = { nameEm: 1.1, scoreEm: 1.5, scoreMinEm: 3.2, scoreGapEm: 0.15 } as const;

/** The 2D name tone of each side by default: primary for home, info for away (.gz-scoreboard__name[data-tone]). */
export const SCOREBOARD_TONE = { home: "primary", away: "info" } as const;

/** .gz-combo__badge: font-size 1.1em of the parent, which is the root size. */
export const COMBO_BADGE = { em: 1.1 } as const;

/** The default tone of the combo badge: primary from 3 up, secondary below (the 2D default). */
export function comboTone(count: number): "primary" | "secondary" {
  return count >= 3 ? "primary" : "secondary";
}

/**
 * The scale that draws a badge (whose own font is \`badgeFontPx\`) at the font the combo's rule gives it: 1.1em of the
 * root size, \`rootPx\`. The badge keeps its own padding; only its size follows the rule.
 */
export function comboFontScale(rootPx: number, badgeFontPx: number): number {
  return (COMBO_BADGE.em * rootPx) / badgeFontPx;
}

/** The width of a score, in design px: its natural width, at least \`minEm\` of its own font. */
export function scoreWidth(natural: number, fontPx: number, minEm: number = SCOREBOARD.scoreMinEm): number {
  return Math.max(natural, minEm * fontPx);
}
`;export{e as default};