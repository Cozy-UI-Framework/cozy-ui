// The visitor's saved progress (localStorage on this device only: no account, nothing is sent anywhere), as a React
// context. The first render, on the server and on the client, is the empty state, so every page hydrates cleanly.
import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Compass, Gem, Gamepad2, InventoryBag, Map as MapIcon, Palette, Play, QuestScroll, RewardStar, Sparkles, Trophy, type GoozzIcon } from "@goozz-ui/icons";
import { achievementToast } from "@/components/ui/achievements";
import { ACHIEVEMENT_RULES, collect, emptyState, evaluate, isComplete, parseState, points, rankFor, serializeState, STORAGE_KEY, toggleStep, tryLook, type Context, type MadeState } from "./data/progress";
import { groupsOf, type PlayItem } from "./data/inventory";
import { QUEST_STEPS } from "./data/howto";
import { MATERIALS, PALETTES } from "./theme";

const RewardReveal = lazy(() => import("@/components/ui/reward-reveal").then((m) => ({ default: m.RewardReveal })));

export const ACHIEVEMENT_ICONS: Record<string, GoozzIcon> = {
  "first-find": Compass, explorer: MapIcon, collector: InventoryBag, "all-games": Gamepad2, "all-apps": InventoryBag, "all-films": Play,
  "all-materials": Sparkles, "all-palettes": Palette, "film-buff": Play, "quest-started": QuestScroll, "quest-complete": Gem, completionist: Trophy,
};

type ProgressApi = {
  state: MadeState;
  ctx: Context;
  total: number;
  ratio: number;
  rank: string;
  points: number;
  maxPoints: number;
  complete: boolean;
  ready: boolean;
  /** Polite status text for a screen reader. */
  said: string;
  /** Mark an item opened (collected). */
  open: (id: string, notify?: (message: string) => void) => void;
  step: (id: string) => void;
  video: () => void;
  look: (kind: "material" | "palette", id: string) => void;
  reset: () => void;
  openChest: () => void;
};

const Ctx = createContext<ProgressApi | null>(null);
export const useProgress = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error("useProgress needs <ProgressProvider>");
  return v;
};

export function ProgressProvider({ items, children }: { items: readonly PlayItem[]; children: ReactNode }) {
  const ctx: Context = useMemo(() => ({
    total: items.length, stepIds: QUEST_STEPS.map((s) => s.id), groups: groupsOf(items),
    materials: MATERIALS.map((m) => m.id), palettes: PALETTES.filter((p) => p.id !== "auto").map((p) => p.id),
  }), [items]);
  const valid = useMemo(() => ({
    items: items.map((e) => e.id), steps: QUEST_STEPS.map((s) => s.id),
    looks: [...ctx.materials.map((m) => `material:${m}`), ...ctx.palettes.map((p) => `palette:${p}`)],
  }), [items, ctx]);
  const [state, setState] = useState<MadeState>(emptyState);
  const [ready, setReady] = useState(false);
  const [said, setSaid] = useState("");
  const [chest, setChest] = useState(false);
  const ref = useRef(state);
  ref.current = state;

  useEffect(() => {
    let loaded = emptyState();
    try { loaded = parseState(localStorage.getItem(STORAGE_KEY), valid); } catch { /* private mode: play without saving */ }
    const quiet = evaluate(loaded, ctx);   // a returning visitor's earned achievements unlock without a toast
    ref.current = quiet.state;
    setState(quiet.state);
    setReady(true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const save = (s: MadeState) => { try { localStorage.setItem(STORAGE_KEY, serializeState(s)); } catch { /* not saved */ } };
  const commit = useCallback((next: MadeState, announce?: string, notify?: (message: string) => void) => {
    const { state: after, newly } = evaluate(next, ctx);
    let final = after;
    const showChest = isComplete(after, ctx) && !after.chestSeen;
    if (showChest) final = { ...after, chestSeen: true };
    ref.current = final;
    setState(final);
    save(final);
    if (announce) setSaid(announce);
    if (notify && newly.length) {
      notify(ACHIEVEMENT_RULES.filter((r) => newly.includes(r.id)).map((r) => r.name).join(" · "));
    } else for (const id of newly) {
      const rule = ACHIEVEMENT_RULES.find((r) => r.id === id)!;
      const Icon = ACHIEVEMENT_ICONS[id] ?? RewardStar;
      achievementToast({ id, name: rule.name, description: rule.description, points: rule.points, rarity: rule.rarity, icon: <Icon size={28} aria-hidden /> });
    }
    if (showChest) setChest(true);
  }, [ctx]);

  const api: ProgressApi = useMemo(() => {
    const maxPoints = ACHIEVEMENT_RULES.reduce((n, r) => n + r.points, 0);
    const ratio = ctx.total ? state.collected.length / ctx.total : 0;
    return {
      state, ctx, total: ctx.total, ratio, rank: rankFor(ratio), points: points(state), maxPoints, complete: isComplete(state, ctx), ready, said,
      open: (id, notify) => {
        const cur = ref.current;
        if (cur.collected.includes(id) || !valid.items.includes(id)) return;
        commit(collect(cur, id), `${items.find((i) => i.id === id)?.title ?? id} collected. ${cur.collected.length + 1} of ${ctx.total}.`, notify);
      },
      step: (id) => commit(toggleStep(ref.current, id)),
      video: () => { if (!ref.current.video) commit({ ...ref.current, video: true }); },
      look: (kind, id) => { if (id !== "auto") commit(tryLook(ref.current, kind, id)); },
      reset: () => { const e = emptyState(); ref.current = e; setState(e); setSaid("Progress reset."); try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ } },
      openChest: () => setChest(true),
    };
  }, [state, ctx, ready, said, commit, valid, items]);

  return (
    <Ctx.Provider value={api}>
      {children}
      <p className="gz-sr-only" role="status" aria-live="polite">{said}</p>
      {chest && (
        <Suspense fallback={null}>
          <RewardReveal
            open variant="chest" title="Everything collected!" subtitle="You opened every item in the store. Now go build something."
            rewards={[
              { id: "badge", name: "Full set badge", rarity: "legendary", icon: <Trophy size={40} aria-hidden /> },
              { id: "rank", name: "Rank: Goozz Master", rarity: "epic", icon: <RewardStar size={40} aria-hidden /> },
              { id: "points", name: `${api.points} points`, amount: 1, rarity: "rare", icon: <Gem size={40} aria-hidden /> },
            ]}
            onClaim={() => setChest(false)} onOpenChange={(o) => { if (!o) setChest(false); }} showCloseButton
          />
        </Suspense>
      )}
    </Ctx.Provider>
  );
}

