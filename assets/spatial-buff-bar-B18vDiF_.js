var e=`// The kit's buff bar with real depth (.gz-buffs in components.css, glass.css, drawn in 2D by src/components/ui/buff-bar.tsx):
// a row of round chips for the effects that are on the player, each with its icon, a ring that runs down as the effect
// runs out, the time left on a pill under it, a count at its top right and a minus at its top left for a debuff; one
// with under ten seconds left blinks, a permanent one has a dashed ring; resting the pointer on a chip (or the keyboard
// on it) opens a tag with its name, what it does, where it is from and the time left, and the chips past \`max\` are one
// "+3" chip with a tag that lists them. The bar is a list on the mirror, each chip an item with a button (when the app
// gives \`onSelect\`) or a picture. The face, the ring and the pills are in buff-bar-parts.tsx.
import * as React from "react";
import {
  BUFF_ANIMATION,
  BUFF_LABELS,
  BUFF_RULE,
  aliveBuffs,
  buffKey,
  buffNow,
  buffSpoken,
  buffTip,
  compactTime,
  endedBuffs,
  fillBuff,
  layoutBuffs,
  overflowTip,
  plainName,
  sortBuffs,
  type BuffBarLabels,
  type BuffBarSize,
  type BuffInput,
} from "../buff-bar-state";
import { BuffFace } from "../buff-bar-parts";
import { SpatialGroupContext, useSpatialControl, useSpatialGroup, useSpatialNote } from "../input";
import type { GoozzSpatialMaterial } from "../material";
import { SpatialPoseGroup } from "../pose-group";
import { useSpatialPlacement, type SpatialBox, type SpatialSurfaceHandlers } from "../surface";
import { SpatialText } from "../text";
import { useGoozzSpatialTheme } from "../theme";
import { useKitAnimation, useSpatialLoop } from "../use-motion";
import { useSpatialNow } from "../use-now";
import { SpatialTooltip } from "./spatial-tooltip";

/** One active effect, as the 2D \`Buff\` is, with its text fields as strings and its icon as a node that renders one <svg> (or an image URL). */
export type SpatialBuff<T = unknown> = BuffInput & { icon?: React.ReactNode; data?: T };

export type SpatialBuffBarProps<T = unknown> = {
  /** Stable id for SpatialA11yMirror: automatic when omitted. */
  id?: string;
  /** The active effects. Remove expired ones in \`onExpire\`. */
  buffs: SpatialBuff<T>[];
  /** Called once when a buff's timer reaches 0. The app removes it from \`buffs\`; until then it is hidden. */
  onExpire?: (buff: SpatialBuff<T>) => void;
  /** Makes the chips buttons. Called with the buff pressed, or activated from the mirror. */
  onSelect?: (buff: SpatialBuff<T>) => void;
  /** Most chips shown; the rest go into a "+3" chip with a tag that lists them. Default all. */
  max?: number;
  /** Chip size: sm 40px, md 52px, lg 64px. Default "md". */
  size?: BuffBarSize;
  orientation?: "horizontal" | "vertical";
  /** "time": debuffs first, then the soonest to end, permanent last. "none": the order of \`buffs\`. Default "time". */
  sort?: "time" | "none";
  /** Shown when \`buffs\` is empty. Default: nothing. */
  emptyText?: string;
  labels?: Partial<BuffBarLabels>;
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Where the bar stands on a board (useSpatialFrame), in design px: centred on the box. \`position\` is then not read. */
  box?: SpatialBox;
  lift?: number;
};

/** The tag opens \`delay\` ms after the pointer rests, and at once for the keyboard. */
function useTipOpen(hovered: boolean, focused: boolean): boolean {
  const [rested, setRested] = React.useState(false);
  React.useEffect(() => {
    if (!hovered) return setRested(false);
    const timer = window.setTimeout(() => setRested(true), BUFF_RULE.tip.delay);
    return () => window.clearTimeout(timer);
  }, [hovered]);
  return rested || focused;
}

type ItemProps = {
  barId: string;
  buff: SpatialBuff;
  now: number;
  total: number;
  side: number;
  labels: BuffBarLabels;
  onSelect?: (buff: SpatialBuff) => void;
  at: [number, number, number];
  /** The buff's plain name: what a pointer proof finds the chip by (its spoken label changes with the time left). */
  label?: string;
  material?: GoozzSpatialMaterial;
};

/** What a chip does once it is on the stage: blinks when urgent, and carries the tag. */
function Chip({ rows, urgent, at, children, open }: { rows: ReturnType<typeof buffTip>; urgent: boolean; at: [number, number, number]; children: React.ReactElement; open: boolean }) {
  const { px } = useGoozzSpatialTheme();
  const blink = useSpatialLoop(useKitAnimation(BUFF_ANIMATION.blink), undefined, urgent);
  return (
    <group position={at}>
      <SpatialPoseGroup pose={blink} unit={px(1)}>
        <SpatialTooltip content={rows} maxWidth={BUFF_RULE.tip.maxWidth} open={open}>
          {children}
        </SpatialTooltip>
      </SpatialPoseGroup>
    </group>
  );
}

function ButtonItem(props: ItemProps & { face: React.ComponentProps<typeof BuffFace>; rows: ReturnType<typeof buffTip>; spoken: string }) {
  const { barId, buff, onSelect, face, rows, spoken, at } = props;
  const { state, pointerHandlers } = useSpatialControl({ id: \`\${barId}-\${buff.id}\`, label: spoken, onPress: () => onSelect?.(buff) });
  const open = useTipOpen(state.phase === "hovered", state.focused);
  const phase = state.phase === "hovered" ? "hovered" : state.phase === "pressed" ? "pressed" : "rest";
  return (
    <Chip rows={rows} urgent={buffNow(buff, props.now, props.total).urgent} at={at} open={open && phase !== "pressed"}>
      <BuffFace {...face} phase={phase} focused={state.focused} handlers={pointerHandlers} />
    </Chip>
  );
}

function PictureItem(props: ItemProps & { face: React.ComponentProps<typeof BuffFace>; rows: ReturnType<typeof buffTip>; spoken: string }) {
  const { barId, buff, face, rows, spoken, at } = props;
  useSpatialNote(\`\${barId}-\${buff.id}-img\`, "img", spoken);
  const [hovered, setHovered] = React.useState(false);
  const open = useTipOpen(hovered, false);
  const handlers = React.useMemo<SpatialSurfaceHandlers>(
    () => ({
      onPointerOver: (event) => (event.stopPropagation(), setHovered(true)),
      onPointerOut: (event) => (event.stopPropagation(), setHovered(false)),
    }),
    [],
  );
  return (
    <Chip rows={rows} urgent={buffNow(buff, props.now, props.total).urgent} at={at} open={open}>
      <BuffFace {...face} handlers={handlers} />
    </Chip>
  );
}

/** One effect: a list item holding a button or a picture, with its tag. */
function BuffItem(props: ItemProps) {
  const { barId, buff, now, total, side, labels, onSelect, material } = props;
  const { tokens } = useGoozzSpatialTheme(material);
  const item = useSpatialGroup(\`\${barId}-\${buff.id}-item\`, "", "listitem");
  const view = buffNow(buff, now, total);
  const spoken = buffSpoken(buff, view.left, labels);
  const face = {
    side,
    kind: buff.kind === "debuff" ? ("debuff" as const) : ("buff" as const),
    fraction: view.fraction,
    permanent: view.permanent,
    icon: buff.icon,
    letter: plainName(buff).charAt(0).toUpperCase(),
    stacks: buff.stacks,
    time: view.left != null ? compactTime(view.left) : undefined,
    material,
  };
  const rows = buffTip(buff, view.left, labels, tokens.font.weightRegular);
  return <SpatialGroupContext.Provider value={item}>{onSelect ? <ButtonItem {...props} label={plainName(buff)} face={face} rows={rows} spoken={spoken} /> : <PictureItem {...props} face={face} rows={rows} spoken={spoken} />}</SpatialGroupContext.Provider>;
}

/** The "+3" chip and the tag that lists what it holds. */
function OverflowItem({ barId, hidden, now, side, labels, at, material }: { barId: string; hidden: SpatialBuff[]; now: number; side: number; labels: BuffBarLabels; at: [number, number, number]; material?: GoozzSpatialMaterial }) {
  const { tokens } = useGoozzSpatialTheme(material);
  const item = useSpatialGroup(\`\${barId}-more-item\`, "", "listitem");
  const { state, pointerHandlers } = useSpatialControl({ id: \`\${barId}-more\`, label: fillBuff(labels.more, { count: hidden.length }) });
  const open = useTipOpen(state.phase === "hovered", state.focused);
  const rows = overflowTip(hidden, now, tokens.font.weightRegular);
  return (
    <SpatialGroupContext.Provider value={item}>
      <Chip rows={rows} urgent={false} at={at} open={open}>
        <BuffFace side={side} kind="buff" fraction={1} permanent={false} letter="" chip={\`+\${hidden.length}\`} phase={state.phase === "hovered" ? "hovered" : state.phase === "pressed" ? "pressed" : "rest"} focused={state.focused} handlers={pointerHandlers} material={material} />
      </Chip>
    </SpatialGroupContext.Provider>
  );
}

/**
 * 3D buff bar, the .gz-buffs of the kit with real depth: the effects on the player as round chips with a countdown
 * ring, a time, a count and a tag; debuffs first, the soonest to end next; chips past \`max\` fold into a "+3" chip.
 */
function SpatialBuffBar<T = unknown>({
  id,
  buffs,
  onExpire,
  onSelect,
  max,
  size = "md",
  orientation = "horizontal",
  sort = "time",
  emptyText,
  labels: labelsProp,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  box,
  lift = 0,
}: SpatialBuffBarProps<T>) {
  const barId = id ?? \`spatial-buff-bar-\${React.useId()}\`;
  const labels = React.useMemo(() => ({ ...BUFF_LABELS, ...labelsProp }), [labelsProp]);
  const { px } = useGoozzSpatialTheme(material);
  const each = px(1);
  const placed = useSpatialPlacement(box, lift, position, each);
  const list = useSpatialGroup(barId, labels.bar, "list");
  const now = useSpatialNow(500, buffs.some((b) => b.endsAt != null));

  // The first-seen time left of a buff is the ring's total when \`duration\` is missing.
  const totals = React.useRef(new Map<string, number>());
  for (const b of buffs) {
    if (b.endsAt == null) continue;
    const key = buffKey(b);
    if (!totals.current.has(key)) totals.current.set(key, Math.max(1, b.endsAt - now));
  }
  // onExpire fires once per buff and end time.
  const fired = React.useRef(new Set<string>());
  const expire = React.useRef(onExpire);
  expire.current = onExpire;
  React.useEffect(() => {
    const live = new Set(buffs.filter((b) => b.endsAt != null).map(buffKey));
    for (const b of endedBuffs(buffs, now, fired.current)) {
      fired.current.add(buffKey(b));
      expire.current?.(b);
    }
    for (const key of fired.current) if (!live.has(key)) fired.current.delete(key);
    for (const key of totals.current.keys()) if (!live.has(key)) totals.current.delete(key);
  }, [buffs, now]);

  const sorted = sortBuffs(aliveBuffs(buffs, now), sort);
  const shown = max != null && max >= 0 && sorted.length > max ? sorted.slice(0, max) : sorted;
  const hidden = sorted.slice(shown.length);
  const places = layoutBuffs(shown.length + (hidden.length ? 1 : 0), size, orientation);
  const centre = (i: number): [number, number, number] => {
    const cell = places.at[i];
    return [(-places.width / 2 + cell.x + places.side / 2) * each, (places.height / 2 - cell.y - places.side / 2) * each, 0];
  };

  return (
    <group position={placed.at} rotation={rotation} scale={scale} name={barId}>
      <SpatialGroupContext.Provider value={list}>
        {shown.map((b, i) => (
          <BuffItem key={b.id} barId={barId} buff={b as SpatialBuff} now={now} total={totals.current.get(buffKey(b)) ?? 1} side={places.side} labels={labels} onSelect={onSelect as ((buff: SpatialBuff) => void) | undefined} at={centre(i)} material={material} />
        ))}
        {hidden.length > 0 && <OverflowItem barId={barId} hidden={hidden as SpatialBuff[]} now={now} side={places.side} labels={labels} at={centre(shown.length)} material={material} />}
      </SpatialGroupContext.Provider>
      {sorted.length === 0 && emptyText != null && (
        <SpatialText variant="small" tone="muted" position={[0, 0, 0]}>
          {emptyText}
        </SpatialText>
      )}
    </group>
  );
}

export { SpatialBuffBar };
`;export{e as default};