import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-quest-log",
  title: "Spatial Quest Log",
  file: "spatial-quest-log",
  section: "Game kit",
  order: 50,
  short: "3D Goozz quest log: the journal of quests, Active and Completed, with each quest's objectives, rewards, time left and its claim, track and abandon.",
  card: {
    what: "The kit's quest journal in depth: two tabs, a list of quests with how far each has got, and the details of the one picked.",
    props: "quests, selectedId, onSelect, filter, onClaim, onTrack, onAbandon, labels",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz quest log: the player's quests. The Active tab holds the quests in progress and the ones complete and waiting to be claimed; the Completed tab holds the claimed and the failed ones. Press a quest to see its details: who gave it, its objectives with their bars, its rewards, its time left. Claim pays a complete quest, Track pins it for the HUD, and Abandon asks first, in a dialog, before it removes the quest. The game owns every quest and its status; the log draws them and reports what the player did.",
  examples: [{ id: "spatial-quest-log-demo", description: "Three quests: one complete to claim, one to track, one to abandon with its confirm. The Completed tab holds the claimed one." }],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialQuestLog } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialQuestLog
      quests={quests}
      onClaim={(q) => claim(q.id)}
      onTrack={(q, tracked) => track(q.id, tracked)}
      onAbandon={(q) => abandon(q.id)}
    />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "quests", type: "SpatialQuest[]", default: "required", description: "{ id, title, description?, giver?, objectives, rewards?, status, endsAt?, tracked?, data? }. The status is active, complete, claimed or failed." },
    { name: "selectedId / defaultSelectedId", type: "string | null", default: "null", description: "The quest picked: controlled, or uncontrolled." },
    { name: "onSelect", type: "(quest | null) => void", default: "", description: "Called with the quest picked, or null when it is picked again." },
    { name: "filter / defaultFilter", type: '"active" | "completed"', default: '"active"', description: "The tab: controlled, or uncontrolled." },
    { name: "onFilterChange", type: "(filter) => void", default: "", description: "Called when a tab is pressed." },
    { name: "onClaim", type: "(quest) => void", default: "", description: "Claim pays a complete quest: set its status to claimed and grant the rewards." },
    { name: "onTrack", type: "(quest, tracked) => void", default: "", description: "Track pins or unpins the quest for the HUD: update tracked." },
    { name: "onAbandon", type: "(quest) => void", default: "", description: "Called once the player confirms abandoning an active quest. Without it, the button is hidden." },
    { name: "currencies", type: "Record<string, { label, icon?, color? }>", default: "", description: "The currencies for the reward chips, by id." },
    { name: "labels", type: "Partial<QuestLogLabels>", default: "the 2D strings", description: "Overrides any built-in string: log, tabs, empty, pick, objectives, rewards, from, time, claim, track, abandon, the abandon dialog and the tracker." },
    { name: "distance", type: "number", default: "the dialog's own", description: "How far in front of the camera the abandon dialog stands, in metres. Farther away, more of the view it has to stand in." },
    { name: "id / material", type: "string / \"plastic\" | \"glass\"", default: "auto / inherits", description: "Stable id for SpatialA11yMirror; plastic or Liquid Glass." },
    { name: "position / rotation / scale / box / lift", type: "", default: "", description: "Placement, as every Spatial piece: in metres, or centred on a box of a board in design px." },
  ],
  notes: [
    "The log is 360 design px wide, a list above and the details below (the 2D wide layout, side by side, is not carried). Rewards are the kit's reward chip, one to a row. Abandon is the kit's dialog: its button asks, the confirm abandons.",
    "Not carried: the HUD tracker as its own chip row (the tracked quests are named in one line under the details), the arrow keys between the tabs, and the time left's live countdown (it is read once per render).",
    "On the SpatialA11yMirror the quests are a `list` named \"Quest log\" of listitems, each a button named by its title; the tabs are a tab list.",
  ],
};
