import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-screen-flash",
  title: "Spatial Screen Flash",
  file: "spatial-screen-flash",
  section: "Game kit",
  order: 88,
  short: "3D Goozz screen flash: a full-view wash that peaks at each time you give and fades either side, halved in an immersive session.",
  card: {
    what: "An impact flash over the whole view, peaking at the times you name, in the surface or the reward colour.",
    props: "at, width, peak, tone",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz screen flash, the .gz-flash of the kit: a full-frame wash that peaks at each clock time in `at` and fades over `width` seconds either side, in the surface top colour lightened toward white, or in the reward colour for the reward tone. One plane on a moment layer in front of the camera, its opacity the flash's own curve of the clock. It draws nothing between its peaks, and nothing under reduced motion. In a WebXR session its peak is halved.",
  examples: [
    {
      id: "spatial-screen-flash-demo",
      description: "Four flashes, one every two seconds, in the surface or the reward wash. Orbit with the pointer.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialScreenFlash } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.3, 1.9], fov: 38 }}>
    <SpatialScreenFlash at={[0.4, 2.4]} tone="reward" />
  </Canvas>
</SpatialProvider>`,
  props: [
    { name: "at", type: "number | number[]", default: "0", description: "Clock time in seconds at which the flash peaks, or several times." },
    { name: "width", type: "number", default: "0.1", description: "Seconds the flash takes to fade in and out either side of each peak." },
    { name: "peak", type: "number", default: "0.85", description: "Peak opacity, 0 to 1. Halved in an immersive session." },
    { name: "tone", type: '"surface" | "reward"', default: '"surface"', description: "The wash: the surface top colour lightened to white, or the reward colour lightened." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Override surface material. The flash is the same under both." },
    { name: "id", type: "string", default: "", description: "The name of the piece in the scene." },
  ],
  notes: [
    "Carried from `.gz-flash` and `flashOpacity`: the two backgrounds (`color-mix(in srgb, var(--gz-surface-top) 55%, white)` and the reward one at 45%), and the curve of the peak (a pulse of `width` seconds on each side, times `peak`), copied from src/lib/moments.ts and held to it by a test.",
    "The 2D rule blends the wash with `mix-blend-mode: screen`. A plane in the scene blends normally, so over a light scene the wash is a little less bright than the page's. Not carried: the screen blend.",
    "Immersive: in a WebXR session the peak is halved (`FLASH_IMMERSIVE_SHARE` in speed-lines-state.ts), so a full-eye flash is not blinding. The 2D page has no session: this is a 3D decision, the one the plan asked for.",
    "Under reduced motion with no clock the flash draws nothing, as the 2D one does (it returns no element while live and reduced).",
    "No mirror role: the 2D flash is `aria-hidden`.",
  ],
};
