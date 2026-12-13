import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-pagination",
  title: "Spatial Pagination",
  file: "spatial-pagination",
  section: "Navigation",
  order: 20,
  short: "3D Goozz pagination: a row of the kit's own buttons — the pages around the one the user is on, a step back and forth on the chevron, the dots where pages hide — tactile plastic or Liquid Glass.",
  card: {
    what: "The pages around the current one as the kit's own square buttons, a step back and forth, the dots where pages hide.",
    props: "page, pageCount, onPageChange",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz pagination, the .gz-pagination of the kit with real depth: page links that are SpatialButton pieces — the 44px square of .gz-button--icon .gz-button--sm, outline until it is the page the user is on and then the primary face — on the --gz-space-2 gap of the list, with a step to the page before and after and the kit's dots where hidden pages stand. It shows the window of pages the 2D pager's own demo shows: the page and its neighbours, held to the count.",
  examples: [
    {
      id: "spatial-pagination-demo",
      description: "A pager over a ten-page run on a 3D console. Press a page or the steps, orbit with the pointer, or toggle Liquid Glass.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialPagination, SpatialProvider } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.4, 1.7], fov: 38 }}>
    <SpatialPagination page={page} pageCount={10} onPageChange={setPage} position={[0, 0.3, 0]} />
  </Canvas>
</SpatialProvider>`,
  props: [
    { name: "page", type: "number", default: "required", description: "The page the user is on, from 1. It takes the primary face of the button; the rest are outline." },
    { name: "pageCount", type: "number", default: "required", description: "How many pages there are. The row shows the window [page - 1, page, page + 1] held to the count, with the dots where hidden pages stand." },
    { name: "onPageChange", type: "(page: number) => void", default: "", description: "Called with the page the user went to, by a page link or a step." },
    { name: "label", type: "string", default: '"Pagination"', description: "The accessible name of the pager, as the 2D nav names itself." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass: every piece a capsule that brightens on hover and swells when held." },
    { name: "position / rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform in scene units (meters)." },
    { name: "box", type: "SpatialBox", default: "", description: "Where the pager stands in the frame around it (useSpatialFrame), in design px: centred on the box. `position` is then not read." },
    { name: "lift", type: "number", default: "0", description: "How far the pager stands off the face it is on, in design px, when `box` places it." },
  ],
  notes: [
    "Built from the same numbers as the 2D `.gz-pagination` and the button it is built on: 44px squares (--gz-size-touch, .gz-button--icon .gz-button--sm), 36px for the dots, the row on the --gz-space-2 gap, the steps' chevron at 1.15em of their small label.",
    "The steps (Previous, Next) are buttons with their chevron and their word — the step back with its chevron before the word, the step forward with it after, as the 2D anchor lays them out from sm up — built on SpatialButton, with the button's own states: hovered it rises, held it sinks into its wall, at either end of the run it is disabled and dims.",
    "The pager shows the window of pages the 2D pager's own demo shows; the 2D component itself is piecewise (PaginationLink, PaginationPrevious, …), and the 3D one takes the whole row.",
    "On the mirror the page the user is on is marked as the 2D link is, with `aria-current=\"page\"`.",
    "Not carried yet: the 2D demo hides the steps' labels under 640px, where the 3D one keeps them.",
  ],
};
