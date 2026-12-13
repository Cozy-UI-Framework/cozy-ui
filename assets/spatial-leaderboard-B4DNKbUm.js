var e=`// The kit's leaderboard with real depth (.gz-ranks in components.css, glass.css, drawn in 2D by
// src/components/ui/leaderboard.tsx): a podium for the first three (second, first, third from left to right), the rows
// for the rest, each with its rank, its avatar or initial, its name and subtitle, its rank change and its score, period
// tabs over it, skeleton rows while it loads, and a load-more button. A row, and a podium step, is a button when the app
// gives \`onSelect\`. The board is a list of rows on the mirror, each row a listitem, and the period tabs a tab list.
// Not carried: the pinned row of the player who is out of view (the player's own row is a row of the list), the scroll
// window of \`maxHeight\`, and the arrow keys between the periods (the mirror's Tab and Enter move through them).
import * as React from "react";
import { BUTTON } from "../button-state";
import { SpatialGroupContext, useSpatialControl, useSpatialGroup, useSpatialNote } from "../input";
import { SpatialIcon } from "../icon";
import { SpatialList } from "../list";
import type { GoozzSpatialMaterial } from "../material";
import { SpatialScroller } from "../scroller";
import { SpatialSurface, useSpatialFrame, useSpatialPlacement, type SpatialBox } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import { SpatialTabs, SpatialTabsTrigger } from "./spatial-tabs";
import { SpatialButton } from "./spatial-button";
import { LEADERBOARD_LABELS, LEADERBOARD_ROW, deltaMark, deltaText, initialOf, podiumOrder, rowText, splitRanks, type LeaderboardSpatialLabels } from "../leaderboard-state";
import { useGoozzSpatialTheme } from "../theme";

/** One place on the board, as the 2D LeaderboardEntry is. */
export type SpatialLeaderboardEntry<T = unknown> = {
  id: string;
  /** Position, 1 is the best. You sort and number the entries. */
  rank: number;
  name: string;
  /** An icon node (one <svg>) or an image URL. Without one the first letter of the name is shown. */
  avatar?: React.ReactNode | string;
  score: number;
  /** Change in rank since last time: 3 means up three places, -2 down two, 0 no change. */
  delta?: number;
  /** Small text under the name, e.g. "Level 12". */
  subtitle?: string;
  data?: T;
};

export type SpatialLeaderboardProps<T = unknown> = {
  /** Stable id for SpatialA11yMirror: automatic when omitted. */
  id?: string;
  /** The places, with \`rank\` set. Order does not matter. */
  entries: SpatialLeaderboardEntry<T>[];
  /** The player's id: their row is marked "You". */
  currentPlayerId?: string;
  /** Period tabs, e.g. Today / Week / All time. */
  periods?: { id: string; label: string }[];
  /** The open period. Controlled. */
  period?: string;
  defaultPeriod?: string;
  onPeriodChange?: (id: string) => void;
  /** Turns a score into text. Default: 12,450. */
  formatScore?: (score: number) => string;
  /** Shows skeleton rows (after the entries, if any). */
  loading?: boolean;
  /** Number of skeleton rows. Default 5. */
  skeletonRows?: number;
  /** Shows the load more button. */
  hasMore?: boolean;
  onLoadMore?: () => void;
  /** Makes rows and the podium steps buttons. Called with the entry that was pressed. */
  onSelect?: (entry: SpatialLeaderboardEntry<T>) => void;
  /** Show the top three on a podium. Default true. */
  podium?: boolean;
  /** Header text. */
  title?: string;
  /** Override built-in text for translation. */
  labels?: Partial<LeaderboardSpatialLabels>;
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Where the board stands in the frame around it, in design px: its centre. \`position\` is then not read. */
  box?: SpatialBox;
  /** How far the board stands off the face it is on, in design px, when \`box\` places it. */
  lift?: number;
};

/** The board's width in design px, and the podium's step height and the avatar's side: layout choices of the kit's demo. */
const BOARD = { width: 360, podiumStep: 150, avatar: 36, podiumAvatar: 44, gap: 8, skeletonPad: 6 } as const;

/** The avatar of an entry at a point of the frame it stands in: its icon, or its initial as the text of the frame. */
function Avatar({ avatar, name, side, x, y }: { avatar: SpatialLeaderboardEntry["avatar"]; name: string; side: number; x: number; y: number }) {
  if (avatar != null && typeof avatar !== "string") {
    return <SpatialIcon icon={avatar} size={side} at={{ x: x + side / 2, y: y + side / 2 }} />;
  }
  return <SpatialText variant="label" align="center" box={{ x, y, width: side, height: side }}>{initialOf(name)}</SpatialText>;
}

/** A plain note on the mirror (the rank change's words). */
function Note({ id, text }: { id: string; text: string }) {
  useSpatialNote(id, "text", text);
  return null;
}

/** The board: period tabs, the podium, the rows, the skeleton and load more. */
function SpatialLeaderboard<T = unknown>({
  id,
  entries,
  currentPlayerId,
  periods,
  period,
  defaultPeriod,
  onPeriodChange,
  formatScore = (n) => new Intl.NumberFormat("en").format(n),
  loading = false,
  skeletonRows = 5,
  hasMore,
  onLoadMore,
  onSelect,
  podium = true,
  title,
  labels: labelsProp,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  box,
  lift = 0,
}: SpatialLeaderboardProps<T>) {
  const { px, tokens } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const L: LeaderboardSpatialLabels = { ...LEADERBOARD_LABELS, ...labelsProp };
  const generated = React.useId();
  const boardId = id ?? \`spatial-leaderboard-\${generated}\`;
  const [inner, setInner] = React.useState(defaultPeriod ?? periods?.[0]?.id ?? "");
  const active = period ?? inner;
  const choose = (next: string) => {
    if (period === undefined) setInner(next);
    onPeriodChange?.(next);
  };
  const placed = useSpatialPlacement(box, lift, position, px(1));
  const { top, rest } = splitRanks(entries, podium);
  const order = podiumOrder(top);
  const list = useSpatialGroup(\`\${boardId}-list\`, L.board, "list");
  const width = BOARD.width;
  const pad = tokens.space["3"];
  const tabsH = periods && periods.length > 0 ? measure("Ag", "label").height + 4 * pad : 0;
  const titleH = title != null ? measure(title, "title").height : 0;
  const rowH = Math.max(LEADERBOARD_ROW.minHeight, measure("Ag", "label").height + 2 * LEADERBOARD_ROW.padY + 2 * pad / 2);
  const stepH = BOARD.podiumStep;
  const podiumH = top.length > 0 ? stepH : 0;
  const rowsH = rest.length * (rowH + BOARD.gap) + (loading ? skeletonRows * (rowH + BOARD.gap) : 0);
  const moreH = hasMore && !loading ? BUTTON.minHeight.sm + pad : 0;
  const emptyH = entries.length === 0 && !loading ? measure(L.empty, "small").height : 0;
  const total = (title != null ? titleH + pad : 0) + (tabsH ? tabsH + pad : 0) + podiumH + (podiumH && rest.length ? BOARD.gap * 2 : 0) + rowsH + moreH + emptyH;
  const yTabs = title != null ? titleH + pad : 0;
  const yPodium = yTabs + (tabsH ? tabsH + pad : 0);
  const yRows = yPodium + podiumH + (podiumH && rest.length ? BOARD.gap * 2 : 0);
  const stepW = (width - 2 * BOARD.gap) / 3;
  const sel = (e: SpatialLeaderboardEntry<T>) => () => onSelect?.(e);

  return (
    <group position={placed.at} rotation={rotation} scale={scale}>
      <SpatialSurface size={[width * px(1), total * px(1)]} finish="none" relief="flat" border={0} band={0} name={boardId} userData={{ spatialLabel: L.board }}>
        {title != null && <SpatialText variant="title" align="center" box={{ x: 0, y: 0, width, height: titleH }}>{title}</SpatialText>}
        {periods && periods.length > 0 && (
          <group position={[0, 0, 0]}>
            <TabsRow id={\`\${boardId}-tabs\`} periods={periods} active={active} onChoose={choose} label={L.periods} box={{ x: 0, y: yTabs, width, height: tabsH }} material={material} />
          </group>
        )}
        {top.length > 0 && (
          <SpatialGroupContext.Provider value={list}>
            {order.map((e, i) => {
              const x = i * (stepW + BOARD.gap);
              const mine = e.id === currentPlayerId;
              return (
                <StepAt key={e.id} id={\`\${boardId}-step-\${e.id}\`} label={rowText({ rank: e.rank, name: e.name }, formatScore(e.score), L)} box={{ x, y: yPodium, width: stepW, height: stepH }} e={e} mine={mine} you={L.you} format={formatScore} onSelect={onSelect ? sel(e) : undefined} />
              );
            })}
          </SpatialGroupContext.Provider>
        )}
        <SpatialGroupContext.Provider value={list}>
          {rest.length > 0 && (
            <SpatialScroller box={{ x: 0, y: yRows, width, height: rowsH }} scrollable={false}>
              <SpatialList items={rest} itemSize={rowH + BOARD.gap} itemAcross={width} keyOf={(e) => e.id}>
                {(e, _index, rowBox) => (
                  <RowAt id={\`\${boardId}-row-\${e.id}\`} e={e} mine={e.id === currentPlayerId} you={L.you} format={formatScore} box={{ x: 0, y: rowBox.y, width: rowBox.width, height: rowBox.height }} onSelect={onSelect ? sel(e) : undefined} labels={L} />
                )}
              </SpatialList>
            </SpatialScroller>
          )}
        </SpatialGroupContext.Provider>
        {loading && Array.from({ length: skeletonRows }, (_, i) => (
          <SkeletonAt key={\`sk-\${i}\`} box={{ x: 0, y: yRows + rest.length * (rowH + BOARD.gap) + i * (rowH + BOARD.gap), width, height: rowH }} />
        ))}
        {entries.length === 0 && !loading && <SpatialText variant="small" tone="muted" align="center" box={{ x: 0, y: yRows, width, height: emptyH }}>{L.empty}</SpatialText>}
        {hasMore && !loading && (
          <SpatialButton id={\`\${boardId}-more\`} label={L.loadMore} variant="secondary" size="sm" onPress={() => onLoadMore?.()} box={{ x: (width - 160) / 2, y: total - pad - BUTTON.minHeight.sm, width: 160, height: BUTTON.minHeight.sm }} />
        )}
      </SpatialSurface>
    </group>
  );
}

/** The period tabs in the board's frame at their box. */
function TabsRow({ id, periods, active, onChoose, label, box, material }: { id: string; periods: { id: string; label: string }[]; active: string; onChoose: (id: string) => void; label: string; box: SpatialBox; material?: GoozzSpatialMaterial }) {
  const frame = useSpatialFrame();
  if (!frame) return null;
  return (
    <group position={frame.place(box)}>
      <SpatialTabs id={id} label={label} value={active} onValueChange={onChoose} material={material}>
        {periods.map((p) => <SpatialTabsTrigger key={p.id} value={p.id} label={p.label} />)}
      </SpatialTabs>
    </group>
  );
}

/** One podium step at its box of the board. */
function StepAt<T>({ id, label: _label, box, e, mine, you, format, onSelect }: { id: string; label: string; box: SpatialBox; e: SpatialLeaderboardEntry<T>; mine: boolean; you: string; format: (n: number) => string; onSelect?: () => void }) {
  const frame = useSpatialFrame();
  const item = useSpatialGroup(\`\${id}-item\`, rowText({ rank: e.rank, name: e.name }, format(e.score), LEADERBOARD_LABELS), "listitem");
  const control = useSpatialControl({ id: \`\${id}-press\`, label: e.name, onPress: onSelect ?? (() => undefined) });
  if (!frame) return null;
  const { px, tokens } = useGoozzSpatialTheme();
  return (
    <SpatialGroupContext.Provider value={item}>
      <group position={frame.place(box)}>
        <SpatialSurface size={[box.width * px(1), box.height * px(1)]} finish="card" relief="raised" radius={tokens.radius.lg} border={tokens.border.thick} band={0} handlers={control.pointerHandlers} focus={control.state.focused} name={id} userData={{ spatialLabel: e.name }}>
          <SpatialText variant="label" align="center" box={{ x: 0, y: tokens.space["2"], width: box.width, height: 24 }}>{String(e.rank)}</SpatialText>
          <Avatar avatar={e.avatar} name={e.name} side={BOARD.podiumAvatar} x={(box.width - BOARD.podiumAvatar) / 2} y={36} />
          <SpatialText variant="small" align="center" box={{ x: 4, y: 90, width: box.width - 8, height: 20 }}>{\`\${e.name}\${mine ? \` · \${you}\` : ""}\`}</SpatialText>
          <SpatialText variant="small" tone="muted" align="center" box={{ x: 4, y: 112, width: box.width - 8, height: 20 }}>{format(e.score)}</SpatialText>
        </SpatialSurface>
      </group>
    </SpatialGroupContext.Provider>
  );
}

/** One row at its box of the list's frame, as a listitem with its control. */
function RowAt<T>({ id, e, mine, you, format, box, onSelect, labels }: { id: string; e: SpatialLeaderboardEntry<T>; mine: boolean; you: string; format: (n: number) => string; box: SpatialBox; onSelect?: () => void; labels: LeaderboardSpatialLabels }) {
  const { width, height } = box;
  const frame = useSpatialFrame();
  const item = useSpatialGroup(\`\${id}-item\`, rowText({ rank: e.rank, name: e.name }, format(e.score), labels), "listitem");
  const control = useSpatialControl({ id: \`\${id}-press\`, label: rowText({ rank: e.rank, name: e.name }, format(e.score), labels), onPress: onSelect ?? (() => undefined) });
  if (!frame) return null;
  return (
    <SpatialGroupContext.Provider value={item}>
      <group position={frame.place(box)}>
        <RowFaceFrame id={id} label={rowText({ rank: e.rank, name: e.name }, format(e.score), labels)} e={e} mine={mine} you={you} format={format} width={width} height={height} labels={labels} handlers={onSelect ? control.pointerHandlers : undefined} focus={control.state.focused} />
      </group>
    </SpatialGroupContext.Provider>
  );
}

/** The row's own frame: its surface and what stands on it. */
function RowFaceFrame<T>({ id, label: _label, e, mine, you, format, width, height, labels, handlers, focus }: { id: string; label: string; e: SpatialLeaderboardEntry<T>; mine: boolean; you: string; format: (n: number) => string; width: number; height: number; labels: LeaderboardSpatialLabels; handlers?: unknown; focus: boolean }) {
  const { px, tokens } = useGoozzSpatialTheme();
  const measure = useSpatialMeasure();
  const scoreText = format(e.score);
  const scoreW = measure(scoreText, "label").width;
  const mark = deltaMark(e.delta);
  const markW = mark ? measure(mark, "tiny").width : 0;
  const rankW = measure(String(e.rank), "label").width;
  const pad = tokens.space["3"];
  const x1 = pad + rankW + pad;
  const x2 = x1 + BOARD.avatar + pad;
  const nameW = Math.max(0, width - x2 - (markW ? markW + pad : 0) - scoreW - pad);
  const dt = deltaText(e.delta, labels);
  return (
    <SpatialSurface size={[width * px(1), height * px(1)]} finish="card" relief="flat" radius={tokens.radius.lg} border={tokens.border.thin} band={0} handlers={handlers as never} focus={focus} name={id} userData={{ spatialLabel: rowText({ rank: e.rank, name: e.name }, scoreText, labels) }}>
      <SpatialText variant="label" align="center" box={{ x: pad, y: 0, width: rankW, height }}>{String(e.rank)}</SpatialText>
      <Avatar avatar={e.avatar} name={e.name} side={BOARD.avatar} x={x1} y={(height - BOARD.avatar) / 2} />
      <SpatialText variant="label" box={{ x: x2, y: 0, width: nameW, height: e.subtitle != null ? height / 2 : height }}>{\`\${e.name}\${mine ? \` · \${you}\` : ""}\`}</SpatialText>
      {e.subtitle != null && <SpatialText variant="tiny" tone="muted" box={{ x: x2, y: height / 2, width: nameW, height: height / 2 }}>{e.subtitle}</SpatialText>}
      {mark && <SpatialText variant="tiny" tone="muted" align="right" box={{ x: width - pad - scoreW - pad - markW, y: 0, width: markW, height }}>{mark}</SpatialText>}
      <SpatialText variant="label" align="right" box={{ x: width - pad - scoreW, y: 0, width: scoreW, height }}>{scoreText}</SpatialText>
      {dt && <Note id={\`\${id}-delta\`} text={dt} />}
    </SpatialSurface>
  );
}

/** A skeleton row: a sunken block where the row will be. */
function SkeletonAt({ box }: { box: SpatialBox }) {
  const frame = useSpatialFrame();
  const { px, tokens } = useGoozzSpatialTheme();
  if (!frame) return null;
  return (
    <group position={frame.place(box)}>
      <SpatialSurface size={[box.width * px(1), box.height * px(1)]} finish="well" relief="sunken" radius={tokens.radius.lg} border={0} band={0} name="loading" userData={{ spatialLabel: "Loading" }} />
    </group>
  );
}

export { SpatialLeaderboard };
`;export{e as default};