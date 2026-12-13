# Spatial Quest Log

3D quest log: the player's quests. The Active tab holds the quests in progress and the ones complete and waiting to be claimed; the Completed tab holds the claimed and the failed ones. Press a quest to see its details: who gave it, its objectives with their bars, its rewards, its time left. Claim pays a complete quest, Track pins it for the HUD, and Abandon asks first, in a dialog, before it removes the quest. The game owns every quest and its status; the log draws them and reports what the player did.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-quest-log/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-quest-log`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialQuestLog } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialQuestLog
      quests={quests}
      onClaim={(q) => claim(q.id)}
      onTrack={(q, tracked) => track(q.id, tracked)}
      onAbandon={(q) => abandon(q.id)}
    />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| quests | `SpatialQuest[]` | `required` | { id, title, description?, giver?, objectives, rewards?, status, endsAt?, tracked?, data? }. The status is active, complete, claimed or failed. |
| selectedId / defaultSelectedId | `string \| null` | `null` | The quest picked: controlled, or uncontrolled. |
| onSelect | `(quest \| null) => void` | – | Called with the quest picked, or null when it is picked again. |
| filter / defaultFilter | `"active" \| "completed"` | `"active"` | The tab: controlled, or uncontrolled. |
| onFilterChange | `(filter) => void` | – | Called when a tab is pressed. |
| onClaim | `(quest) => void` | – | Claim pays a complete quest: set its status to claimed and grant the rewards. |
| onTrack | `(quest, tracked) => void` | – | Track pins or unpins the quest for the HUD: update tracked. |
| onAbandon | `(quest) => void` | – | Called once the player confirms abandoning an active quest. Without it, the button is hidden. |
| currencies | `Record<string, { label, icon?, color? }>` | – | The currencies for the reward chips, by id. |
| labels | `Partial<QuestLogLabels>` | `the 2D strings` | Overrides any built-in string: log, tabs, empty, pick, objectives, rewards, from, time, claim, track, abandon, the abandon dialog and the tracker. |
| distance | `number` | `the dialog's own` | How far in front of the camera the abandon dialog stands, in metres. Farther away, more of the view it has to stand in. |
| id / material | `string / "plastic" \| "glass"` | `auto / inherits` | Stable id for SpatialA11yMirror; plastic or Liquid Glass. |
| position / rotation / scale / box / lift | `` | – | Placement, as every Spatial piece: in metres, or centred on a box of a board in design px. |

The log is 360 design px wide, a list above and the details below (the 2D wide layout, side by side, is not carried). Rewards are the kit's reward chip, one to a row. Abandon is the kit's dialog: its button asks, the confirm abandons.

Not carried: the HUD tracker as its own chip row (the tracked quests are named in one line under the details), the arrow keys between the tabs, and the time left's live countdown (it is read once per render).

On the SpatialA11yMirror the quests are a `list` named "Quest log" of listitems, each a button named by its title; the tabs are a tab list.

### Example

```tsx
import * as React from "react";
import { SpatialQuestLog, type SpatialQuest } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";
import { MEASURED_STAND, MeasuredBoard } from "@/docs/spatial/stage-measure";
import { CURRENCIES } from "@/docs/examples/economy-data";

/** The camera: 1.5 m in front of the board's centre; the board is fitted by the stage rule for what it draws (MeasuredBoard). */
const FRAME = fitStage(1, 1, { centre: MEASURED_STAND, distance: 1.5 });

const START: SpatialQuest[] = [
  { id: "rice", title: "Rice for Granny Lan", description: "She needs ten rice seeds for the festival.", giver: { name: "Granny Lan" }, objectives: [{ id: "a", label: "Plant rice", current: 3, target: 10 }], rewards: [{ currency: "coin", amount: 120 }], status: "active", tracked: true },
  { id: "lantern", title: "Lanterns for the night", description: "Hang lanterns along the lane.", giver: { name: "Mio" }, objectives: [{ id: "b", label: "Hang lanterns", current: 4, target: 4 }], rewards: [{ currency: "coin", amount: 80 }], status: "complete" },
  { id: "fish", title: "Fish for the pond", objectives: [{ id: "c", label: "Catch carp", current: 1, target: 3 }], status: "active" },
  { id: "old", title: "Dig the old well", objectives: [{ id: "d", label: "Dig", current: 5, target: 5 }], rewards: [{ currency: "coin", amount: 40 }], status: "claimed" },
];

export default function SpatialQuestLogDemo() {
  const [quests, setQuests] = React.useState(START);
  const [filter, setFilter] = React.useState<"active" | "completed">("active");
  const [status, setStatus] = React.useState("Press a quest for its details");
  const update = (id: string, change: Partial<SpatialQuest>) => setQuests((list) => list.map((q) => (q.id === id ? { ...q, ...change } : q)));
  return (
    <SpatialDemoFrame status={status} camera={FRAME.camera} target={FRAME.target} orbit={{ minDistance: 0.6, maxDistance: 4.8 }}>
      <GoozzConsole />
      <MeasuredBoard distance={1.5}>
      <SpatialQuestLog
        id="demo-quests"
        distance={2.2}
        quests={quests}
        currencies={CURRENCIES}
        filter={filter}
        onFilterChange={(f) => { setFilter(f); setStatus(`Showing the ${f === "active" ? "active" : "completed"} quests`); }}
        onSelect={(q) => setStatus(q ? `${q.title}` : "Quest closed")}
        onClaim={(q) => { update(q.id, { status: "claimed" }); setStatus(`Claimed the rewards of ${q.title}`); }}
        onTrack={(q, tracked) => { update(q.id, { tracked }); setStatus(`${tracked ? "Tracking" : "Stopped tracking"} ${q.title}`); }}
        onAbandon={(q) => { update(q.id, { status: "failed" }); setStatus(`Abandoned ${q.title}`); }}
      />
      </MeasuredBoard>
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-quest-log.tsx)

```tsx
// The kit's quest log with real depth (.gz-quests in components.css, glass.css; drawn in 2D by
// src/components/ui/quest-log.tsx): a journal with Active and Completed tabs, a list of quests (each with its status and a
// bar of how far it has got), and a details panel for the one picked: its giver, what it asks (each objective with a bar),
// its rewards as reward chips, its time left, and its buttons. Claim pays a complete quest; Track pins it for the HUD;
// Abandon asks first, in a dialog, and only then calls onAbandon. The list is a list of listitems on the mirror, and the
// tabs a tab list. Not carried: the side-by-side layout of a wide board (the details always stand under the list), the HUD
// tracker as a separate chip row (the tracked quests are listed under the details), and the arrow keys between tabs.
import * as React from "react";
import { BUTTON } from "../button-state";
import { SpatialGroupContext, useSpatialControl, useSpatialGroup } from "../input";
import { SpatialList } from "../list";
import type { GoozzSpatialMaterial } from "../material";
import { SpatialProgress } from "./spatial-progress";
import { SpatialRewardChip, type RewardChipCurrency } from "../reward-chip";
import type { Reward } from "../reward-state";
import { SpatialScroller } from "../scroller";
import { SpatialSurface, useSpatialFrame, useSpatialPlacement, type SpatialBox } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import { SpatialTabs, SpatialTabsTrigger } from "./spatial-tabs";
import { SpatialButton } from "./spatial-button";
import { SpatialDialog, useSpatialDialogFlow } from "./spatial-dialog";
import {
  QUEST_LOG_LABELS, type QuestSpatialLabels, type QuestSpatialStatus, type QuestSpatialTab, fill, objectiveDone, questFraction, questsOn, statusWord, summaryText, timeLeftText,
} from "../quest-log-state";
import { formatDuration } from "../game-time";
import { useGoozzSpatialTheme } from "../theme";

/** One goal inside a quest, as the 2D QuestObjective is. */
export type SpatialQuestObjective = { id: string; label: string; current: number; target: number };

/** One quest, as the 2D Quest is, with its text as strings and its rewards as the reward chip's. */
export type SpatialQuest<T = unknown> = {
  id: string;
  title: string;
  description?: string;
  giver?: { name: string };
  objectives: SpatialQuestObjective[];
  rewards?: Reward[];
  status: QuestSpatialStatus;
  /** Deadline in epoch ms (Date.now() scale). Missing means no time limit. */
  endsAt?: number;
  tracked?: boolean;
  data?: T;
};

export type SpatialQuestLogProps<T = unknown> = {
  /** Stable id for SpatialA11yMirror: automatic when omitted. */
  id?: string;
  quests: SpatialQuest<T>[];
  /** Currencies for the reward chips, by id. */
  currencies?: Record<string, RewardChipCurrency>;
  /** Selected quest id. Controlled; pass null for none. */
  selectedId?: string | null;
  /** Initial selection when uncontrolled. */
  defaultSelectedId?: string | null;
  /** The player picked a quest (or picked it again to go back: null). */
  onSelect?: (quest: SpatialQuest<T> | null) => void;
  /** The tab. Controlled. */
  filter?: QuestSpatialTab;
  defaultFilter?: QuestSpatialTab;
  onFilterChange?: (filter: QuestSpatialTab) => void;
  /** The player pressed Claim on a complete quest. Set its status to "claimed" and grant the rewards. */
  onClaim?: (quest: SpatialQuest<T>) => void;
  /** The player pinned or unpinned a quest for the HUD. Update `tracked`. */
  onTrack?: (quest: SpatialQuest<T>, tracked: boolean) => void;
  /** The player confirmed abandoning an active quest. Without this the button is hidden. */
  onAbandon?: (quest: SpatialQuest<T>) => void;
  /** Override built-in text for translation. */
  labels?: Partial<QuestSpatialLabels>;
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Where the log stands in the frame around it, in design px: its centre. `position` is then not read. */
  box?: SpatialBox;
  /** How far the log stands off the face it is on, in design px, when `box` places it. */
  lift?: number;
  /** How far in front of the camera the abandon dialog stands, in metres: a longer one shows its buttons whole on a small view. */
  distance?: number;
};

/** The log's width in design px, the list's row height and gap, the bars and the reward chips' row: layout choices of the kit's demo. */
const LOG = { width: 360, row: 60, gap: 8, bar: 10, chip: 36 } as const;

/** One row of the list: its title, its status or summary, and a bar of how far it has got. */
function QuestRow<T>({ id, q, selected, labels, onPick, label: _label }: { id: string; q: SpatialQuest<T>; selected: boolean; labels: QuestSpatialLabels; onPick: () => void; /** The quest's title, as the row is named for the proofs. */ label: string }) {
  const frame = useSpatialFrame();
  const { px, tokens } = useGoozzSpatialTheme();
  const measure = useSpatialMeasure();
  const item = useSpatialGroup(`${id}-item`, q.title, "listitem");
  const control = useSpatialControl({ id: `${id}-press`, label: q.title, onPress: onPick });
  if (!frame) return null;
  const word = statusWord(q.status, labels) ?? summaryText(q, labels);
  const pad = tokens.space["3"];
  const wordW = measure(word, "tiny").width;
  return (
    <SpatialGroupContext.Provider value={item}>
      <SpatialSurface size={[LOG.width * px(1), LOG.row * px(1)]} finish="card" relief={selected ? "raised" : "flat"} tone={selected ? "info" : "surface"} radius={tokens.radius.md} border={tokens.border.thin} band={0} handlers={control.pointerHandlers} focus={control.state.focused} name={id} userData={{ spatialLabel: q.title }}>
        <SpatialText variant="label" box={{ x: pad, y: 6, width: LOG.width - 2 * pad - wordW - pad, height: 22 }}>{q.title}</SpatialText>
        <SpatialText variant="tiny" tone="muted" align="right" box={{ x: LOG.width - pad - wordW, y: 6, width: wordW, height: 22 }}>{word}</SpatialText>
        <SpatialProgress id={`${id}-bar`} label={`${q.title}, ${fill(labels.progress, { current: Math.round(questFraction(q) * 100), target: 100 })}`} value={Math.round(questFraction(q) * 100)} max={100} tone={q.status === "complete" ? "reward" : "success"} size="sm" box={{ x: pad, y: LOG.row - pad - LOG.bar, width: LOG.width - 2 * pad, height: LOG.bar }} />
      </SpatialSurface>
    </SpatialGroupContext.Provider>
  );
}

/** The layout of the details panel for a quest, in design px: where each part stands, and the panel's height. */
type DetailsLayout = { descH: number; objTop: number; objRow: number; rewardTop: number; rewardRow: number; buttonsTop: number; height: number };
function detailsLayout(q: SpatialQuest<unknown> | undefined, measure: (text: string, variant: "small", maxWidth?: number) => { height: number }, pad: number): DetailsLayout {
  const inner = LOG.width - 2 * pad;
  const descH = q?.description ? measure(q.description, "small", inner).height : 0;
  const objTop = pad + 42 + (descH ? descH + 8 : 0);
  const objRow = 18 + 6 + LOG.bar + 8;
  const objH = (q?.objectives.length ?? 0) * objRow;
  const rewardTop = objTop + objH + (objH ? 4 : 0);
  const rewardRow = (q?.rewards?.length ?? 0) * (LOG.chip + 4);
  const buttonsTop = rewardTop + rewardRow + (rewardRow ? 4 : 0);
  const height = buttonsTop + BUTTON.minHeight.sm + pad + 18 + pad;
  return { descH, objTop, objRow, rewardTop, rewardRow, buttonsTop, height };
}

/** The details of the quest picked, below the list: its giver, its words, its objectives, its rewards, its time and buttons. */
function Details<T>({
  q, labels, currencies, now, layout, onClaim, onTrack, onAbandon, top, material, distance,
}: {
  q: SpatialQuest<T> | undefined;
  labels: QuestSpatialLabels;
  currencies: Record<string, RewardChipCurrency>;
  now: number;
  layout: DetailsLayout;
  onClaim?: () => void;
  onTrack?: (tracked: boolean) => void;
  onAbandon?: () => void;
  top: number;
  material?: GoozzSpatialMaterial;
  distance?: number;
}) {
  const frame = useSpatialFrame();
  const { px, tokens } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  if (!frame) return null;
  const pad = tokens.space["3"];
  const inner = LOG.width - 2 * pad;
  if (!q) {
    return (
      <group position={frame.place({ x: 0, y: top, width: LOG.width, height: layout.height })}>
        <SpatialSurface size={[LOG.width * px(1), layout.height * px(1)]} finish="well" relief="sunken" radius={tokens.radius.md} border={0} band={0} name="details" userData={{ spatialLabel: labels.pick }}>
          <SpatialText variant="small" tone="muted" align="center" box={{ x: pad, y: layout.height / 2 - 10, width: inner, height: 20 }}>{labels.pick}</SpatialText>
        </SpatialSurface>
      </group>
    );
  }
  const left = timeLeftText(q.endsAt, now, q.endsAt != null ? formatDuration(q.endsAt - now, "short") : "", labels);
  const giver = q.giver ? `${labels.from} ${q.giver.name}` : "";
  const buttons: { key: string; node: React.ReactNode; w: number }[] = [];
  const btn = (label: string) => measure(label, "small").width + 2 * BUTTON.padX.sm;
  if (onClaim && q.status === "complete") buttons.push({ key: "claim", w: btn(labels.claim), node: <SpatialButton id={`${q.id}-claim`} label={labels.claim} variant="reward" size="sm" onPress={onClaim} box={{ x: 0, y: layout.buttonsTop, width: btn(labels.claim), height: BUTTON.minHeight.sm }} /> });
  if (onTrack) {
    const word = q.tracked ? labels.tracking : labels.track;
    buttons.push({ key: "track", w: btn(word), node: <SpatialButton id={`${q.id}-track`} label={word} variant="outline" size="sm" onPress={() => onTrack(!q.tracked)} box={{ x: 0, y: layout.buttonsTop, width: btn(word), height: BUTTON.minHeight.sm }} /> });
  }
  let x = pad;
  const placed = buttons.map((b) => {
    const at = x;
    x += b.w + tokens.space["3"];
    return <group key={b.key} position={[0, 0, 0]}>{React.cloneElement(b.node as React.ReactElement<{ box: SpatialBox }>, { box: { x: at, y: layout.buttonsTop, width: b.w, height: BUTTON.minHeight.sm } })}</group>;
  });
  return (
    <group position={frame.place({ x: 0, y: top, width: LOG.width, height: layout.height })}>
      <SpatialSurface size={[LOG.width * px(1), layout.height * px(1)]} finish="well" relief="sunken" radius={tokens.radius.md} border={0} band={0} name={q.id} userData={{ spatialLabel: q.title }}>
        <SpatialText variant="label" box={{ x: pad, y: pad, width: inner, height: 22 }}>{q.title}</SpatialText>
        {giver !== "" && <SpatialText variant="tiny" tone="muted" box={{ x: pad, y: pad + 24, width: inner, height: 16 }}>{giver}</SpatialText>}
        {q.description && <SpatialText variant="small" tone="muted" maxWidth={inner} box={{ x: pad, y: pad + 42, width: inner, height: layout.descH }}>{q.description}</SpatialText>}
        {q.objectives.map((o, i) => (
          <React.Fragment key={o.id}>
            <SpatialText variant="small" box={{ x: pad, y: layout.objTop + i * layout.objRow, width: inner, height: 18 }}>{`${o.label} · ${fill(labels.progress, { current: Math.min(o.current, o.target), target: o.target })}`}</SpatialText>
            <SpatialProgress id={`${q.id}-obj-${o.id}`} label={o.label} value={objectiveDone(o) ? o.target : Math.min(o.current, o.target)} max={Math.max(1, o.target)} tone={objectiveDone(o) ? "reward" : "success"} size="sm" box={{ x: pad, y: layout.objTop + i * layout.objRow + 18 + 6, width: inner, height: LOG.bar }} />
          </React.Fragment>
        ))}
        {q.rewards?.map((r, i) => (
          <RewardRow key={i} id={`${q.id}-reward-${i}`} reward={r} currencies={currencies} y={layout.rewardTop + i * (LOG.chip + 4)} />
        ))}
        {placed}
        {onAbandon && q.status === "active" && (
          <AbandonDialog id={q.id} title={q.title} labels={labels} onConfirm={onAbandon} x={x} y={layout.buttonsTop} distance={distance} />
        )}
        <SpatialText variant="tiny" box={{ x: pad, y: layout.height - pad - 18, width: inner, height: 18 }}>{`${summaryText(q, labels)} · ${left}`}</SpatialText>
      </SpatialSurface>
    </group>
  );
}

/** One reward of the quest, as the reward chip, at its row. */
function RewardRow({ reward, currencies, y }: { id?: string; reward: Reward; currencies: Record<string, RewardChipCurrency>; y: number }) {
  const frame = useSpatialFrame();
  if (!frame) return null;
  return <SpatialRewardChip reward={reward} currencies={currencies} at={{ x: 8, y: y + LOG.chip / 2 }} />;
}

/** Abandon: the button that asks, and the dialog that confirms it. The quest is abandoned only by the confirm. */
function AbandonDialog({ id, title, labels, onConfirm, x, y, distance }: { id: string; title: string; labels: QuestSpatialLabels; onConfirm: () => void; x: number; y: number; distance?: number }) {
  const [open, setOpen] = React.useState(false);
  return (
    <SpatialDialog
      trigger={<SpatialButton id={`${id}-abandon`} label={labels.abandon} variant="destructive" size="sm" box={{ x, y, width: 96, height: BUTTON.minHeight.sm }} />}
      title={labels.abandonTitle}
      description={fill(labels.abandonBody, { quest: title })}
      open={open}
      onOpenChange={setOpen}
      distance={distance}
    >
      <AbandonButtons id={id} labels={labels} onConfirm={() => { setOpen(false); onConfirm(); }} onCancel={() => setOpen(false)} />
    </SpatialDialog>
  );
}

/** The confirm and the keep buttons of the abandon dialog, in its flow. */
function AbandonButtons({ id, labels, onConfirm, onCancel }: { id: string; labels: QuestSpatialLabels; onConfirm: () => void; onCancel: () => void }) {
  const flow = useSpatialDialogFlow();
  const { tokens } = useGoozzSpatialTheme();
  if (!flow) return null;
  const w = 120;
  const h = BUTTON.minHeight.sm;
  const y = flow.at;
  return (
    <>
      <SpatialButton id={`${id}-abandon-confirm`} label={labels.abandonConfirm} variant="destructive" size="sm" box={{ x: flow.width - w, y, width: w, height: h }} onPress={onConfirm} />
      <SpatialButton id={`${id}-abandon-keep`} label={labels.abandonCancel} variant="outline" size="sm" box={{ x: flow.width - 2 * w - tokens.space["3"], y, width: w, height: h }} onPress={onCancel} />
    </>
  );
}

/**
 * 3D quest log: the journal of the player's quests, Active and Completed, with the details of the one picked.
 */
function SpatialQuestLog<T = unknown>({
  id,
  quests,
  currencies = {},
  selectedId: selectedProp,
  defaultSelectedId = null,
  onSelect,
  filter: filterProp,
  defaultFilter = "active",
  onFilterChange,
  onClaim,
  onTrack,
  onAbandon,
  labels: labelsProp,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  box,
  lift = 0,
  distance,
}: SpatialQuestLogProps<T>) {
  const { px, tokens } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const L: QuestSpatialLabels = { ...QUEST_LOG_LABELS, ...labelsProp };
  const generated = React.useId();
  const logId = id ?? `spatial-quest-log-${generated}`;
  const [selState, setSelState] = React.useState<string | null>(defaultSelectedId);
  const selectedId = selectedProp !== undefined ? selectedProp : selState;
  const [filterState, setFilterState] = React.useState<QuestSpatialTab>(defaultFilter);
  const filter = filterProp ?? filterState;
  const placed = useSpatialPlacement(box, lift, position, px(1));
  const now = Date.now();
  const shown = questsOn(quests, filter);
  const selected = selectedId != null ? quests.find((q) => q.id === selectedId) : undefined;
  const list = useSpatialGroup(`${logId}-list`, L.log, "list");
  const pick = (q: SpatialQuest<T>) => {
    const next = selected?.id === q.id ? null : q;
    if (selectedProp === undefined) setSelState(next?.id ?? null);
    onSelect?.(next);
  };
  const pad = tokens.space["3"];
  const tabsH = measure("Ag", "label").height + 6 * pad;
  const listH = Math.max(LOG.row, shown.length * (LOG.row + LOG.gap));
  const layout = detailsLayout(selected, measure, pad);
  const yList = tabsH + pad;
  const yDetails = yList + listH + pad;
  const total = yDetails + layout.height + pad + 16;
  const tracked = quests.filter((q) => q.tracked);

  return (
    <group position={placed.at} rotation={rotation} scale={scale}>
      <SpatialSurface size={[LOG.width * px(1), total * px(1)]} finish="none" relief="flat" border={0} band={0} name={logId} userData={{ spatialLabel: L.log }}>
        <TabStrip id={`${logId}-tabs`} label={L.log} value={filter} labels={L} onChange={(v) => { if (filterProp === undefined) setFilterState(v); onFilterChange?.(v); }} box={{ x: 0, y: 0, width: LOG.width, height: tabsH }} />
        <SpatialGroupContext.Provider value={list}>
          {shown.length > 0 ? (
            <SpatialScroller box={{ x: 0, y: yList, width: LOG.width, height: listH }} scrollable={false}>
              <SpatialList items={shown} itemSize={LOG.row + LOG.gap} itemAcross={LOG.width} keyOf={(q) => q.id}>
                {(q, _i, rowBox) => (
                  <RowAt key={q.id} id={`${logId}-${q.id}`} q={q} box={rowBox} selected={selected?.id === q.id} labels={L} onPick={() => pick(q)} />
                )}
              </SpatialList>
            </SpatialScroller>
          ) : (
            <SpatialText variant="small" tone="muted" align="center" box={{ x: 0, y: yList, width: LOG.width, height: 20 }}>{L.empty}</SpatialText>
          )}
        </SpatialGroupContext.Provider>
        <Details
          q={selected}
          labels={L}
          currencies={currencies}
          now={now}
          layout={layout}
          onClaim={selected && onClaim ? () => onClaim(selected) : undefined}
          onTrack={selected && onTrack ? (t) => onTrack(selected, t) : undefined}
          onAbandon={selected && onAbandon ? () => onAbandon(selected) : undefined}
          top={yDetails}
          material={material}
          distance={distance}
        />
        {tracked.length > 0 && <TrackerLine text={`${L.tracker}: ${tracked.map((q) => q.title).join(", ")}`} y={total - 16} />}
      </SpatialSurface>
    </group>
  );
}

/** The tabs of the log in the board's frame. */
function TabStrip({ id, label, value, labels, onChange, box }: { id: string; label: string; value: QuestSpatialTab; labels: QuestSpatialLabels; onChange: (v: QuestSpatialTab) => void; box: SpatialBox }) {
  const frame = useSpatialFrame();
  if (!frame) return null;
  return (
    <group position={frame.place(box)}>
      <SpatialTabs id={id} label={label} value={value} onValueChange={(v) => onChange(v as QuestSpatialTab)}>
        <SpatialTabsTrigger value="active" label={labels.active} />
        <SpatialTabsTrigger value="completed" label={labels.completed} />
      </SpatialTabs>
    </group>
  );
}

/** One row placed at its box in the list's frame. */
function RowAt<T>({ id, q, box, selected, labels, onPick }: { id: string; q: SpatialQuest<T>; box: SpatialBox; selected: boolean; labels: QuestSpatialLabels; onPick: () => void }) {
  const frame = useSpatialFrame();
  if (!frame) return null;
  return (
    <group position={frame.place(box)}>
      <QuestRow id={id} q={q} selected={selected} labels={labels} onPick={onPick} label={q.title} />
    </group>
  );
}

/** The HUD line of the tracked quests. */
function TrackerLine({ text, y }: { text: string; y: number }) {
  return <SpatialText variant="tiny" tone="muted" box={{ x: 0, y, width: LOG.width, height: 16 }}>{text}</SpatialText>;
}

export { SpatialQuestLog };
```

npm: `import { SpatialQuestLog } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { SpatialQuestObjective, SpatialQuest } from "@0xtrou/goozz-ui/spatial"`
