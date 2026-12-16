// Docs only. The shell every Spatial component demo shares, the one the Pump Station playground has: the
// Desktop 3D / VR / AR switch above the stage, and a canvas that owns the WebXR store, wraps what is on stage in
// the AR placement rig and shows a controller ray while VR is previewed on a desktop.
import * as React from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Button } from "@/components/ui/button";
import { GameShell, GameShellHud, GameShellMenu, GameShellMenuItem, GameShellMenuLabel, GameShellPanel, GameShellStage, useGameShellMobile } from "@/components/ui/game-shell";
import { Check, SlidersHorizontal } from "@goozz-ui/icons";
import { GoozzSoundProvider } from "@/components/ui/sound";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  SpatialA11yMirror,
  SpatialArPlacementRig,
  SpatialOrbitControls,
  SpatialSessionOrigin,
  SpatialProvider,
  SpatialSessionContext,
  useGoozzSpatialColors,
  useGoozzXR,
  useSpatialContext,
  XR,
  type GoozzSpatialMaterial,
} from "@/spatial";
import { SpatialPaper } from "@/paper/spatial-paper";
import { paperOptionsFor, usePaperMotion } from "../site/palette";
import { StageLens } from "./stage-lens";
import { EmulatedQuestSwitch, useXrEmulation, type XrEmulation } from "../xr-emulation";

/** What the canvas can do with WebXR, as the Pump Station playground reports it. */
export type SpatialXrApi = {
  enterVR: () => Promise<boolean>;
  enterAR: () => Promise<boolean>;
  exitXR: () => Promise<void>;
  supportedVR: boolean;
  supportedAR: boolean;
  sessionMode: "none" | "immersive-vr" | "immersive-ar";
  error: string | null;
};


const MODES = [
  { id: "desktop", label: "Desktop 3D", hint: "Pointer: click or drag a control; drag empty space to orbit." },
  { id: "vr", label: "VR", hint: "VR: point at a control with the controller ray. Enter a WebXR session on a headset." },
  { id: "ar", label: "AR", hint: "AR: tap the tabletop to place the controls. Enter a WebXR session on an AR device." },
] as const;

/** The label of a row of the toolbar, and of a field on it. */
export function DemoField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-semibold text-[var(--gz-text-muted)]">{label}</span>
      {children}
    </div>
  );
}

/** How the controls are driven: Desktop 3D, VR or AR, one segmented control. VR and AR then offer a real WebXR
 * session; until one is entered (and on a desktop, where there is none) the stage shows what the mode does: a
 * controller ray to point with, or a tabletop to place the controls on. */
function useSpatialModeActions(xr: SpatialXrApi | null, emulation: XrEmulation, onLog: (message: string) => void) {
  const { mode, setMode, arPlacement, dispatchAr } = useSpatialContext();
  const enter = (kind: "immersive-vr" | "immersive-ar") => {
    const emulated = emulation.on(kind);
    const vr = kind === "immersive-vr";
    emulation
      .prepare(kind)
      .then(() => (vr ? xr?.enterVR() : xr?.enterAR()) ?? false)
      .catch(() => false)
      .then((ok) =>
        onLog(
          ok
            ? `In a WebXR ${vr ? "VR" : "AR"} session${emulated ? " on an emulated Meta Quest 3" : ""}.`
            : vr
              ? "No WebXR headset found: the stage keeps the controller ray preview. Turn on Emulated Quest 3 to try VR here."
              : "No WebXR AR device found: the stage keeps the tabletop placement preview. Turn on Emulated Quest 3 to try AR here.",
        ),
      );
  };
  const choose = (id: string) => {
    setMode(id as typeof mode);
    onLog(MODES.find((m) => m.id === id)!.hint);
    // With the emulated Quest 3 on, VR and AR start their session at once, so its controllers show in place on the
    // stage; leaving for another mode leaves the session.
    const kind = id === "vr" ? "immersive-vr" : id === "ar" ? "immersive-ar" : null;
    const leave = xr && xr.sessionMode !== "none" && xr.sessionMode !== kind ? xr.exitXR() : Promise.resolve();
    void leave.then(() => {
      if (kind && emulation.on(kind)) enter(kind);
    });
  };
  const toggleVr = () => {
    if (xr?.sessionMode === "immersive-vr") {
      void xr.exitXR().then(() => onLog("Left the VR session."));
      return;
    }
    enter("immersive-vr");
  };
  const toggleAr = () => {
    if (xr?.sessionMode === "immersive-ar") {
      void xr.exitXR().then(() => onLog("Left the AR session."));
      return;
    }
    enter("immersive-ar");
  };
  const place = () => {
    // Put down in the middle of the table, where the preview starts, not wherever the pointer last brushed it.
    dispatchAr({ type: "movePreview", position: [0, 0, 0] });
    dispatchAr({ type: "confirmPlace" });
    onLog("Controls placed on the tabletop. Drag empty space to orbit around them.");
  };
  const reposition = () => {
    dispatchAr({ type: "reposition" });
    onLog("AR: tap the tabletop to place the controls again.");
  };
  return { mode, arPlacement, choose, toggleVr, toggleAr, place, reposition };
}

/** How the controls are driven: Desktop 3D, VR or AR, one segmented control. VR and AR then offer a real WebXR
 * session; until one is entered (and on a desktop, where there is none) the stage shows what the mode does: a
 * controller ray to point with, or a tabletop to place the controls on. */
function SpatialModeBar({ xr, emulation, onLog }: { xr: SpatialXrApi | null; emulation: XrEmulation; onLog: (message: string) => void }) {
  const { mode, arPlacement, choose, toggleVr, toggleAr, place, reposition } = useSpatialModeActions(xr, emulation, onLog);
  return (
    <DemoField label="Mode">
      <ToggleGroup type="single" value={mode} onValueChange={(id) => id && choose(id)} aria-label="Spatial input mode">
        {MODES.map((m) => (
          <ToggleGroupItem key={m.id} value={m.id}>
            {m.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {mode === "vr" && (
        <Button size="sm" variant="reward" onClick={toggleVr}>
          {xr?.sessionMode === "immersive-vr" ? "Exit VR" : "Enter WebXR VR"}
        </Button>
      )}
      {mode === "ar" && (
        <>
          {arPlacement.status === "preview" ? (
            <Button size="sm" variant="success" onClick={place}>
              Place controls
            </Button>
          ) : (
            <Button size="sm" variant="outline" onClick={reposition}>
              Reposition
            </Button>
          )}
          <Button size="sm" variant="secondary" onClick={toggleAr}>
            {xr?.sessionMode === "immersive-ar" ? "Exit AR" : "Enter WebXR AR"}
          </Button>
        </>
      )}
    </DemoField>
  );
}

/**
 * A phone's Spatial demo: the stage is the screen. One compact row over it holds what the demo is doing (its status),
 * a button for its controls (a bottom sheet) and the "⋯" menu (mode, WebXR, the emulated headset, material and the
 * demo's on/off options); the demo's one primary action sits in the thumb zone.
 */
function SpatialPhoneFrame({
  xr,
  setXr,
  emulation,
  log,
  setLog,
  theme,
  setMaterial,
  toggles,
  controls,
  primary,
  status,
  title,
  camera,
  target,
  orbit,
  mounted,
  children,
}: {
  xr: SpatialXrApi | null;
  setXr: (api: SpatialXrApi) => void;
  emulation: XrEmulation;
  log: string;
  setLog: (message: string) => void;
  theme: { material?: GoozzSpatialMaterial };
  setMaterial: (m: GoozzSpatialMaterial) => void;
  toggles: SpatialDemoToggle[];
  controls?: React.ReactNode;
  primary?: React.ReactNode;
  status: React.ReactNode;
  title: string;
  camera: SpatialDemoCanvasProps["camera"];
  target: SpatialDemoCanvasProps["target"];
  orbit?: SpatialDemoCanvasProps["orbit"];
  mounted: boolean;
  children: React.ReactNode;
}) {
  const { mode, arPlacement, choose, toggleVr, toggleAr, place, reposition } = useSpatialModeActions(xr, emulation, setLog);
  const [controlsOpen, setControlsOpen] = React.useState(false);
  const check = (on: boolean) => (on ? <Check size={20} tint={false} /> : <span />);
  const sessionMode = xr?.sessionMode ?? "none";
  const emulated = emulation.on(sessionMode === "immersive-ar" ? "immersive-ar" : "immersive-vr");
  return (
    <GameShell layout="fill" data-phone-layout>
      <GameShellStage label={`${title}: 3D stage`}>
        <div data-slot="spatial-stage" className="relative h-full w-full bg-[var(--gz-surface-sunken)]">
          {mounted ? (
            <SpatialDemoCanvas camera={camera} target={target} orbit={orbit} onXrApi={setXr}>
              {children}
            </SpatialDemoCanvas>
          ) : (
            <div className="grid h-full place-items-center text-sm text-[var(--gz-text-muted)]">Loading 3D Spatial scene…</div>
          )}
        </div>
      </GameShellStage>
      <GameShellHud position="top" compact>
        <span className="demo-hud-pill max-w-[52vw] overflow-hidden text-ellipsis text-xs" aria-live="polite">{status}</span>
        {controls && (
          <Button size="icon-sm" variant="outline" className="ml-auto" aria-label={`${title} controls`} aria-expanded={controlsOpen} onClick={() => setControlsOpen(true)}>
            <SlidersHorizontal size={20} tint={false} aria-hidden />
          </Button>
        )}
        <GameShellMenu title={title} className={controls ? "ml-0" : undefined}>
          <GameShellMenuLabel>Mode</GameShellMenuLabel>
          {MODES.map((m) => (
            <GameShellMenuItem key={m.id} icon={check(mode === m.id)} aria-current={mode === m.id || undefined} closeOnSelect={false} onClick={() => choose(m.id)}>
              {m.label}
            </GameShellMenuItem>
          ))}
          {mode === "vr" && <GameShellMenuItem onClick={toggleVr}>{sessionMode === "immersive-vr" ? "Exit VR" : "Enter WebXR VR"}</GameShellMenuItem>}
          {mode === "ar" && (
            <>
              {arPlacement.status !== "preview" && <GameShellMenuItem onClick={reposition}>Reposition controls</GameShellMenuItem>}
              <GameShellMenuItem onClick={toggleAr}>{sessionMode === "immersive-ar" ? "Exit AR" : "Enter WebXR AR"}</GameShellMenuItem>
            </>
          )}
          <GameShellMenuItem pressed={emulated} detail={emulated ? "On" : "Off"} onClick={() => void emulation.setOn(!emulated)}>
            Emulated Quest 3
          </GameShellMenuItem>
          <GameShellMenuLabel>Material</GameShellMenuLabel>
          {MATERIALS.map((m) => (
            <GameShellMenuItem key={m.id} icon={check(theme.material === m.id)} aria-current={theme.material === m.id || undefined} closeOnSelect={false} onClick={() => setMaterial(m.id)}>
              {m.label}
            </GameShellMenuItem>
          ))}
          {toggles.length > 0 && <GameShellMenuLabel>Options</GameShellMenuLabel>}
          {toggles.map((option) => (
            <GameShellMenuItem key={option.id} pressed={option.checked} detail={option.checked ? "On" : "Off"} onClick={() => option.onChange(!option.checked)}>
              {option.label}
            </GameShellMenuItem>
          ))}
        </GameShellMenu>
      </GameShellHud>
      {(primary || (mode === "ar" && arPlacement.status === "preview") || sessionMode !== "none") && (
        <GameShellHud position="bottom" compact className="justify-center">
          {mode === "ar" && arPlacement.status === "preview" ? (
            <Button variant="success" onClick={place}>Place controls</Button>
          ) : (
            primary
          )}
          {sessionMode !== "none" && <EmulatedQuestSwitch emulation={emulation} sessionMode={sessionMode} onExit={() => xr?.exitXR()} />}
        </GameShellHud>
      )}
      {controls && (
        <GameShellPanel layerId="spatial-demo-controls" open={controlsOpen} onOpenChange={setControlsOpen} title={`${title} controls`} description={log || undefined}>
          <div className="grid gap-4">{controls}</div>
        </GameShellPanel>
      )}
      <SpatialA11yMirror />
    </GameShell>
  );
}

export type SpatialDemoCanvasProps = {
  /** Where the desktop camera starts, and its vertical field of view. */
  camera: { position: [number, number, number]; fov: number; fixedLens?: boolean };
  /** What the camera orbits around. */
  target: [number, number, number];
  /** How near and how far the camera may orbit. */
  orbit?: { minDistance: number; maxDistance: number; enabled?: boolean };
  /** Receives the WebXR handle once the canvas is up, for SpatialModeBar. */
  onXrApi?: (api: SpatialXrApi) => void;
  /** The scene: its lights, what it stands on, and the controls. It is placed by the AR rig. */
  children: React.ReactNode;
};

/** Where the controller is held, in camera space: the lower right of the view, 0.55 m in front of the camera. */
const HELD = new THREE.Vector3(0.27, -0.15, -0.55);
const FORWARD = new THREE.Vector3(0, 0, -1);

/**
 * A controller and its ray while VR is previewed on a desktop, as the Pump Station shows it: held at the lower
 * right of the view whatever the demo's camera, and aimed at what the demo shows. It is not drawn in a WebXR
 * session, where the headset draws its own controllers, and it never takes the pointer.
 */
function VrRayHint({ target, inSession }: { target: THREE.Vector3; inSession: boolean }) {
  const { mode } = useSpatialContext();
  const colors = useGoozzSpatialColors();
  const held = React.useRef<THREE.Group>(null);
  const beam = React.useRef<THREE.Group>(null);
  const aim = React.useMemo(() => new THREE.Vector3(), []);
  const turn = React.useMemo(() => new THREE.Quaternion(), []);
  const { camera } = useThree();

  useFrame(() => {
    const hand = held.current;
    const ray = beam.current;
    if (!hand || !ray) return;
    hand.position.copy(HELD).applyMatrix4(camera.matrixWorld);
    turn.setFromUnitVectors(FORWARD, aim.copy(target).sub(hand.position).normalize());
    hand.quaternion.copy(turn);
    // The beam is a unit rod along the controller's forward axis, stretched to reach what it points at.
    const reach = hand.position.distanceTo(target);
    ray.scale.y = reach;
    ray.position.z = -reach / 2;
  });

  if (mode !== "vr" || inSession) return null;
  return (
    <group ref={held}>
      <group ref={beam} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh raycast={() => null}>
          <cylinderGeometry args={[0.0015, 0.0015, 1, 8]} />
          <meshBasicMaterial color={colors.ring} transparent opacity={0.85} depthWrite={false} />
        </mesh>
      </group>
      <mesh position={[0, 0, 0.045]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <capsuleGeometry args={[0.013, 0.07, 8, 16]} />
        <meshStandardMaterial color={colors.outline} roughness={0.4} />
      </mesh>
    </group>
  );
}

/** The widest view a demo's camera is framed for; on a narrower stage (a phone in portrait) it backs off along its line. */
const FRAMED_ASPECT = 1.45;

/** The orbit, with the camera pulled back on a stage narrower than the demo was framed for, so nothing is cut at the sides. */
function FramedOrbit({ target, position, minDistance, maxDistance = 4.8, enabled }: { target: [number, number, number]; position: [number, number, number]; minDistance?: number; maxDistance?: number; enabled: boolean }) {
  const { size } = useThree();
  const bucket = Math.round((size.width / Math.max(1, size.height)) * 10) / 10;
  const k = Math.min(2.3, Math.max(1, FRAMED_ASPECT / Math.max(0.2, bucket)) ** 0.85);
  const framed = React.useMemo(
    () => [0, 1, 2].map((i) => target[i] + (position[i] - target[i]) * k) as [number, number, number],
    [k, target[0], target[1], target[2], position[0], position[1], position[2]], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const reach = Math.hypot(framed[0] - target[0], framed[1] - target[1], framed[2] - target[2]);
  return <SpatialOrbitControls target={target} cameraPosition={framed} minDistance={minDistance} maxDistance={Math.max(maxDistance, reach + 0.5)} enabled={enabled} />;
}

/** How much of its size a demo scene keeps on the AR tabletop, so it stands inside the placement ring. */
const AR_SCALE = 0.6;

/**
 * The canvas of a Spatial demo: one WebXR store, the AR placement rig around the scene, and the orbit of the
 * desktop. In AR the scene is set down on the tabletop (y = 0), whatever height it was modelled at, and the
 * camera steps back and up from the desktop's close view, so the table it is placed on is in view.
 */
export function SpatialDemoCanvas({ camera, target, orbit, onXrApi, children }: SpatialDemoCanvasProps) {
  const { store, xrState, enterVR, enterAR, exitXR } = useGoozzXR(new URL("/xr/profiles/", window.location.origin).href);
  // the visitor's Paper motion choice (header Material menu): off by default, so 3D pieces show at once like 2D
  const paperMotion = paperOptionsFor(usePaperMotion()).motion;
  const { mode } = useSpatialContext();
  const table = mode === "ar";
  const cluster = React.useRef<THREE.Group>(null);
  const [foot, setFoot] = React.useState(0);
  const aim = React.useMemo(() => new THREE.Vector3(...target), [target[0], target[1], target[2]]);

  // Where the scene is put down, and what is looked at there: low on the scene, so the ring it is placed inside
  // is in the middle of the view. The camera keeps the direction of the desktop view, 2.1 m away and 0.85 m higher.
  const placed: [number, number, number] = [target[0] * AR_SCALE, target[1] * AR_SCALE + foot, target[2] * AR_SCALE];
  const look: [number, number, number] = [placed[0], placed[1] * 0.45, placed[2]];
  const sight = Math.hypot(camera.position[0] - target[0], camera.position[1] - target[1], camera.position[2] - target[2]) || 1;
  const tabletop: [number, number, number] = [
    look[0] + ((camera.position[0] - target[0]) / sight) * 2.1,
    look[1] + ((camera.position[1] - target[1]) / sight) * 2.1 + 0.85,
    look[2] + ((camera.position[2] - target[2]) / sight) * 2.1,
  ];
  const far = orbit?.maxDistance ?? 4.8;
  const maxDistance = table ? Math.max(far, Math.hypot(tabletop[0] - look[0], tabletop[1] - look[1], tabletop[2] - look[2]) + 0.6) : far;

  React.useLayoutEffect(() => {
    const scene = cluster.current;
    if (!table || !scene) return;
    // The lowest point of the scene, in world space so its tabletop scale is already in it. The lift the group
    // has from an earlier visit to the tabletop is taken back out.
    scene.updateWorldMatrix(true, false);
    const box = new THREE.Box3().setFromObject(scene);
    const base = box.min.y - scene.position.y;
    if (Number.isFinite(base) && Math.abs(base) > 1e-3) setFoot(-base);
  }, [table]);

  React.useEffect(() => {
    onXrApi?.({
      enterVR,
      enterAR,
      exitXR,
      supportedVR: xrState.supportedVR,
      supportedAR: xrState.supportedAR,
      sessionMode: xrState.sessionMode,
      error: xrState.error,
    });
  }, [enterVR, enterAR, exitXR, xrState, onXrApi]);

  // Where the user stands in a session: the scene's aim point (on the tabletop, the scene as it was set down), on the floor.
  const sessionAim: [number, number, number] = table ? [placed[0], 0, placed[2]] : [target[0], 0, target[2]];

  return (
    // Never below 2 device px per CSS px: on a 1x display the scene is drawn at twice the resolution and scaled
    // down, so type and 1px edges stay as crisp as on a Retina screen.
    <Canvas style={{ position: "absolute", inset: 0 }} shadows dpr={[2, 3]} camera={{ position: camera.position, fov: camera.fov, near: 0.1, far: 40 }}>
      {!camera.fixedLens && <StageLens fov={camera.fov} />}
      <XR store={store}>
        <SpatialSessionOrigin session={xrState.sessionMode} aim={sessionAim} />
        {/* In a real session a floating board is put down in the world when it opens; on a screen it follows the camera. */}
        <SpatialSessionContext.Provider value={xrState.sessionMode !== "none"}>
          <SpatialArPlacementRig>
          <SpatialPaper motion={paperMotion}>
          <group ref={cluster} scale={table ? AR_SCALE : 1} position={[0, table ? foot : 0, 0]}>
            {children}
          </group>
            <VrRayHint target={aim} inSession={xrState.sessionMode !== "none"} />
          </SpatialPaper>
          </SpatialArPlacementRig>
        </SpatialSessionContext.Provider>
        <FramedOrbit target={table ? look : target} position={table ? tabletop : camera.position} minDistance={orbit?.minDistance} maxDistance={maxDistance} enabled={orbit?.enabled ?? true} />
      </XR>
    </Canvas>
  );
}

/** The lights and the console the form controls are demonstrated on. */
export function GoozzConsole() {
  const colors = useGoozzSpatialColors();
  return (
    <>
      <color attach="background" args={[colors.page]} />
      <ambientLight intensity={0.78} />
      <hemisphereLight args={[colors.surfaceTop, colors.surfaceSunken, 0.55]} />
      <directionalLight position={[2.8, 4.2, 3.6]} intensity={1.15} castShadow />
      <directionalLight position={[-2.4, 2.0, -2.0]} intensity={0.42} />
      <mesh position={[0, 0.25, -0.06]} receiveShadow castShadow>
        <boxGeometry args={[2.15, 0.92, 0.14]} />
        <meshStandardMaterial color={colors.surface} roughness={0.55} />
      </mesh>
      <mesh position={[0, -0.26, 0.04]} receiveShadow>
        <boxGeometry args={[2.4, 0.1, 0.72]} />
        <meshStandardMaterial color={colors.surfaceSunken} roughness={0.75} />
      </mesh>
    </>
  );
}

/** The materials a demo can be shown in; the page's own material is chosen first. */
const MATERIALS: { id: GoozzSpatialMaterial; label: string }[] = [
  { id: "plastic", label: "Plastic" },
  { id: "glass", label: "Liquid Glass" },
  { id: "paper", label: "Paper" },
];

/** An on/off option of a demo, drawn as one key of the options bar. */
export type SpatialDemoToggle = {
  id: string;
  label: string;
  checked: boolean;
  onChange: (on: boolean) => void;
};

export type SpatialDemoFrameProps = {
  /** The demo's on/off options, in their own group after the material. */
  toggles?: SpatialDemoToggle[];
  /** What the demo chooses between or triggers beyond on and off: segmented controls, presets, an action. */
  controls?: React.ReactNode;
  /** The values the demo is holding now, in one short line on the right of the toolbar. */
  status: React.ReactNode;
  /** On a phone: the one action that stays over the stage, in the thumb zone (the rest go in a sheet and the "⋯" menu). */
  primary?: React.ReactNode;
  /** On a phone: the name of the demo, for its menu and its controls sheet. */
  title?: string;
  /** Use the phone layout (full-screen stage, compact HUD, "⋯" menu, controls sheet) below 768 px. The playground's
   *  demos turn it on; component demos keep the toolbar. */
  phoneLayout?: boolean;
  camera: SpatialDemoCanvasProps["camera"];
  target: SpatialDemoCanvasProps["target"];
  orbit?: SpatialDemoCanvasProps["orbit"];
  /** The scene: its lights, what it stands on, and the controls. */
  children: React.ReactNode;
};

/**
 * The page of a Spatial component demo, as wide as the Pump Station playground: a toolbar over the stage. The
 * toolbar is a panel of two rows, the first how the controls are driven and the values the demo holds on the
 * right, the second what the demo shows, and under them what just happened. Everything is inside one
 * SpatialProvider, so the mirror and the controls share one input mode. In fullscreen the stage takes the height
 * the toolbar leaves.
 */
export function SpatialDemoFrame({ toggles = [], controls, status, primary, title = "3D demo", phoneLayout = false, camera, target, orbit, children }: SpatialDemoFrameProps) {
  const [mounted, setMounted] = React.useState(false);
  const [material, setMaterial] = React.useState<GoozzSpatialMaterial | undefined>(undefined);
  const [xr, setXr] = React.useState<SpatialXrApi | null>(null);
  const [log, setLog] = React.useState("");
  const theme = useGoozzSpatialColors(material);
  const emulation = useXrEmulation(async () => {
    await xr?.exitXR();
  });

  React.useEffect(() => setMounted(true), []);

  const pressed = toggles.filter((option) => option.checked).map((option) => option.id);
  const phone = useGameShellMobile() && phoneLayout;

  return (
    <GoozzSoundProvider>
      <SpatialProvider material={material}>
        {phone ? (
          <SpatialPhoneFrame
            {...{ xr, setXr, emulation, log, setLog, theme, setMaterial, toggles, controls, primary, status, title, camera, target, orbit, mounted }}
          >
            {children}
          </SpatialPhoneFrame>
        ) : (
        <div className="flex h-full w-full flex-col gap-3">
          <div className="grid gap-2 rounded-2xl border-2 border-[var(--gz-outline)] bg-[var(--gz-surface)] px-3 py-2 shadow-sm">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <SpatialModeBar xr={xr} emulation={emulation} onLog={setLog} />
              <div className="ml-auto text-xs text-[var(--gz-text-muted)]">
                <span aria-live="polite">{status}</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <DemoField label="Material">
                <ToggleGroup
                  type="single"
                  value={theme.material}
                  onValueChange={(next) => next && setMaterial(next as GoozzSpatialMaterial)}
                  aria-label="Material of the 3D pieces"
                >
                  {MATERIALS.map((m) => (
                    <ToggleGroupItem key={m.id} value={m.id}>
                      {m.label}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              </DemoField>
              {toggles.length > 0 && (
                <DemoField label="Options">
                  <ToggleGroup
                    type="multiple"
                    value={pressed}
                    onValueChange={(next) => toggles.forEach((option) => option.onChange(next.includes(option.id)))}
                    aria-label="What the demo shows"
                  >
                    {toggles.map((option) => (
                      <ToggleGroupItem key={option.id} value={option.id}>
                        {option.label}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                </DemoField>
              )}
              {controls}
            </div>
            <EmulatedQuestSwitch emulation={emulation} sessionMode={xr?.sessionMode ?? "none"} onExit={() => xr?.exitXR()} />
            <p className="m-0 min-h-4 text-xs text-[var(--gz-text-muted)]" aria-live="polite">
              {log || MODES.find((m) => m.id === "desktop")!.hint}
            </p>
          </div>

          <div data-slot="spatial-stage" className="relative min-h-[380px] flex-1 overflow-hidden rounded-2xl border-3 border-[var(--gz-outline)] bg-[var(--gz-surface-sunken)] md:min-h-[520px]">
            {mounted ? (
              <SpatialDemoCanvas camera={camera} target={target} orbit={orbit} onXrApi={setXr}>
                {children}
              </SpatialDemoCanvas>
            ) : (
              <div className="grid h-full place-items-center text-sm text-[var(--gz-text-muted)]">Loading 3D Spatial scene…</div>
            )}
          </div>
          <SpatialA11yMirror />
        </div>
        )}
      </SpatialProvider>
    </GoozzSoundProvider>
  );
}
