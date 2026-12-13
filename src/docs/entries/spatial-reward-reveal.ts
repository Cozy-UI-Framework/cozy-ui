import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-reward-reveal",
  title: "Spatial Reward Reveal",
  file: "spatial-reward-reveal",
  section: "Game kit",
  order: 72,
  short: "3D Goozz reward reveal: a celebration with a chest, a level badge or a star, then the rewards pop in one by one and the player claims them.",
  card: {
    what: "The kit's celebration in depth: a hero, the rewards popping in with a rarity, and the Claim button.",
    props: "open, title, rewards, variant, onClaim",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz reward reveal, the .gz-reward of the kit: a celebration over the scene for what the player won. A hero stands at the top (a chest, a level badge with its level, or a star, or a node of your own), then each reward pops in after the last, one stagger apart, with its amount and rarity; epic and legendary rewards glow. The game decides what was won: onClaim closes the reveal and grants it.",
  examples: [
    {
      id: "spatial-reward-reveal-demo",
      description: "A chest with three rewards, opened from the console. Claim them, or press Escape to close without claiming.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialA11yMirror, SpatialProvider, SpatialRewardReveal } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0.1, 0.5, 1.55], fov: 38 }}>
    <SpatialRewardReveal
      open={open}
      onOpenChange={setOpen}
      variant="chest"
      title="You found a chest!"
      rewards={[{ id: "coins", name: "Coins", amount: 40 }, { id: "hoe", name: "Iron hoe", rarity: "rare" }]}
      onClaim={() => { grant(); setOpen(false) }}
    />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "open", type: "boolean", default: "required", description: "Whether the reveal is shown." },
    { name: "onOpenChange", type: "(open) => void", default: "", description: "Escape and a press outside ask to close." },
    { name: "variant", type: '"chest" | "level-up" | "generic"', default: '"generic"', description: "The hero at the top." },
    { name: "title", type: "string", default: "required", description: "The title. It names the dialog for a screen reader." },
    { name: "subtitle", type: "string", default: "", description: "The line under the title; without it, the sentence the rewards are read as." },
    { name: "level", type: "ReactNode", default: "", description: "The new level, shown inside the level-up badge." },
    { name: "hero", type: "ReactNode", default: "", description: "Replaces the built-in hero: a node of your own, where the hero stands." },
    { name: "rewards", type: "RevealReward<T>[]", default: "required", description: "What was won: { id, icon?, name, amount?, rarity?, data? }." },
    { name: "rarities", type: "Record<string, { label, color }>", default: "the kit's five", description: "Rarity names and colours, for your own rarities." },
    { name: "onClaim", type: "() => void", default: "", description: "The Claim button was pressed. Close the reveal and grant the rewards here." },
    { name: "secondaryAction", type: "{ label, onClick, disabled? }", default: "", description: "A second button beside Claim, e.g. Claim ×2 after an ad." },
    { name: "stagger", type: "number", default: "140", description: "Milliseconds between one reward's pop and the next." },
    { name: "showCloseButton", type: "boolean", default: "false", description: "Show the corner close button. Escape and an outside press always close." },
    { name: "labels", type: "Partial<RewardRevealLabels>", default: "the 2D strings", description: "Overrides any built-in string: rewards, received, claim, none." },
    { name: "id", type: "string", default: "auto", description: "Stable id for SpatialA11yMirror. The rewards are a list named \"Rewards\"; each reward a listitem." },
    { name: "distance", type: "number", default: "the dialog's own", description: "How far in front of the camera the board stands, in metres." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass." },
  ],
  notes: [
    "Built on the kit's dialog (SpatialDialog), so it opens, closes and is read as the dialog is. Its numbers are the rule's: the hero heights, the tile's size and padding, the list's gaps, the pop's 560 ms and the stagger (`reward-reveal-state.ts`).",
    "Each reward pops on its own delay (520 ms, and one stagger for each reward before it), as the rule's `calc()` gives it: the kit does not carry the calc() stagger whole, so the delay is written per reward (PLAYBOOK section 6), and a test holds the timings to the stylesheet.",
    "The sentence the rewards are read as is the live status for a screen reader, and the reward's listitem says its name, amount and rarity.",
    "Not carried yet: the chest's drawing (the chest is a rounded tile of the reward tone, its lid does not open), the level badge's arrow (it reads a plus when no level is given), the rays and the sparks round the hero, the glow's box-shadow of epic and legendary rewards (the delay is carried), the title's and subtitle's rise, and the narrow hero of the phone breakpoint.",
    "Not a `SpatialList` in a `SpatialScroller`: the reveal is the rewards of one claim, a fixed set of a few pieces laid out in a grid of the rule's width and shown whole in the dialog. A reveal of a long list of rewards is not what it is for.",
  ],
};
