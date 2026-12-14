// The "Made with Goozz" game layer as pure data: what a visitor has collected, which achievements that unlocks and the
// rank it earns. Dependency-free (tests/made-progress.test.mjs loads it without node_modules). The page keeps the state
// in localStorage on this device only: no account, no network, nothing is sent anywhere.

export const STORAGE_KEY = "gz-made-with-goozz";

export type MadeState = {
  /** Inventory entry ids the visitor flipped or opened. */
  collected: string[];
  /** Quest step ids the visitor ticked. */
  steps: string[];
  /** The launch video was loaded (the click-to-load poster was pressed). */
  video: boolean;
  /** Achievement id -> epoch ms it unlocked. */
  unlocked: Record<string, number>;
  /** The reward chest has been opened once on its own. */
  chestSeen: boolean;
};

export const emptyState = (): MadeState => ({ collected: [], steps: [], video: false, unlocked: {}, chestSeen: false });

/** What the rules may look at. `groups` maps an inventory category to the ids it holds. */
export type Context = { total: number; stepIds: readonly string[]; groups: Record<string, readonly string[]> };

export type AchievementRule = {
  id: string;
  name: string;
  description: string;
  points: number;
  rarity: "common" | "uncommon" | "rare" | "epic" | "legendary";
  test: (s: MadeState, c: Context) => boolean;
  /** Progress towards it, for the locked state. */
  progress: (s: MadeState, c: Context) => { current: number; target: number };
};

const has = (s: MadeState, ids: readonly string[]) => ids.filter((id) => s.collected.includes(id)).length;
const group = (key: string, name: string, description: string, points: number, rarity: AchievementRule["rarity"]): AchievementRule => ({
  id: `all-${key}`, name, description, points, rarity,
  test: (s, c) => (c.groups[key]?.length ?? 0) > 0 && has(s, c.groups[key]) === c.groups[key].length,
  progress: (s, c) => ({ current: has(s, c.groups[key] ?? []), target: c.groups[key]?.length ?? 0 }),
});

export const ACHIEVEMENT_RULES: AchievementRule[] = [
  { id: "first-find", name: "First find", description: "Collect your first card.", points: 10, rarity: "common",
    test: (s) => s.collected.length >= 1, progress: (s) => ({ current: Math.min(1, s.collected.length), target: 1 }) },
  { id: "explorer", name: "Explorer", description: "Collect 5 cards.", points: 20, rarity: "common",
    test: (s) => s.collected.length >= 5, progress: (s) => ({ current: Math.min(5, s.collected.length), target: 5 }) },
  { id: "collector", name: "Collector", description: "Collect half of the collection.", points: 40, rarity: "uncommon",
    test: (s, c) => s.collected.length >= Math.ceil(c.total / 2), progress: (s, c) => ({ current: Math.min(Math.ceil(c.total / 2), s.collected.length), target: Math.ceil(c.total / 2) }) },
  group("games", "Game night", "Collect every playable game and demo.", 30, "uncommon"),
  group("spatial", "Depth perception", "Collect every 3D, VR and AR find.", 30, "rare"),
  group("style", "Style hunter", "Collect every palette, material, font, icon and sound find.", 30, "rare"),
  group("agents", "Agent friend", "Collect every find made for AI agents.", 30, "rare"),
  { id: "film-buff", name: "Film buff", description: "Load the launch video.", points: 15, rarity: "common",
    test: (s) => s.video, progress: (s) => ({ current: s.video ? 1 : 0, target: 1 }) },
  { id: "quest-started", name: "Apprentice", description: "Tick your first step of the getting-started quest.", points: 10, rarity: "common",
    test: (s) => s.steps.length >= 1, progress: (s) => ({ current: Math.min(1, s.steps.length), target: 1 }) },
  { id: "quest-complete", name: "Builder", description: "Finish the getting-started quest.", points: 50, rarity: "epic",
    test: (s, c) => c.stepIds.length > 0 && c.stepIds.every((id) => s.steps.includes(id)),
    progress: (s, c) => ({ current: c.stepIds.filter((id) => s.steps.includes(id)).length, target: c.stepIds.length }) },
  { id: "completionist", name: "Full set", description: "Collect every card. A chest is waiting.", points: 100, rarity: "legendary",
    test: (s, c) => c.total > 0 && s.collected.length >= c.total, progress: (s, c) => ({ current: Math.min(c.total, s.collected.length), target: c.total }) },
];

export const isComplete = (s: MadeState, c: Context) => c.total > 0 && s.collected.length >= c.total;

/** Adds the achievements the state now earns. Returns the new state and the ids that just unlocked, in rule order. */
export function evaluate(state: MadeState, ctx: Context, now = Date.now()): { state: MadeState; newly: string[] } {
  const newly: string[] = [];
  const unlocked = { ...state.unlocked };
  for (const r of ACHIEVEMENT_RULES) {
    if (unlocked[r.id] === undefined && r.test(state, ctx)) { unlocked[r.id] = now; newly.push(r.id); }
  }
  return newly.length ? { state: { ...state, unlocked }, newly } : { state, newly };
}

export const collect = (s: MadeState, id: string): MadeState => (s.collected.includes(id) ? s : { ...s, collected: [...s.collected, id] });
export const toggleStep = (s: MadeState, id: string): MadeState => ({ ...s, steps: s.steps.includes(id) ? s.steps.filter((x) => x !== id) : [...s.steps, id] });

export const points = (s: MadeState) => ACHIEVEMENT_RULES.reduce((n, r) => n + (s.unlocked[r.id] !== undefined ? r.points : 0), 0);

/** The rank for a share of the collection (0 to 1). */
export const RANKS = [
  { min: 0, name: "Visitor" },
  { min: 0.01, name: "Wanderer" },
  { min: 0.25, name: "Explorer" },
  { min: 0.5, name: "Collector" },
  { min: 0.75, name: "Curator" },
  { min: 1, name: "Goozz Master" },
] as const;
export const rankFor = (ratio: number) => [...RANKS].reverse().find((r) => ratio >= r.min)!.name;

/** Reads saved state. Anything unknown or malformed is dropped, so a stale or hand-edited value never breaks the page. */
export function parseState(raw: string | null, valid: { items: readonly string[]; steps: readonly string[] }): MadeState {
  if (!raw) return emptyState();
  try {
    const o = JSON.parse(raw) as Partial<MadeState>;
    const ids = new Set(ACHIEVEMENT_RULES.map((r) => r.id));
    const unlocked: Record<string, number> = {};
    for (const [k, v] of Object.entries(o.unlocked ?? {})) if (ids.has(k) && typeof v === "number" && Number.isFinite(v)) unlocked[k] = v;
    return {
      collected: Array.isArray(o.collected) ? [...new Set(o.collected.filter((x) => valid.items.includes(x)))] : [],
      steps: Array.isArray(o.steps) ? [...new Set(o.steps.filter((x) => valid.steps.includes(x)))] : [],
      video: o.video === true,
      unlocked,
      chestSeen: o.chestSeen === true,
    };
  } catch { return emptyState(); }
}
export const serializeState = (s: MadeState) => JSON.stringify(s);
