# Spatial Panel

Sculpted 3D board for machine-mounted or beside-object telemetry and controls in WebGL, VR and AR scenes. Displays title, subtitle, tone-coded metrics, an optional close SpatialButton, child 3D controls mounted flush on its face, real depth occlusion and DOM accessibility mirroring.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-panel/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-panel`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import {
  SpatialProvider,
  SpatialA11yMirror,
  SpatialPanel,
  SpatialButton,
  SpatialOrbitControls,
} from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0.3, 0.7, 2.2], fov: 38 }}>
    <SpatialPanel
      title="Valve V-102"
      subtitle="Main manifold"
      metrics={[
        { label: "Pressure", value: "5.6 bar", tone: "success" },
        { label: "Flow rate", value: "134 L/m" },
      ]}
      position={[0, 0.55, 0]}
      size={[1.08, 1.04]}
      open={open}
      onClose={() => setOpen(false)}
    >
      <SpatialButton label="Run test" variant="reward" width={0.42} height={0.14} position={[0, -0.355, 0.01]} onPress={runTest} />
    </SpatialPanel>
    <SpatialOrbitControls />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| title / subtitle | `string` | – | Header title and optional subtitle shown above the divider. |
| metrics | `SpatialPanelMetric[]` | – | Up to four { label, value, tone? } rows (`normal | success | warning | danger`). |
| material | `"plastic" \| "glass"` | `inherits data-material` | Surface material: solid Goozz board or glossy frosted Liquid Glass slab (embedded SpatialButton children inherit it automatically). |
| position / rotation | `[number, number, number]` | `[0, 0, 0]` | 3D position and fixed-mode rotation. |
| size | `[number, number]` | `[0.92, 0.72]` | Physical [width, height] of the sculpted board in scene units. |
| anchor | `"surface" \| "beside"` | `"surface"` | Metadata tag indicating whether the board is flush on a machine or floating beside an object. |
| facing | `"fixed" \| "camera"` | `"fixed"` | Keep fixed rotation or rotate smoothly around Y to face the camera. |
| open | `boolean` | `true` | Controls visibility and SpatialA11yMirror registration. |
| onClose | `() => void` | – | When provided, mounts a 3D × SpatialButton in the top-right corner and a Close button in SpatialA11yMirror. |
| children | `ReactNode` | – | Child 3D controls (such as SpatialButton or SpatialGauge) mounted flush on the panel face, in metres from its centre. A footer one control-md tall is kept free for them above the bottom padding: a control sits in its middle at y = -height / 2 + 0.075 + 0.09. |
| id | `string` | `auto` | Stable id for the 3D group and SpatialA11yMirror region. |
| interactive | `boolean` | `false` | The card is a button: a press on it, or Enter on its node of the mirror, calls onPress. It rises under the pointer and sinks when pressed, as .gz-card--interactive does. |
| onPress | `() => void` | – | Called when an interactive card is pressed. |
| label | `string` | `the title` | The card's name on the mirror when it is interactive. |

An interactive card (`interactive`, `onPress`) is a button on the mirror, named by `label` (or the title). Its depth and height follow its phase: at rest, under the pointer (it rises 4 px and its shadow goes 2 px deeper), and pressed (it sinks 3 px). The numbers are in `panel-interactive-state.ts`, held by a test to the stylesheet.

The board mesh uses solid geometry with `depthTest: true`, so physical machines or walls cleanly occlude it when orbiting behind.

Embedded `SpatialButton` children automatically share `SpatialProvider` and `GoozzSoundProvider`.

The board is laid out like a 2D card at the kit's own sizes: 20px padding, 16px between the header, the separator and one sunken block of rows, the type of `.gz-card`, `.gz-card__description` and `.gz-iteminfo__stats`. When the board is too short for that, the type and the vertical spacing shrink together and the content keeps the full width; when it is taller, the rows share out the spare height above and below them.

Text is the kit's font and is never squeezed: a title, a description or a label wider than the room left to it shrinks in both directions alike, keeping clear of the close control and of its value.

### Example

```tsx
import * as React from "react";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SpatialButton, SpatialPanel, useGoozzSpatialColors, type SpatialPanelMetric } from "@/spatial";
import { DemoField, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

function PanelScene({
  open,
  facing,
  testing,
  metrics,
  onRunTest,
  onClose,
  onMarket,
}: {
  open: boolean;
  facing: "fixed" | "camera";
  testing: boolean;
  metrics: SpatialPanelMetric[];
  onRunTest: () => void;
  onClose: () => void;
  onMarket: () => void;
}) {
  const colors = useGoozzSpatialColors();
  return (
    <>
      <color attach="background" args={[colors.page]} />
      <ambientLight intensity={0.78} />
      <hemisphereLight args={[colors.surfaceTop, colors.surfaceSunken, 0.55]} />
      <directionalLight position={[2.6, 4.0, 3.4]} intensity={1.15} castShadow />

      {/* Machine pedestal behind the panel */}
      <mesh position={[-0.78, 0.42, -0.18]} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.28, 0.84, 28]} />
        <meshStandardMaterial color={colors.info} roughness={0.45} />
      </mesh>
      <mesh position={[0, -0.02, 0]} receiveShadow>
        <boxGeometry args={[2.5, 0.08, 1.3]} />
        <meshStandardMaterial color={colors.surfaceSunken} roughness={0.75} />
      </mesh>

      <SpatialPanel
        id="demo-valve-panel"
        title="Valve V-102"
        subtitle="Main manifold · Telemetry"
        metrics={metrics}
        position={[0.12, 0.54, 0.05]}
        size={[1.08, 1.04]}
        anchor="beside"
        facing={facing}
        open={open}
        onClose={onClose}
      >
        <SpatialButton
          id="demo-panel-cta"
          label={testing ? "Testing" : "Run test"}
          variant="reward"
          width={0.42}
          height={0.14}
          position={[0, -0.355, 0.01]}
          pending={testing}
          onPress={onRunTest}
        />
      </SpatialPanel>
      {/* An interactive card: a press on it (or Enter on its node of the mirror) is a button's press; it rises under the pointer. */}
      <SpatialPanel
        id="demo-market-card"
        label="Market card"
        title="Market"
        subtitle="Sell your harvest"
        position={[0.92, 0.2, 0.1]}
        size={[0.5, 0.34]}
        facing={facing}
        interactive
        onPress={onMarket}
      />
    </>
  );
}


export default function SpatialPanelDemo() {
  const [open, setOpen] = React.useState(true);
  const [facing, setFacing] = React.useState<"fixed" | "camera">("fixed");
  const [testing, setTesting] = React.useState(false);
  const [pressure, setPressure] = React.useState(5.6);
  const [market, setMarket] = React.useState(0);

  const runTest = () => {
    if (testing) return;
    setTesting(true);
    setTimeout(() => {
      setPressure((p) => Number((p >= 8 ? 5.4 : p + 1.4).toFixed(1)));
      setTesting(false);
    }, 650);
  };

  const metrics: SpatialPanelMetric[] = [
    { label: "Pressure", value: `${pressure.toFixed(1)} bar`, tone: pressure >= 8 ? "danger" : pressure >= 6.8 ? "warning" : "success" },
    { label: "Flow rate", value: `${Math.round(pressure * 24)} L/m`, tone: "normal" },
    { label: "Seal status", value: testing ? "Checking…" : "Nominal", tone: testing ? "warning" : "success" },
  ];

  return (
    <SpatialDemoFrame
      controls={
        <>
          <DemoField label="Facing">
            <ToggleGroup type="single" value={facing} onValueChange={(v) => v && setFacing(v as "fixed" | "camera")} aria-label="Panel facing">
              <ToggleGroupItem value="fixed">Fixed</ToggleGroupItem>
              <ToggleGroupItem value="camera">Follow camera</ToggleGroupItem>
            </ToggleGroup>
          </DemoField>
          <Button size="sm" variant={open ? "secondary" : "default"} onClick={() => setOpen((o) => !o)}>
            {open ? "Close panel" : "Reopen panel"}
          </Button>
        </>
      }
      status={`Pressure: ${pressure.toFixed(1)} bar · Panel: ${open ? "open" : "closed"}${market ? ` · Market card pressed ${market} ${market === 1 ? "time" : "times"}` : ""}`}
      camera={{ position: [0.35, 0.72, 2.25], fov: 38 }}
      target={[0, 0.48, 0]}
      orbit={{ minDistance: 1.5, maxDistance: 4.8 }}
    >
      <PanelScene open={open} facing={facing} testing={testing} metrics={metrics} onRunTest={runTest} onClose={() => setOpen(false)} onMarket={() => setMarket((n) => n + 1)} />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-panel.tsx)

```tsx
import * as React from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useOptionalSpatialContext, useSpatialControl } from "../input";
import { cardPhase, cardStance, type CardPhase } from "../panel-interactive-state";
import type { GoozzSpatialMaterial } from "../material";
import { fitCard, fitText, layoutCard, scaleRows, squashBox, type CardFit, type CardLayout, type LayoutBox } from "../layout";
import { SpatialOrderContext, SpatialSurface, useSpatialFrame } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import { SpatialUnlitMaterial } from "../materials";
import { SpatialMaterialContext, useGoozzSpatialTheme } from "../theme";
import type { SpatialTokens } from "../tokens";
import { SpatialButton } from "./spatial-button";

export type SpatialPanelMetric = {
  label: string;
  value: string;
  tone?: "normal" | "success" | "warning" | "danger";
};

export type SpatialPanelProps = {
  id?: string;
  /** The card's name on the mirror when it is interactive (it is the title by default); the press lookup reads it too. */
  label?: string;
  /** The card is a button: a press on it (or Enter on its node of the mirror) calls onPress, and it rises under the pointer and sinks when pressed (.gz-card--interactive). */
  interactive?: boolean;
  onPress?: () => void;
  title: string;
  subtitle?: string;
  metrics?: SpatialPanelMetric[];
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  /** Physical size [width, height] in scene units (meters). */
  size?: [number, number];
  anchor?: "surface" | "beside";
  facing?: "fixed" | "camera";
  open?: boolean;
  onClose?: () => void;
  /**
   * 3D controls mounted on the face, in metres from its centre. A footer one control-md tall is kept free for
   * them above the bottom padding: a control sits in its middle at y = -height / 2 + padding + control-md / 2.
   */
  children?: React.ReactNode;
};

type MetricTone = NonNullable<SpatialPanelMetric["tone"]>;

/** Ink of a metric value: the face's own text colour, or the AA ink of its status tone. */
const METRIC_INK: Record<MetricTone, "auto" | "success" | "reward" | "danger"> = {
  normal: "auto",
  success: "success",
  warning: "reward",
  danger: "danger",
};

/** Share of --gz-outline in a glass separator (.gz-separator under glass). */
const GLASS_SEPARATOR = 0.18;

type PanelFaceProps = {
  layout: CardLayout;
  title: string;
  subtitle?: string;
  metrics: SpatialPanelMetric[];
  fit: CardFit;
};

/**
 * Title, description, divider and the block of rows, laid out at kit sizes across the face the way a 2D card
 * is. The fit shrinks the type and the vertical spacing when the face is too short for them, and settles the
 * divider and the rows when it is taller.
 */
function PanelFace({ layout, title, subtitle, metrics, fit }: PanelFaceProps) {
  const frame = useSpatialFrame();
  const theme = useGoozzSpatialTheme();
  const { tokens, colors } = theme;
  const order = React.useContext(SpatialOrderContext);
  if (!frame || fit.scale <= 0) return null;
  // design px -> metres, for the boxes the layout measured
  const px = frame.px;
  const box = (at: LayoutBox) => squashBox(at, fit);
  // A text shrinks with the fit, and further, in both directions alike, when it is wider than its room.
  const text = (at: LayoutBox, room: number) => fit.scale * fitText(at, { width: room, height: at.height });
  const glass = colors.isGlass;
  const stats = layout.stats;

  return (
    <>
      <SpatialText variant="title" scale={text(layout.title, layout.rooms.title)} box={box(layout.title)}>
        {title}
      </SpatialText>
      {layout.subtitle && subtitle && (
        <SpatialText variant="small" tone="muted" scale={text(layout.subtitle, layout.rooms.subtitle)} box={box(layout.subtitle)}>
          {subtitle}
        </SpatialText>
      )}
      {layout.divider && (
        <mesh position={frame.place(box(layout.divider))} renderOrder={order + 2}>
          <planeGeometry args={[layout.divider.width * px, layout.divider.height * fit.scale * px]} />
          {/* Three.js drops the alpha of an rgba() colour, so the glass share travels as opacity. */}
          <SpatialUnlitMaterial color={glass ? colors.outline : colors.outlineSoft} opacity={glass ? GLASS_SEPARATOR : 1} />
        </mesh>
      )}
      {/* One sunken block for every row (.gz-iteminfo__stats): flat --gz-surface-sunken with the well shadows, each a muted label with its value at the right. */}
      {stats && (
        <SpatialSurface
          size={[stats.width * px, stats.height * fit.scale * px]}
          position={frame.place(box(stats))}
          tone="sunken"
          relief="sunken"
          finish="plain"
          radius={tokens.radius.md * fit.scale}
          animate={false}
        >
          {scaleRows(layout, fit.scale).map((row, i) => {
            const metric = metrics[i];
            return (
              <React.Fragment key={i}>
                <SpatialText variant="small" tone="muted" scale={text(layout.rows[i].label, layout.rooms.labels[i])} box={row.label}>
                  {metric.label}
                </SpatialText>
                <SpatialText variant="small" tone={METRIC_INK[metric.tone ?? "normal"]} scale={fit.scale} box={row.value}>
                  {metric.value}
                </SpatialText>
              </React.Fragment>
            );
          })}
        </SpatialSurface>
      )}
    </>
  );
}

/** Height kept free at the bottom for children: one row of control-md controls under a card gap (.gz-card). */
function footerHeight(tokens: SpatialTokens, children: React.ReactNode): number {
  return children ? tokens.size.controlMd + tokens.space["4"] : 0;
}

/**
 * 3D panel, the .gz-card of the kit with real depth: a title, an optional description and up to four rows
 * of a label with its value, set at kit sizes in tactile plastic or Liquid Glass. Children (3D controls)
 * mount on its face above the bottom padding.
 */
/** What a card's control is doing, when the card is interactive: its handlers, and its phase. */
type CardControl = { handlers: ReturnType<typeof useSpatialControl>["pointerHandlers"]; phase: CardPhase; focused: boolean };

function PanelBody({
  id,
  title,
  subtitle,
  metrics,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  size = [0.92, 0.72],
  anchor = "surface",
  facing = "fixed",
  open = true,
  onClose,
  children,
  control,
}: SpatialPanelProps & { control: CardControl | null }) {
  const autoId = React.useId();
  const panelId = id ?? `spatial-panel-${autoId}`;
  const parentMaterial = React.useContext(SpatialMaterialContext);
  const theme = useGoozzSpatialTheme(material);
  const { tokens, px } = theme;
  const measure = useSpatialMeasure();
  const spatial = useOptionalSpatialContext();
  const registerMirror = spatial?.registerMirror;
  const unregisterMirror = spatial?.unregisterMirror;
  const onCloseRef = React.useRef(onClose);
  onCloseRef.current = onClose;
  const hasClose = Boolean(onClose);
  const { camera } = useThree();
  const groupRef = React.useRef<THREE.Group>(null);
  const [w, h] = size;
  const rows = React.useMemo(() => (metrics ?? []).slice(0, 4), [metrics]);

  React.useEffect(() => {
    if (!open || !registerMirror || !unregisterMirror) return;
    registerMirror({
      id: panelId,
      kind: "panel",
      label: title,
      onClose: hasClose ? () => onCloseRef.current?.() : undefined,
    });
    return () => unregisterMirror(panelId);
  }, [open, panelId, title, hasClose, registerMirror, unregisterMirror]);

  const layout = React.useMemo(
    () =>
      layoutCard(
        w / px(1),
        { title, subtitle, rows },
        {
          measure: (text, role) => measure(text, role),
          padding: tokens.space["5"],
          headerGap: tokens.space["1"],
          gap: tokens.space["4"],
          rowGap: tokens.space["1"],
          labelGap: tokens.space["3"],
          statsPadding: { x: tokens.space["3"], y: tokens.space["2"] },
          divider: tokens.border.thin,
          reserve: hasClose ? tokens.size.touch : 0,
        },
      ),
    [w, px, title, subtitle, rows, measure, tokens, hasClose],
  );
  const fit = React.useMemo(
    () => fitCard(layout, h / px(1), tokens.space["5"], footerHeight(tokens, children)),
    [layout, h, px, tokens, children],
  );

  useFrame(() => {
    if (facing === "camera" && groupRef.current) {
      groupRef.current.lookAt(camera.position.x, groupRef.current.position.y, camera.position.z);
    }
  });

  if (!open) return null;

  const inheritedMaterial = material ?? parentMaterial;
  // An interactive card stands by its phase (panel-interactive-state.ts): the rule's rise and sink, and its deeper shadow.
  const stance = control ? cardStance(control.phase, tokens.depth.lift, tokens.depth.press) : null;
  const cardY = stance ? px(stance.y) : 0;
  // The close control is part of the content: the kit's icon-sm button, drawn at full size and scaled with
  // everything else, set in the top right corner of the content so its top and right edges line up with the
  // padding the title and the rows start from.
  const close = px(tokens.size.touch) * fit.scale;
  const closeCentre = w / 2 - px(tokens.space["5"]) - close / 2;
  const closeTop = h / 2 - px(tokens.space["5"]) - close / 2;

  return (
    <SpatialMaterialContext.Provider value={inheritedMaterial}>
      <group
        ref={groupRef}
        position={[position[0], position[1] + cardY, position[2]]}
        rotation={facing === "fixed" ? rotation : [0, 0, 0]}
        name={panelId}
        userData={{ spatialAnchor: anchor }}
      >
        {/* Solid 3D housing (.gz-card) or frosted Liquid Glass slab, with real depth occlusion. */}
        <SpatialSurface
          size={[w, h]}
          tone="surface"
          finish="card"
          material={inheritedMaterial}
          depth={stance ? stance.depth : tokens.depth.lift}
          animate={false}
          handlers={control?.handlers}
          focus={control?.focused ?? false}
        >
          <PanelFace layout={layout} title={title} subtitle={subtitle} metrics={rows} fit={fit} />
          {/* The kit's close control: an outline icon-sm button (.gz-dialog__close) in the top right corner of the content. */}
          {onClose && fit.scale > 0 && (
            <SpatialButton
              id={`${panelId}-close`}
              label="×"
              variant="outline"
              material={inheritedMaterial}
              width={px(tokens.size.touch)}
              height={px(tokens.size.touch)}
              scale={fit.scale}
              position={[closeCentre, closeTop, 0]}
              onPress={onClose}
            />
          )}
          {/* Child 3D controls mount flush on the panel face, in metres from its centre. */}
          {children}
        </SpatialSurface>
      </group>
    </SpatialMaterialContext.Provider>
  );
}

/** An interactive card holds the control its press and its mirror node are (useSpatialControl), and tells the body its phase. */
function InteractivePanel(props: SpatialPanelProps) {
  const autoId = React.useId();
  const panelId = props.id ?? `spatial-panel-${autoId}`;
  const control = useSpatialControl({ id: `${panelId}-card`, label: props.label ?? props.title, onPress: props.onPress });
  const phase = cardPhase(control.state.phase === "hovered", control.state.phase === "pressed");
  return <PanelBody {...props} id={panelId} control={{ handlers: control.pointerHandlers, phase, focused: control.state.focused }} />;
}

/** The kit's card (.gz-card): a face with a title, its rows and what stands on it. Interactive, it is a button. */
function SpatialPanel(props: SpatialPanelProps) {
  if (props.interactive) return <InteractivePanel {...props} />;
  return <PanelBody {...props} control={null} />;
}

export { SpatialPanel };
```

npm: `import { SpatialPanel } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { SpatialPanelMetric } from "@0xtrou/goozz-ui/spatial"`
