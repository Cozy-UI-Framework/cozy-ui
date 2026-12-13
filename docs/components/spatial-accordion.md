# Spatial Accordion

3D accordion, the `.gz-accordion` of the kit with real depth: rows stacked `--gz-space-3` apart on their 4px walls, each a board in `--gz-border-thick` and `--gz-radius-lg` with its trigger strip at the top and its content below. The open row's content unfolds on the rule's own `gz-unfold` and `gz-fold`, the rows below standing where the fold has reached, and the chevron turns from down to up on the rule's own transition. Single or multiple, collapsible or not, as Radix's root is.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-accordion/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-accordion`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialAccordion, SpatialProvider } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.35, 1.7], fov: 38 }}>
    <SpatialAccordion
      type="single"
      collapsible
      defaultValue="grow"
      items={[
        { value: "grow", title: "How do crops grow while I'm away?", content: "They keep growing in real time. Ripe crops wait for you; nothing is lost." },
        { value: "visit", title: "Can friends visit my village?", content: "Yes. They can walk around, water a plot for you and leave a gift at the gate." },
        { value: "rain", title: "What happens when it rains?", content: "Bring drying rice inside. Fields love it: rain waters every plot at once." },
      ]}
      position={[0, 0.15, 0]}
    />
  </Canvas>
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| items | `{ value, title, content, disabled? }[]` | – | The rows: each its value, its trigger's title and its content. The 2D rows are AccordionItem / AccordionTrigger / AccordionContent. |
| type | `"single" \| "multiple"` | `"single"` | "single" opens the pressed row alone, as Radix's root does; "multiple" toggles each row among the open ones. |
| collapsible | `boolean` | `false` | Whether the single root closes its open row again when its trigger is pressed. |
| value / defaultValue / onValueChange | `string \| string[]` | – | The open values, a list for multiple and the one value for single, as the 2D props take them. |
| width | `number` | `448` | The width of the stack, in design px. The 2D accordion fills its container; the docs page caps it at max-w-md, 448px. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic, or Liquid Glass: flat boards, transparent trigger strips and the clear fill on a hover. |
| position / rotation / scale | `[number, number, number] / number` | `[0, 0, 0] / 1` | 3D transform in scene units (meters). |

Built from the same numbers as the 2D `.gz-accordion`: the grid's `var(--gz-space-3)` gap and the 4px every item keeps below itself, `var(--gz-border-thick)` of outline round each board (none under Liquid Glass), the 4px of `--gz-surface-wall` and the outline ring the rule spreads 3px round it, the 52px trigger with `var(--gz-space-3) var(--gz-space-4)` of padding, the 18px chevron, the content's `var(--gz-space-3) var(--gz-space-4) var(--gz-space-4)` inner, and the 2px of sunken surface inside an open trigger's bottom edge.

The unfold and the fold are the rule's own animations, `gz-unfold` and `gz-fold`, read by `kitAnimation`: a pose carries their opacity, and — a height being no pose's to carry — the board's own tween takes the height, timed with the same tokens the rules time the two animations with (`--gz-motion-slow` with `--gz-motion-ease-out` opening, `--gz-motion-base` with the keyword `ease-in` closing). The rows below stand where the fold has reached, frame by frame. Under `prefers-reduced-motion` nothing moves.

The chevron turns about its own centre on the rule's own transition (`rotate var(--gz-motion-slow) var(--gz-motion-ease-bounce)`), down while the row is closed and up while it is open, as the 2D `rotate: 90deg` and `-90deg` read.

The rows are a SpatialList in a window of their own, from the first row, whatever their length. The 2D rule never scrolls an accordion, so the window cuts nothing away.

Each trigger is on the SpatialA11yMirror as the 2D one is: a button with its title for a name, `aria-expanded` for its state, `aria-disabled` while its row is disabled. Press one with the pointer or Enter on its mirror item; the arrows, Home and End step through the rows.

The content of a row is one text, as the demos write it; the 2D AccordionContent takes any markup. A mid-fold press that turns a row back starts its height from where the fold has reached, and its opacity from the rule's first keyframe.

### Example

```tsx
import * as React from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SpatialAccordion, useGoozzSpatialTheme, useSpatialMeasure } from "@/spatial";
import { GoozzConsole, DemoField, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage, STAGE_WALL } from "@/docs/spatial/stage-fit";
import { ACCORDION, accordionHeight, layoutAccordionRows } from "@/spatial/accordion-state";
import type { AccordionRow } from "@/spatial/accordion-state";

/** The three rows of the 2D demo. */
const ROWS: AccordionRow[] = [
  { value: "grow", title: "How do crops grow while I'm away?", content: "They keep growing in real time. Ripe crops wait for you; nothing is lost." },
  { value: "visit", title: "Can friends visit my village?", content: "Yes. They can walk around, water a plot for you and leave a gift at the gate." },
  { value: "rain", title: "What happens when it rains?", content: "Bring drying rice inside. Fields love it: rain waters every plot at once." },
];

/** How wide the stack is: .gz-accordion in the 2D demo, max-w-md. */
const WIDTH = 448;
/**
 * Where the camera stands from the stack: 1.5 m in front of a centre high enough for the tallest stack, every row
 * open. The stack's height is known only where its words are measured, so the camera is set outside the scene
 * and the stack takes the rule's place and scale at that distance (stage-fit.ts).
 */
const CAMERA = { distance: 1.5, height: 0.45 };
const STAND: [number, number, number] = [STAGE_WALL[0], CAMERA.height, STAGE_WALL[2]];
/** The camera, its target and its orbit, for a stack of the tallest the three rows make. */
const FRAME = fitStage(WIDTH, 360, { centre: STAND, distance: CAMERA.distance });

/**
 * The stack on the wall, framed by the stage rule for the tallest it can be — every row open, as the multiple
 * root lets them be — so the camera and the scale stand still while the rows unfold and fold, and no row ever
 * stands behind the desk.
 */
function OnWall({ type }: { type: "single" | "multiple" }) {
  const { tokens } = useGoozzSpatialTheme();
  const measure = useSpatialMeasure();
  const border = tokens.border.thick;
  const gap = tokens.space["3"] + ACCORDION.margin;
  // The rule's own room for the words of a row, as the stack lays itself out by it (accordion-state.ts).
  const tallest = React.useMemo(
    () =>
      accordionHeight(
        layoutAccordionRows(
          ROWS,
          WIDTH,
          border,
          { padX: tokens.space["4"], chevronGap: tokens.space["3"], innerPadTop: tokens.space["3"], innerPadX: tokens.space["4"], padY: tokens.space["3"], innerPadBottom: tokens.space["4"] },
          measure,
        ),
        ROWS.map((row) => row.value),
        gap,
      ),
    [measure, border, tokens, gap],
  );
  const stage = fitStage(WIDTH, tallest, { centre: STAND, distance: CAMERA.distance });
  return (
    <group position={stage.position} scale={stage.scale}>
      <SpatialAccordion type={type} collapsible defaultValue={type === "single" ? "grow" : ["grow"]} items={ROWS} width={WIDTH} />
    </group>
  );
}

export default function SpatialAccordionDemo() {
  const [type, setType] = React.useState<"single" | "multiple">("single");
  return (
    <SpatialDemoFrame
      controls={
        <DemoField label="Type">
          <ToggleGroup type="single" value={type} onValueChange={(v) => v && setType(v as "single" | "multiple")} aria-label="Accordion type">
            <ToggleGroupItem value="single">Single</ToggleGroupItem>
            <ToggleGroupItem value="multiple">Multiple</ToggleGroupItem>
          </ToggleGroup>
        </DemoField>
      }
      status={type === "single" ? "Single: one row open, and it folds back." : "Multiple: every row on its own."}
      camera={FRAME.camera}
      target={FRAME.target}
      orbit={FRAME.orbit}
    >
      <GoozzConsole />
      {/* The rows of the 2D demo, the first open, unfolding on the rule's own motion. */}
      <OnWall type={type} />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-accordion.tsx)

```tsx
// The kit's accordion with real depth (.gz-accordion in components.css, drawn in 2D by
// src/components/ui/accordion.tsx on Radix): stacked boards, the trigger of each a control with its chevron, the
// open one's content unfolding and the closing one folding away. The content's opacity is the pose of the rule's
// own gz-unfold and gz-fold; the height they write is no pose's to carry (PLAYBOOK section 6), so the board grows
// and shrinks on a tween of the same tokens, and the rows below stand where the fold has reached. The rows are a
// SpatialList in a window of their own, from the first row; the triggers are on the mirror as the 2D triggers
// are, and the arrows, Home and End step through them.
import * as React from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { SPATIAL_EASINGS } from "../motion";
import { resolveSpatialGlassVeil, type GoozzSpatialMaterial } from "../material";
import { useSpatialControl } from "../input";
import { useSpatialValue } from "../state";
import {
  ACCORDION,
  ACCORDION_ANIMATION,
  ACCORDION_GLASS,
  accordionIsOpen,
  accordionPress,
  itemHeightOf,
  layoutAccordionRows,
  rowSizeOf,
  stackHeight,
  toOpenList,
  CHEVRON_TURN,
  type AccordionLaidRow,
  type AccordionRow,
} from "../accordion-state";
import { paintAccordionFace, type TriggerVeil } from "../accordion-paint";
import { SpatialCast } from "../cast";
import { SpatialGlyph } from "../glyph";
import { SpatialList } from "../list";
import { SpatialPoseGroup } from "../pose-group";
import { SpatialScroller } from "../scroller";
import { SpatialSurface, useSpatialFrame, type SpatialBox } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import { useGoozzSpatialTheme } from "../theme";
import { SpatialWindow } from "../window";
import { useKitAnimation, useSpatialPose, useSpatialTween } from "../use-motion";

/** What one measured row carries down to its board. */
type LaidRow = AccordionLaidRow;

/** The rule numbers a board lays itself out by, in design px. */
type Rule = {
  width: number;
  border: number;
  padX: number;
  chevronGap: number;
  innerPadTop: number;
  innerPadX: number;
};

/** One row's board: the trigger strip at the top, the content below it clipped to the height the unfold has
 * reached, and the chevron turning on the rule's own transition. It tells the stack how tall it stands now. */
function AccordionBoard({
  laid,
  box,
  rule,
  open,
  onPress,
  onLive,
  material,
}: {
  laid: LaidRow;
  /** Where the row stands in the stack (what the list gives it); its height is the board's plus the row's gap. */
  box: SpatialBox;
  rule: Rule;
  open: boolean;
  onPress: (value: string) => void;
  onLive: (value: string, height: number) => void;
  material?: GoozzSpatialMaterial;
}) {
  const { tokens, px, colors, read } = useGoozzSpatialTheme(material);
  const frame = useSpatialFrame();
  const each = px(1);
  const glass = colors.isGlass;
  const disabled = laid.row.disabled === true;
  const controlId = `spatial-accordion-trigger-${laid.row.value}`;
  const { state, pointerHandlers } = useSpatialControl({
    id: controlId,
    label: laid.row.title,
    disabled,
    expanded: open,
    onPress: () => onPress(laid.row.value),
  });
  const hovered = !disabled && state.phase === "hovered";

  // The height the content stands at now: the unfold and the fold write a height no pose carries, so the board's
  // own tween takes it, on the tokens the rule's two animations are timed with (gz-unfold slow ease-out, gz-fold
  // base ease-in; the keyword ease-in, not the --gz-motion-ease-out token).
  const share = useSpatialTween(open ? 1 : 0, open ? tokens.motion.slow : tokens.motion.base, open ? tokens.motion.easeOut : SPATIAL_EASINGS["ease-in"]);
  // The opacity the two animations carry: the rule's own shorthands, read by kitAnimation, posed once a press.
  const unfoldPose = useSpatialPose(useKitAnimation(ACCORDION_ANIMATION.open), open, open);
  const foldPose = useSpatialPose(useKitAnimation(ACCORDION_ANIMATION.close), open, !open);

  // .gz-accordion__trigger svg: transition rotate var(--gz-motion-slow) var(--gz-motion-ease-bounce) — the
  // chevron turns about its own centre, down while closed and up while open.
  const turn = useSpatialTween(open ? CHEVRON_TURN.open : CHEVRON_TURN.closed, tokens.motion.slow, tokens.motion.easeBounce);
  const chevron = React.useRef<THREE.Group>(null);
  useFrame(() => {
    if (chevron.current) chevron.current.rotation.z = (-turn.current * Math.PI) / 180;
  });

  // The rows below stand where the fold has reached: the row tells how tall its board is, every frame it moves.
  const reported = React.useRef<number | null>(null);
  useFrame(() => {
    const height = itemHeightOf(laid.trigger, laid.full, share.current);
    if (reported.current === null || Math.abs(height - reported.current) > 1e-3) {
      reported.current = height;
      onLive(laid.row.value, height);
    }
  });

  if (!frame) return null;

  const { width, border, padX, chevronGap, innerPadTop, innerPadX } = rule;
  const boardHeight = itemHeightOf(laid.trigger, laid.full, share.current);
  const boardBox: SpatialBox = { x: box.x, y: box.y, width, height: boardHeight };
  const innerWidth = Math.max(0, width - 2 * border);
  const wordsWidth = Math.max(0, innerWidth - 2 * padX - ACCORDION.chevron - chevronGap);
  // The trigger strip, from the board's border box: the control's own room at the top of the face.
  const strip: SpatialBox = { x: border, y: border, width: innerWidth, height: laid.trigger };
  // The content, below the strip, clipped to the height the unfold has reached.
  const shown = Math.max(0, boardHeight - 2 * border - laid.trigger);
  const windowBox: SpatialBox = { x: border, y: border + laid.trigger, width: innerWidth, height: shown };
  // Where the centre of a box of the board stands on the board's own face (y up): the frame of the list's window
  // placed the board; what the board holds is placed by the board.
  const onBoard = (piece: SpatialBox): [number, number, number] => [(piece.x + piece.width / 2 - width / 2) * each, (boardHeight / 2 - piece.y - piece.height / 2) * each, 0];
  const at = onBoard(windowBox);
  // The clear fill the glass rule hovers the strip with, the way a veil of the foundation reads it.
  const veil: TriggerVeil | null = glass
    ? (() => {
        const fill = resolveSpatialGlassVeil(colors, "fill", tokens);
        return { tint: fill.tintHex, alpha: fill.alpha };
      })()
    : null;

  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) =>
      paintAccordionFace(
        ctx,
        k,
        { w: width * k, h: boardHeight * k, radius: Math.max(0, tokens.radius.lg - border) * k },
        read,
        glass,
        hovered,
        veil,
        { x: strip.x * k, y: strip.y * k, w: strip.width * k, h: strip.height * k },
        open,
      ),
    [width, boardHeight, tokens.radius.lg, border, read, glass, hovered, veil, strip.x, strip.y, strip.width, strip.height, open],
  );

  return (
    <group position={frame.place(boardBox)}>
      {glass && (
        // glass.css, the panels row: box-shadow var(--gz-glass-rim), 0 18px 36px -16px rgb(0 0 0 / 0.3),
        // 0 2px 6px rgb(0 0 0 / 0.06) — the rim is the surface's own; the two float shadows fall behind the board.
        <SpatialCast size={[width * each, boardHeight * each]} radius={tokens.radius.lg} shadow={ACCORDION_GLASS.drop} />
      )}
      <SpatialSurface
        size={[width * each, boardHeight * each]}
        // .gz-accordion__item: background var(--gz-surface) — the plain face; the trigger's strip paints over it.
        tone="surface"
        finish="plain"
        material={material}
        relief={glass ? "flat" : "raised"}
        // .gz-accordion__item: box-shadow 0 4px 0 var(--gz-surface-wall), 0 4px 0 var(--gz-border-thick)
        // var(--gz-outline) — the 4px of wall under the board, on the outline band the rule spreads 3px round it.
        depth={ACCORDION.drop}
        band={tokens.border.thick}
        border={border}
        radius={tokens.radius.lg}
        animate={false}
        paint={paint}
      >
        {/* The content: overflow hidden, the opacity of gz-unfold and gz-fold carried, the height tweened. */}
        {shown > 0 && (
          <group position={at}>
            <SpatialWindow size={{ width: innerWidth, height: shown }} unit={each}>
              {/* The text stands where the board's frame puts it; the window follows where it stands. */}
              <group position={[-at[0], -at[1], 0]}>
                <SpatialPoseGroup pose={open ? unfoldPose : foldPose} unit={each}>
                  {/* .gz-accordion__content: color var(--gz-text-muted), font-size var(--gz-font-size-sm);
                      .gz-accordion__inner: padding var(--gz-space-3) var(--gz-space-4) var(--gz-space-4). */}
                  <SpatialText
                    variant="small"
                    tone="muted"
                    box={{ x: border + innerPadX, y: border + laid.trigger + innerPadTop, width: laid.content.width, height: laid.content.height }}
                    maxWidth={innerWidth - 2 * innerPadX}
                  >
                    {laid.row.content}
                  </SpatialText>
                </SpatialPoseGroup>
              </group>
            </SpatialWindow>
          </group>
        )}
        {/* The trigger: the control itself, no face of its own — the strip is painted on the board's face, inside
            its rounding. The focus ring and the presses are the control's. */}
        <group position={onBoard(strip)}>
          <SpatialSurface
            size={[innerWidth * each, laid.trigger * each]}
            finish="none"
            relief="flat"
            material={material}
            state="rest"
            animate={false}
            focus={state.focused && !disabled}
            handlers={pointerHandlers}
            hitPadding={0}
            name={controlId}
          >
            {/* .gz-accordion__trigger: font: inherit, font-size var(--gz-font-size-md), on its centre line. */}
            <SpatialText variant="body" box={{ x: padX, y: laid.trigger / 2, width: wordsWidth, height: laid.title.height }} maxWidth={wordsWidth}>
              {laid.row.title}
            </SpatialText>
            <group ref={chevron}>
              {/* .gz-accordion__trigger svg: 18px, at the right, turned on the rule's own transition. */}
              <SpatialGlyph glyph="chevron" size={ACCORDION.chevron} at={{ x: innerWidth - padX - ACCORDION.chevron / 2, y: laid.trigger / 2 }} material={material} />
            </group>
          </SpatialSurface>
        </group>
      </SpatialSurface>
    </group>
  );
}

export type SpatialAccordionProps = {
  /** Stable id for the mirror; automatic when omitted. */
  id?: string;
  /** The rows: each its value, its trigger's title and its content. */
  items: AccordionRow[];
  /** "single" opens the pressed row alone (Radix's type); "multiple" toggles each row. */
  type?: "single" | "multiple";
  /** Whether the single root closes its open row again when its trigger is pressed (Radix's collapsible). */
  collapsible?: boolean;
  /** The open values; leave it out and the root keeps its own. */
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: string | string[]) => void;
  /**
   * The width of the stack, in design px. The 2D accordion fills its container; the docs page caps it at
   * max-w-md, 448px, which is the default here.
   */
  width?: number;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
};

/**
 * 3D accordion, the .gz-accordion of the kit with real depth: the rows stacked on their 4px walls, the open
 * row's content unfolding on the rule's own motion while its chevron flips with a bounce. Press a trigger with
 * the pointer or Enter on its mirror item, and step through them with the arrows, Home and End.
 */
function SpatialAccordion({
  id,
  items,
  type = "single",
  collapsible = false,
  value,
  defaultValue,
  onValueChange,
  width = 448,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}: SpatialAccordionProps) {
  const { tokens, colors } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const glass = colors.isGlass;
  const groupId = id ?? `spatial-accordion-${React.useId()}`;

  // The open values, the app's when `value` is given, its own otherwise; the app is told a list or the one value.
  const [open, setOpen] = useSpatialValue(toOpenList(value), toOpenList(defaultValue) ?? [], (next) =>
    onValueChange?.(type === "single" ? next[0] ?? "" : next),
  );
  const press = React.useCallback((row: string) => setOpen(accordionPress(type, collapsible, open, row)), [setOpen, type, collapsible, open]);
  // A board that has stopped moving keeps its height to itself: the same height changes nothing.
  const onLive = React.useCallback(
    (row: string, height: number) => setLive((known) => (known[row] === height ? known : { ...known, [row]: height })),
    [],
  );

  // .gz-accordion: gap var(--gz-space-3); .gz-accordion__item: margin-bottom 4px — the row carries both under its
  // board. The trigger pads var(--gz-space-3) var(--gz-space-4); its chevron follows a var(--gz-space-3) gap;
  // the content's inner keeps var(--gz-space-3) var(--gz-space-4) var(--gz-space-4).
  const border = glass ? 0 : tokens.border.thick;
  const rowGap = tokens.space["3"] + ACCORDION.margin;
  const padY = tokens.space["3"];
  const rule: Rule = { width, border, padX: tokens.space["4"], chevronGap: tokens.space["3"], innerPadTop: tokens.space["3"], innerPadX: tokens.space["4"] };

  // Every row, measured once the rule lays it out: the trigger never under 52px, the content at its full.
  const innerPadBottom = tokens.space["4"];
  const laid = React.useMemo<LaidRow[]>(
    () => layoutAccordionRows(items, width, border, { padX: rule.padX, chevronGap: rule.chevronGap, innerPadTop: rule.innerPadTop, innerPadX: rule.innerPadX, padY, innerPadBottom }, measure),
    [items, width, border, rule, padY, innerPadBottom, measure],
  );

  // What a row stands at now, while its unfold or fold is on the way: its board tells the stack, frame by frame.
  const [live, setLive] = React.useState<Readonly<Record<string, number>>>({});
  const heightOf = (row: LaidRow) => live[row.row.value] ?? itemHeightOf(row.trigger, row.full, accordionIsOpen(open, row.row.value) ? 1 : 0);
  // The window is the whole stack: the 2D rule never scrolls an accordion, so this one cuts nothing away
  // (scrollable false), less the trailing gap no row shows.
  const tall = stackHeight(laid.map((row) => rowSizeOf(heightOf(row), rowGap)), rowGap);

  return (
    <group position={position} rotation={rotation} scale={scale} name={groupId}>
      <SpatialScroller width={width} height={tall} scrollable={false} material={material}>
        <SpatialList items={laid} itemSize={(row) => rowSizeOf(heightOf(row), rowGap)} itemAcross={width} keyOf={(row) => row.row.value} isDisabled={(row) => row.row.disabled === true}>
          {(row, _index, box) => (
            <AccordionBoard key={row.row.value} laid={row} box={box} rule={rule} open={accordionIsOpen(open, row.row.value)} onPress={press} onLive={onLive} material={material} />
          )}
        </SpatialList>
      </SpatialScroller>
    </group>
  );
}

export { SpatialAccordion };
```

npm: `import { SpatialAccordion } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
