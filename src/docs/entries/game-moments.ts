import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "game-moments", title: "Game Moments", file: "moment-core", extraFiles: ["speed-lines", "screen-flash", "character-portrait", "cut-in", "combo-counter", "scoreboard", "skill-charge", "victory-banner"], dependencies: [],
  description: "Short, loud pieces of a game or a video: a cut-in banner, a combo counter, a skill charge, a victory banner with confetti. Each is a pure function of a clock: inside a GoozzFrame the same time always draws the same picture, and outside one they run live.",
  examples: [
    { id: "moments-combo", title: "A whole combo, scrubbed", description: "Two cut-ins, a combo counter, a skill charge, a flash and a victory banner on one timeline. Drag the slider or press Play." },
  ],
  usage: `import { GoozzFrame, useGoozzTime } from "@/components/ui/goozz-frame"\nimport { CutIn } from "@/components/ui/cut-in"\nimport { VictoryBanner } from "@/components/ui/victory-banner"\nimport { useCurrentFrame } from "remotion"\n\n// In a Remotion composition: the same frame always draws the same picture\nconst time = useCurrentFrame() / 30\n\n<div className="relative aspect-[9/16] overflow-hidden">\n  <GoozzFrame time={time} className="absolute inset-0">\n    <Scene />\n  </GoozzFrame>\n</div>\n\nfunction Scene() {\n  return (\n    <>\n      <CutIn at={1.2} title="PETAL BURST!" />\n      <VictoryBanner at={6} text="LEVEL UP!" scale={0.55} />\n    </>\n  )\n}\n\n// Live (no GoozzFrame): each piece starts its clock when it mounts\n<div className="relative aspect-[4/3] overflow-hidden">\n  <CutIn title="MOON DASH" side="right" tone="info" />\n</div>`,
  props: [
    { name: "at", type: "number", default: "0", description: "Clock time in seconds a moment starts. Default 0: mount time live, clock zero inside a GoozzFrame." },
    { name: "scale", type: "number", default: "1", description: "Multiplies the size unit (1% of the moment's width). 1 suits a phone-width stage; use smaller values for longer text or tall video." },
    { name: "changedAt", type: "number", default: "", description: "ComboCounter and Scoreboard sides: clock time in seconds the value last changed. Pass it inside a GoozzFrame; live, it is noticed on its own." },
    { name: "useMoment({ at?, rest? })", type: "hook", default: "at 0, rest 1", description: "Returns `{ t, at, frame, reduced }`: the clock in seconds, the start time, whether you are in a GoozzFrame, and whether reduced motion applies. `rest` is the end-state time used under reduced motion." },
    { name: "useChangedAt", type: "hook", default: "", description: "Returns the clock time a value last changed: the given `changedAt` in a frame, or noticed live." },
    { name: "momentStyle", type: "function", default: "", description: "Builds the style for a moment root from `scale`, setting the size unit used by its container-unit sizes." },
    { name: "cutInState", type: "function (@/lib/moments)", default: "", description: "Pure: a cut-in's visibility, phase, slide-in and slide-out progress, and offsets at time t." },
    { name: "letterState", type: "function (@/lib/moments)", default: "", description: "Pure: one letter's scale, rise, rotation and bob for a banner." },
    { name: "chargeState", type: "function (@/lib/moments)", default: "", description: "Pure: a skill charge's open and close progress, power percent, ready flag and shake." },
    { name: "shakeOffset / shakeAmount", type: "functions (@/lib/moments)", default: "", description: "Pure: the shake offset for a charge at time t, and how strong it is for a given charge." },
    { name: "counterScale / bumpScale", type: "functions (@/lib/moments)", default: "", description: "Pure: the pop of a counter and the bump of a score after it changes." },
    { name: "flashOpacity", type: "function (@/lib/moments)", default: "", description: "Pure: the opacity of a screen flash at time t, for one time or several." },
    { name: "speedLinesRadial / speedLinesStreak", type: "functions (@/lib/particles)", default: "", description: "Pure: the geometry of radial and streak action lines at time t." },
    { name: "confettiBits / confettiAt", type: "functions (@/lib/particles)", default: "", description: "Pure: the paper bits of a confetti burst, and where each one is since it launched." },
  ],
  notes: [
    "Inside a GoozzFrame every piece is a function of the frame time; use it in Remotion with `time = frame / fps`.",
    "Live pieces start their clock when they mount.",
    "Under `prefers-reduced-motion` a live piece shows its end state with no movement; GoozzFrame ignores the setting so renders stay identical.",
    "Moments fill the nearest positioned parent and size themselves in container units; give them a `relative` box with a fixed aspect ratio.",
    "Wait for fonts before the first frame (see Goozz Frame).",
    "Characters, names and moves in the demos are original.",
  ],
};
