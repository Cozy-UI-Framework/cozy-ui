import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-breadcrumb",
  title: "Spatial Breadcrumb",
  file: "spatial-breadcrumb",
  section: "Navigation",
  order: 10,
  short: "3D Goozz breadcrumb: the trail of links behind the page at the kit's chevron between neighbours, wrapped whole pieces when its room is narrow; tactile plastic or Liquid Glass.",
  card: {
    what: "The trail of links behind the current page, the kit's chevron between neighbours, wrapped as the 2D trail wraps.",
    props: "crumbs, page, label",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz breadcrumb, the .gz-breadcrumb of the kit with real depth: links in --gz-text-muted and the page at the end in the text's own ink, the kit's chevron between neighbours, all on the gap of 6px the rule keeps. A hovered link takes the sunken face of the rule in plastic, or the clear fill on a capsule under Liquid Glass. The trail wraps whole pieces to a second line when its room is narrow, as flex-wrap: wrap wraps.",
  examples: [
    {
      id: "spatial-breadcrumb-demo",
      description: "A trail over a long one wrapped to a narrow room, on a 3D console. Press a link to walk back up the trail, orbit with the pointer, or toggle Liquid Glass.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialBreadcrumb, SpatialProvider } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.4, 1.7], fov: 38 }}>
    <SpatialBreadcrumb
      crumbs={[
        { label: "Farm", onPress: goHome },
        { label: "Fields", onPress: goFields },
      ]}
      page="Rice paddies"
      position={[0, 0.3, 0]}
    />
  </Canvas>
</SpatialProvider>`,
  props: [
    { name: "crumbs", type: "{ label: string; onPress?: () => void }[]", default: "[]", description: "The trail behind the current page, root first: each is a link of the trail, and a press on it walks back up." },
    { name: "page", type: "string", default: "required", description: "The page the user is on: the last crumb, which no press leaves. It announces itself on the mirror, as the 2D span's aria-disabled=\"true\" does." },
    { name: "label", type: "string", default: '"Breadcrumb"', description: "The accessible name of the trail, as the 2D nav names itself." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass: a hovered link takes the clear fill on a capsule." },
    { name: "position / rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform in scene units (meters)." },
    { name: "box", type: "SpatialBox", default: "", description: "Where the trail stands in the frame around it (useSpatialFrame), in design px: centred on the box, and wrapped whole pieces to box.width, as flex-wrap: wrap wraps to the container. On its own, box.width is still the room the trail wraps into, and it stands at `position`." },
    { name: "lift", type: "number", default: "0", description: "How far the trail stands off the face it is on, in design px, when `box` places it." },
  ],
  notes: [
    "Built from the same numbers as the 2D `.gz-breadcrumb`: 6px between neighbours and between wrapped lines, links padded 2px 4px on their own 6px radius, the chevrons 14px, labels at the small type of the kit.",
    "A hovered link takes the face its rule gives: `--gz-surface-sunken` in plastic, `--gz-glass-fill` on a capsule under Liquid Glass, and the label from --gz-text-muted to the text's own ink.",
    "It is a flat piece: it stands on the face it is laid on and casts no board of its own.",
    "On the mirror the page at the end of the trail is a control nothing can activate, marked `aria-current=\"page\"` as the 2D span is. Not carried yet: the 2D separator takes children of its own, where the 3D one keeps the kit's chevron.",
  ],
};
