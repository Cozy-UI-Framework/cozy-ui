var e=`import * as React from "react";
import { ParallaxLayer, ParallaxScene } from "@/components/ui/parallax-scene";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { CastleHill, Clouds, DEPTHS, FarMountains, Grass, NearMountains, Sky } from "@/docs/art/parallax";

/** The same camera over the same layers; the depth strength scales every depth's distance from 1, and the grass can be put out of focus. */
export default function ParallaxLayerDemo() {
  const [strength, setStrength] = React.useState(1);
  const [pan, setPan] = React.useState(280);
  const [soft, setSoft] = React.useState(true);
  const depth = (d: number) => 1 + (d - 1) * strength;
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <ParallaxScene camera={{ x: pan, y: 500, z: 1.5 }} aria-label="Layers at different depths under one camera">
        <ParallaxLayer depth={depth(DEPTHS.sky)}><Sky /></ParallaxLayer>
        <ParallaxLayer depth={depth(DEPTHS.far)}><FarMountains /></ParallaxLayer>
        <ParallaxLayer depth={depth(DEPTHS.near)}><NearMountains /></ParallaxLayer>
        <ParallaxLayer depth={depth(DEPTHS.clouds)}><Clouds /></ParallaxLayer>
        <ParallaxLayer depth={depth(DEPTHS.hill)}><CastleHill /></ParallaxLayer>
        <ParallaxLayer depth={depth(DEPTHS.grass)} blur={soft ? 1 : 0}><Grass /></ParallaxLayer>
      </ParallaxScene>
      <div className="grid grid-cols-[6.5rem_1fr] items-center gap-x-3 gap-y-2 text-sm">
        <span>Camera x</span>
        <Slider aria-label="Camera x" min={250} max={750} step={1} value={[pan]} onValueChange={([v]) => setPan(v)} />
        <span>Depth strength</span>
        <Slider aria-label="Depth strength" min={0} max={2} step={0.01} value={[strength]} onValueChange={([v]) => setStrength(v)} />
        <Label htmlFor="parallax-soft">Blur the grass</Label>
        <Switch id="parallax-soft" checked={soft} onCheckedChange={setSoft} />
      </div>
    </div>
  );
}
`;export{e as default};