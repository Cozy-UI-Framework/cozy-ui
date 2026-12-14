import * as React from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { SpatialPaper } from "@/paper/spatial-paper";
import { paperOptionsFor, usePaperMotion } from "../site/palette";
import type { GaugeZone } from "@/components/ui/gauge";
import {
  SpatialArPlacementRig,
  SpatialButton,
  SpatialGauge,
  SpatialLabel,
  SpatialOrbitControls,
  SpatialSessionOrigin,
  SpatialPanel,
  useGoozzSpatialColors,
  useGoozzXR,
  useSpatialContext,
  XR,
} from "@/spatial";

export type PumpValve = {
  id: string;
  name: string;
  role: string;
  position: [number, number, number];
  pressure: number;
  flow: number;
  status: "online" | "warning" | "error" | "pending";
};

export type PumpStationSceneProps = {
  valves: PumpValve[];
  selectedId: string | null;
  onSelectValve: (id: string) => void;
  mainPressure: number;
  testing: boolean;
  onTest: () => void;
  spatialPanelOpen: boolean;
  onSpatialPanelClose: () => void;
  cameraPreset: "front" | "behind" | "overview";
  onXrApi?: (api: {
    enterVR: () => Promise<boolean>;
    enterAR: () => Promise<boolean>;
    exitXR: () => Promise<void>;
    supportedVR: boolean;
    supportedAR: boolean;
    sessionMode: "none" | "immersive-vr" | "immersive-ar";
    error: string | null;
  }) => void;
};

const GAUGE_ZONES: GaugeZone[] = [
  { from: 0, to: 6, tone: "success" },
  { from: 6, to: 8.5, tone: "warning" },
  { from: 8.5, to: 10, tone: "danger" },
];

const CAMERA_POSITIONS: Record<"front" | "behind" | "overview", [number, number, number]> = {
  front: [0, 1.35, 3.05],
  behind: [0, 1.4, -3.1],
  overview: [2.2, 1.85, 2.7],
};

const ORBIT_TARGET: [number, number, number] = [0, 0.72, 0];
/** The widest view the presets were framed for: on a narrower one (a phone in portrait) the camera backs off along its
 *  own line, so the station keeps the same width on screen and nothing is cut off at the sides. */
const FRAMED_ASPECT = 1.45;

/** A preset's camera position, pulled back for the canvas's aspect ratio. */
export function framedCameraPosition(preset: [number, number, number], aspect: number): [number, number, number] {
  const k = Math.min(2.3, Math.max(1, FRAMED_ASPECT / Math.max(0.2, aspect)) ** 0.85);
  return [0, 1, 2].map((i) => ORBIT_TARGET[i] + (preset[i] - ORBIT_TARGET[i]) * k) as [number, number, number];
}

function FramedOrbitControls({ preset }: { preset: [number, number, number] }) {
  const { size } = useThree();
  const aspect = size.width / Math.max(1, size.height);
  // Re-framed only when the aspect changes enough to matter, so a resize does not keep tugging the camera.
  const bucket = Math.round(aspect * 10) / 10;
  const position = React.useMemo(() => framedCameraPosition(preset, bucket), [preset, bucket]);
  return <SpatialOrbitControls target={ORBIT_TARGET} cameraPosition={position} maxDistance={12} />;
}

function ValveWheel({
  valve,
  selected,
  onSelect,
}: {
  valve: PumpValve;
  selected: boolean;
  onSelect: () => void;
}) {
  const colors = useGoozzSpatialColors();
  const wheelColor = selected
    ? colors.reward
    : valve.status === "error"
      ? colors.danger
      : valve.status === "warning"
        ? colors.primary
        : colors.info;

  return (
    <group position={valve.position}>
      {/* Valve stem */}
      <mesh position={[0, 0.14, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.055, 0.28, 16]} />
        <meshStandardMaterial color={colors.outline} roughness={0.45} metalness={0.18} />
      </mesh>
      {/* Tactile Goozz handwheel */}
      <group
        position={[0, 0.3, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "";
        }}
      >
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.15, 0.036, 16, 32]} />
          <meshStandardMaterial
            color={wheelColor}
            roughness={0.34}
            emissive={selected ? colors.ring : "#000000"}
            emissiveIntensity={selected ? 0.3 : 0}
          />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.018, 0.018, 0.28, 10]} />
          <meshStandardMaterial color={colors.outline} roughness={0.5} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 0.28, 10]} />
          <meshStandardMaterial color={colors.outline} roughness={0.5} />
        </mesh>
        {/* Selection halo */}
        {selected && (
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
            <ringGeometry args={[0.19, 0.24, 32]} />
            <meshBasicMaterial color={colors.ring} transparent opacity={0.85} side={2} />
          </mesh>
        )}
      </group>

      {/* Occlusion-aware 3D label anchored above each valve */}
      <SpatialLabel
        text={valve.id}
        subtitle={`${valve.pressure.toFixed(1)} bar`}
        position={[0, 0.56, 0]}
        facing="camera"
        occlusion="hide"
        selected={selected}
        tone={selected ? "reward" : valve.status === "warning" ? "primary" : "info"}
        onSelect={onSelect}
      />
    </group>
  );
}

function PumpStationAssembly({
  valves,
  selectedId,
  onSelectValve,
  mainPressure,
  testing,
  onTest,
  spatialPanelOpen,
  onSpatialPanelClose,
}: Omit<PumpStationSceneProps, "cameraPreset" | "onXrApi">) {
  const colors = useGoozzSpatialColors();
  const spatial = useSpatialContext();
  const activeValve = valves.find((v) => v.id === selectedId) ?? valves[1];

  return (
    <SpatialArPlacementRig>
      <group>
        {/* Heavy plinth base (occluder) */}
        <mesh position={[0, 0.1, 0]} castShadow receiveShadow userData={{ spatialOccluder: true }}>
          <boxGeometry args={[2.2, 0.2, 1.35]} />
          <meshStandardMaterial color={colors.surfaceWall} roughness={0.7} />
        </mesh>

        {/* Central chunky 3D Pump Housing — real geometric occluder when orbiting behind */}
        <mesh position={[0, 0.72, 0]} castShadow receiveShadow userData={{ spatialOccluder: true }}>
          <boxGeometry args={[1.18, 1.04, 0.88]} />
          <meshStandardMaterial color={colors.secondary} roughness={0.42} metalness={0.08} />
        </mesh>
        {/* Pump motor drum on top */}
        <mesh position={[0, 1.32, -0.06]} rotation={[0, 0, Math.PI / 2]} castShadow userData={{ spatialOccluder: true }}>
          <cylinderGeometry args={[0.28, 0.28, 0.86, 28]} />
          <meshStandardMaterial color={colors.primary} roughness={0.36} metalness={0.06} />
        </mesh>
        {/* Cooling fins */}
        {[-0.28, -0.14, 0, 0.14, 0.28].map((x) => (
          <mesh key={x} position={[x, 1.32, -0.06]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.31, 0.31, 0.03, 24]} />
            <meshStandardMaterial color={colors.primaryWall} roughness={0.45} />
          </mesh>
        ))}

        {/* Horizontal intake & discharge manifold pipe */}
        <mesh position={[0, 0.44, 0.04]} rotation={[0, 0, Math.PI / 2]} castShadow userData={{ spatialOccluder: true }}>
          <cylinderGeometry args={[0.11, 0.11, 2.5, 24]} />
          <meshStandardMaterial color={colors.info} roughness={0.34} metalness={0.14} />
        </mesh>
        {/* Bypass front branch pipe */}
        <mesh position={[0.72, 0.44, 0.34]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, 0.62, 20]} />
          <meshStandardMaterial color={colors.success} roughness={0.38} metalness={0.1} />
        </mesh>

        {/* Mounted Front Control Plate on the pump body (+Z face): occluded when behind pump! */}
        <group position={[0, 0.72, 0.455]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.96, 0.76, 0.04]} />
            <meshStandardMaterial color={colors.outline} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.022]}>
            <boxGeometry args={[0.9, 0.7, 0.014]} />
            <meshStandardMaterial color={colors.surfaceSunken} roughness={0.5} />
          </mesh>

          {/* 3D SpatialGauge mounted directly beside the pipes on the pump body */}
          <SpatialGauge
            id="pump-pressure-gauge"
            label="PRESSURE"
            value={mainPressure}
            min={0}
            max={10}
            unit="bar"
            zones={GAUGE_ZONES}
            position={[-0.21, 0.04, 0.036]}
            radius={0.22}
          />

          {/* 3D SpatialButton mounted directly on the pump body — depresses along local -Z */}
          <SpatialButton
            id="pump-test-button"
            label="Test"
            variant="reward"
            position={[0.22, 0.08, 0.024]}
            width={0.34}
            height={0.16}
            pending={testing}
            onPress={onTest}
          />

          <SpatialLabel
            text={testing ? "Testing…" : "Pump A"}
            position={[0.22, -0.14, 0.04]}
            facing="fixed"
            occlusion="depth"
            tone={testing ? "reward" : "success"}
            width={0.36}
            height={0.11}
          />
        </group>

        {/* 3 Selectable 3D Valves */}
        {valves.map((v) => (
          <ValveWheel
            key={v.id}
            valve={v}
            selected={v.id === selectedId}
            onSelect={() => onSelectValve(v.id)}
          />
        ))}

        {/* Contextual 3D SpatialPanel floating cleanly beside the selected valve */}
        {activeValve && (
          <SpatialPanel
            id="selected-valve-panel"
            title={`${activeValve.id} · ${activeValve.name}`}
            subtitle={activeValve.role}
            open={spatialPanelOpen}
            onClose={onSpatialPanelClose}
            anchor="beside"
            facing="camera"
            position={[activeValve.position[0] > 0 ? 1.24 : activeValve.position[0] < 0 ? -1.24 : 1.18, 1.24, 0.35]}
            size={[0.94, 1.04]}
            metrics={[
              {
                label: "Pressure",
                value: `${activeValve.pressure.toFixed(1)} bar`,
                tone: activeValve.pressure > 8.5 ? "danger" : activeValve.pressure > 6 ? "warning" : "success",
              },
              { label: "Flow", value: `${Math.round(activeValve.flow)} L/m` },
              { label: "Mode", value: spatial.mode.toUpperCase() },
            ]}
          >
            <SpatialButton
              id="panel-test-button"
              label="Test Valve"
              variant="primary"
              width={0.44}
              height={0.14}
              position={[0, -0.355, 0.012]}
              pending={testing}
              onPress={onTest}
            />
          </SpatialPanel>
        )}

        {/* VR simulated ray hint line when previewing VR mode in desktop browser */}
        {spatial.mode === "vr" && (
          <group position={[0.45, 0.85, 1.55]} rotation={[-0.08, -0.18, 0]}>
            <mesh position={[0, 0, -0.55]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.006, 0.006, 1.1, 8]} />
              <meshBasicMaterial color={colors.ring} transparent opacity={0.85} />
            </mesh>
            <mesh>
              <capsuleGeometry args={[0.032, 0.12, 8, 16]} />
              <meshStandardMaterial color={colors.outline} roughness={0.4} />
            </mesh>
          </group>
        )}
      </group>
    </SpatialArPlacementRig>
  );
}

export default function PumpStationScene(props: PumpStationSceneProps) {
  const colors = useGoozzSpatialColors();
  // the visitor's Paper motion choice (header Material menu): off by default, so 3D pieces show at once like 2D
  const paperMotion = paperOptionsFor(usePaperMotion()).motion;

  const { store, xrState, enterVR, enterAR, exitXR } = useGoozzXR();

  React.useEffect(() => {
    props.onXrApi?.({
      enterVR,
      enterAR,
      exitXR,
      supportedVR: xrState.supportedVR,
      supportedAR: xrState.supportedAR,
      sessionMode: xrState.sessionMode,
      error: xrState.error,
    });
  }, [enterVR, enterAR, exitXR, xrState, props.onXrApi]);

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: CAMERA_POSITIONS[props.cameraPreset], fov: 42, near: 0.1, far: 40 }}
      style={{ width: "100%", height: "100%", display: "block" }}
    >
      <color attach="background" args={[colors.page]} />
      <ambientLight intensity={0.74} />
      <hemisphereLight args={[colors.surfaceTop, colors.surfaceSunken, 0.55]} />
      <directionalLight position={[4, 6, 5]} intensity={1.15} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-4, 3, -4]} intensity={0.45} />

      <XR store={store}>
        <SpatialSessionOrigin session={xrState.sessionMode} />
        {/* Paper re-skins the station when the material is paper; otherwise it renders its children as they are */}
        <SpatialPaper motion={paperMotion}>
        {/* Goozz workshop floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <circleGeometry args={[6, 48]} />
          <meshStandardMaterial color={colors.surfaceSunken} roughness={0.92} />
        </mesh>
        <gridHelper args={[8, 16, colors.surfaceWall, colors.surfaceWall]} position={[0, 0.004, 0]} />

        <PumpStationAssembly
          valves={props.valves}
          selectedId={props.selectedId}
          onSelectValve={props.onSelectValve}
          mainPressure={props.mainPressure}
          testing={props.testing}
          onTest={props.onTest}
          spatialPanelOpen={props.spatialPanelOpen}
          onSpatialPanelClose={props.onSpatialPanelClose}
        />
        </SpatialPaper>

        <FramedOrbitControls preset={CAMERA_POSITIONS[props.cameraPreset]} />
      </XR>
    </Canvas>
  );
}
