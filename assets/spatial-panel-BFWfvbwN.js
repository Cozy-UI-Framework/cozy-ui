var e=`import * as React from "react";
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
  const panelId = id ?? \`spatial-panel-\${autoId}\`;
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
              id={\`\${panelId}-close\`}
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
  const panelId = props.id ?? \`spatial-panel-\${autoId}\`;
  const control = useSpatialControl({ id: \`\${panelId}-card\`, label: props.label ?? props.title, onPress: props.onPress });
  const phase = cardPhase(control.state.phase === "hovered", control.state.phase === "pressed");
  return <PanelBody {...props} id={panelId} control={{ handlers: control.pointerHandlers, phase, focused: control.state.focused }} />;
}

/** The kit's card (.gz-card): a face with a title, its rows and what stands on it. Interactive, it is a button. */
function SpatialPanel(props: SpatialPanelProps) {
  if (props.interactive) return <InteractivePanel {...props} />;
  return <PanelBody {...props} control={null} />;
}

export { SpatialPanel };
`;export{e as default};