var e=`import * as React from "react";
import { ParallaxLayer, ParallaxScene } from "@/components/ui/parallax-scene";
import { Slider } from "@/components/ui/slider";
import { Clouds, DEPTHS, CastleHill, FarMountains, Grass, NearMountains, Sky } from "@/docs/art/parallax";

/** Drag to pan, scroll (or the slider) to zoom, tilt in perspective: near layers move more than far ones. */
export default function ParallaxSceneDemo() {
  const [cam, setCam] = React.useState({ x: 500, y: 500, z: 1, rx: 0, ry: 0 });
  const drag = React.useRef<{ x: number; y: number } | null>(null);
  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <div
        className="touch-none cursor-grab active:cursor-grabbing"
        onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerUp={() => { drag.current = null; }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const box = e.currentTarget.getBoundingClientRect();
          const dx = ((e.clientX - drag.current.x) / box.width) * 1000;
          const dy = ((e.clientY - drag.current.y) / box.height) * 1000;
          drag.current = { x: e.clientX, y: e.clientY };
          setCam((c) => ({ ...c, x: clamp(c.x - dx / c.z, 150, 850), y: clamp(c.y - dy / c.z, 250, 750) }));
        }}
        onWheel={(e) => setCam((c) => ({ ...c, z: clamp(c.z * (e.deltaY < 0 ? 1.08 : 0.92), 1, 3) }))}
      >
        <ParallaxScene camera={cam} aria-label="A hill with a castle under mountains. Drag to move the camera.">
          <ParallaxLayer depth={DEPTHS.sky}><Sky /></ParallaxLayer>
          <ParallaxLayer depth={DEPTHS.far}><FarMountains /></ParallaxLayer>
          <ParallaxLayer depth={DEPTHS.near}><NearMountains /></ParallaxLayer>
          <ParallaxLayer depth={DEPTHS.clouds}><Clouds /></ParallaxLayer>
          <ParallaxLayer depth={DEPTHS.hill}><CastleHill /></ParallaxLayer>
          <ParallaxLayer depth={DEPTHS.grass} blur={1}><Grass /></ParallaxLayer>
        </ParallaxScene>
      </div>
      <div className="grid grid-cols-[4.5rem_1fr] items-center gap-x-3 gap-y-2 text-sm">
        <span>Zoom</span>
        <Slider aria-label="Zoom" min={1} max={3} step={0.01} value={[cam.z]} onValueChange={([z]) => setCam((c) => ({ ...c, z }))} />
        <span>Tilt up</span>
        <Slider aria-label="Tilt up and down" min={-10} max={10} step={0.1} value={[cam.rx]} onValueChange={([rx]) => setCam((c) => ({ ...c, rx }))} />
        <span>Tilt side</span>
        <Slider aria-label="Tilt left and right" min={-10} max={10} step={0.1} value={[cam.ry]} onValueChange={([ry]) => setCam((c) => ({ ...c, ry }))} />
      </div>
    </div>
  );
}
`;export{e as default};