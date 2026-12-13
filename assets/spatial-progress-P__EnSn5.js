var e=`// The kit's progress bar with real depth (.gz-progress in components.css, drawn in 2D by
// src/components/ui/progress.tsx): a sunken tube in a thick outline, and in it a fill that slides along as the
// value grows while stripes roll across it, glints when it is full, and crosses the tube over and over while
// something is pending. The fill is the rule composed piece by piece: its colour, the stripe layer a pose of
// gz-stripes slides (SpatialFlow), the gloss over both, and the edge the fill throws before it in plastic; the
// tube's overflow: hidden is a SpatialWindow. Each animation is the rule's own shorthand, read by kitAnimation;
// its gloss and its edge are the rule's own words, read by css.ts; and the transition of the transform is the
// tween of the kit. To assistive technology it is a progressbar on its SpatialA11yMirror: nothing can focus it
// or change it by key.
import * as React from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { cssOuterShadows } from "../css";
import { SpatialFlow } from "../flow";
import { paintGradient } from "../gradient";
import { disposeGpu } from "../geometry";
import { createFaceGeometry } from "../shapes";
import { useOptionalSpatialContext } from "../input";
import { spatialAccent, type GoozzSpatialMaterial } from "../material";
import { SpatialUnlitMaterial } from "../materials";
import { GLASS_INSET, GLASS_RUN_LIGHT, paintInsetLight, paintProgressEdge, paintProgressStripes } from "../paint";
import { SpatialPaint } from "../paint-plane";
import { SpatialPoseGroup } from "../pose-group";
import { PROGRESS, PROGRESS_ANIMATION, PROGRESS_PAINT, progressState, type ProgressTone } from "../progress-state";
import { SPATIAL_PLANE_GAP, SpatialOrderContext, SpatialSurface, useSpatialPlacement, type SpatialBox } from "../surface";
import { useGoozzSpatialTheme } from "../theme";
import { useKitAnimation, useSpatialLoop, useSpatialTween } from "../use-motion";
import { SpatialWindow } from "../window";

export type SpatialProgressProps = {
  /** Stable id for SpatialA11yMirror: automatic when omitted. */
  id?: string;
  /** The accessible name of the bar: it shows no text of its own. */
  label: string;
  /** How far the value has got, 0 to max. Left out, the bar is empty. */
  value?: number | null;
  max?: number;
  /** --fill of .gz-progress__fill. */
  tone?: ProgressTone;
  /** Small is 14px tall, in a thin border (.gz-progress--sm). */
  size?: "default" | "sm";
  /** The fill crosses the tube over and over while something is in flight (.gz-progress[data-pending]). Sets aria-busy on the DOM mirror. */
  pending?: boolean;
  /** Marks the bar invalid (.gz-progress[data-error]): a --gz-danger border with a flush 3px ring at 24%, and a danger fill. */
  error?: boolean;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Physical width in scene units (meters). Default: the 384px (max-w-sm) the kit's own progress demos are given. Not read when \`box\` places the bar. */
  width?: number;
  /**
   * Where the bar stands in the frame around it (useSpatialFrame: a board, a window that scrolls), in design
   * px: as long as the box is wide, centred on the box's height (the bar is 22px tall, 14px small). \`width\` and
   * \`position\` are then not read.
   */
  box?: SpatialBox;
  /** How far the bar stands off the face it is on, in design px, when \`box\` places it. */
  lift?: number;
};

/**
 * 3D progress, the .gz-progress of the kit with real depth. Its fill slides to its value on
 * --gz-motion-slow with ease-bounce, the stripes roll across it, it brightens and dims (gz-glint) while it is
 * full, and while something is pending it narrows to 45% and sweeps the tube (gz-indeterminate). Under Liquid
 * Glass the tube is a strip of tinted glass and the fill wears an inner light along its top edge.
 */
function SpatialProgress({
  id,
  label,
  value,
  max = 100,
  tone = "reward",
  size = "default",
  pending = false,
  error = false,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  width,
  box,
  lift = 0,
}: SpatialProgressProps) {
  const controlId = id ?? \`spatial-progress-\${React.useId()}\`;
  const { tokens, px, colors, read } = useGoozzSpatialTheme(material);
  const spatial = useOptionalSpatialContext();
  const registerMirror = spatial?.registerMirror;
  const unregisterMirror = spatial?.unregisterMirror;
  const order = React.useContext(SpatialOrderContext);
  const state = progressState(value, max, pending, error, tone);

  React.useEffect(() => {
    if (!registerMirror || !unregisterMirror) return;
    registerMirror({ id: controlId, kind: "progress", label, value: state.now, min: 0, max, pending, invalid: error });
    return () => unregisterMirror(controlId);
  }, [controlId, label, state.now, max, pending, error, registerMirror, unregisterMirror]);

  // On a board the bar is as long and as far along as its box says, in design px of the board; how tall it is, is its own.
  const placed = useSpatialPlacement(box, lift, position, px(1));
  const each = px(1);
  const tall = size === "sm" ? PROGRESS.smallHeight : PROGRESS.height;
  const border = size === "sm" ? tokens.border.thin : tokens.border.thick;
  const trackWidth = placed.size ? placed.size[0] : (width ?? px(PROGRESS.width));
  const trackHeight = px(tall);
  // What the tube holds inside its border, where the fill is laid out: the fill is as wide as all of it, or 45% while pending.
  const inner = { width: Math.max(0, trackWidth / each - 2 * border), height: tall - 2 * border };
  const fill = { width: inner.width * state.fill, height: inner.height };
  const cap = fill.height / 2;
  const glass = colors.isGlass;

  // The fill's animations, each the shorthand its rule plays.
  const tile = { width: PROGRESS.stripe.tile, height: PROGRESS.stripe.tile };
  const stripeAnimation = useKitAnimation(pending ? PROGRESS_ANIMATION.stripesPending : PROGRESS_ANIMATION.stripes);
  const stripes = useSpatialLoop(stripeAnimation, { width: fill.width, height: fill.height, image: tile });
  const sweep = useSpatialLoop(useKitAnimation(PROGRESS_ANIMATION.indeterminate), fill, pending);
  const glint = useSpatialLoop(useKitAnimation(PROGRESS_ANIMATION.glint), undefined, state.complete);

  // transform: translateX(-N%) on the fill, on --gz-motion-slow with ease-bounce. It is the identity while the
  // bar is pending: the rule then leaves the transform out, and the animation translates the fill instead.
  const slide = useSpatialTween(state.shift * inner.width * each, tokens.motion.slow, tokens.motion.easeBounce);
  const slideRef = React.useRef<THREE.Group>(null);
  useFrame(() => {
    if (slideRef.current) slideRef.current.position.x = slide.current;
  });

  // --fill: the tone's own colour (.gz-progress--success is --gz-success-bright), danger while the bar is invalid.
  const colour = spatialAccent(colors, state.tone);
  // The gloss and the edge are the rule's own words (PROGRESS_PAINT), read through the theme: no colour of the kit is typed here.
  const paintGloss = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      const face = { x: 0, y: 0, w: fill.width * k, h: fill.height * k };
      // linear-gradient(180deg, …): the top layer of the fill's background.
      paintGradient(ctx, PROGRESS_PAINT.gloss, read, face);
      // glass.css, .gz-progress__fill: an inner light along its top edge, in place of the edge it throws in plastic.
      if (glass) paintInsetLight(ctx, face, cap * k, GLASS_RUN_LIGHT);
    },
    [fill.width, fill.height, cap, glass, read],
  );
  // The edge the fill throws to its right in plastic (box-shadow: 2px 0 0 var(--gz-outline)), clipped by the tube as it leaves.
  const edge = React.useMemo(() => (glass ? null : (cssOuterShadows(PROGRESS_PAINT.edge, read)?.[0] ?? null)), [glass, read]);
  const paintEdge = React.useMemo(
    () =>
      edge
        ? (ctx: CanvasRenderingContext2D, k: number) => paintProgressEdge(ctx, { x: 0, y: 0, w: (cap + edge.x) * k, h: fill.height * k }, cap * k, edge)
        : null,
    [cap, fill.height, edge],
  );

  const body = React.useMemo(() => createFaceGeometry("rect", fill.width * each, fill.height * each, cap * each), [fill.width, fill.height, cap, each]);
  React.useEffect(() => () => disposeGpu(body), [body]);

  return (
    <group position={placed.at} rotation={rotation} scale={scale} name={controlId} userData={{ spatialLabel: label }}>
      <SpatialSurface
        size={[trackWidth, trackHeight]}
        tone="sunken"
        material={material}
        relief={glass ? "flat" : "sunken"}
        finish="plain"
        // glass.css, .gz-progress: the rim and inset 0 2px 6px rgb(0 0 0 / 0.12) in place of the well.
        glassShade={GLASS_INSET.track}
        radius={tokens.radius.full}
        border={border}
        band={0}
        animate={false}
        invalid={error}
        invalidAlpha={PROGRESS.errorAlpha}
      />
      {fill.width > 0 && (
        // A plane's gap above the face of the tube, as the content of a surface stands.
        <group position={[0, 0, 2 * SPATIAL_PLANE_GAP]}>
          {/* overflow: hidden: what leaves the tube is not drawn, the moving fill and its edge included. */}
          <SpatialWindow size={inner} radius={inner.height / 2} unit={each}>
            <group ref={slideRef}>
              {/* The fill stands with its left edge on the tube's left inner edge; the transform takes it on from there. */}
              <group position={[-((inner.width - fill.width) / 2) * each, 0, 0]}>
                <SpatialPoseGroup pose={sweep} unit={each}>
                  <SpatialPoseGroup pose={glint} unit={each}>
                    {/* var(--fill) */}
                    <mesh geometry={body} renderOrder={order + 2}>
                      <SpatialUnlitMaterial color={colour} />
                    </mesh>
                    {edge && paintEdge && (
                      <group position={[((fill.width + edge.x - cap) / 2) * each, 0, 0]}>
                        <SpatialPaint size={{ width: cap + edge.x, height: fill.height }} paint={paintEdge} unit={each} z={SPATIAL_PLANE_GAP} renderOrder={order + 2} />
                      </group>
                    )}
                    {/* repeating-linear-gradient(-45deg, …), slid by gz-stripes */}
                    <SpatialFlow pose={stripes} size={fill} radius={cap} image={tile} paint={paintProgressStripes} unit={each} z={2 * SPATIAL_PLANE_GAP} renderOrder={order + 3} />
                    {/* linear-gradient(180deg, …): the top layer of the fill's background */}
                    <SpatialPaint size={fill} radius={cap} paint={paintGloss} unit={each} z={3 * SPATIAL_PLANE_GAP} renderOrder={order + 4} />
                  </SpatialPoseGroup>
                </SpatialPoseGroup>
              </group>
            </group>
          </SpatialWindow>
        </group>
      )}
    </group>
  );
}

export { SpatialProgress };
`;export{e as default};