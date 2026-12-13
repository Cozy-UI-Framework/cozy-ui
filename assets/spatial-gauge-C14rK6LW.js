var e=`import * as React from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { GaugeZone } from "@/components/ui/gauge";
import { useOptionalSpatialContext } from "../input";
import { colorWithAlpha, spatialAccent, type GoozzSpatialMaterial, type SpatialAccent } from "../material";
import { createPointerShape, extrudeShape } from "../shapes";
import { fitDialMarks, fitDialRows, type LayoutBox } from "../layout";
import {
  SPATIAL_PLANE_GAP,
  SpatialOrderContext,
  SpatialSurface,
  SpatialSurfaceFrameContext,
  offsetFrame,
  useSpatialFrame,
} from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import { SPATIAL_MATERIAL, SpatialGlassMaterial, SpatialLitMaterial } from "../materials";
import { useGoozzSpatialTheme } from "../theme";
import { useSpatialTween } from "../use-motion";

export type SpatialGaugeProps = {
  id?: string;
  label: string;
  value: number;
  min?: number;
  max?: number;
  unit?: string;
  zones?: GaugeZone[];
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  radius?: number;
};

/**
 * The dial of the 2D gauge, in the 200 x 176 viewBox units of components/ui/gauge.tsx: a 72-unit track
 * 14 wide, 5 ticks 2 wide, tick numbers 22 units inside the track, a needle reaching to r - 10 and a
 * 9-unit hub. One unit is radius * 0.96 / 100 metres here.
 */
const DIAL = {
  startDeg: -135,
  sweepDeg: 270,
  track: { radius: 72, width: 14, edge: 79 },
  zoneOpacity: 0.42,
  valueWidth: 8,
  ticks: 5,
  tick: { inner: 61, outer: 69, width: 2 },
  tickText: 50,
  needle: { halfBase: 4, base: 8, tip: 62 },
  hub: { radius: 9, ring: 2.5, dot: 3.5 },
  /** How much of the drum the dial fills. */
  faceShare: 0.96,
  /** The drum is this much wider than the dial. */
  drumShare: 1.08,
} as const;

const ZONE_ACCENT = {
  success: "success",
  warning: "reward",
  danger: "danger",
  info: "info",
  primary: "primary",
} as const satisfies Record<GaugeZone["tone"], SpatialAccent>;

const toRad = (deg: number) => ((deg - 90) * Math.PI) / 180;

type GaugeTextProps = {
  face: number;
  unit: number;
  tickValues: { deg: number; text: string }[];
  readout: string;
  caption: string;
};

/**
 * The scale numbers at their 2D positions, then the readout in the wedge under the hub: the value over
 * "unit · label", centred. Both keep kit sizes as far as the dial allows and shrink only as far as it takes
 * to stay inside the rim and off the numbers.
 */
function GaugeText({ face, unit, tickValues, readout, caption }: GaugeTextProps) {
  const frame = useSpatialFrame();
  const theme = useGoozzSpatialTheme();
  const { tokens } = theme;
  const measure = useSpatialMeasure();
  if (!frame) return null;
  const c = face / 2;

  const clear = tokens.border.thin;
  // Scale numbers sit where the 2D dial puts them. On a small dial the type is large for that room, so they
  // shrink about their own centres until none touches the track or its neighbour.
  const ticks = tickValues.map((tick) => {
    const rad = toRad(tick.deg);
    const block = measure(tick.text, "caption");
    return { ...tick, block, x: c + Math.cos(rad) * DIAL.tickText * unit, y: c + Math.sin(rad) * DIAL.tickText * unit };
  });
  const tickFit = fitDialMarks(
    ticks.map(({ block, x, y }) => ({ at: { x, y }, width: block.width, height: block.height })),
    { centre: { x: c, y: c }, radius: (DIAL.track.radius - DIAL.track.width / 2) * unit - clear, margin: clear },
  );
  const tickBoxes = ticks.map(({ block, x, y }) => ({
    x: x - (block.width * tickFit) / 2,
    y: y - (block.height * tickFit) / 2,
    width: block.width * tickFit,
    height: block.height * tickFit,
  }));

  const value = measure(readout, "value");
  const label = measure(caption, "small");
  const top = (DIAL.hub.radius + DIAL.hub.ring) * unit + tokens.border.thin / 2;
  const fit = fitDialRows([value, label], {
    centre: { x: c, y: c },
    radius: c - tokens.border.thick - tokens.border.thin / 2,
    top,
    gap: tokens.space["1"],
    margin: clear,
    obstacles: tickBoxes,
  });

  const stack = offsetFrame(frame, frame.place({ x: c, y: c + top, width: 0, height: 0 }));
  const valueBox: LayoutBox = { x: c - value.width / 2, y: c + top, width: value.width, height: value.height };
  const labelBox: LayoutBox = {
    x: c - label.width / 2,
    y: c + top + value.height + tokens.space["1"],
    width: label.width,
    height: label.height,
  };

  return (
    <>
      {ticks.map((tick) => (
        <SpatialText key={tick.deg} variant="caption" tone="muted" scale={tickFit} box={{ x: tick.x, y: tick.y }}>
          {tick.text}
        </SpatialText>
      ))}
      <group position={frame.place({ x: c, y: c + top, width: 0, height: 0 })} scale={[fit, fit, 1]}>
        <SpatialSurfaceFrameContext.Provider value={stack}>
          <SpatialText variant="value" box={valueBox}>
            {readout}
          </SpatialText>
          <SpatialText variant="small" tone="muted" box={labelBox}>
            {caption}
          </SpatialText>
        </SpatialSurfaceFrameContext.Provider>
      </group>
    </>
  );
}

/**
 * 3D circular gauge, the 2D .gz-gauge as a shallow drum: the dial painted from the same geometry,
 * a real needle turning on a hub with the kit's slow bounce, and a watch crystal over it in Liquid Glass.
 */
function SpatialGauge({
  id,
  label,
  value,
  min = 0,
  max = 10,
  unit = "bar",
  zones,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  radius = 0.24,
}: SpatialGaugeProps) {
  const autoId = React.useId();
  const gaugeId = id ?? \`spatial-gauge-\${autoId}\`;
  const theme = useGoozzSpatialTheme(material);
  const { colors, tokens, px } = theme;
  const spatial = useOptionalSpatialContext();
  const registerMirror = spatial?.registerMirror;
  const unregisterMirror = spatial?.unregisterMirror;
  const needleRef = React.useRef<THREE.Group>(null);
  const gap = SPATIAL_PLANE_GAP;
  const order = React.useContext(SpatialOrderContext);

  const clamped = Math.min(max, Math.max(min, value));
  const roundedReadout = Math.round(clamped * 10) / 10;
  const ratio = max === min ? 0 : (clamped - min) / (max - min);
  // The needle points up at rotation 0; the dial reads clockwise, so the turn is the dial angle negated.
  const targetRad = (-(DIAL.startDeg + ratio * DIAL.sweepDeg) * Math.PI) / 180;
  const needle = useSpatialTween(targetRad, tokens.motion.slow, tokens.motion.easeBounce);

  React.useEffect(() => {
    if (!registerMirror || !unregisterMirror) return;
    registerMirror({ id: gaugeId, kind: "gauge", label, value: roundedReadout, min, max, unit });
    return () => unregisterMirror(gaugeId);
  }, [gaugeId, label, roundedReadout, min, max, unit, registerMirror, unregisterMirror]);

  useFrame(() => {
    if (needleRef.current) needleRef.current.rotation.z = needle.current;
  });

  const glass = colors.isGlass;
  const drum = radius * DIAL.drumShare;
  const unitM = (radius * DIAL.faceShare) / 100;
  const unitPx = unitM / px(1);
  const facePx = (drum * 2) / px(1);
  const activeTone = zones?.find((z) => clamped >= z.from && clamped <= z.to)?.tone ?? "primary";
  const accentOf = React.useCallback((tone: GaugeZone["tone"]) => spatialAccent(colors, ZONE_ACCENT[tone]), [colors]);

  const tickValues = React.useMemo(
    () =>
      Array.from({ length: DIAL.ticks }, (_, i) => {
        const t = i / (DIAL.ticks - 1);
        return {
          deg: DIAL.startDeg + t * DIAL.sweepDeg,
          text: String(Math.round((min + t * (max - min)) * 10) / 10),
        };
      }),
    [min, max],
  );

  const needleGeometry = React.useMemo(
    () => extrudeShape(createPointerShape(DIAL.needle.halfBase * unitM, DIAL.needle.base * unitM, DIAL.needle.tip * unitM), px(tokens.border.frame)),
    [unitM, px, tokens.border.frame],
  );
  React.useEffect(() => () => needleGeometry.dispose(), [needleGeometry]);

  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      const c = (facePx * k) / 2;
      const u = unitPx * k;
      const arc = (r: number, fromDeg: number, toDeg: number, width: number, color: string, cap: CanvasLineCap) => {
        if (toDeg <= fromDeg) return;
        ctx.beginPath();
        ctx.arc(c, c, r, toRad(fromDeg), toRad(toDeg));
        ctx.lineWidth = width;
        ctx.lineCap = cap;
        ctx.strokeStyle = color;
        ctx.stroke();
      };
      const at = (share: number) => DIAL.startDeg + share * DIAL.sweepDeg;

      // Track, threshold zones, then the value arc in the tone of the zone the needle is in.
      const trackR = DIAL.track.radius * u;
      const trackW = DIAL.track.width * u;
      arc(trackR, DIAL.startDeg, DIAL.startDeg + DIAL.sweepDeg, trackW, glass ? colorWithAlpha(colors.surfaceSunken, tokens.glass.board) : colors.surfaceSunken, "round");
      for (const zone of zones ?? []) {
        arc(
          trackR,
          at((Math.max(min, zone.from) - min) / (max - min || 1)),
          at((Math.min(max, zone.to) - min) / (max - min || 1)),
          DIAL.track.width * u,
          colorWithAlpha(accentOf(zone.tone), DIAL.zoneOpacity),
          "butt",
        );
      }
      if (ratio > 0.002) arc(trackR, DIAL.startDeg, at(ratio), DIAL.valueWidth * u, accentOf(activeTone), "round");

      // Scale ticks, two units wide, just inside the track.
      ctx.lineCap = "round";
      ctx.lineWidth = DIAL.tick.width * u;
      ctx.strokeStyle = glass ? colors.text : colors.outline;
      for (const tick of tickValues) {
        const rad = toRad(tick.deg);
        ctx.beginPath();
        ctx.moveTo(c + Math.cos(rad) * DIAL.tick.inner * u, c + Math.sin(rad) * DIAL.tick.inner * u);
        ctx.lineTo(c + Math.cos(rad) * DIAL.tick.outer * u, c + Math.sin(rad) * DIAL.tick.outer * u);
        ctx.stroke();
      }
    },
    [facePx, unitPx, glass, colors, tokens.glass.board, zones, accentOf, min, max, ratio, activeTone, tickValues],
  );

  const hub = DIAL.hub.radius * unitM;
  const bladeThickness = px(tokens.border.frame);

  return (
    <group position={position} rotation={rotation} name={gaugeId}>
      <SpatialSurface
        size={[drum * 2, drum * 2]}
        shape="circle"
        tone="surface"
        finish="card"
        material={material}
        depth={tokens.depth.liftSm}
        animate={false}
        paint={paint}
      >
        <GaugeText face={facePx} unit={unitPx} tickValues={tickValues} readout={String(roundedReadout)} caption={unit ? \`\${unit} · \${label}\` : label} />
        {/* The needle turns about the hub: its outline ring, the blade, the hub and its dot. */}
        <group ref={needleRef} position={[0, 0, 2 * gap]}>
          <mesh position={[0, 0, -gap]}>
            <circleGeometry args={[hub + DIAL.hub.ring * unitM, 40]} />
            <SpatialLitMaterial color={colors.outline} />
          </mesh>
          <mesh geometry={needleGeometry} castShadow>
            <SpatialLitMaterial color={colors.danger} />
          </mesh>
          <mesh position={[0, 0, bladeThickness + gap]}>
            <circleGeometry args={[hub, 40]} />
            <SpatialLitMaterial color={colors.surfaceTop} />
          </mesh>
          <mesh position={[0, 0, bladeThickness + 2 * gap]}>
            <circleGeometry args={[DIAL.hub.dot * unitM, 24]} />
            <SpatialLitMaterial color={colors.outline} />
          </mesh>
        </group>
        {glass && (
          <mesh position={[0, 0, bladeThickness + 4 * gap]} renderOrder={order + 6}>
            <circleGeometry args={[radius * DIAL.faceShare, 56]} />
            <SpatialGlassMaterial
              opacity={colors.scheme === "dark" ? SPATIAL_MATERIAL.lens.opacity.dark : SPATIAL_MATERIAL.lens.opacity.light}
              depthWrite={false}
            />
          </mesh>
        )}
      </SpatialSurface>
    </group>
  );
}

export { SpatialGauge };
`;export{e as default};