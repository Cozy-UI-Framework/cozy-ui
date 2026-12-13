import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-dialogue-box",
  title: "Spatial Dialogue Box",
  file: "spatial-dialogue-box",
  section: "Game kit",
  order: 71,
  short: "3D Goozz conversation box: a line typed out at a time beside a speaker's portrait, with numbered choices or a Next control under it.",
  card: {
    what: "The NPC conversation box in depth: a typed line, a speaker's plate and portrait, and numbered choices.",
    props: "line, speed, onAdvance, onChoose, onSkip, size, keys",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "The 2D conversation box on the kit's board: one line typed out at a time, a speaker's name on a plate over the top edge, a portrait on the side, and the numbered choices (or a Next control) under the line. A press on the board finishes a line still typing and advances a finished one; a choice is chosen by a press, by Enter, or by its number. Under reduced motion the whole line shows at once. Every choice, Next and Skip is a control on the DOM mirror.",
  examples: [
    {
      id: "spatial-dialogue-box-demo",
      description: "A short conversation on a 3D board: a speaker with a choice (one of them locked), a line that advances, and a narration line. Press the board to finish a line, then choose.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialDialogueBox } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.4, 1.8], fov: 38 }}>
    <SpatialDialogueBox
      line={line}
      onAdvance={next}
      onChoose={(choice) => answer(choice.id)}
      onSkip={endConversation}
    />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "line", type: "SpatialDialogueLine | null", default: "", description: "The line to show: id, text, speaker (name, portrait, side, tone) and choices. null or missing shows nothing. A new id restarts the typewriter." },
    { name: "speed", type: "number", default: "40", description: "Characters per second. 0 shows the whole line at once; reduced motion always does." },
    { name: "onAdvance", type: "() => void", default: "", description: "Called by a press on the board or on Next, after the line is shown, when it has no choices." },
    { name: "onChoose", type: "(choice, line) => void", default: "", description: "Called when a choice is chosen: a press, Enter on it, or its number from 1 to 9." },
    { name: "onSkip", type: "() => void", default: "", description: "Shows a Skip control that calls this. Typically ends the conversation." },
    { name: "position", type: '"inline" | "bottom"', default: '"inline"', description: "The 2D docking. In 3D the place of the box is `at`, not this." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "The text size: 0.95rem, 1.05rem or 1.25rem, with the portrait and the padding each size has." },
    { name: "keys", type: '"focus" | "window"', default: '"focus"', description: "window: 1 to 9, Enter and Space work anywhere on the page, not only while the box has focus." },
    { name: "labels", type: "Partial<DialogueBoxLabels>", default: "English", description: "Overrides the built-in text: box, next, skip, choices." },
    { name: "width", type: "number", default: "960", description: "The width of the box in design px, at most 960 (the rule's max-width)." },
    { name: "box", type: "SpatialBox", default: "", description: "Where the box stands in the frame around it, in design px. `at` is then not read." },
    { name: "at", type: "[number, number, number]", default: "[0, 0, 0]", description: "Where the box stands in 3D, in metres." },
    { name: "id", type: "string", default: "auto", description: "Stable id for SpatialA11yMirror." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass." },
    { name: "rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform." },
  ],
  notes: [
    "Carried: the typewriter at the 2D speed (40 characters a second, measured on the kit's clock, held to the state module's arithmetic), the whole line under reduced motion, the speaker's plate and portrait, the choices with their numbers (1 to 9) and their hints, a disabled choice that cannot be chosen, the Next control on a line without choices, and Skip. Keys and clicks follow the 2D `act` rules in dialogue-box-state.ts.",
    "The 2D `position` prop is its docking (inline or bottom); the 3D place of the box is `at`, since `position` is a transform in every other twin. The box is a board in 3D and does not dock to a view.",
    "The tone of the plate is one of the kit's five tones: success, info, reward, primary and danger; any other colour is drawn as the reward tone (a 3D surface takes a tone, not a free colour).",
    "Not carried yet: the surface's gradient (the rule's background is drawn as the kit's surface tone), the speaker's glow ring around the portrait, the choices' rise animation, and the Next control's bob. The portrait is an image or one svg, as the 2D one takes it.",
  ],
};
