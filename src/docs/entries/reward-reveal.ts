import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "reward-reveal", title: "Reward Reveal", file: "reward-reveal", extraFiles: ["game-core", "dialog", "button", "glyphs"], dependencies: ["radix-ui"],
  description: "A celebration modal for chests, level-ups and quest rewards. A hero animation sits on top (a chest that pops open, a level badge, or sparkles), then the rewards pop in one by one with a rarity glow. Claim is the primary button, with an optional second one such as \"Claim ×2\".",
  examples: [
    { id: "reward-reveal-demo", description: "A festival chest with five rewards, from common to legendary. Epic and legendary items keep a soft pulsing glow." },
    { id: "reward-reveal-levelup", title: "Level-up with a second action", description: "`variant=\"level-up\"` with a level number and `secondaryAction` for \"Claim ×2\"." },
  ],
  usage: `import { RewardReveal, type RevealReward } from "@/components/ui/reward-reveal"\n\nconst rewards: RevealReward[] = [\n  { id: "coin", name: "Coins", amount: 250, icon: <CoinIcon />, rarity: "common" },\n  { id: "gem", name: "Moon gem", icon: <GemIcon />, rarity: "legendary" },\n]\n\n<RewardReveal\n  open={open}\n  onOpenChange={setOpen}\n  variant="chest"\n  title="Festival chest"\n  subtitle="Neighbours left you a few gifts."\n  rewards={rewards}\n  onClaim={() => { game.give(rewards); setOpen(false) }}\n  secondaryAction={{ label: "Claim ×2", onClick: watchAdThenDouble }}\n/>`,
  props: [
    { name: "open / onOpenChange", type: "boolean / (open) => void", default: "", description: "Controlled, like Dialog. Escape and the overlay call `onOpenChange(false)`." },
    { name: "variant", type: '"chest" | "level-up" | "generic"', default: '"generic"', description: "The hero animation." },
    { name: "title / subtitle", type: "ReactNode", default: "", description: "Heading and a line under it." },
    { name: "level", type: "ReactNode", default: "", description: "The new level, shown inside the level-up badge." },
    { name: "hero", type: "ReactNode", default: "", description: "Replaces the built-in hero with your own art." },
    { name: "rewards", type: "RevealReward<T>[]", default: "", description: "{ id, icon?, name, amount?, rarity?, data? }. `icon` is a React node or an image URL. `amount` shows \"×n\" above 1." },
    { name: "rarities", type: "Record<string, RarityConfig>", default: "", description: "Your own rarity names and colours, as for Item Card." },
    { name: "onClaim", type: "() => void", default: "", description: "The primary button. Give the rewards and close the modal here." },
    { name: "secondaryAction", type: "{ label, onClick, disabled? }", default: "", description: "A second button next to Claim." },
    { name: "stagger", type: "number", default: "140", description: "Milliseconds between rewards." },
    { name: "showCloseButton", type: "boolean", default: "false", description: "A corner close button. By default the player picks Claim." },
    { name: "labels", type: "Partial<RewardRevealLabels>", default: "English", description: "rewards, received (\"You received {items}.\"), claim, none." },
  ],
  notes: [
    "Built on the Goozz Dialog parts (Radix Dialog): focus is trapped, Escape closes, and focus lands on Claim so Enter collects.",
    "Screen readers hear \"You received 250 × Coins (Common), ...\" in a live region when the modal opens.",
    "Reduced motion shows everything at once: no stagger, no bounce, no spinning rays, and the chest is already open.",
    "The component never gives anything. `onClaim` is your cue to update the game state.",
  ],
};
