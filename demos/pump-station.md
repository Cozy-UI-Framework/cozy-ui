# Pump Station (3D / VR / AR)

Interactive 3D pump station combining GameShell, synced 2D/3D valve selection, 3D SpatialButton & SpatialGauge mounted on the pump body, live TimeSeriesChart, GoozzSound feedback, geometric occlusion and Desktop 3D / VR / AR modes.

Every piece of this game is a Goozz UI component plus a few lines of state. Open the Code tab to copy it.

## Source

```tsx
import * as React from "react";
import {
  GameShell,
  GameShellHud,
  GameShellOverlay,
  GameShellPanel,
  GameShellStage,
} from "@/components/ui/game-shell";
import { SelectionProvider, useSelection } from "@/components/ui/selection-core";
import { GoozzSoundProvider, useGoozzSound, useOptionalGoozzSound } from "@/components/ui/sound";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Knob } from "@/components/ui/knob";
import { Gauge, type GaugeZone } from "@/components/ui/gauge";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { TimeSeriesChart, type TimeSeries } from "@/components/ui/time-series-chart";
import { SpatialA11yMirror, SpatialProvider, useSpatialContext } from "@/spatial/input";
import { useGoozzSpatialColors, type GoozzSpatialMaterial } from "@/spatial/theme";
import { EmulatedQuestSwitch, useXrEmulation } from "../xr-emulation";

const MATERIAL_NAME: Record<GoozzSpatialMaterial, string> = { plastic: "Plastic", glass: "Liquid Glass", paper: "Paper" };
import type { PumpValve } from "../spatial/pump-station-scene";

// Client-only dynamic import so Node SSR prerendering never touches WebGL or Three.js.
const LazyPumpScene = React.lazy(() => import("../spatial/pump-station-scene"));

const GAUGE_ZONES: GaugeZone[] = [
  { from: 0, to: 6, tone: "success" },
  { from: 6, to: 8.5, tone: "warning" },
  { from: 8.5, to: 10, tone: "danger" },
];

const INITIAL_SERIES: TimeSeries[] = [
  {
    id: "V-101",
    label: "V-101 Intake",
    unit: "bar",
    tone: "info",
    area: true,
    points: [
      { t: 0, value: 3.1 }, { t: 5, value: 3.3 }, { t: 10, value: 3.2 },
      { t: 15, value: 3.5 }, { t: 20, value: 3.4 }, { t: 25, value: 3.6 },
    ],
  },
  {
    id: "V-102",
    label: "V-102 Main",
    unit: "bar",
    tone: "primary",
    area: true,
    points: [
      { t: 0, value: 5.0 }, { t: 5, value: 5.2 }, { t: 10, value: 5.4 },
      { t: 15, value: 5.3 }, { t: 20, value: 5.6 }, { t: 25, value: 5.5 },
    ],
  },
  {
    id: "V-103",
    label: "V-103 Bypass",
    unit: "bar",
    tone: "success",
    points: [
      { t: 0, value: 1.9 }, { t: 5, value: 2.0 }, { t: 10, value: 2.1 },
      { t: 15, value: 2.0 }, { t: 20, value: 2.2 }, { t: 25, value: 2.1 },
    ],
  },
];

type XrApi = {
  enterVR: () => Promise<boolean>;
  enterAR: () => Promise<boolean>;
  exitXR: () => Promise<void>;
  supportedVR: boolean;
  supportedAR: boolean;
  sessionMode: "none" | "immersive-vr" | "immersive-ar";
  error: string | null;
};

function PumpStationInner({
  material,
  onMaterialChange,
}: {
  material: GoozzSpatialMaterial | undefined;
  onMaterialChange: (next: GoozzSpatialMaterial) => void;
}) {
  const { selectedId, select } = useSelection();
  const { mode, setMode, arPlacement, dispatchAr } = useSpatialContext();
  const { muted, toggleMuted, play } = useGoozzSound();
  const theme = useGoozzSpatialColors(material);

  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const [speed, setSpeed] = React.useState(65);
  const [bypassOpen, setBypassOpen] = React.useState(true);
  const [testing, setTesting] = React.useState(false);
  const [inspectorOpen, setInspectorOpen] = React.useState(true);
  const [spatialPanelOpen, setSpatialPanelOpen] = React.useState(true);
  const [logOverlayOpen, setLogOverlayOpen] = React.useState(false);
  const [cameraPreset, setCameraPreset] = React.useState<"front" | "behind" | "overview">("overview");
  const [series, setSeries] = React.useState<TimeSeries[]>(INITIAL_SERIES);
  const [events, setEvents] = React.useState<string[]>([
    "Pump Station ready. Pick a valve or press the 3D Test button mounted on the pump.",
  ]);
  const [xrApi, setXrApi] = React.useState<XrApi | null>(null);
  const emulation = useXrEmulation(async () => {
    await xrApi?.exitXR();
  });

  const pushLog = React.useCallback((msg: string) => {
    setEvents((prev) => [msg, ...prev].slice(0, 8));
  }, []);

  const latestOf = (id: string) => {
    const s = series.find((x) => x.id === id);
    return s?.points[s.points.length - 1]?.value ?? 0;
  };

  const valves: PumpValve[] = React.useMemo(
    () => [
      {
        id: "V-101",
        name: "Intake Valve",
        role: "Suction line",
        position: [-0.95, 0.44, 0.04],
        pressure: latestOf("V-101"),
        flow: speed * 1.15,
        status: testing && selectedId === "V-101" ? "pending" : latestOf("V-101") > 6 ? "warning" : "online",
      },
      {
        id: "V-102",
        name: "Main Discharge",
        role: "High-pressure outlet",
        position: [0.95, 0.44, 0.04],
        pressure: latestOf("V-102"),
        flow: speed * 1.65,
        status: testing && selectedId === "V-102" ? "pending" : latestOf("V-102") > 8.5 ? "error" : latestOf("V-102") > 6 ? "warning" : "online",
      },
      {
        id: "V-103",
        name: "Bypass Valve",
        role: bypassOpen ? "Relief loop open" : "Relief loop closed",
        position: [0.72, 0.44, 0.56],
        pressure: latestOf("V-103"),
        flow: bypassOpen ? speed * 0.55 : 0,
        status: testing && selectedId === "V-103" ? "pending" : bypassOpen ? "online" : "warning",
      },
    ],
    [series, speed, bypassOpen, testing, selectedId],
  );

  const activeValve = valves.find((v) => v.id === selectedId) ?? valves[1];

  const handleSelectValve = React.useCallback(
    (id: string) => {
      select(id);
      setSpatialPanelOpen(true);
      setInspectorOpen(true);
      pushLog(`Selected ${id} (synced across 3D scene, schematic, chart & panel)`);
    },
    [select, pushLog],
  );

  const handleTest = React.useCallback(() => {
    if (testing) return;
    setTesting(true);
    pushLog(`Test pressed on ${activeValve.id} -> pending…`);
    window.setTimeout(() => {
      setSeries((prev) =>
        prev.map((s) => {
          const last = s.points[s.points.length - 1];
          const base = s.id === "V-102" ? 4.4 + (speed / 100) * 3.6 : s.id === "V-101" ? 2.4 + (speed / 100) * 2.1 : bypassOpen ? 1.5 + (speed / 100) * 1.4 : 0.4;
          const bump = s.id === activeValve.id ? 1.35 : 0.35;
          const nextValue = Math.min(9.6, Math.max(0.4, Number((base + bump).toFixed(2))));
          return { ...s, points: [...s.points.slice(-11), { t: last.t + 5, value: nextValue }] };
        }),
      );
      setTesting(false);
      play("success");
      pushLog(`Pressure test succeeded on ${activeValve.id} -> 3D gauge & 2D chart updated (success cue played)`);
    }, 600);
  }, [testing, activeValve.id, speed, bypassOpen, play, pushLog]);

  return (
    <div className="flex h-full w-full flex-col gap-3">
      {/* Control strip above GameShell so mode/camera/sound buttons never collide with the docked Inspector */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[var(--gz-outline)] bg-[var(--gz-surface)] px-3 py-2 shadow-sm">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["desktop", "vr", "ar"] as const).map((m) => (
            <Button
              key={m}
              size="sm"
              variant={mode === m ? "default" : "secondary"}
              aria-pressed={mode === m}
              onClick={() => {
                setMode(m);
                pushLog(`Switched spatial input mode to ${m.toUpperCase()}`);
              }}
            >
              {m === "desktop" ? "Desktop 3D" : m.toUpperCase()}
            </Button>
          ))}
          {mode === "vr" && (
            <Button
              size="sm"
              variant="reward"
              onClick={() => {
                if (xrApi?.sessionMode === "immersive-vr") {
                  void xrApi.exitXR().then(() => pushLog("Left the WebXR VR session"));
                  return;
                }
                const emulated = emulation.on("immersive-vr");
                emulation
                  .prepare("immersive-vr")
                  .then(() => xrApi?.enterVR() ?? false)
                  .catch(() => false)
                  .then((ok) =>
                    pushLog(
                      ok
                        ? emulated
                          ? "Entered WebXR VR session on an emulated Meta Quest 3"
                          : "Entered WebXR VR session"
                        : "WebXR VR headset unavailable — showing desktop ray preview. Turn on Emulated Quest 3 to try VR here.",
                    ),
                  );
              }}
            >
              {xrApi?.sessionMode === "immersive-vr" ? "Exit VR" : "Enter WebXR VR"}
            </Button>
          )}
          {mode === "ar" && (
            <>
              <Badge variant="default">
                AR: {arPlacement.status === "placed" ? "Placed" : "Tap tabletop to place"}
              </Badge>
              {arPlacement.status === "preview" ? (
                <Button
                  size="sm"
                  variant="success"
                  onClick={() => {
                    dispatchAr({ type: "confirmPlace" });
                    pushLog("AR UI cluster placed on tabletop");
                  }}
                >
                  Place cluster
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    dispatchAr({ type: "reposition" });
                    pushLog("AR repositioning preview active");
                  }}
                >
                  Reposition
                </Button>
              )}
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  if (xrApi?.sessionMode === "immersive-ar") {
                    void xrApi.exitXR().then(() => pushLog("Left the WebXR AR session"));
                    return;
                  }
                  const emulated = emulation.on("immersive-ar");
                  emulation
                    .prepare("immersive-ar")
                    .then(() => xrApi?.enterAR() ?? false)
                    .catch(() => false)
                    .then((ok) =>
                      pushLog(
                        ok
                          ? emulated
                            ? "Entered WebXR AR session on an emulated Meta Quest 3"
                            : "Entered WebXR AR session"
                          : "WebXR AR device unavailable — using desktop tabletop placement preview. Turn on Emulated Quest 3 to try AR here.",
                      ),
                    );
                }}
              >
                {xrApi?.sessionMode === "immersive-ar" ? "Exit AR" : "Enter WebXR AR"}
              </Button>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <EmulatedQuestSwitch emulation={emulation} sessionMode={xrApi?.sessionMode ?? "none"} onExit={() => xrApi?.exitXR()} />
          <Button
            size="sm"
            variant={cameraPreset === "front" ? "default" : "outline"}
            onClick={() => setCameraPreset("front")}
          >
            Front
          </Button>
          <Button
            size="sm"
            variant={cameraPreset === "behind" ? "default" : "outline"}
            onClick={() => {
              setCameraPreset("behind");
              pushLog("Camera moved behind pump — verify pump body occludes front 3D controls");
            }}
          >
            Behind pump
          </Button>
          <Button
            size="sm"
            variant={theme.material === "plastic" ? "outline" : "default"}
            aria-label={`Material: ${MATERIAL_NAME[theme.material ?? "plastic"]}. Press for the next one.`}
            onClick={() => {
              // Plastic -> Liquid Glass -> Paper -> Plastic, on the 2D page and the 3D station together
              const next: GoozzSpatialMaterial = theme.material === "glass" ? "paper" : theme.material === "paper" ? "plastic" : "glass";
              onMaterialChange(next);
              pushLog(`Switched 2D + 3D material to ${MATERIAL_NAME[next]}`);
            }}
          >
            {MATERIAL_NAME[theme.material ?? "plastic"]}
          </Button>
          <Button size="sm" variant="outline" onClick={toggleMuted}>
            {muted ? "Sound off" : "Sound on"}
          </Button>
          <Button size="sm" variant="reward" onClick={() => setInspectorOpen((o) => !o)}>
            {inspectorOpen ? "Hide panel" : "Inspector"}
          </Button>
        </div>
      </div>

      <GameShell
        data-material={material}
        className="flex-1 min-h-[600px]"
        onStageFocus={() => pushLog("Focus returned to 3D Pump Station stage")}
      >
        <GameShellStage label="3D Pump Station scene" className="h-full min-h-[600px]">
          {mounted ? (
            <React.Suspense
              fallback={
                <div className="grid h-full min-h-[600px] place-items-center bg-[var(--gz-page)] text-sm text-[var(--gz-text-muted)]">
                  Loading 3D Pump Station…
                </div>
              }
            >
              <div className="h-full min-h-[600px] w-full">
                <LazyPumpScene
                  valves={valves}
                  selectedId={selectedId}
                  onSelectValve={handleSelectValve}
                  mainPressure={activeValve.pressure}
                  testing={testing}
                  onTest={handleTest}
                  spatialPanelOpen={spatialPanelOpen}
                  onSpatialPanelClose={() => {
                    setSpatialPanelOpen(false);
                    pushLog("Closed 3D SpatialPanel");
                  }}
                  cameraPreset={cameraPreset}
                  onXrApi={setXrApi}
                />
              </div>
            </React.Suspense>
          ) : (
            <div className="grid h-[600px] place-items-center bg-[var(--gz-page)] text-sm text-[var(--gz-text-muted)]">
              Interactive 3D Pump Station (WebGL / R3F)
            </div>
          )}
          <SpatialA11yMirror />
        </GameShellStage>

        {/* Bottom-left HUD: 2D Schematic synced on selectedId */}
        <GameShellHud position="bottom-left">
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-[var(--gz-outline)] bg-[var(--gz-surface)] p-2 shadow-md">
            <span className="px-1 text-xs font-bold text-[var(--gz-text-muted)]">2D Schematic</span>
            {valves.map((v) => (
              <Button
                key={v.id}
                size="sm"
                variant={selectedId === v.id ? "default" : "outline"}
                aria-pressed={selectedId === v.id}
                onClick={() => handleSelectValve(v.id)}
              >
                {v.id}
              </Button>
            ))}
          </div>
        </GameShellHud>

        {/* Inspector Panel (desktop dock / mobile bottom sheet) */}
        <GameShellPanel
          layerId="pump-inspector"
          open={inspectorOpen}
          onOpenChange={setInspectorOpen}
          title={`${activeValve.id} · ${activeValve.name}`}
          description={activeValve.role}
          headerExtra={
            <StatusIndicator
              entityId={activeValve.id}
              status={activeValve.status}
              label={testing ? "Testing" : `${activeValve.pressure.toFixed(1)} bar`}
            />
          }
        >
          <div className="grid gap-4">
            <div className="flex items-center justify-between gap-3">
              <Button variant="reward" pending={testing} onClick={handleTest} className="flex-1">
                {testing ? "Testing…" : "Test"}
              </Button>
              <Button variant="outline" size="sm" onClick={() => setLogOverlayOpen(true)}>
                Logs
              </Button>
            </div>

            <div className="grid grid-cols-2 items-center gap-3">
              <Gauge
                entityId={activeValve.id}
                value={activeValve.pressure}
                min={0}
                max={10}
                unit="bar"
                label="Pressure"
                pending={testing}
                zones={GAUGE_ZONES}
              />
              <div className="grid justify-items-center gap-3">
                <Knob
                  value={speed}
                  min={0}
                  max={100}
                  step={5}
                  unit="%"
                  label="Pump speed"
                  size="sm"
                  pending={testing}
                  onValueChange={setSpeed}
                  onValueCommit={(v) => pushLog(`Pump speed set to ${v}%`)}
                />
                <label className="flex items-center gap-2 text-xs font-semibold">
                  <Switch
                    checked={bypassOpen}
                    onCheckedChange={(on) => {
                      setBypassOpen(on);
                      pushLog(`Bypass loop ${on ? "opened" : "closed"}`);
                    }}
                    pending={testing}
                    aria-label="Bypass loop"
                  />
                  Bypass
                </label>
              </div>
            </div>

            <TimeSeriesChart
              title="Pressure history"
              unit="bar"
              min={0}
              max={10}
              height={170}
              series={series}
              pending={testing}
              thresholds={[{ value: 8.5, label: "Max 8.5 bar", tone: "danger" }]}
              onSelectSeries={handleSelectValve}
            />
          </div>
        </GameShellPanel>

        {/* Stacked overlay for telemetry event logs (Escape closes only this layer first!) */}
        <GameShellOverlay
          layerId="telemetry-logs"
          open={logOverlayOpen}
          onOpenChange={setLogOverlayOpen}
          title="Telemetry & callback log"
          description="Press Escape to close this overlay and return focus to the Inspector."
          size="sm"
        >
          <div className="grid gap-2 text-xs text-[var(--gz-text-muted)]" aria-live="polite">
            {events.map((line, i) => (
              <div key={i} className="rounded-lg bg-[var(--gz-surface-sunken)] px-3 py-2 text-[var(--gz-text)]">
                {line}
              </div>
            ))}
          </div>
        </GameShellOverlay>
      </GameShell>
    </div>
  );
}

export default function Demo() {
  const [material, setMaterial] = React.useState<GoozzSpatialMaterial | undefined>(undefined);
  // Inside the store's player the sound switch belongs to the shell: use its provider instead of a second one.
  const outer = useOptionalGoozzSound();
  const scene = (
    <SelectionProvider defaultSelectedId="V-102">
      <SpatialProvider defaultMode="desktop" material={material}>
        <PumpStationInner material={material} onMaterialChange={setMaterial} />
      </SpatialProvider>
    </SelectionProvider>
  );
  return outer ? scene : <GoozzSoundProvider defaultVolume={0.65}>{scene}</GoozzSoundProvider>;
}
```

Docs: https://www.goozz.io/demos/pump-station/
