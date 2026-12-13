import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-achievements",
  title: "Spatial Achievements",
  file: "spatial-achievements",
  section: "Game kit",
  order: 51,
  short: "3D Goozz achievements: the game's badges, how many are unlocked and their points, a filter, and the details of the badge picked.",
  card: {
    what: "The kit's achievements board in depth: a grid of badges, the unlocked and the locked ones with their progress, and the details of the one picked.",
    props: "achievements, selectedId, onSelect, filter, onFilterChange, hideHeader, labels",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz achievements: the badges the player can earn. The header counts the unlocked ones and their points, with a meter; a filter shows all, the unlocked, or the locked. Each badge has its medal and name; a locked one with a progress shows a bar of how far along it is, and a hidden one shows \"???\" until it is unlocked. Press a badge to see its details below the grid; press it again to close them. The game decides what is unlocked and how far each one has got.",
  examples: [{ id: "spatial-achievements-demo", description: "Filter the badges, pick one for its details, and see a locked one's progress. The unlock toast is not part of this page." }],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialAchievements } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialAchievements achievements={achievements} onSelect={(a) => show(a)} />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "achievements", type: "SpatialAchievement[]", default: "required", description: "{ id, name, description, icon?, unlockedAt?, unlockedDate?, progress?, hidden?, points?, data? }. Setting unlockedAt is what unlocks it; unlockedDate is the text its details show." },
    { name: "selectedId", type: "string | null", default: "", description: "The selected badge: controlled. Pass null for none." },
    { name: "defaultSelectedId", type: "string | null", default: "null", description: "The selection when uncontrolled." },
    { name: "onSelect", type: "(achievement | null) => void", default: "", description: "Called with the badge pressed, or null when it is pressed again." },
    { name: "filter / defaultFilter", type: '"all" | "unlocked" | "locked"', default: '"all"', description: "The filter: controlled, or uncontrolled." },
    { name: "onFilterChange", type: "(filter) => void", default: "", description: "Called when a filter is picked." },
    { name: "hideHeader", type: "boolean", default: "false", description: "Hide the count, the points and the filter." },
    { name: "labels", type: "Partial<AchievementsLabels>", default: "the 2D strings", description: "Overrides any built-in string: grid, unlocked, points, all, filters, hidden name and description, unlockedOn, locked, progress, empty, pts, hint." },
    { name: "id / material", type: "string / \"plastic\" | \"glass\"", default: "auto / inherits", description: "Stable id for SpatialA11yMirror; plastic or Liquid Glass." },
    { name: "position / rotation / scale / box / lift", type: "", default: "", description: "Placement, as every Spatial piece: in metres, or centred on a box of a board in design px." },
  ],
  notes: [
    "The board is 360 design px wide, three badges to a row; the badge is 104 px and the medal 40 px: layout choices of the kit's demo. The badge's rule (min-height 128, padding 12 and 10, the 7px progress bar at 78% of its width) is not carried to the pixel.",
    "Not carried: the unlock toast (`achievementToast` needs the 2D toaster, the spatial toaster is a separate page), the rarity colours of a badge's edge and medal, and the hover and pressed depths of a badge.",
    "On the SpatialA11yMirror the badges are a `list` named \"Achievements\" of listitems, each a button named as the 2D one is (\"Rain, Locked, 7 / 10\"); the filter is a toggle group.",
  ],
};
