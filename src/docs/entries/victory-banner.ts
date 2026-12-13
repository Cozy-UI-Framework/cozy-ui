import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "victory-banner", title: "Victory banner", file: "victory-banner", extraFiles: ["moment-core", "display-text"], dependencies: [],
  description: "A victory banner: big letters that rise, pop and bob in one after another, alternating cream and gold faces, with a confetti burst behind them and a slot under them for a result card. Confetti is also exported on its own: a burst of outlined paper bits that flies up and falls off the box. Use them for a level up, a round clear or a win screen.",
  examples: [
    { id: "victory-banner-demo", description: "Replay runs LEVEL UP! over a round-clear card: the letters bounce in, the card pops in and the confetti falls." },
    { id: "victory-banner-scrub", title: "Scrub with a GoozzFrame", description: "Drag the slider to choose the time. Each position draws the same picture every time." },
    { id: "confetti-demo", title: "Confetti on its own", description: "Two bursts: one from the top corners, and a smaller one from the bottom edge." },
  ],
  usage: `import { VictoryBanner, Confetti } from "@/components/ui/victory-banner"\nimport { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card"\n\n<div className="relative aspect-video overflow-hidden">\n  <VictoryBanner at={0.2} text="LEVEL UP!" scale={0.55}>\n    <Card className="px-4 py-2">\n      <CardContent className="flex flex-col items-center gap-2 p-0">\n        <CardTitle>Round clear!</CardTitle>\n        <CardDescription>Petal Burst → Moon Dash → Sun Blaze</CardDescription>\n      </CardContent>\n    </Card>\n  </VictoryBanner>\n</div>\n\n<Confetti at={0.6} origin="bottom" count={60} />`,
  props: [
    { name: "VictoryBanner: text", type: "string", default: '"WIN!"', description: "The word or phrase, one letter at a time. Spaces keep their place but do not bounce. Letters do not wrap." },
    { name: "VictoryBanner: at", type: "number", default: "0", description: "Clock time in seconds the letters start." },
    { name: "VictoryBanner: stagger", type: "number", default: "0.06", description: "Seconds between one letter starting and the next." },
    { name: "VictoryBanner: confetti", type: "boolean | number", default: "true", description: "true bursts 90 bits; a number sets the count; false shows none." },
    { name: "VictoryBanner: children", type: "ReactNode", default: "", description: "A slot under the letters, usually a Card. It pops in 0.45 s after `at`." },
    { name: "VictoryBanner: scale", type: "number", default: "1", description: "Multiplies the size. About 0.55 fits a longer phrase such as LEVEL UP!." },
    { name: "VictoryBanner: className / style", type: "string / CSSProperties", default: "", description: "Added to the root. Any other div attribute is passed through." },
    { name: "Confetti: at", type: "number", default: "0", description: "Clock time in seconds the burst launches. Nothing is drawn before it." },
    { name: "Confetti: count", type: "number", default: "90", description: "How many paper bits." },
    { name: "Confetti: origin", type: '"corners" | "bottom"', default: '"corners"', description: "Launch from the two top corners, or from the bottom edge." },
    { name: "Confetti: colors", type: "readonly string[]", default: "six palette roles", description: "CSS colours the bits cycle through. The default is primary, reward, info, success-bright, surface-top and secondary." },
    { name: "Confetti: scale", type: "number", default: "1", description: "Multiplies the size." },
  ],
  notes: [
    "Every bit's position is a function of the clock, so the same frame always draws the same confetti.",
    "`at` is the clock time in seconds the letters start; each letter follows `stagger` seconds later.",
    "Under `prefers-reduced-motion` a live banner shows the letters settled and the confetti at rest. A GoozzFrame ignores the setting so renders stay identical.",
    "Letters do not wrap: reduce `scale` for long words.",
    "The banner fills the nearest positioned parent; give it a GoozzFrame or a `relative` box. Confetti does the same and takes no pointer events.",
  ],
};
