var e=`// The arithmetic of the kit's dropdown menu (src/components/ui/dropdown-menu.tsx, on Radix, drawn by .gz-menu):
// when the board opens and closes, the lengths of its rows, and the typeahead its keyboard plays. Pure state, as
// tooltip-state.ts: SpatialDropdownMenu reads it, and the tests hold it against the 2D component and the rule.
// Dependency-free: the PR workflow runs the tests without node_modules.

/** The lengths of .gz-menu and its rows that are numbers of the rule, not of a token. */
export const MENU = {
  /** .gz-menu__item: min-height 40px — every interactive row stands 40px tall. */
  itemHeight: 40,
  /** .gz-menu__item padding: 0 var(--gz-space-3) 0 34px — where the row's label begins. Its right is the --gz-space-3 of the rule, read from the theme. */
  labelLeft: 34,
  /** .gz-menu__indicator: left 9px, an 18px square, its svg 16px. */
  indicatorAt: 9,
  indicatorSide: 18,
  indicatorGlyph: 16,
  /** .gz-menu__separator: height 2px. Its margins are the --gz-space-1 and --gz-space-2 of the rule, read from the theme. */
  separatorHeight: 2,
  /** .gz-menu__item[data-disabled]: opacity 0.5. */
  disabledOpacity: 0.5,
  /** .gz-menu__item[data-highlighted]: box-shadow 0 3px 0 var(--gz-outline) under, translate 0 -2px up. */
  rowDrop: 3,
  rowRise: 2,
  /** The chevron of a sub-menu row: the kit's 16px glyphs (the 2D kit has no sub-menu rule; its glyph set gives the marker). */
  chevronSize: 16,
} as const;

/** The animations the menu's own rules play, exactly as they write them. */
export const MENU_ANIMATION = {
  /** .gz-menu__indicator svg, as a check is stamped into a marked row. */
  stamp: "gz-stamp var(--gz-motion-base) var(--gz-motion-ease-bounce)",
} as const;

/** The lengths of the menu's search row that are numbers of the rule, not of a token. */
export const MENU_SEARCH = {
  /** .gz-menu__search: height 40px; its glyph 16px (.gz-menu__search svg). */
  fieldHeight: 40,
  glyph: 16,
  /** .gz-menu__search-wrap: border-bottom 2px solid var(--gz-surface-sunken). Its padding and margins are the --gz-space-1 and --gz-space-2 of the rules, read from the theme. */
  wrapBorder: 2,
} as const;

/**
 * The board's own background (.gz-popover, .gz-menu), as its rules write it. The sticky search wrap takes it
 * over (background: inherit), so the rows that scroll under it show nothing past it: the wrap is painted with
 * the slice of this gradient that stands where the wrap stands, in the board's own frame.
 */
export const MENU_BOARD_BACKGROUND = "linear-gradient(180deg, var(--gz-surface-top), var(--gz-surface) 50%, var(--gz-surface-bottom))";

/**
 * The fold the 2D search matches with (src/components/ui/dropdown-menu.tsx): the case gone, the accents gone
 * (É to e), and đ a d. "Café" matches "cafe".
 */
export function foldMenuText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\\u0300-\\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase();
}

/**
 * Whether a row shows for the query, as the 2D search matches: every word of the query (folded) stands in the
 * row's label and its keywords (folded). An empty query matches everything.
 */
export function menuMatches(query: string, label: string, keywords?: readonly string[]): boolean {
  const wanted = foldMenuText(query).trim();
  if (!wanted) return true;
  const hay = foldMenuText([label, ...(keywords ?? [])].join(" "));
  return wanted
    .split(/\\s+/)
    .filter(Boolean)
    .every((word) => hay.includes(word));
}

/**
 * What .gz-menu__item[data-highlighted] paints itself with, as its rule writes it: \`background:
 * var(--gz-shadow-plastic), var(--gz-secondary)\` — the satin dome of the kit over the secondary face the
 * surface already paints. Read by cssGradient, never retyped. Under Liquid Glass the row takes
 * \`--gz-glass-fill-hover\` instead, which the surface paints as its clear hover veil.
 */
export const MENU_PAINT = {
  dome: "var(--gz-shadow-plastic)",
} as const;

export type MenuState = { open: boolean };

/** A closed menu (and a closed sub-menu, which opens and closes the same way). */
export const MENU_CLOSED: MenuState = { open: false };

/** What happens to a menu, as the 2D one is told by its trigger and its rows (Radix DropdownMenu). */
export type MenuEvent =
  /** The trigger was pressed: a closed menu opens, an open one closes. */
  | { type: "trigger" }
  /** A row was chosen (an item, a checkbox item, a radio item — each closes the 2D menu after its own act). */
  | { type: "select" };

/**
 * Where a menu stands after what happened to it:
 * - The trigger toggles it, as the 2D trigger's click does.
 * - Choosing a row closes it (Radix's root onClose, after the row's own handler has run).
 * - Escape, a press outside and Tab are the floating layer's, from the rule (LAYER_RULE.menu, dismissible).
 * What changes nothing returns the state it was given.
 */
export function reduceMenuOpen(state: MenuState, event: MenuEvent): MenuState {
  switch (event.type) {
    case "trigger":
      return { open: !state.open };
    case "select":
      return MENU_CLOSED;
  }
}

/** How long the keyboard may stop typing before the menu forgets what was typed: the 2D menu's own (Radix react-menu clears its search 1000ms after the last key). */
export const MENU_TYPEAHEAD_RESET_MS = 1000;

/**
 * The search the menu types, as the 2D one keeps it (Radix react-menu): every printable key is appended to what
 * stood there, and the board is told to forget it after \`MENU_TYPEAHEAD_RESET_MS\` of silence.
 */
export function menuTypeaheadSearch(search: string, key: string): string {
  return search + key;
}

/**
 * The row a menu's typeahead goes to, as the 2D one finds it (Radix react-menu's getNextMatch): the first label
 * after \`current\` (wrapping round, from it where none is focused) that starts with \`search\`, without case. A
 * search of one letter repeated (the same key typed again and again) searches that letter alone, and steps past
 * the row it is on each time; a longer search may land on the row it is on, and then moves nothing.
 */
export function menuNextMatch(labels: readonly string[], search: string, current: string | null): string | null {
  const repeated = search.length > 1 && Array.from(search).every((letter) => letter === search[0]);
  const wanted = repeated ? search[0] : search;
  const at = current ? labels.indexOf(current) : -1;
  const from = Math.max(at, 0);
  const wrapped = [...labels.slice(from), ...labels.slice(0, from)];
  const candidates = wanted.length === 1 ? wrapped.filter((label) => label !== current) : wrapped;
  const found = candidates.find((label) => label.toLowerCase().startsWith(wanted.toLowerCase())) ?? null;
  return found === current ? null : found;
}
`;export{e as default};