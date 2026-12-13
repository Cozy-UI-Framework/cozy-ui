import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "scoreboard", title: "Scoreboard", file: "scoreboard", extraFiles: ["moment-core"], dependencies: [],
  description: "A compact HUD score card: two names and two scores. Each score bumps, swelling by about 30% and returning, when it changes. Use it for a round score, a race lap or a points tally.",
  examples: [
    { id: "scoreboard-demo", description: "Press a team's button to score. Its number bumps." },
    { id: "scoreboard-scrub", title: "Scrub with a GoozzFrame", description: "Drag the slider: Sun scores at 1.0 s and Moon at 2.0 s." },
  ],
  usage: `import { Scoreboard } from "@/components/ui/scoreboard"\n\n<Scoreboard\n  live\n  home={{ name: "Sun", score: homeScore }}\n  away={{ name: "Moon", score: awayScore, tone: "info" }}\n/>\n\n// In a GoozzFrame, pass the time each score last changed\n<Scoreboard home={{ name: "Sun", score: 1, changedAt: 1.0 }} away={{ name: "Moon", score: 0 }} />`,
  props: [
    { name: "home", type: "ScoreSide", default: "", description: "The home side: `name`, `score`, optional `changedAt` and `tone`." },
    { name: "away", type: "ScoreSide", default: "", description: "The away side, with the same fields." },
    { name: "separator", type: "string", default: '"–"', description: "Text between the two scores." },
    { name: "live", type: "boolean", default: "false", description: "Announce each change as a polite live region, so a screen reader hears the score. Leave it off in video." },
    { name: "className / style", type: "string / CSSProperties", default: "", description: "Added to the root. Any other div attribute is passed through." },
  ],
  notes: [
    "ScoreSide `tone` is `primary`, `info`, `success` or `reward`; the home name defaults to `primary` and the away name to `info`.",
    "In a GoozzFrame pass `changedAt` on each side: the clock time in seconds the score last changed. The component draws a pure function of the frame time.",
    "Live, a change is noticed when `score` changes, so you do not need to pass `changedAt`.",
    "`live` makes a polite live region, so a screen reader hears each change; leave it off in video.",
    "Under `prefers-reduced-motion` the bump is skipped and the scores sit at full size.",
  ],
};
