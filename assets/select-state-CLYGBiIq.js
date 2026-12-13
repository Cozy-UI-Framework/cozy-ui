var e=`// The arithmetic of the kit's select (src/components/ui/select.tsx, on Radix): when its board opens and closes,
// the lengths of its trigger that are numbers of the rule, not of a token, and the value its options make. Pure
// state, as menu-state.ts: SpatialSelect reads it, and the tests hold it against the 2D component and the rule.
// The board itself is the dropdown menu's (the 2D select content is .gz-menu--select, and .gz-menu--select is
// .gz-menu), so the board's lengths, its typeahead and the matching of a query are menu-state.ts's, and the rows
// are the row parts the menu package exports.
// Dependency-free: the PR workflow runs the tests without node_modules.

/** The lengths of .gz-select and its list that are numbers of the rule, not of a token. */
export const SELECT = {
  /** .gz-select svg: 18px square — the kit's chevron, turned while the board is open. */
  chevronSize: 18,
  /** .gz-select svg: rotate 90deg at rest (the glyph points right, the rule turns it down), -90deg when open. */
  chevronRestDeg: 90,
  chevronOpenDeg: -90,
  /** .gz-select box-shadow: 0 4px 0 var(--gz-surface-wall) — how far the raised block stands off the surface. */
  restDrop: 4,
  /** .gz-select:hover: translate 0 -1px — the hover lifts the block 1px more. */
  hoverRise: 1,
  /** .gz-select[data-state="open"]: translate 0 3px on a wall of 1px (box-shadow 0 1px 0 var(--gz-surface-wall)) — the open block is pressed in. */
  openDrop: 1,
  /** .gz-select:disabled: opacity 0.55 (state.ts DISABLED.control, the share every disabled control keeps). */
  disabledOpacity: 0.55,
  /** .gz-menu--select: min-width max(var(--radix-select-trigger-width), 180px) — the board is never narrower than 180px. */
  listMinWidth: 180,
} as const;

export type SelectState = { open: boolean };

/** A closed board. */
export const SELECT_CLOSED: SelectState = { open: false };

/** What happens to a select, as the 2D one is told by its trigger and its options (Radix Select). */
export type SelectEvent =
  /** The trigger was pressed: a closed board opens, an open one closes. */
  | { type: "trigger" }
  /**
   * An option was chosen. A single select closes after its choice, as the 2D one does (Radix Select closes the
   * listbox on select); a multiple one stays open, so more than one option can be marked.
   */
  | { type: "commit"; multiple: boolean };

/**
 * Where a select stands after what happened to it:
 * - The trigger toggles it, as the 2D trigger's click does.
 * - A choice closes a single select and leaves a multiple one open.
 * - Escape and a press outside are the floating layer's, from the rule (LAYER_RULE.menu, dismissible).
 * What changes nothing returns the state it was given.
 */
export function reduceSelectOpen(state: SelectState, event: SelectEvent): SelectState {
  switch (event.type) {
    case "trigger":
      return { open: !state.open };
    case "commit":
      return event.multiple ? state : SELECT_CLOSED;
  }
}

/**
 * The value of a multiple select after an option was marked (\`marked\`, as the row reports its toggle) or
 * unmarked: marked joins the set, unmarked leaves it, each in the order they were marked. A single select takes
 * the option's own value, again even when it was the chosen one — the 2D select cannot be unpicked by choosing
 * it a second time, its check stays.
 */
export function selectToggledValue(current: readonly string[], picked: string, marked: boolean): readonly string[] {
  if (marked) return current.includes(picked) ? current : [...current, picked];
  return current.filter((one) => one !== picked);
}

/** One option of a select, as the trigger reads it: what it stands for and what it says. */
export type SelectOptionRow = { value: string; label: string };

/**
 * What the trigger says while the board is closed (.gz-select > span): the label of the chosen option — the
 * labels joined with ", " of a multiple one's set, in the order they were marked — or the placeholder while
 * nothing is chosen (.gz-select[data-placeholder]). An option whose label is gone leaves the placeholder.
 */
export function selectValueLabel(rows: readonly SelectOptionRow[], value: string | readonly string[] | undefined, placeholder?: string): string {
  if (value === undefined) return placeholder ?? "";
  const labelOf = (picked: string) => rows.find((row) => row.value === picked)?.label;
  if (typeof value === "string") return labelOf(value) ?? placeholder ?? "";
  const labels = value
    .map((picked) => labelOf(picked))
    .filter((label): label is string => label !== undefined);
  // An empty set has nothing chosen: the trigger says the placeholder, as it does for a single one.
  return labels.length ? labels.join(", ") : (placeholder ?? "");
}
`;export{e as default};