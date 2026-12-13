# Leaderboard

A ranking with a podium for the top three, rows for the rest, rank changes, and the current player highlighted. When the player's row is out of view (or not in the list at all) it is pinned to the bottom. Period tabs, skeleton rows while loading and a load more button are built in.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/leaderboard/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/leaderboard`

### Usage

```tsx
import { Leaderboard, type LeaderboardEntry } from "@/components/ui/leaderboard"

const entries: LeaderboardEntry[] = [
  { id: "mai", rank: 1, name: "Mai", avatar: <CatFace />, score: 52_400, delta: 2, subtitle: "Level 28" },
  { id: "bao", rank: 2, name: "Uncle Bao", score: 48_900, delta: -1 },
  // ...
]

<Leaderboard
  entries={entries}
  currentPlayerId="me"
  periods={[{ id: "day", label: "Today" }, { id: "week", label: "Week" }, { id: "all", label: "All time" }]}
  period={period}
  onPeriodChange={setPeriod}
  onSelect={(entry) => openProfile(entry.id)}
/>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| entries | `LeaderboardEntry<T>[]` | – | { id, rank, name, avatar?, score, delta?, subtitle?, data? }. You sort and number them; the component orders by `rank`. `delta` is the rank change: 3 is up three, -2 is down two. |
| currentPlayerId | `string` | – | Id of the player. Their row is highlighted with a "You" tag. |
| currentPlayer | `LeaderboardEntry<T>` | – | The player's own entry when they are not in `entries` (e.g. rank 1,284). Always shown pinned. |
| periods / period / defaultPeriod / onPeriodChange | `{ id, label }[] / string / string / (id) => void` | – | Tabs for Today / Week / All time. Controlled or uncontrolled. Load the new data in `onPeriodChange`. |
| formatScore | `(score) => ReactNode` | `12,450` | Turns a score into text, e.g. `(n) => `${n} kg``. |
| loading / skeletonRows | `boolean / number` | `false / 5` | Skeleton rows after the entries (or alone when `entries` is empty). |
| hasMore / onLoadMore | `boolean / () => void` | – | Shows a Load more button under the rows. |
| onSelect | `(entry) => void` | – | Makes rows and podium steps buttons. |
| podium | `boolean` | `true` | Show the top three on a podium. Off: every entry is a row. |
| title | `ReactNode` | – | Header text. |
| maxHeight | `number \| string` | – | Limits the height; the list scrolls inside and the player's row pins to that box. Without it the row pins to the page viewport. |
| labels | `Partial<LeaderboardLabels>` | `English` | board, periods, you, loadMore, empty, row, up, down, same, loading. |

The pinned row appears only while the real row is out of view, and uses an IntersectionObserver (without it the real row is always shown).

Rank changes use an arrow and a number, never colour alone, and have a text label for screen readers.

Reduced motion removes the hover lift and the pin's entrance.

### Example

```tsx
import * as React from "react";
import { Leaderboard, type LeaderboardEntry } from "@/components/ui/leaderboard";
import { makeEntries } from "./leaderboard-data";

const PERIODS = [{ id: "day", label: "Today" }, { id: "week", label: "Week" }, { id: "all", label: "All time" }];
const seed: Record<string, number> = { day: 1, week: 2, all: 3 };
// Week: the player is 12th, below the fold. All time: they are far outside the list.
const meRank: Record<string, number> = { day: 5, week: 12, all: 0 };
const OUTSIDE: LeaderboardEntry = { id: "me", rank: 1284, name: "Sam", score: 3_120, delta: 40, subtitle: "Level 12" };

export default function Demo() {
  const [period, setPeriod] = React.useState("week");
  const [loading, setLoading] = React.useState(false);
  const [count, setCount] = React.useState(14);
  const [picked, setPicked] = React.useState("");

  const change = (id: string) => {
    setPeriod(id); setCount(14); setLoading(true);
    setTimeout(() => setLoading(false), 700);
  };
  const entries = loading ? [] : makeEntries(1, count, seed[period], meRank[period]);

  return (
    <div className="grid w-full gap-3">
      <Leaderboard
        title="Harvest ranking"
        entries={entries}
        currentPlayerId="me"
        currentPlayer={period === "all" ? OUTSIDE : undefined}
        periods={PERIODS}
        period={period}
        onPeriodChange={change}
        loading={loading}
        hasMore={count < 32}
        onLoadMore={() => setCount((c) => c + 6)}
        onSelect={(e) => setPicked(`${e.name}, rank ${e.rank}`)}
        maxHeight={520}
        formatScore={(n) => `${new Intl.NumberFormat("en").format(n)} pts`}
      />
      <p className="text-sm text-[var(--gz-text-muted)]" aria-live="polite">{picked || "Scroll the list: your row stays pinned until it comes into view."}</p>
    </div>
  );
}
```

### Source (components/ui/leaderboard.tsx)

```tsx
import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { GameIcon } from "./game-core";

/* A ranking: a podium for the top three, rows for the rest, the current
   player highlighted and pinned to the bottom when their row is out of view,
   period tabs (Today / Week / All time), skeleton rows while loading and a
   "load more" button. It only draws the ranking. The game (or server) owns
   the scores, sorts them and sets `rank`. */

export type LeaderboardEntry<T = unknown> = {
  /** Stable id; compared with `currentPlayerId`. */
  id: string;
  /** Position, 1 is the best. You sort and number the entries. */
  rank: number;
  name: string;
  /** A React node (SVG, sprite) or an image URL. Without one the first letter of the name is shown. */
  avatar?: React.ReactNode;
  score: number;
  /** Change in rank since last time: 3 means up three places, -2 down two, 0 no change. */
  delta?: number;
  /** Small text under the name, e.g. "Level 12" or a guild. */
  subtitle?: React.ReactNode;
  /** Your own object; passed back in callbacks. */
  data?: T;
};

/** Every built-in string. `{rank}`, `{name}`, `{score}` and `{count}` are replaced. */
export type LeaderboardLabels = {
  /** Accessible name of the ranking. Default "Leaderboard". */
  board: string;
  /** Accessible name of the period tabs. Default "Period". */
  periods: string;
  /** Tag on the current player's row. Default "You". */
  you: string;
  /** Default "Load more". */
  loadMore: string;
  /** Default "Nobody on the board yet." */
  empty: string;
  /** Accessible text of a row. Default "{rank}, {name}, {score}". */
  row: string;
  /** Accessible text of a rank change, up. Default "up {count}". */
  up: string;
  /** Default "down {count}". */
  down: string;
  /** Default "no change". */
  same: string;
  /** Default "Loading". */
  loading: string;
};

const DEFAULT_LABELS: LeaderboardLabels = {
  board: "Leaderboard", periods: "Period", you: "You", loadMore: "Load more", empty: "Nobody on the board yet.", row: "{rank}, {name}, {score}",
  up: "up {count}", down: "down {count}", same: "no change", loading: "Loading",
};
const fill = (text: string, vars: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

type LeaderboardProps<T = unknown> = Omit<React.ComponentProps<"div">, "children" | "onSelect" | "title"> & {
  /** Entries with `rank` set. Order does not matter; they are sorted by rank. */
  entries: LeaderboardEntry<T>[];
  /** The player's id. Their row is highlighted, and pinned to the bottom when it is out of view. */
  currentPlayerId?: string;
  /** The player's own entry, for when they are not in `entries` (e.g. rank 1,284). Shown pinned. */
  currentPlayer?: LeaderboardEntry<T>;
  /** Period tabs, e.g. Today / Week / All time. */
  periods?: { id: string; label: string }[];
  /** The open period. Controlled. */
  period?: string;
  defaultPeriod?: string;
  onPeriodChange?: (id: string) => void;
  /** Turns a score into text. Default: 12,450. */
  formatScore?: (score: number) => React.ReactNode;
  /** Shows skeleton rows (after the entries, if any). */
  loading?: boolean;
  /** Number of skeleton rows. Default 5. */
  skeletonRows?: number;
  /** Shows the load more button. */
  hasMore?: boolean;
  onLoadMore?: () => void;
  /** Makes rows and the podium buttons. Called with the entry that was pressed. */
  onSelect?: (entry: LeaderboardEntry<T>) => void;
  /** Show the top three on a podium. Default true. */
  podium?: boolean;
  /** Header text. */
  title?: React.ReactNode;
  /** Limits the height in px or CSS; the rows then scroll inside, and the player's row pins to that box. */
  maxHeight?: number | string;
  /** Override built-in text for translation. */
  labels?: Partial<LeaderboardLabels>;
};

const defaultScore = (n: number) => new Intl.NumberFormat("en").format(n);

function Delta({ delta, L }: { delta?: number; L: LeaderboardLabels }) {
  if (delta == null) return null;
  const dir = delta > 0 ? "up" : delta < 0 ? "down" : "same";
  const text = dir === "up" ? fill(L.up, { count: delta }) : dir === "down" ? fill(L.down, { count: -delta }) : L.same;
  return (
    <span className="gz-ranks__delta" data-dir={dir} role="img" aria-label={text}>
      <span aria-hidden>{dir === "up" ? "▲" : dir === "down" ? "▼" : "–"}{dir !== "same" ? Math.abs(delta) : ""}</span>
    </span>
  );
}

function Face({ entry }: { entry: LeaderboardEntry<any> }) {
  return <span className="gz-ranks__avatar" aria-hidden>{entry.avatar != null ? <GameIcon icon={entry.avatar} alt="" /> : entry.name.charAt(0).toUpperCase()}</span>;
}

/** A ranking with a podium, rows, a pinned current player, period tabs and load more. */
function Leaderboard<T = unknown>({
  entries, currentPlayerId, currentPlayer, periods, period, defaultPeriod, onPeriodChange, formatScore = defaultScore, loading, skeletonRows = 5, hasMore, onLoadMore, onSelect,
  podium = true, title, maxHeight, labels: labelsProp, className, style, ...props
}: LeaderboardProps<T>) {
  const L = { ...DEFAULT_LABELS, ...labelsProp };
  const [innerPeriod, setInnerPeriod] = React.useState(defaultPeriod ?? periods?.[0]?.id);
  const activePeriod = period ?? innerPeriod;

  const sorted = React.useMemo(() => [...entries].sort((a, b) => a.rank - b.rank), [entries]);
  const top = podium ? sorted.slice(0, 3) : [];
  const rest = podium ? sorted.slice(3) : sorted;
  const me = currentPlayer ?? sorted.find((e) => e.id === currentPlayerId);
  const meId = me?.id ?? currentPlayerId;
  const meInPodium = top.some((e) => e.id === meId);
  const meInRows = rest.some((e) => e.id === meId);

  // The player's row is pinned to the bottom until it scrolls into view.
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [meVisible, setMeVisible] = React.useState(true);
  const [rowEl, setRowEl] = React.useState<HTMLElement | null>(null);
  React.useEffect(() => {
    if (!rowEl || typeof IntersectionObserver === "undefined") { setMeVisible(true); return; }
    const io = new IntersectionObserver(([hit]) => setMeVisible(hit.isIntersecting), { root: maxHeight != null ? scrollRef.current : null, threshold: 0.6 });
    io.observe(rowEl);
    return () => io.disconnect();
  }, [rowEl, maxHeight]);
  const pinned = !!me && !meInPodium && (!meInRows || !meVisible);

  const tabKeys = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!periods || !["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const i = periods.findIndex((p) => p.id === activePeriod);
    const next = e.key === "Home" ? 0 : e.key === "End" ? periods.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + periods.length) % periods.length;
    choose(periods[next].id);
    requestAnimationFrame(() => e.currentTarget.querySelectorAll<HTMLElement>("[role=tab]")[next]?.focus());
  };
  const choose = (id: string) => { if (period === undefined) setInnerPeriod(id); onPeriodChange?.(id); };

  const text = (e: LeaderboardEntry<T>) => fill(L.row, { rank: e.rank, name: e.name, score: String(formatScore(e.score)).replace(/\s+/g, " ") });
  const Tag = onSelect ? "button" : "div";
  const pressProps = (e: LeaderboardEntry<T>) => (onSelect ? { type: "button" as const, onClick: () => onSelect(e) } : {});

  const row = (e: LeaderboardEntry<T>, opts?: { pin?: boolean }) => {
    const mine = e.id === meId;
    return (
      <Tag
        key={opts?.pin ? `pin-${e.id}` : e.id}
        ref={mine && !opts?.pin ? (setRowEl as never) : undefined}
        data-slot="leaderboard-row"
        data-mine={mine || undefined}
        data-pinned={opts?.pin || undefined}
        data-interactive={onSelect ? "" : undefined}
        aria-label={onSelect ? text(e) : undefined}
        className="gz-ranks__row"
        {...pressProps(e)}
      >
        <span className="gz-ranks__rank" aria-hidden={!!onSelect}>{e.rank}</span>
        <Face entry={e} />
        <span className="gz-ranks__who">
          <span className="gz-ranks__name">{e.name}{mine && <span className="gz-ranks__you">{L.you}</span>}</span>
          {e.subtitle != null && <span className="gz-ranks__sub">{e.subtitle}</span>}
        </span>
        <Delta delta={e.delta} L={L} />
        <span className="gz-ranks__score">{formatScore(e.score)}</span>
      </Tag>
    );
  };

  // 2, 1, 3 left to right
  const order = [top[1], top[0], top[2]].filter(Boolean) as LeaderboardEntry<T>[];
  const empty = !loading && sorted.length === 0 && !me;

  return (
    <div data-slot="leaderboard" className={cn("gz-ranks", className)} style={style} {...props}>
      {(title != null || (periods && periods.length > 0)) && (
        <div className="gz-ranks__head">
          {title != null && <div className="gz-ranks__title">{title}</div>}
          {periods && periods.length > 0 && (
            <div className="gz-ranks__tabs" role="tablist" aria-label={L.periods} onKeyDown={tabKeys}>
              {periods.map((p) => (
                <button key={p.id} type="button" role="tab" aria-selected={activePeriod === p.id} tabIndex={activePeriod === p.id ? 0 : -1} className="gz-ranks__tab" onClick={() => choose(p.id)}>
                  {p.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div ref={scrollRef} className="gz-ranks__scroll" data-scroll={maxHeight != null || undefined} style={maxHeight != null ? { maxHeight } : undefined} aria-busy={loading || undefined}>
        {top.length > 0 && (
          <ol className="gz-ranks__podium" aria-label={L.board}>
            {order.map((e) => {
              const mine = e.id === meId;
              return (
                <li key={e.id} className="gz-ranks__spot" data-place={e.rank <= 3 ? e.rank : undefined} data-mine={mine || undefined} value={e.rank}>
                  <Tag className="gz-ranks__step" data-interactive={onSelect ? "" : undefined} aria-label={onSelect ? text(e) : undefined} {...pressProps(e)}>
                    <span className="gz-ranks__crown" aria-hidden>{e.rank}</span>
                    <Face entry={e} />
                    <span className="gz-ranks__name">{e.name}{mine && <span className="gz-ranks__you">{L.you}</span>}</span>
                    {e.subtitle != null && <span className="gz-ranks__sub">{e.subtitle}</span>}
                    <span className="gz-ranks__score">{formatScore(e.score)}</span>
                    <Delta delta={e.delta} L={L} />
                  </Tag>
                </li>
              );
            })}
          </ol>
        )}

        {(rest.length > 0 || loading) && (
          <ol className="gz-ranks__rows" aria-label={top.length ? undefined : L.board} start={rest[0]?.rank}>
            {rest.map((e) => <li key={e.id}>{row(e)}</li>)}
            {loading && Array.from({ length: skeletonRows }, (_, i) => (
              <li key={`sk-${i}`} className="gz-ranks__skeleton" aria-hidden>
                <Skeleton className="gz-ranks__sk-rank" /><Skeleton className="gz-ranks__sk-avatar" /><Skeleton className="gz-ranks__sk-name" /><Skeleton className="gz-ranks__sk-score" />
              </li>
            ))}
          </ol>
        )}
        {loading && <span className="gz-sr-only" role="status">{L.loading}</span>}
        {empty && <div className="gz-ranks__empty" role="status">{L.empty}</div>}

        {hasMore && !loading && (
          <Button variant="secondary" size="sm" className="gz-ranks__more" onClick={onLoadMore}>{L.loadMore}</Button>
        )}

        {pinned && me && <div className="gz-ranks__pin" role="group" aria-label={L.you}>{row(me, { pin: true })}</div>}
      </div>
    </div>
  );
}

export { Leaderboard, DEFAULT_LABELS as DEFAULT_LEADERBOARD_LABELS };
export type { LeaderboardProps };
```

npm: `import { Leaderboard, DEFAULT_LEADERBOARD_LABELS } from "@0xtrou/goozz-ui"` (after `npm install @0xtrou/goozz-ui`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { LeaderboardEntry } from "@0xtrou/goozz-ui"`
