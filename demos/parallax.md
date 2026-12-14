# Parallax (camera, depth and paper tear)

An original layered village under one camera: drag to pan, scroll to zoom, sliders for depth, tilt and shake, a keyframed camera path with a cut and an impact shake, and a Next scene button that tears the paper.

Every piece of this game is a Goozz UI component plus a few lines of state. Open the Code tab to copy it.

## Source

```tsx
import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GameShell, GameShellActionBar, GameShellHud, GameShellMenu, GameShellMenuItem, GameShellPanel, GameShellStage, useGameShellMobile } from "@/components/ui/game-shell";
import { LocateFixed, SlidersHorizontal } from "@goozz-ui/icons";
import { PaperTear, usePaperTear } from "@/components/ui/paper-tear";
import { ParallaxLayer, ParallaxScene } from "@/components/ui/parallax-scene";
import { Slider } from "@/components/ui/slider";
import type { Cam, CamKey, CamKick } from "@/lib/camera";
import { CastleHill, Clouds, DEPTHS, FarMountains, Grass, NearMountains, Sky, stageOf } from "@/docs/art/parallax";

/**
 * Parallax: an original layered village under one camera. Drag to pan, scroll to zoom, and the layers slide past each other by
 * depth. Sliders set how strongly depth separates the layers, the tilt in perspective and the hand-held shake. "Play camera
 * path" runs a keyframed path (zoom in, a cut, an impact shake, zoom out); "Next scene" tears the paper to the next view.
 */

const castle = stageOf(1050, 470);
const SCENES: { title: string; cam: Cam }[] = [
  { title: "The valley", cam: { x: 500, y: 500, z: 1 } },
  { title: "The castle", cam: { x: castle.x, y: castle.y, z: 2.3 } },
  { title: "The meadow", cam: { x: 280, y: 760, z: 1.7 } },
];
const PATH: CamKey[] = [
  { at: 0, cam: { x: 500, y: 500, z: 1 } },
  { at: 2.2, cam: { x: castle.x, y: castle.y, z: 2.6, ry: -4 }, ease: "out" },
  { at: 3.4, cam: { x: castle.x, y: castle.y, z: 2.6, ry: -4 } },
  { at: 3.4, cam: { x: 250, y: 780, z: 1.8, roll: 2 }, cut: true },
  { at: 6, cam: { x: 500, y: 500, z: 1 } },
];
const KICKS: CamKick[] = [{ at: 3.4, amount: 16, duration: 0.6 }];
const PATH_SECONDS = 6.2;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

type Look = { strength: number; tilt: number; shake: number };

function Layers({ strength }: { strength: number }) {
  const depth = (d: number) => 1 + (d - 1) * strength;
  return (
    <>
      <ParallaxLayer depth={depth(DEPTHS.sky)}><Sky /></ParallaxLayer>
      <ParallaxLayer depth={depth(DEPTHS.far)}><FarMountains /></ParallaxLayer>
      <ParallaxLayer depth={depth(DEPTHS.near)}><NearMountains /></ParallaxLayer>
      <ParallaxLayer depth={depth(DEPTHS.clouds)}><Clouds /></ParallaxLayer>
      <ParallaxLayer depth={depth(DEPTHS.hill)}><CastleHill /></ParallaxLayer>
      <ParallaxLayer depth={depth(DEPTHS.grass)} blur={strength > 0 ? 1 : 0}><Grass /></ParallaxLayer>
    </>
  );
}

function View({ index, cam, look, path, hideTitle }: { index: number; cam: Cam; look: Look; path?: boolean; hideTitle?: boolean }) {
  const tilted = { ...cam, rx: look.tilt * 0.6, ry: -look.tilt };
  return (
    <div className="absolute inset-0">
      <ParallaxScene
        className="absolute inset-0 !rounded-none"
        camera={path ? undefined : tilted}
        path={path ? PATH : undefined}
        shakes={path ? KICKS : undefined}
        handheld={look.shake > 0 ? { amount: look.shake } : false}
        tilt={path ? 1 : 1}
        aria-label={`${SCENES[index].title}: a hill with a castle under mountains`}
      >
        <Layers strength={look.strength} />
      </ParallaxScene>
      {!hideTitle && <Badge variant="secondary" className="absolute left-3 top-3">{SCENES[index].title}</Badge>}
    </div>
  );
}

export default function DemoParallax() {
  const [scene, setScene] = React.useState(0);
  const [cam, setCam] = React.useState<Cam>(SCENES[0].cam);
  const [look, setLook] = React.useState<Look>({ strength: 1, tilt: 0, shake: 0 });
  const [playing, setPlaying] = React.useState(false);
  const tear = usePaperTear(0.8);
  const drag = React.useRef<{ x: number; y: number } | null>(null);
  const next = (scene + 1) % SCENES.length;
  const tearing = tear.progress > 0;
  const phone = useGameShellMobile();
  const [lookOpen, setLookOpen] = React.useState(false);

  React.useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => setPlaying(false), PATH_SECONDS * 1000);
    return () => window.clearTimeout(id);
  }, [playing]);

  // The tear is over: the next scene becomes the one you hold.
  React.useEffect(() => {
    if (tear.progress >= 1 && !tear.playing) {
      setScene(next);
      setCam(SCENES[next].cam);
      tear.reset();
    }
  }, [tear, next]);

  const c = cam as { x: number; y: number; z: number };
  const busy = playing || tearing;
  const stageHandlers = {
    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => { drag.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); },
    onPointerUp: () => { drag.current = null; },
    onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
      if (!drag.current || busy) return;
      const box = e.currentTarget.getBoundingClientRect();
      const dx = ((e.clientX - drag.current.x) / box.width) * 1000;
      const dy = ((e.clientY - drag.current.y) / box.height) * 1000;
      drag.current = { x: e.clientX, y: e.clientY };
      setCam((v) => ({ ...v, x: clamp(v.x - dx / v.z, 160, 840), y: clamp(v.y - dy / v.z, 260, 740) }));
    },
    onWheel: (e: React.WheelEvent<HTMLDivElement>) => { if (!busy) setCam((v) => ({ ...v, z: clamp(v.z * (e.deltaY < 0 ? 1.08 : 0.92), 1, 3) })); },
  };
  const sliders = (
    <div className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[auto_1fr_auto_1fr_auto_1fr]">
      <span className="self-center">Depth</span>
      <Slider aria-label="Depth strength" min={0} max={2} step={0.01} value={[look.strength]} onValueChange={([strength]) => setLook((l) => ({ ...l, strength }))} />
      <span className="self-center">Tilt</span>
      <Slider aria-label="Tilt in degrees" min={0} max={10} step={0.1} value={[look.tilt]} onValueChange={([tilt]) => setLook((l) => ({ ...l, tilt }))} />
      <span className="self-center">Shake</span>
      <Slider aria-label="Hand-held shake" min={0} max={6} step={0.1} value={[look.shake]} onValueChange={([shake]) => setLook((l) => ({ ...l, shake }))} />
    </div>
  );

  // A phone: the scene is the screen (drag to pan), the scene's name and a "⋯" menu in one row, the look sliders in a
  // bottom sheet, and the camera path and the next scene in the thumb zone.
  if (phone) {
    return (
      <GameShell layout="fill" data-phone-layout>
        <GameShellHud position="top" compact docked>
          <Badge variant="secondary">{SCENES[scene].title}</Badge>
          <GameShellMenu title="Parallax">
            <GameShellMenuItem icon={<SlidersHorizontal size={20} tint={false} />} onClick={() => setLookOpen(true)}>Depth, tilt and shake</GameShellMenuItem>
            <GameShellMenuItem icon={<LocateFixed size={20} tint={false} />} disabled={busy} onClick={() => setCam(SCENES[scene].cam)}>Reset camera</GameShellMenuItem>
          </GameShellMenu>
        </GameShellHud>
        <GameShellStage label="Parallax village: drag to pan">
          <div className="relative h-full w-full touch-none overflow-hidden" {...stageHandlers}>
            <PaperTear
              className="absolute inset-0 !aspect-auto"
              progress={tear.progress}
              from={<View key={playing ? "path" : "free"} index={scene} cam={c} look={look} path={playing} hideTitle />}
              to={<View index={next} cam={SCENES[next].cam} look={look} hideTitle />}
            />
          </div>
        </GameShellStage>
        <GameShellActionBar>
          <Button className="flex-1" variant="reward" disabled={busy} onClick={() => setPlaying(true)}>Play camera path</Button>
          <Button variant="secondary" disabled={busy} onClick={tear.play}>Next scene</Button>
        </GameShellActionBar>
        <GameShellPanel layerId="parallax-look" open={lookOpen} onOpenChange={setLookOpen} title="Camera look">
          {sliders}
        </GameShellPanel>
      </GameShell>
    );
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <div
        className="relative touch-none cursor-grab overflow-hidden rounded-[var(--gz-radius-lg)] border-2 border-[var(--gz-outline)] active:cursor-grabbing"
        style={{ aspectRatio: "16 / 9" }}
        {...stageHandlers}
      >
        <PaperTear
          className="absolute inset-0 !aspect-auto"
          progress={tear.progress}
          from={<View key={playing ? "path" : "free"} index={scene} cam={c} look={look} path={playing} />}
          to={<View index={next} cam={SCENES[next].cam} look={look} />}
        />
        <span className="pointer-events-none absolute bottom-2 left-3 text-xs text-[var(--gz-text-inverse)] [text-shadow:0_1px_0_var(--gz-outline)]">
          Drag to pan · scroll to zoom
        </span>
      </div>
      {sliders}
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="reward" disabled={playing || tearing} onClick={() => setPlaying(true)}>Play camera path</Button>
        <Button size="sm" variant="secondary" disabled={playing || tearing} onClick={tear.play}>Next scene</Button>
        <Button size="sm" variant="outline" disabled={playing || tearing} onClick={() => setCam(SCENES[scene].cam)}>Reset camera</Button>
      </div>
    </div>
  );
}
```

Docs: https://www.goozz.io/demos/parallax/
