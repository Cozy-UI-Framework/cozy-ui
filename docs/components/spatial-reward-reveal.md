# Spatial Reward Reveal

3D reward reveal, the .gz-reward of the kit: a celebration over the scene for what the player won. A hero stands at the top (a chest, a level badge with its level, or a star, or a node of your own), then each reward pops in after the last, one stagger apart, with its amount and rarity; epic and legendary rewards glow. The game decides what was won: onClaim closes the reveal and grants it.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-reward-reveal/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-reward-reveal`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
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
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| open | `boolean` | `required` | Whether the reveal is shown. |
| onOpenChange | `(open) => void` | – | Escape and a press outside ask to close. |
| variant | `"chest" \| "level-up" \| "generic"` | `"generic"` | The hero at the top. |
| title | `string` | `required` | The title. It names the dialog for a screen reader. |
| subtitle | `string` | – | The line under the title; without it, the sentence the rewards are read as. |
| level | `ReactNode` | – | The new level, shown inside the level-up badge. |
| hero | `ReactNode` | – | Replaces the built-in hero: a node of your own, where the hero stands. |
| rewards | `RevealReward<T>[]` | `required` | What was won: { id, icon?, name, amount?, rarity?, data? }. |
| rarities | `Record<string, { label, color }>` | `the kit's five` | Rarity names and colours, for your own rarities. |
| onClaim | `() => void` | – | The Claim button was pressed. Close the reveal and grant the rewards here. |
| secondaryAction | `{ label, onClick, disabled? }` | – | A second button beside Claim, e.g. Claim ×2 after an ad. |
| stagger | `number` | `140` | Milliseconds between one reward's pop and the next. |
| showCloseButton | `boolean` | `false` | Show the corner close button. Escape and an outside press always close. |
| labels | `Partial<RewardRevealLabels>` | `the 2D strings` | Overrides any built-in string: rewards, received, claim, none. |
| id | `string` | `auto` | Stable id for SpatialA11yMirror. The rewards are a list named "Rewards"; each reward a listitem. |
| distance | `number` | `the dialog's own` | How far in front of the camera the board stands, in metres. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic, or Liquid Glass. |

Built on the kit's dialog (SpatialDialog), so it opens, closes and is read as the dialog is. Its numbers are the rule's: the hero heights, the tile's size and padding, the list's gaps, the pop's 560 ms and the stagger (`reward-reveal-state.ts`).

Each reward pops on its own delay (520 ms, and one stagger for each reward before it), as the rule's `calc()` gives it: the kit does not carry the calc() stagger whole, so the delay is written per reward (PLAYBOOK section 6), and a test holds the timings to the stylesheet.

The sentence the rewards are read as is the live status for a screen reader, and the reward's listitem says its name, amount and rarity.

Not carried yet: the chest's drawing (the chest is a rounded tile of the reward tone, its lid does not open), the level badge's arrow (it reads a plus when no level is given), the rays and the sparks round the hero, the glow's box-shadow of epic and legendary rewards (the delay is carried), the title's and subtitle's rise, and the narrow hero of the phone breakpoint.

Not a `SpatialList` in a `SpatialScroller`: the reveal is the rewards of one claim, a fixed set of a few pieces laid out in a grid of the rule's width and shown whole in the dialog. A reveal of a long list of rewards is not what it is for.

### Example

```tsx
import * as React from "react";
import { SpatialButton, SpatialRewardReveal, type SpatialRevealReward } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";
import { Coin, Grain } from "@/docs/art";
import { Gem } from "@/docs/art/game";

/** The reveal stands in front of the camera; the console's wall has the button that opens it. */
const OPEN = { x: -0.4, y: 0.36, width: 0.4 };
const STAGE = fitStage(520, 520, { centre: [0, 0.25, 0.03] });

const REWARDS: SpatialRevealReward[] = [
  { id: "coins", name: "Coins", amount: 40, icon: <Coin /> },
  { id: "seeds", name: "Rice seeds", amount: 12, rarity: "common", icon: <Grain /> },
  { id: "charm", name: "Lucky charm", rarity: "epic", icon: <Gem /> },
];

export default function SpatialRewardRevealDemo() {
  const [open, setOpen] = React.useState(false);
  const [status, setStatus] = React.useState("Open the chest on the console.");
  return (
    <SpatialDemoFrame status={status} camera={STAGE.camera} target={STAGE.target} orbit={STAGE.orbit}>
      <GoozzConsole />
      <SpatialButton id="demo-reveal-open" label="Open the chest" width={OPEN.width} position={[OPEN.x, OPEN.y, 0.02]} onPress={() => setOpen(true)} />
      <SpatialRewardReveal
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setStatus("Closed the chest without claiming.");
        }}
        variant="chest"
        title="You found a chest!"
        subtitle="Three things were inside."
        rewards={REWARDS}
        onClaim={() => {
          setOpen(false);
          setStatus("Claimed 40 coins, 12 rice seeds and a lucky charm.");
        }}
        // The board is taller than the view at the dialog's own distance: it stands a little farther, so all of it shows.
        distance={3.2}
      />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-reward-reveal.tsx)

```tsx
// The kit's reward reveal with real depth (.gz-reward in components.css, its Liquid Glass half in glass.css, drawn in 2D by
// RewardReveal in src/components/ui/reward-reveal.tsx): a celebration over the scene, a hero (a chest, a level badge, or a
// star), then the rewards pop in one after another and the Claim button. It is the kit's dialog, with the rewards as a list on
// the mirror. The game decides what was won; this shows it and reports the claim. The arithmetic and the rule's words, the
// delay of each reward's pop, are in reward-reveal-state.ts.
import * as React from "react";
import type { GoozzSpatialMaterial } from "../material";
import { SpatialIcon } from "../icon";
import { SpatialImage } from "../image";
import { useSpatialNote, useSpatialGroup, SpatialGroupContext } from "../input";
import { useSpatialPose, useKitAnimation } from "../use-motion";
import { SpatialPoseGroup } from "../pose-group";
import { SpatialSurface, useSpatialFrame, type SpatialBox } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import type { SpatialTextStyle } from "../text-style";
import { useGoozzSpatialTheme } from "../theme";
import { rarityLabel } from "../item-info-state";
import { SpatialButton } from "./spatial-button";
import { SpatialDialog, useSpatialDialogFlow } from "./spatial-dialog";
import {
  DEFAULT_REVEAL_LABELS,
  REVEAL_RULE,
  REVEAL_TIMING,
  popAnimation,
  revealColumns,
  revealRewardText,
  revealSummary,
  type RewardRevealLabels,
} from "../reward-reveal-state";

/** One thing the player received. `icon` is a node the app gives, or an image URL. */
export type SpatialRevealReward<T = unknown> = {
  id: string;
  icon?: React.ReactNode | string;
  name: string;
  /** How many. Shown as "×3" when above 1. */
  amount?: number;
  /** common, uncommon, rare, epic, legendary, or your own key in `rarities`. */
  rarity?: string;
  /** Your own object. */
  data?: T;
};

export type SpatialRewardRevealProps<T = unknown> = {
  id?: string;
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The hero at the top: a chest that opens, a level badge, or a star. Default "generic". */
  variant?: "chest" | "level-up" | "generic";
  /** The title of the reveal (it names the dialog for a screen reader). */
  title: string;
  /** The line under the title. */
  subtitle?: string;
  /** The new level, shown inside the level-up badge. */
  level?: React.ReactNode;
  /** Replaces the built-in hero: a node the app gives, placed where the hero stands. */
  hero?: React.ReactNode;
  rewards: SpatialRevealReward<T>[];
  /** What each rarity is called and what colour it is. */
  rarities?: Record<string, { label: string; color: string }>;
  /** Called by the primary button. Close the modal (and give the rewards) here. */
  onClaim?: () => void;
  /** A second button next to Claim, e.g. "Claim ×2" after watching an ad. */
  secondaryAction?: { label: string; onClick: () => void; disabled?: boolean };
  /** Delay between rewards in ms. Default 140. Reduced motion shows them all at once. */
  stagger?: number;
  /** Show the corner close button. Escape and the outside press always call onOpenChange(false). Default false. */
  showCloseButton?: boolean;
  /** Override built-in text for translation. */
  labels?: Partial<RewardRevealLabels>;
  /** How far in front of the camera the board stands, in metres: farther, the whole of a long reveal is in view. Default: the dialog's own. */
  distance?: number;
  material?: GoozzSpatialMaterial;
};

const style = (size: number, weight: number, lineHeight: number): SpatialTextStyle => ({ size, weight, lineHeight });

/** One reward's tile: its face, its icon, its amount pill and its name and rarity, popping in on its own delay. */
function RewardTile<T>({ reward, index, open, stagger, rarities, box, material }: {
  reward: SpatialRevealReward<T>;
  index: number;
  open: boolean;
  stagger: number;
  rarities?: Record<string, { label: string; color: string }>;
  box: SpatialBox;
  material?: GoozzSpatialMaterial;
}) {
  const frame = useSpatialFrame();
  const { tokens, px } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const pop = useSpatialPose(useKitAnimation(popAnimation(index, stagger)), open, open);
  useSpatialNote(`reward-${reward.id}`, "listitem", revealRewardText(reward, rarities));
  if (!frame) return null;
  const R = REVEAL_RULE;
  const cx = box.x + box.width / 2;
  const nameStyle = style(R.namePx, R.nameWeight, R.nameLineHeight);
  const nameH = measure(reward.name, nameStyle, box.width - 2 * R.itemPadX).height;
  const rarity = rarityLabel(reward.rarity, rarities);
  const rarityH = rarity ? measure(rarity, style(R.rarityPx, tokens.font.weightRegular, R.rarityLineHeight), box.width).height : 0;
  const iconY = box.y + R.itemPadTop + R.icon / 2;
  const nameY = box.y + R.itemPadTop + R.icon + R.itemGap + nameH / 2;
  const rarityY = nameY + nameH / 2 + R.itemGap + rarityH / 2;
  return (
    <SpatialPoseGroup pose={pop}>
      <group position={frame.place(box, 0)}>
        <SpatialSurface
          size={[box.width * px(1), box.height * px(1)]}
          tone="surface"
          relief="flat"
          finish="plain"
          depth={0}
          border={tokens.border.thick}
          radius={tokens.radius.lg}
          band={0}
          animate={false}
          material={material}
        />
      </group>
      {typeof reward.icon === "string" ? (
        <SpatialImage src={reward.icon} fit="contain" size={{ width: R.icon, height: R.icon }} />
      ) : reward.icon != null ? (
        <SpatialIcon icon={reward.icon as React.ReactNode} size={R.icon} at={{ x: cx, y: iconY }} lift={1} material={material} />
      ) : null}
      {reward.amount != null && reward.amount > 1 && (
        <SpatialText variant={style(R.amountPx, R.amountWeight, R.amountLineHeight)} tone="auto" align="center" box={{ x: box.x + box.width + R.amountRight - R.amountMinWidth / 2, y: box.y + R.amountTop + R.amountLineHeight * R.amountPx / 2 }} lift={2} material={material}>
          {`×${reward.amount}`}
        </SpatialText>
      )}
      <SpatialText variant={nameStyle} align="center" box={{ x: cx, y: nameY }} maxWidth={box.width - 2 * R.itemPadX} lift={1} material={material}>
        {reward.name}
      </SpatialText>
      {rarity && (
        <SpatialText variant={style(R.rarityPx, tokens.font.weightRegular, R.rarityLineHeight)} tone="muted" align="center" box={{ x: cx, y: rarityY }} lift={1} material={material}>
          {rarity}
        </SpatialText>
      )}
    </SpatialPoseGroup>
  );
}

/** The hero at the top of the reveal: a chest, a level badge or a star, or the node the app gives, on its box of the board. */
function RevealHero({ variant, level, hero, material }: { variant: "chest" | "level-up" | "generic"; level?: React.ReactNode; hero?: React.ReactNode; material?: GoozzSpatialMaterial }) {
  const flow = useSpatialDialogFlow();
  const frame = useSpatialFrame();
  const { tokens, px } = useGoozzSpatialTheme(material);
  if (!flow || !frame) return null;
  const R = REVEAL_RULE;
  const width = flow.width;
  const cx = width / 2;
  const cy = flow.at + R.heroHeight / 2;
  if (hero != null) {
    return <SpatialIcon icon={hero} size={R.bigStar} at={{ x: cx, y: cy }} lift={1} material={material} />;
  }
  if (variant === "chest") {
    const box = { x: cx - R.chestW / 2, y: cy - R.chestH / 2, width: R.chestW, height: R.chestH };
    return (
      <group position={frame.place(box, 0)}>
        <SpatialSurface size={[box.width * px(1), box.height * px(1)]} tone="reward" relief="flat" finish="plain" depth={0} border={tokens.border.thick} radius={tokens.radius.md} band={0} animate={false} material={material} />
      </group>
    );
  }
  if (variant === "level-up") {
    const box = { x: cx - R.badge / 2, y: cy - R.badge / 2, width: R.badge, height: R.badge };
    return (
      <>
        <group position={frame.place(box, 0)}>
          <SpatialSurface size={[box.width * px(1), box.height * px(1)]} tone="reward" shape="circle" relief="flat" finish="plain" depth={0} border={tokens.border.thick} band={0} animate={false} material={material} />
        </group>
        <SpatialText variant={style(R.badgeLevelPx, tokens.font.weightStrong, 1)} tone="auto" align="center" box={{ x: cx, y: cy }} lift={2} material={material}>
          {level != null ? String(level) : "+"}
        </SpatialText>
      </>
    );
  }
  return (
    <SpatialText variant={style(R.bigStar, tokens.font.weightStrong, 1)} tone="reward" align="center" box={{ x: cx, y: cy }} lift={1} material={material}>
      {"★"}
    </SpatialText>
  );
}

/** The body of the reveal: the hero, the rewards in their row, the live sentence and the actions. */
function RevealBody<T>({ rewards, open, stagger, rarities, labels, variant, level, hero, onClaim, secondaryAction, material, id }: {
  rewards: SpatialRevealReward<T>[];
  open: boolean;
  stagger: number;
  rarities?: Record<string, { label: string; color: string }>;
  labels: RewardRevealLabels;
  variant: "chest" | "level-up" | "generic";
  level?: React.ReactNode;
  hero?: React.ReactNode;
  onClaim?: () => void;
  secondaryAction?: { label: string; onClick: () => void; disabled?: boolean };
  material?: GoozzSpatialMaterial;
  id: string;
}) {
  const flow = useSpatialDialogFlow();
  const { tokens } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const summary = revealSummary(labels, rewards.map((r) => revealRewardText(r, rarities)));
  const group = useSpatialGroup(`${id}-rewards`, labels.rewards, "list");
  useSpatialNote(`${id}-said`, "status", summary);
  if (!flow) return null;
  const R = REVEAL_RULE;
  const width = flow.width;
  const cols = revealColumns(rewards.length, width);
  const cellW = Math.min(R.itemMax, (width - (cols - 1) * R.listGapX) / cols);
  const rowsCount = Math.ceil(rewards.length / cols);
  const cellH = R.itemPadTop + R.icon + R.itemGap + measure("Ag", style(R.namePx, R.nameWeight, R.nameLineHeight), cellW).height + R.itemGap + R.itemPadBottom + R.rarityPx * R.rarityLineHeight;
  const gridTop = flow.at + R.heroHeight + tokens.space["3"];
  const actionsTop = gridTop + rowsCount * cellH + Math.max(0, rowsCount - 1) * R.listGapY + R.listMarginTop + R.actionsMarginTop + tokens.space["3"];
  return (
    <SpatialGroupContext.Provider value={group}>
      <RevealHero variant={variant} level={level} hero={hero} material={material} />
      {rewards.map((r, i) => {
        const row = Math.floor(i / cols);
        const column = i % cols;
        const rowCount = Math.min(cols, rewards.length - row * cols);
        const offset = (width - (rowCount * cellW + (rowCount - 1) * R.listGapX)) / 2;
        const x = offset + column * (cellW + R.listGapX);
        const y = gridTop + row * (cellH + R.listGapY);
        return <RewardTile key={r.id} reward={r} index={i} open={open} stagger={stagger} rarities={rarities} box={{ x, y, width: cellW, height: cellH }} material={material} />;
      })}
      <SpatialButton id={`${id}-claim`} label={labels.claim} variant="reward" size="sm" box={{ x: 0, y: actionsTop, width: secondaryAction ? width / 2 - tokens.space["3"] / 2 : width, height: R.claimHeight }} material={material} onPress={() => onClaim?.()} />
      {secondaryAction && (
        <SpatialButton id={`${id}-second`} label={secondaryAction.label} variant="secondary" size="sm" disabled={secondaryAction.disabled} box={{ x: width / 2 + tokens.space["3"] / 2, y: actionsTop, width: width / 2 - tokens.space["3"] / 2, height: R.claimHeight }} material={material} onPress={secondaryAction.onClick} />
      )}
    </SpatialGroupContext.Provider>
  );
}

/** The celebration: the rewards pop in one by one over the scene, and the player claims them. */
function SpatialRewardReveal<T = unknown>({
  id, open, onOpenChange, variant = "generic", title, subtitle, level, hero, rewards, rarities, onClaim, secondaryAction,
  stagger = REVEAL_TIMING.stagger, showCloseButton = false, labels: labelsProp, distance, material,
}: SpatialRewardRevealProps<T>) {
  const labels: RewardRevealLabels = { ...DEFAULT_REVEAL_LABELS, ...labelsProp };
  const groupId = id ?? `spatial-reward-reveal-${React.useId()}`;
  const summary = revealSummary(labels, rewards.map((r) => revealRewardText(r, rarities)));
  return (
    <SpatialDialog
      trigger={<group />}
      title={title}
      description={subtitle ?? summary}
      open={open}
      onOpenChange={onOpenChange}
      showCloseButton={showCloseButton}
      width={REVEAL_RULE.maxWidth}
      distance={distance}
      material={material}
    >
      <RevealBody
        rewards={rewards}
        open={open}
        stagger={stagger}
        rarities={rarities}
        labels={labels}
        variant={variant}
        level={level}
        hero={hero}
        onClaim={onClaim}
        secondaryAction={secondaryAction}
        material={material}
        id={groupId}
      />
    </SpatialDialog>
  );
}

export { SpatialRewardReveal };
```

npm: `import { SpatialRewardReveal } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { SpatialRevealReward } from "@0xtrou/goozz-ui/spatial"`
