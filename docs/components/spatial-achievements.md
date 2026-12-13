# Spatial Achievements

3D achievements: the badges the player can earn. The header counts the unlocked ones and their points, with a meter; a filter shows all, the unlocked, or the locked. Each badge has its medal and name; a locked one with a progress shows a bar of how far along it is, and a hidden one shows "???" until it is unlocked. Press a badge to see its details below the grid; press it again to close them. The game decides what is unlocked and how far each one has got.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-achievements/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-achievements`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialAchievements } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialAchievements achievements={achievements} onSelect={(a) => show(a)} />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| achievements | `SpatialAchievement[]` | `required` | { id, name, description, icon?, unlockedAt?, unlockedDate?, progress?, hidden?, points?, data? }. Setting unlockedAt is what unlocks it; unlockedDate is the text its details show. |
| selectedId | `string \| null` | – | The selected badge: controlled. Pass null for none. |
| defaultSelectedId | `string \| null` | `null` | The selection when uncontrolled. |
| onSelect | `(achievement \| null) => void` | – | Called with the badge pressed, or null when it is pressed again. |
| filter / defaultFilter | `"all" \| "unlocked" \| "locked"` | `"all"` | The filter: controlled, or uncontrolled. |
| onFilterChange | `(filter) => void` | – | Called when a filter is picked. |
| hideHeader | `boolean` | `false` | Hide the count, the points and the filter. |
| labels | `Partial<AchievementsLabels>` | `the 2D strings` | Overrides any built-in string: grid, unlocked, points, all, filters, hidden name and description, unlockedOn, locked, progress, empty, pts, hint. |
| id / material | `string / "plastic" \| "glass"` | `auto / inherits` | Stable id for SpatialA11yMirror; plastic or Liquid Glass. |
| position / rotation / scale / box / lift | `` | – | Placement, as every Spatial piece: in metres, or centred on a box of a board in design px. |

The board is 360 design px wide, three badges to a row; the badge is 104 px and the medal 40 px: layout choices of the kit's demo. The badge's rule (min-height 128, padding 12 and 10, the 7px progress bar at 78% of its width) is not carried to the pixel.

Not carried: the unlock toast (`achievementToast` needs the 2D toaster, the spatial toaster is a separate page), the rarity colours of a badge's edge and medal, and the hover and pressed depths of a badge.

On the SpatialA11yMirror the badges are a `list` named "Achievements" of listitems, each a button named as the 2D one is ("Rain, Locked, 7 / 10"); the filter is a toggle group.

### Example

```tsx
import * as React from "react";
import { SpatialAchievements, type SpatialAchievement } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";
import { Fish, Pumpkin, Sprout } from "@/docs/art";
import { Gem, Lantern, WateringCan } from "@/docs/art/game";

/** The board is 360 design px wide (three badges to a row) and about 300 tall with its detail: framed as the rule frames a board. */
const FRAME = fitStage(360, 300);

const ACHIEVEMENTS: SpatialAchievement[] = [
  { id: "harvest", name: "First harvest", description: "Pick your first crop.", icon: <Sprout />, unlockedAt: 1, unlockedDate: "3 May 2026", points: 10 },
  { id: "rain", name: "Rain on the roof", description: "Water the fields in the rain.", icon: <WateringCan />, progress: { current: 7, target: 10 }, points: 20 },
  { id: "fest", name: "Lantern night", description: "Hang a lantern by the door.", icon: <Lantern />, unlockedAt: 2, unlockedDate: "9 May 2026", points: 15 },
  { id: "secret", name: "Hidden", description: "Found by playing.", icon: <Gem />, hidden: true, points: 50 },
  { id: "fish", name: "Quiet pond", description: "Catch ten fish.", icon: <Fish />, progress: { current: 2, target: 10 }, points: 25 },
  { id: "fair", name: "Harvest fair", description: "Win a ribbon at the fair.", icon: <Pumpkin />, progress: { current: 0, target: 1 }, points: 40 },
];

export default function SpatialAchievementsDemo() {
  const [filter, setFilter] = React.useState<"all" | "unlocked" | "locked">("all");
  const [status, setStatus] = React.useState("Press a badge for its details");
  return (
    <SpatialDemoFrame status={status} camera={FRAME.camera} target={FRAME.target} orbit={FRAME.orbit}>
      <GoozzConsole />
      <SpatialAchievements
        id="demo-achievements"
        achievements={ACHIEVEMENTS}
        filter={filter}
        onFilterChange={(f) => { setFilter(f); setStatus(`Showing ${f === "all" ? "all badges" : f}`); }}
        onSelect={(a) => setStatus(a ? `${a.name}: ${a.description}` : "Badge closed")}
        position={FRAME.position}
        scale={FRAME.scale}
      />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-achievements.tsx)

```tsx
// The kit's achievements with real depth (.gz-ach in components.css, glass.css, drawn in 2D by
// src/components/ui/achievements.tsx): a header (how many are unlocked, the points, a meter and the filter), a grid of
// badges (a medal, a name, and a bar for a locked one's progress; a hidden locked one shows "???"), and a details strip
// for the selected badge. A badge is a button: pressing it selects it, pressing it again deselects it. The badges are a
// list of listitems on the mirror; the filter is a toggle group. Not carried: the unlock toast (achievementToast), the
// rarity colours of a badge's edge and badge, the hover and the pressed depths of a badge.
import * as React from "react";
import { SpatialGroupContext, useSpatialControl, useSpatialGroup } from "../input";
import { SpatialIcon } from "../icon";
import { SpatialList } from "../list";
import type { GoozzSpatialMaterial } from "../material";
import { SpatialProgress } from "./spatial-progress";
import { SpatialScroller } from "../scroller";
import { SpatialSurface, useSpatialFrame, useSpatialPlacement, type SpatialBox } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import { SpatialToggleGroup, SpatialToggleGroupItem } from "./spatial-toggle-group";
import {
  ACHIEVEMENTS_LABELS, type AchievementsSpatialFilter, type AchievementsSpatialLabels, badgeSpoken, countText, fill, isUnlocked, pointsOf, progressFraction, progressText, shownBy, stateText,
} from "../achievements-state";
import { useGoozzSpatialTheme } from "../theme";

/** One achievement, as the 2D Achievement is. */
export type SpatialAchievement<T = unknown> = {
  id: string;
  name: string;
  description: string;
  /** An icon node (one <svg>) or an image URL. */
  icon?: React.ReactNode | string;
  /** When it was unlocked, epoch ms. Setting this is what makes it unlocked. */
  unlockedAt?: number;
  /** How far along a locked one is. */
  progress?: { current: number; target: number };
  /** Shows "???" and a hidden description until unlocked. */
  hidden?: boolean;
  /** Score for unlocking it. Summed in the header. */
  points?: number;
  /** The date it was unlocked, as the text the details shows. */
  unlockedDate?: string;
  data?: T;
};

export type SpatialAchievementsProps<T = unknown> = {
  /** Stable id for SpatialA11yMirror: automatic when omitted. */
  id?: string;
  achievements: SpatialAchievement<T>[];
  /** Called with the badge pressed, or null when it is pressed again to deselect it. */
  onSelect?: (achievement: SpatialAchievement<T> | null) => void;
  /** Selected id. Controlled; pass null for none. */
  selectedId?: string | null;
  /** Initial selection when uncontrolled. */
  defaultSelectedId?: string | null;
  /** Filter. Controlled. */
  filter?: AchievementsSpatialFilter;
  /** Initial filter when uncontrolled. Default "all". */
  defaultFilter?: AchievementsSpatialFilter;
  onFilterChange?: (filter: AchievementsSpatialFilter) => void;
  /** Hide the header (count, points and filter). Default false. */
  hideHeader?: boolean;
  /** Override built-in text for translation. */
  labels?: Partial<AchievementsSpatialLabels>;
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Where the board stands in the frame around it, in design px: its centre. `position` is then not read. */
  box?: SpatialBox;
  /** How far the board stands off the face it is on, in design px, when `box` places it. */
  lift?: number;
};

/** The board's width in design px and the grid's columns: layout choices of the kit's demo, the 2D grid fits its width. */
const BOARD = { width: 360, columns: 3, gap: 8, badge: 104, medal: 40, detail: 96, meter: 12 } as const;

/** One badge of the grid as a control: its medal, its name and a bar for a locked one's progress. */
function BadgeAt<T>({
  id, a, box, labelText, label: _label, pressed, mystery, open, progress, name, selected = false,
}: {
  id: string;
  a: SpatialAchievement<T>;
  box: SpatialBox;
  labelText: string;
  /** The badge's spoken name, as its component is named for the proofs: the same words as `labelText`. */
  label: string;
  pressed: () => void;
  mystery: boolean;
  open: boolean;
  progress: { current: number; target: number } | undefined;
  name: string;
  selected?: boolean;
}) {
  const frame = useSpatialFrame();
  const { px, tokens } = useGoozzSpatialTheme();
  const item = useSpatialGroup(`${id}-item`, labelText, "listitem");
  const control = useSpatialControl({ id: `${id}-press`, label: labelText, onPress: pressed });
  if (!frame) return null;
  const pad = tokens.space["2"];
  const medal = BOARD.medal;
  return (
    <SpatialGroupContext.Provider value={item}>
    <group position={frame.place(box)}>
      <SpatialSurface size={[box.width * px(1), box.height * px(1)]} finish="card" relief={selected ? "raised" : "flat"} tone={selected ? "info" : "surface"} radius={tokens.radius.md} border={tokens.border.thin} band={0} handlers={control.pointerHandlers} focus={control.state.focused} name={id} userData={{ spatialLabel: labelText }}>
        {mystery ? (
          <SpatialText variant="label" align="center" box={{ x: 0, y: pad, width: box.width, height: medal }}>?</SpatialText>
        ) : a.icon != null && typeof a.icon !== "string" ? (
          <SpatialIcon icon={a.icon} size={medal} at={{ x: box.width / 2, y: pad + medal / 2 }} />
        ) : (
          <SpatialText variant="label" align="center" box={{ x: 0, y: pad, width: box.width, height: medal }}>{name.charAt(0).toUpperCase()}</SpatialText>
        )}
        <SpatialText variant="small" align="center" box={{ x: pad, y: pad + medal + pad / 2, width: box.width - 2 * pad, height: 20 }}>{name}</SpatialText>
        {!open && progress && !mystery && (
          <SpatialProgress id={`${id}-bar`} label={`${name}, ${progressText(progress, ACHIEVEMENTS_LABELS)}`} value={Math.round(progressFraction(progress) * 100)} max={100} tone="info" size="sm" box={{ x: pad, y: box.height - pad - BOARD.meter, width: box.width - 2 * pad, height: BOARD.meter }} />
        )}
      </SpatialSurface>
    </group>
    </SpatialGroupContext.Provider>
  );
}

/**
 * 3D achievements: the badges of the game, how many are unlocked and how many points they make, a filter, and the
 * details of the selected badge.
 */
function SpatialAchievements<T = unknown>({
  id,
  achievements,
  onSelect,
  selectedId: selectedProp,
  defaultSelectedId = null,
  filter: filterProp,
  defaultFilter = "all",
  onFilterChange,
  hideHeader = false,
  labels: labelsProp,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  box,
  lift = 0,
}: SpatialAchievementsProps<T>) {
  const { px, tokens } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const L: AchievementsSpatialLabels = { ...ACHIEVEMENTS_LABELS, ...labelsProp };
  const generated = React.useId();
  const boardId = id ?? `spatial-achievements-${generated}`;
  const [selState, setSelState] = React.useState<string | null>(defaultSelectedId);
  const selectedId = selectedProp !== undefined ? selectedProp : selState;
  const [filterState, setFilterState] = React.useState<AchievementsSpatialFilter>(defaultFilter);
  const filter = filterProp ?? filterState;
  const placed = useSpatialPlacement(box, lift, position, px(1));
  const unlocked = achievements.filter(isUnlocked);
  const { points, total } = pointsOf(achievements);
  const shown = shownBy(achievements, filter);
  const selected = selectedId != null ? achievements.find((a) => a.id === selectedId) : undefined;
  const list = useSpatialGroup(`${boardId}-grid`, L.grid, "list");
  const pick = (a: SpatialAchievement<T>) => {
    const next = selected?.id === a.id ? null : a;
    if (selectedProp === undefined) setSelState(next?.id ?? null);
    onSelect?.(next);
  };
  const width = BOARD.width;
  const cell = (width - (BOARD.columns - 1) * BOARD.gap) / BOARD.columns;
  const rows: SpatialAchievement<T>[][] = [];
  for (let i = 0; i < shown.length; i += BOARD.columns) rows.push(shown.slice(i, i + BOARD.columns));
  const pad = tokens.space["3"];
  const countH = measure(countText(unlocked.length, achievements.length, L), "label").height;
  const headH = hideHeader ? 0 : countH + pad + BOARD.meter + pad + 52;
  const gridH = rows.length * (BOARD.badge + BOARD.gap);
  const detailH = BOARD.detail;
  const total2 = headH + (rows.length ? gridH : measure(L.empty, "small").height) + pad + detailH;

  return (
    <group position={placed.at} rotation={rotation} scale={scale}>
      <SpatialSurface size={[width * px(1), total2 * px(1)]} finish="none" relief="flat" border={0} band={0} name={boardId} userData={{ spatialLabel: L.grid }}>
        {!hideHeader && (
          <>
            <SpatialText variant="label" box={{ x: 0, y: 0, width, height: countH }}>{countText(unlocked.length, achievements.length, L)}</SpatialText>
            {total > 0 && <SpatialText variant="small" tone="muted" align="right" box={{ x: 0, y: 0, width, height: countH }}>{fill(L.points, { points })}</SpatialText>}
            <SpatialProgress id={`${boardId}-meter`} label={countText(unlocked.length, achievements.length, L)} value={achievements.length ? Math.round((unlocked.length / achievements.length) * 100) : 0} max={100} tone="reward" size="sm" box={{ x: 0, y: countH + pad, width, height: BOARD.meter }} />
            <FilterRow id={`${boardId}-filter`} label={L.filter} value={filter} labels={L} onChange={(v) => { if (filterProp === undefined) setFilterState(v); onFilterChange?.(v); }} box={{ x: 0, y: countH + pad + BOARD.meter + pad, width, height: 52 }} />
          </>
        )}
        <SpatialGroupContext.Provider value={list}>
          {rows.length > 0 ? (
            <SpatialScroller box={{ x: 0, y: headH, width, height: gridH }} scrollable={false}>
              <SpatialList items={rows} itemSize={BOARD.badge + BOARD.gap} itemAcross={width} keyOf={(row) => row.map((a) => a.id).join("|")}>
                {(row, _r, rowBox) => (
                  <>
                    {row.map((a, c) => {
                      const open = isUnlocked(a);
                      const mystery = !!a.hidden && !open;
                      const name = mystery ? L.hiddenName : a.name;
                      const stateWords = stateText(open, a.unlockedDate, L);
                      const spoken = badgeSpoken(name, stateWords, a.progress, mystery, open, L);
                      return (
                        <BadgeAt
                          key={a.id}
                          id={`${boardId}-${a.id}`}
                          a={a}
                          box={{ x: c * (cell + BOARD.gap), y: rowBox.y, width: cell, height: BOARD.badge }}
                          selected={selected?.id === a.id}
                          labelText={spoken}
                          label={spoken}
                          pressed={() => pick(a)}
                          mystery={mystery}
                          open={open}
                          progress={a.progress}
                          name={name}
                        />
                      );
                    })}
                  </>
                )}
              </SpatialList>
            </SpatialScroller>
          ) : (
            <SpatialText variant="small" tone="muted" align="center" box={{ x: 0, y: headH, width, height: measure(L.empty, "small").height }}>{L.empty}</SpatialText>
          )}
        </SpatialGroupContext.Provider>
        <Detail y={headH + gridH + pad} width={width} height={detailH} selected={selected} labels={L} />
      </SpatialSurface>
    </group>
  );
}

/** The filter as a toggle group in the board's frame. */
function FilterRow({ id, label, value, labels, onChange, box }: { id: string; label: string; value: AchievementsSpatialFilter; labels: AchievementsSpatialLabels; onChange: (v: AchievementsSpatialFilter) => void; box: SpatialBox }) {
  const frame = useSpatialFrame();
  if (!frame) return null;
  return (
    <group position={frame.place(box)}>
      <SpatialToggleGroup id={id} label={label} type="single" value={value} onValueChange={(v) => { if (typeof v === "string" && v) onChange(v as AchievementsSpatialFilter); }}>
        <SpatialToggleGroupItem value="all" label={labels.all} />
        <SpatialToggleGroupItem value="unlocked" label={labels.filterUnlocked} />
        <SpatialToggleGroupItem value="locked" label={labels.filterLocked} />
      </SpatialToggleGroup>
    </group>
  );
}

/** The details of the selected badge, or the hint, in the board's frame. */
function Detail<T>({ y, width, height, selected, labels }: { y: number; width: number; height: number; selected: SpatialAchievement<T> | undefined; labels: AchievementsSpatialLabels }) {
  const measure = useSpatialMeasure();
  const frame = useSpatialFrame();
  const { px, tokens } = useGoozzSpatialTheme();
  if (!frame) return null;
  if (!selected) {
    return <SpatialText variant="small" tone="muted" align="center" box={{ x: 0, y: y + height / 2 - 10, width, height: 20 }}>{labels.hint}</SpatialText>;
  }
  const open = isUnlocked(selected);
  const mystery = !!selected.hidden && !open;
  const name = mystery ? labels.hiddenName : selected.name;
  const description = mystery ? labels.hiddenDescription : selected.description;
  const when = open ? fill(labels.unlockedOn, { date: selected.unlockedDate ?? "" }) : labels.locked;
  const progressLine = !open && selected.progress && !mystery ? ` · ${progressText({ current: Math.min(selected.progress.current, selected.progress.target), target: selected.progress.target }, labels)}` : "";
  const pts = selected.points != null ? fill(labels.pts, { points: selected.points }) : "";
  const pad = tokens.space["3"];
  void measure;
  return (
    <group position={frame.place({ x: 0, y, width, height })}>
      <SpatialSurface size={[width * px(1), height * px(1)]} finish="well" relief="sunken" radius={tokens.radius.md} border={0} band={0} name={`${selected.id}-detail`} userData={{ spatialLabel: name }}>
        <SpatialText variant="label" box={{ x: pad, y: pad, width: width - 2 * pad, height: 22 }}>{`${name}${pts ? ` · ${pts}` : ""}`}</SpatialText>
        <SpatialText variant="small" tone="muted" box={{ x: pad, y: pad + 26, width: width - 2 * pad, height: 20 }}>{description}</SpatialText>
        <SpatialText variant="tiny" box={{ x: pad, y: height - pad - 16, width: width - 2 * pad, height: 16 }}>{`${when}${progressLine}`}</SpatialText>
      </SpatialSurface>
    </group>
  );
}

export { SpatialAchievements };
```

npm: `import { SpatialAchievements } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { SpatialAchievement } from "@0xtrou/goozz-ui/spatial"`
