var e=`// The store behind GameShellMenu: every GameShell owns one. A menu that shows its "⋯" button counts as a host; a
// GameShellMenu in a nested shell hands its entries to the nearest ancestor that hosts one, so a game inside a player
// has one menu, not two. DOM- and React-free so the merging rules can be tested in Node.

/** One group of a menu: its heading (for a merged group), its content, and where it sorts. */
export type MenuEntry<Content = unknown> = { title?: Content; content: Content; order: number };

/** What the open sheet needs from the host menu. */
export type MenuSheetState<Title = unknown> = { open: boolean; onOpenChange: (open: boolean) => void; title?: Title; id: string };

export type MenuRegistry<Content = unknown> = {
  /** How many menus in this shell show their button (0 or 1 in practice). */
  hosts: number;
  entries: Map<string, MenuEntry<Content>>;
  sheet: MenuSheetState<Content> | null;
  /** Bumped on every change: a useSyncExternalStore snapshot. */
  version: number;
  subscribe: (listener: () => void) => () => void;
  /** Put (or, with null, remove) a group. Removing one that is not there changes nothing. */
  set: (id: string, entry: MenuEntry<Content> | null) => void;
  setSheet: (sheet: MenuSheetState<Content> | null) => void;
  host: (delta: 1 | -1) => void;
};

/** The id a host menu files its own entries under; merged groups use any other id. */
export const OWN_ENTRY = "own";

export function createMenuRegistry<Content = unknown>(): MenuRegistry<Content> {
  const listeners = new Set<() => void>();
  const changed = () => {
    reg.version++;
    listeners.forEach((l) => l());
  };
  const reg: MenuRegistry<Content> = {
    hosts: 0,
    entries: new Map(),
    sheet: null,
    version: 0,
    subscribe(listener) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    set(id, entry) {
      if (entry) reg.entries.set(id, entry);
      else if (!reg.entries.delete(id)) return;
      changed();
    },
    setSheet(sheet) {
      reg.sheet = sheet;
      changed();
    },
    host(delta) {
      reg.hosts = Math.max(0, reg.hosts + delta);
      changed();
    },
  };
  return reg;
}

/** The index of the nearest registry (ancestors listed nearest first) whose shell shows a menu, or -1. */
export function menuHostIndex(ancestors: readonly Pick<MenuRegistry, "hosts">[]): number {
  return ancestors.findIndex((r) => r.hosts > 0);
}

/** A menu's groups in the order they are shown: by \`order\`, and at equal order merged groups before the host's own. */
export function sortMenuEntries<Content>(entries: Map<string, MenuEntry<Content>>): [string, MenuEntry<Content>][] {
  return [...entries.entries()].sort(
    ([a, x], [b, y]) => x.order - y.order || (a === OWN_ENTRY ? 1 : 0) - (b === OWN_ENTRY ? 1 : 0),
  );
}
`;export{e as default};