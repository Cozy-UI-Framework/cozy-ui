var e=`// The kit's achievements with real depth (.gz-ach in components.css, glass.css, drawn in 2D by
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
  /** Where the board stands in the frame around it, in design px: its centre. \`position\` is then not read. */
  box?: SpatialBox;
  /** How far the board stands off the face it is on, in design px, when \`box\` places it. */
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
  /** The badge's spoken name, as its component is named for the proofs: the same words as \`labelText\`. */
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
  const item = useSpatialGroup(\`\${id}-item\`, labelText, "listitem");
  const control = useSpatialControl({ id: \`\${id}-press\`, label: labelText, onPress: pressed });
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
          <SpatialProgress id={\`\${id}-bar\`} label={\`\${name}, \${progressText(progress, ACHIEVEMENTS_LABELS)}\`} value={Math.round(progressFraction(progress) * 100)} max={100} tone="info" size="sm" box={{ x: pad, y: box.height - pad - BOARD.meter, width: box.width - 2 * pad, height: BOARD.meter }} />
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
  const boardId = id ?? \`spatial-achievements-\${generated}\`;
  const [selState, setSelState] = React.useState<string | null>(defaultSelectedId);
  const selectedId = selectedProp !== undefined ? selectedProp : selState;
  const [filterState, setFilterState] = React.useState<AchievementsSpatialFilter>(defaultFilter);
  const filter = filterProp ?? filterState;
  const placed = useSpatialPlacement(box, lift, position, px(1));
  const unlocked = achievements.filter(isUnlocked);
  const { points, total } = pointsOf(achievements);
  const shown = shownBy(achievements, filter);
  const selected = selectedId != null ? achievements.find((a) => a.id === selectedId) : undefined;
  const list = useSpatialGroup(\`\${boardId}-grid\`, L.grid, "list");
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
            <SpatialProgress id={\`\${boardId}-meter\`} label={countText(unlocked.length, achievements.length, L)} value={achievements.length ? Math.round((unlocked.length / achievements.length) * 100) : 0} max={100} tone="reward" size="sm" box={{ x: 0, y: countH + pad, width, height: BOARD.meter }} />
            <FilterRow id={\`\${boardId}-filter\`} label={L.filter} value={filter} labels={L} onChange={(v) => { if (filterProp === undefined) setFilterState(v); onFilterChange?.(v); }} box={{ x: 0, y: countH + pad + BOARD.meter + pad, width, height: 52 }} />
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
                          id={\`\${boardId}-\${a.id}\`}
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
  const progressLine = !open && selected.progress && !mystery ? \` · \${progressText({ current: Math.min(selected.progress.current, selected.progress.target), target: selected.progress.target }, labels)}\` : "";
  const pts = selected.points != null ? fill(labels.pts, { points: selected.points }) : "";
  const pad = tokens.space["3"];
  void measure;
  return (
    <group position={frame.place({ x: 0, y, width, height })}>
      <SpatialSurface size={[width * px(1), height * px(1)]} finish="well" relief="sunken" radius={tokens.radius.md} border={0} band={0} name={\`\${selected.id}-detail\`} userData={{ spatialLabel: name }}>
        <SpatialText variant="label" box={{ x: pad, y: pad, width: width - 2 * pad, height: 22 }}>{\`\${name}\${pts ? \` · \${pts}\` : ""}\`}</SpatialText>
        <SpatialText variant="small" tone="muted" box={{ x: pad, y: pad + 26, width: width - 2 * pad, height: 20 }}>{description}</SpatialText>
        <SpatialText variant="tiny" box={{ x: pad, y: height - pad - 16, width: width - 2 * pad, height: 16 }}>{\`\${when}\${progressLine}\`}</SpatialText>
      </SpatialSurface>
    </group>
  );
}

export { SpatialAchievements };
`;export{e as default};