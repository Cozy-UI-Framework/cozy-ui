import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-leaderboard",
  title: "Spatial Leaderboard",
  file: "spatial-leaderboard",
  section: "Game kit",
  order: 100,
  short: "3D Goozz leaderboard: a podium for the top three, rows for the rest, period tabs, rank changes, and load more.",
  card: {
    what: "The kit's ranking in depth: a podium for the first three, rows with each place's rank change and score, and tabs for the period.",
    props: "entries, currentPlayerId, periods, period, onPeriodChange, formatScore, loading, hasMore, onLoadMore, onSelect, podium, title",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz leaderboard: a ranking of the players of a game. The top three stand on a podium, second, first and third from left to right; the rest are rows, each with its rank, its avatar or initial, its name, its subtitle, how its rank has moved and its score. Period tabs switch the ranking; skeleton rows show while it loads; a load-more button fetches the next places. The game or server sorts and numbers the entries; the board only draws them.",
  examples: [{ id: "spatial-leaderboard-demo", description: "Three periods, a podium and rows. Press a place to select it, switch the period, and load more places." }],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialLeaderboard } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialLeaderboard
      entries={entries}
      currentPlayerId="me"
      periods={[{ id: "day", label: "Today" }, { id: "week", label: "Week" }]}
      period={period}
      onPeriodChange={setPeriod}
      onSelect={(e) => inspect(e.id)}
    />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "entries", type: "SpatialLeaderboardEntry[]", default: "required", description: "{ id, rank, name, avatar?, score, delta?, subtitle?, data? }. The avatar is an icon node or an image URL; without one, the first letter of the name." },
    { name: "currentPlayerId", type: "string", default: "", description: "The player's id: their row is marked \"You\"." },
    { name: "periods", type: "{ id, label }[]", default: "", description: "The period tabs, e.g. Today, Week, All time." },
    { name: "period / defaultPeriod", type: "string", default: "the first period", description: "The open period: controlled, or uncontrolled." },
    { name: "onPeriodChange", type: "(id) => void", default: "", description: "Called when a period tab is pressed." },
    { name: "formatScore", type: "(score) => string", default: "12,450", description: "Turns a score into its text." },
    { name: "loading / skeletonRows", type: "boolean / number", default: "false / 5", description: "Shows skeleton rows after the entries while they load." },
    { name: "hasMore / onLoadMore", type: "boolean / () => void", default: "", description: "The load-more button and what it does." },
    { name: "onSelect", type: "(entry) => void", default: "", description: "Makes the rows and the podium steps buttons." },
    { name: "podium", type: "boolean", default: "true", description: "Show the top three on a podium." },
    { name: "title", type: "string", default: "", description: "The header above the board." },
    { name: "labels", type: "Partial<LeaderboardLabels>", default: "the 2D strings", description: "Overrides any built-in string: board, periods, you, loadMore, empty, row, up, down, same, loading." },
    { name: "id / material", type: "string / \"plastic\" | \"glass\"", default: "auto / inherits", description: "Stable id for SpatialA11yMirror; plastic or Liquid Glass." },
    { name: "position / rotation / scale / box / lift", type: "", default: "", description: "Placement, as every Spatial piece: in metres, or centred on a box of a board in design px." },
  ],
  notes: [
    "The board is 360 design px wide and the podium steps are 150 px tall, the avatars 36 and 44 px: layout choices of the kit's demo, not rule values. The rank change is a glyph and its number (▲3, ▼2, –), spoken as \"up 3\", \"down 2\" or \"no change\".",
    "Not carried: the pinned row of a player who is out of the view (a `currentPlayer` that is not in `entries`), the scroll window of `maxHeight`, the arrow keys between the period tabs, and the rule's glass and hover depths of the rows.",
    "On the SpatialA11yMirror the rows are a `list` named \"Leaderboard\" of listitems, each named \"1, Ada, 12,450\"; a row is a button when the board has `onSelect`.",
  ],
};
