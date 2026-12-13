var e=`import type { SVGProps } from "react";
import type { GameItem } from "@/components/ui/game-core";
import type { PlotCrop, PlotTile } from "@/components/ui/plot-grid";
import { Grain, Pumpkin, Sprout } from "@/docs/art";
import { Hoe, WateringCan } from "@/docs/art/game";

/* Crops, stage icons and a tool hotbar shared by the Plot Grid examples. */

type P = SVGProps<SVGSVGElement>;
const O = "var(--gz-outline)";
const common = { strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

/** A tiny two-leaf seedling. */
export const Seedling = (p: P) => (
  <svg viewBox="0 0 48 48" aria-hidden {...p} {...common}>
    <path d="M24 40V30" stroke={O} strokeWidth="3.2" />
    <path d="M24 31c-1-5-4-7-9-7 0 5 3 7 9 7Z" fill="#8DB84A" stroke={O} strokeWidth="3" />
    <path d="M24 29c1-5 4-7 9-7 0 5-3 7-9 7Z" fill="#6F9440" stroke={O} strokeWidth="3" />
  </svg>
);
/** Green rice stalks, still unripe. */
export const GreenRice = (p: P) => (
  <svg viewBox="0 0 48 48" aria-hidden {...p} {...common}>
    <path d="M14 42c0-12 2-20 6-28M24 42V8M34 42c0-12-2-20-6-28" fill="none" stroke={O} strokeWidth="6" />
    <path d="M14 42c0-12 2-20 6-28M24 42V8M34 42c0-12-2-20-6-28" fill="none" stroke="#7DA83F" strokeWidth="2.6" />
    {[[20, 14], [24, 8], [28, 14]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="2.600" ry="4" fill="#B9D470" stroke={O} strokeWidth="2" />)}
  </svg>
);
/** A small green pumpkin on its vine. */
export const GreenPumpkin = (p: P) => (
  <svg viewBox="0 0 48 48" aria-hidden {...p} {...common}>
    <path d="M24 22c-1-4 1-7 5-8" fill="none" stroke="#557A2C" strokeWidth="4" />
    <path d="M6 40c5-3 9-3 12-1" fill="none" stroke="#557A2C" strokeWidth="3.600" />
    <ellipse cx="24" cy="32" rx="12" ry="10" fill="#8DB84A" stroke={O} strokeWidth="3" />
    <ellipse cx="24" cy="32" rx="5" ry="10" fill="#A6CB62" stroke={O} strokeWidth="2.600" />
  </svg>
);
/** A woven harvest basket. */
export const Basket = (p: P) => (
  <svg viewBox="0 0 48 48" aria-hidden {...p} {...common}>
    <path d="M12 22c0-12 24-12 24 0" fill="none" stroke={O} strokeWidth="3.200" />
    <path d="M6 22h36l-4 18a4 4 0 0 1-4 3H14a4 4 0 0 1-4-3Z" fill="#C99456" stroke={O} strokeWidth="3" />
    <path d="M9 29h30M11 36h26M18 24l2 18M30 24l-2 18" fill="none" stroke="#9B6B35" strokeWidth="2.200" />
  </svg>
);

export const RICE: PlotCrop = { name: "Rice", icon: <Grain />, stageIcons: [<Seedling />, <Sprout />, <GreenRice />] };
export const PUMPKIN: PlotCrop = { name: "Pumpkin", icon: <Pumpkin />, stageIcons: [<Seedling />, <Sprout />, <GreenPumpkin />] };
export const CROPS: Record<string, PlotCrop & { seconds: number }> = {
  rice: { ...RICE, seconds: 16 },
  pumpkin: { ...PUMPKIN, seconds: 32 },
};

/** The tool the hotbar item stands for; PlotGrid hands it back untouched. */
export type FarmTool = { tool: "hoe" | "water" | "seed" | "harvest"; crop?: string };

export const HOTBAR: (GameItem | null)[] = [
  { id: "hoe", name: "Iron hoe", icon: <Hoe />, rarity: "uncommon", type: "Tool", description: "Tills empty ground. Clears withered plants.", corner: "1", data: { tool: "hoe" } satisfies FarmTool },
  { id: "can", name: "Watering can", icon: <WateringCan />, rarity: "common", type: "Tool", description: "Waters tilled and planted plots.", corner: "2", data: { tool: "water" } satisfies FarmTool },
  { id: "rice", name: "Rice seeds", icon: <Grain />, rarity: "common", type: "Seed", description: "Ready in 16 seconds here.", corner: "3", data: { tool: "seed", crop: "rice" } satisfies FarmTool },
  { id: "pumpkin", name: "Pumpkin seeds", icon: <Pumpkin />, rarity: "rare", type: "Seed", description: "Ready in 32 seconds here.", corner: "4", data: { tool: "seed", crop: "pumpkin" } satisfies FarmTool },
  { id: "basket", name: "Harvest basket", icon: <Basket />, rarity: "common", type: "Tool", description: "Picks ripe crops.", corner: "5", data: { tool: "harvest" } satisfies FarmTool },
];

/** A 4 by 3 starter field, timed from \`now\`. */
export function startField(now = Date.now()): PlotTile[] {
  return [
    { id: "a1", state: "growing", crop: RICE, plantedAt: now - 11_000, endsAt: now + 5_000 },
    { id: "a2", state: "ready", crop: RICE },
    { id: "a3", state: "tilled", watered: true },
    { id: "a4", state: "locked" },
    { id: "b1", state: "growing", crop: PUMPKIN, plantedAt: now - 8_000, endsAt: now + 24_000, watered: true },
    { id: "b2", state: "empty" },
    { id: "b3", state: "withered", crop: RICE },
    { id: "b4", state: "locked" },
    { id: "c1", state: "tilled" },
    { id: "c2", state: "empty" },
    { id: "c3", state: "empty", fertilized: true },
    { id: "c4", state: "locked" },
  ];
}

/** The simple rules of the sample farm. They live in the example, not in PlotGrid. */
export function applyTool(tile: PlotTile, tool: FarmTool | null | undefined, now = Date.now()): { tile: PlotTile; gain?: string } {
  if (!tool) return { tile };
  switch (tool.tool) {
    case "hoe":
      if (tile.state === "empty") return { tile: { ...tile, state: "tilled" } };
      if (tile.state === "withered") return { tile: { ...tile, state: "empty", crop: undefined, plantedAt: undefined, endsAt: undefined, watered: false } };
      return { tile };
    case "water":
      return ["tilled", "planted", "growing"].includes(tile.state) && !tile.watered ? { tile: { ...tile, watered: true } } : { tile };
    case "seed": {
      const crop = tool.crop ? CROPS[tool.crop] : undefined;
      if (tile.state !== "tilled" || !crop) return { tile };
      const ms = crop.seconds * 1000 * (tile.watered ? 0.75 : 1);
      return { tile: { ...tile, state: "growing", crop, plantedAt: now, endsAt: now + ms } };
    }
    case "harvest":
      if (tile.state === "ready") return { tile: { ...tile, state: "tilled", crop: undefined, plantedAt: undefined, endsAt: undefined, watered: false }, gain: tile.crop?.name };
      if (tile.state === "withered") return { tile: { ...tile, state: "tilled", crop: undefined, watered: false } };
      return { tile };
  }
}
`;export{e as default};