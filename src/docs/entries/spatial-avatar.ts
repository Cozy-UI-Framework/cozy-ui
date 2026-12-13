import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-avatar",
  title: "Spatial Avatar",
  file: "spatial-avatar",
  section: "Data display",
  order: 20,
  short: "3D Goozz avatar: a round disc of accent in an outline that leans back on hover, with a fitted picture or the gem of a fallback and its initials.",
  card: {
    what: "The kit's disc with real depth: a picture fitted to the circle, a fallback painted as the rule paints it, and the tilt of :hover.",
    props: "src, fallback, size",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz avatar, the .gz-avatar of the kit with real depth: a disc of --gz-accent in --gz-border-thick, standing on 4px of outline, with the picture fitted to the circle as the 2D img is (object-fit: cover). Until the picture is there, the fallback shows: the radial gem of --gz-secondary the rule paints, with the initials in --gz-secondary-text. Hovering leans the disc 6deg back and stands it 2px taller, on the rule's own transition. Under Liquid Glass the disc keeps its colour and floats on the glass token's shadow.",
  examples: [
    {
      id: "spatial-avatar-demo",
      description: "The three sizes with their initials, and a disc with a picture in it. Hover a disc to see it lean; switch Liquid Glass on to see it float.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialAvatar, SpatialProvider } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.4, 1.7], fov: 38 }}>
    <SpatialAvatar fallback="Ox" position={[-0.3, 0.3, 0]} />
    <SpatialAvatar src="/favicon.svg" fallback="Cat" size="lg" position={[0.3, 0.3, 0]} />
  </Canvas>
</SpatialProvider>`,
  props: [
    { name: "src", type: "string", default: "", description: "The picture in the disc, fitted as the 2D img is (object-fit: cover). Left out, or until it loads or if it cannot be, the fallback shows." },
    { name: "fallback", type: "string", default: '"."', description: "The initials the fallback shows, in --gz-secondary-text over the rule's radial gem." },
    { name: "size", type: '"sm" | "default" | "lg"', default: '"default"', description: "36, 48 or 72 px, in a thin border for the small one, as .gz-avatar--sm and --lg write them." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass: the disc keeps its colour (the glass rule changes no fill) and floats on the glass token's shadow." },
    { name: "position / rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform in scene units (meters)." },
    { name: "box", type: "SpatialBox", default: "", description: "Where the disc stands in the frame around it (useSpatialFrame), in design px: as big as the box. `position` is then not read." },
    { name: "lift", type: "number", default: "0", description: "How far the disc stands off the face it is on, in design px, when `box` places it." },
  ],
  notes: [
    "Built from the same numbers as the 2D `.gz-avatar`: 36, 48 or 72px of disc in a thin or thick outline, 4px of outline thrown under it, and the fallback the rule's own radial (`radial-gradient(circle at 35% 25%, …)`) with initials at sm, md or xl at the weight it inherits.",
    "The tilt of `:hover` (`rotate: -6deg; translate: 0 -2px`) is the rule's transition tweened by the kit's tokens: --gz-motion-base on ease-bounce, and it snaps when `prefers-reduced-motion` is set. It is the pointer's alone: the disc is no control, takes no key and no place on the SpatialA11yMirror, as the 2D one takes no role.",
    "The 2D component composes AvatarRoot, AvatarImage and AvatarFallback; this one takes `src` and `fallback` initials. An arbitrary fallback node (the Barn of the 2D demo) is not carried yet — the initials are.",
    "Under Liquid Glass the disc keeps the accent it is (glass.css changes only its border and shadow): the face is opaque, carries no sheen layer, and the glass token's own float (`0 8px 22px -8px rgb(0 0 0 / 0.28), 0 2px 5px rgb(0 0 0 / 0.08)`) falls behind it as a SpatialCast, the rim of the surface standing where the white border of the glass rule stands.",
    "The blurred contact shadow of the rule (`0 10px 8px -5px var(--gz-contact)`) is not painted: it is the shadow the scene's directional light really casts on the block, as on every raised piece.",
  ],
};
