var e=`import * as React from "react";
import { SpatialItemCard, type SpatialCardData } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";
import { Fish, Pumpkin, Sprout } from "@/docs/art";
import { Gem, Lantern } from "@/docs/art/game";

/** The kit's metres per design px. */
const CARD_PX = 0.00375;

/** A card is 7/5 as tall as it is wide; \`width\` in design px. */
const cardHeight = (width: number) => (width * 7) / 5;

/** The cards of the row, each at its width in design px: the 2D demo's four, and the unowned silhouette at its end. */
const ROW = [240, 240, 240, 320, 160];
/** The gap the 2D demo keeps between its cards (.flex gap-6: --gz-space-6), in design px. */
const GAP = 24;
/** The row as one board, in design px: as wide as its cards and their gaps, as tall as its tallest card. */
const ROW_WIDTH = ROW.reduce((sum, one) => sum + one, 0) + (ROW.length - 1) * GAP;
const ROW_HEIGHT = Math.max(...ROW.map(cardHeight));
/** The row fills the stage by the rule every board the demos show follows (stage-fit.ts): it stands on the console,
 * as far as the camera stands back, and is shrunk only as far as that rule shrinks a board. */
const STAGE = fitStage(ROW_WIDTH, ROW_HEIGHT);

/** The village set of the 2D demo, its pieces read as strings. */
const CARP: SpatialCardData = {
  id: "carp",
  name: "River Carp",
  icon: <Fish />,
  rarity: "uncommon",
  element: "water",
  stat: { label: "HP", value: "60" },
  type: "Fish · River",
  abilities: [{ name: "Splash", cost: "1", value: "20", text: "Water two plots next to this card." }],
  flavor: "Jumps highest at dawn, near the bamboo bridge.",
  footer: { number: "012/060", set: "Village Set" },
};
const LANTERN: SpatialCardData = {
  id: "lantern",
  name: "Paper Lantern",
  icon: <Lantern />,
  rarity: "epic",
  element: "ember",
  stat: { label: "HP", value: "80" },
  type: "Decor · Festival",
  abilities: [
    { name: "Warm Glow", cost: "1", text: "Friends who visit stay one more turn." },
    { name: "Night Market", cost: "3", value: "50", text: "Earn 50 coins after sunset." },
  ],
  footer: { number: "041/060", set: "Village Set" },
};
const GEM: SpatialCardData = {
  id: "gem",
  name: "Moon Gem",
  icon: <Gem />,
  rarity: "legendary",
  element: "moon",
  stat: { label: "HP", value: "150" },
  type: "Treasure",
  abilities: [{ name: "Full Moon", cost: "3", value: "99", text: "Once a game: every crop grows at once." }],
  flavor: "Only appears when the moon is full.",
  footer: { number: "060/060", set: "Village Set" },
  badge: "New",
};
const SPROUT: SpatialCardData = {
  id: "sprout",
  name: "Corn Sprout",
  icon: <Sprout />,
  rarity: "common",
  element: "leaf",
  stat: { label: "HP", value: "40" },
  type: "Seed · Summer",
  abilities: [{ name: "Grow", cost: "1", value: "10", text: "Draw a card." }],
  footer: { number: "003/060", set: "Village Set" },
};
const PUMPKIN: SpatialCardData = {
  id: "pumpkin",
  name: "Giant Pumpkin",
  icon: <Pumpkin />,
  rarity: "rare",
  element: "earth",
  stat: { label: "HP", value: "120" },
  type: "Crop · Autumn",
  abilities: [{ name: "Heavy Harvest", cost: "2", value: "×3", text: "Your next harvest gives three times the coins." }],
  flavor: "Took a whole season and a lot of patience.",
  footer: { number: "027/060", set: "Village Set" },
};

/** The row of cards on the console: each at its own width, the 2D demo's gap between them, every card on the row's foot. */
function OnDesk({ children }: { children: React.ReactNode[] }) {
  let left = -ROW_WIDTH / 2;
  return (
    <group position={STAGE.position} scale={STAGE.scale}>
      {React.Children.map(children, (child, i) => {
        const width = ROW[i];
        const centre = left + width / 2;
        left += width + GAP;
        const foot = (cardHeight(width) - ROW_HEIGHT) / 2;
        return <group position={[centre * CARD_PX, foot * CARD_PX, 0]}>{child}</group>;
      })}
    </group>
  );
}

export default function SpatialItemCardDemo() {
  const [tilt, setTilt] = React.useState(true);
  const [picked, setPicked] = React.useState("lantern");
  const [log, setLog] = React.useState("");
  return (
    <SpatialDemoFrame
      toggles={[{ id: "tilt", label: "Tilt", checked: tilt, onChange: setTilt }]}
      status={log || \`Chosen: \${picked}\`}
      camera={STAGE.camera}
      target={STAGE.target}
      orbit={STAGE.orbit}
    >
      <GoozzConsole />
      {/* The village set, its states side by side: the epic lantern chosen (its reward ring and its 8px rise, its
         holo foil over the face), the legendary moon gem turned to its back, the rare pumpkin at lg — every part of
         it scaled by its width — and, at the end, the corn sprout's silhouette for a card that is not collected
         yet. Rest on a card and it leans toward the pointer, its foil and glare following; press one and it is
         chosen (or, with Flip on the console, it turns over). */}
      <OnDesk>
        <SpatialItemCard card={CARP} tilt={tilt} onSelect={(c) => setLog(\`Played \${c.name}.\`)} />
        <SpatialItemCard card={LANTERN} tilt={tilt} selected={picked === "lantern"} onSelect={(c) => { setPicked(c.id); setLog(\`Chose \${c.name}.\`); }} />
        <SpatialItemCard card={GEM} tilt={tilt} defaultFlipped onFlippedChange={(f) => setLog(f ? "The Moon Gem turns to its back." : "The Moon Gem turns face up.")} flipOnClick />
        <SpatialItemCard card={PUMPKIN} size={320} tilt={tilt} onSelect={(c) => setLog(\`Played \${c.name}.\`)} />
        {/* The silhouette: the sunken face, the dashed edge carried by its wash, the "???" and "Not collected
            yet" of the rule, the art in brightness(0). */}
        <SpatialItemCard card={SPROUT} size="sm" owned={false} />
      </OnDesk>
    </SpatialDemoFrame>
  );
}
`;export{e as default};