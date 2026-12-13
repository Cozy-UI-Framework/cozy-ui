import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "character-portrait", title: "Character Portrait", file: "character-portrait", extraFiles: [], dependencies: [],
  description: "A toy-style SVG face for a character: a big round head, cheeks and simple eyes, with four moods and five toppers (ears, sprout, beanie, cap). Optionally sit it in a round plastic badge. Use it for cut-ins, charge panels and result cards.",
  examples: [
    { id: "character-portrait-demo", description: "The four moods, framed in a round badge at 88 px, each with a caption." },
    { id: "character-portrait-toppers", title: "Toppers and characters", description: "The five toppers, then two characters written as recipes: a sprout hero (reward-coloured hair) and an ears hero (framed). Skin, hair and topper colours take any CSS colour." },
  ],
  usage: `import { CharacterPortrait } from "@/components/ui/character-portrait"\n\n<CharacterPortrait />\n\n<CharacterPortrait mood="surprised" topper="beanie" size={120} framed label="Surprised hero" />\n\n<CharacterPortrait mood="focus" topper="sprout" hair="var(--gz-reward-wall)" label="Hero with a sprout" />`,
  props: [
    { name: "mood", type: '"neutral" | "focus" | "happy" | "surprised"', default: '"neutral"', description: "The expression: calm, concentrating (brows and a sweat drop), smiling with eyes shut, or surprised." },
    { name: "topper", type: '"none" | "ears" | "sprout" | "beanie" | "cap"', default: '"none"', description: "What sits on the head. None means a plain fringe of hair." },
    { name: "skin", type: "string", default: "palette tint", description: "Skin colour, any CSS colour. Defaults to a tint of the palette's secondary colour." },
    { name: "hair", type: "string", default: "outline tint", description: "Hair colour, any CSS colour." },
    { name: "topperColor", type: "string", default: "var(--gz-primary)", description: "Colour of the beanie, cap, the inside of the ears and the pompom band." },
    { name: "framed", type: "boolean", default: "false", description: "Sit the face in a round plastic badge." },
    { name: "size", type: "number | string", default: "96", description: "Width and height. A number is pixels; a string is used as is, for example \"12cqw\"." },
    { name: "label", type: "string", default: "", description: "Accessible name. Without it the portrait is decorative and hidden from assistive tech." },
    { name: "className / style", type: "string / CSSProperties", default: "", description: "Added to the wrapper. Any other div attribute is passed through." },
  ],
  notes: [
    "Static art: no clock, so it needs no `at`.",
    "Pass `label` when the face carries meaning (for example the speaker of a cut-in); otherwise it is hidden from assistive tech.",
    "Colours default to the palette; the face checks out in all five palettes, including Lantern.",
    "Characters are recipes: make your own from `topper`, `skin`, `hair` and `topperColor`.",
  ],
};
