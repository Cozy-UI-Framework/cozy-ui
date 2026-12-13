import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "skill-charge", title: "Skill charge", file: "skill-charge", extraFiles: ["moment-core", "speed-lines", "character-portrait"], dependencies: [],
  description: "A full-panel special-move moment: an iris opens over a palette-coloured radial gradient with speed lines, a framed portrait, the move's name and a power bar that fills to 100%. The panel shakes more as the bar nears full. Use it for a special move, a super attack or a charged skill.",
  examples: [
    { id: "skill-charge-demo", description: "Replay runs the charge: the iris opens, the bar fills to 100% and the panel closes." },
    { id: "skill-charge-scrub", title: "Scrub with a GoozzFrame", description: "Drag the slider to choose the time. Each position draws the same picture every time." },
  ],
  usage: `import { SkillCharge } from "@/components/ui/skill-charge"\nimport { CharacterPortrait } from "@/components/ui/character-portrait"\n\n<div className="relative aspect-video overflow-hidden">\n  <SkillCharge\n    at={0.1}\n    from={0.5}\n    to={2.3}\n    until={3.4}\n    name={["SUN", "BLAZE!!"]}\n    portrait={<CharacterPortrait framed size="100%" mood="focus" topper="ears" label="Hero with ears" />}\n  />\n</div>`,
  props: [
    { name: "name", type: "string | readonly string[]", default: "", description: "One line, or several. The first line is the DisplayText primary tone, the rest the reward tone." },
    { name: "portrait", type: "ReactNode", default: "", description: "Usually a CharacterPortrait with framed and size=\"100%\"." },
    { name: "at", type: "number", default: "0", description: "Clock time in seconds the iris starts opening." },
    { name: "from", type: "number", default: "at + 0.25", description: "Clock time in seconds the power bar starts filling." },
    { name: "to", type: "number", default: "", description: "Clock time in seconds the power bar reaches 100%." },
    { name: "until", type: "number", default: "Infinity", description: "Clock time in seconds the panel starts closing, over 0.17 s. Leave it out to hold at 100%." },
    { name: "nameAt", type: "number", default: "at + 0.3", description: "Clock time in seconds the name pops in." },
    { name: "label", type: "string", default: '"POWER"', description: "The label of the power bar." },
    { name: "scale", type: "number", default: "1", description: "Multiplies the size. A phone-width stage fits at 1; use about 0.6 for a 1920 px wide video." },
    { name: "className / style", type: "string / CSSProperties", default: "", description: "Added to the root. Any other div attribute is passed through." },
  ],
  notes: [
    "`at` opens the iris, `from` to `to` fills the bar, `until` closes the panel; omit `until` to hold at 100%.",
    "The panel shakes more as the bar nears full, as a pure function of the clock.",
    "Colours come from `--gz-reward` and `--gz-primary`, so the panel follows the palette.",
    "Under `prefers-reduced-motion` a live panel shows the charged state with no shake. A GoozzFrame ignores the setting so renders stay identical.",
    "It fills the nearest positioned parent; give it a GoozzFrame or a `relative` box.",
  ],
};
