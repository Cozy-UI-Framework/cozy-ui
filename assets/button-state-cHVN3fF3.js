var e=`// The numbers of .gz-button and of its small size (src/styles/components.css, the 2D button; glass.css for the
// capsule), as SpatialButton draws them and as whoever lays buttons out on a board measures them: the item card's
// actions, the gallery viewer's prev and next, the character sheet's actions.
// Dependency-free: the PR workflow runs the tests without node_modules.

/** The 2D Button's two sizes, as the kit's own components use them: the default one is md. */
export type ButtonSize = "md" | "sm";

/** .gz-button, and .gz-button--sm. Lengths in design px. */
export const BUTTON = {
  /** .gz-button: min-width var(--gz-size-touch). */
  minWidth: 44,
  /** .gz-button: border var(--gz-border-thick) solid. A glass capsule has none (glass.css: border-width: 0). */
  border: 3,
  /** The room either side of a label: .gz-button padding 0 var(--gz-space-5); .gz-button--sm padding 0 var(--gz-space-3). */
  padX: { md: 20, sm: 12 },
  /** How tall a button is at least: .gz-button min-height var(--gz-size-control-md); .gz-button--sm var(--gz-size-control-sm). */
  minHeight: { md: 48, sm: 36 },
  /**
   * The room a button keeps under itself, that its wall and contact shadow stay inside the layout: .gz-button
   * margin-bottom calc(var(--gz-depth-lift) + 4px); .gz-button--sm calc(var(--gz-depth-lift-sm) + 3px).
   */
  marginBottom: { md: 7 + 4, sm: 5 + 3 },
  /** How far the block stands on its wall at rest: .gz-button --lift var(--gz-depth-lift); .gz-button--sm var(--gz-depth-lift-sm). */
  lift: { md: 7, sm: 5 },
  /** Hovered, a button stands 2px higher: md var(--gz-depth-lift-hover); sm calc(var(--gz-depth-lift-sm) + 2px). */
  hoverLift: { md: 9, sm: 5 + 2 },
  /** .gz-button::before, the specular glint bar: top 4px, left 10px, height 4px. */
  glint: { top: 4, left: 10, height: 4 },
  /** .gz-button--sm::before: top 3px, left 6px, height 3px (its width is the button's own). */
  glintSm: { top: 3, left: 6, height: 3 },
} as const;

/**
 * How wide a button of \`size\` is for a label \`text\` design px wide, as the 2D one lays out: the label, the room
 * either side of it, and the border where the material draws one (a glass capsule draws none), and never narrower
 * than --gz-size-touch.
 */
export function buttonWidth(text: number, size: ButtonSize, glass: boolean): number {
  return Math.max(BUTTON.minWidth, text + 2 * BUTTON.padX[size] + (glass ? 0 : 2 * BUTTON.border));
}
`;export{e as default};