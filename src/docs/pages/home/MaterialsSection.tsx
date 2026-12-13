import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Grain } from "@/docs/art";
import { SITE } from "../../content";
import { palettes } from "../../site/PaletteButton";
import { Link } from "../../site/router";
import { setMaterial, setPalette, useMaterial, usePalette } from "../../site/palette";
import { MATERIALS, readyMaterials, soonMaterials } from "./materials-data";

/** One set of components; the stage around it only changes `data-material` (and `data-palette`). No portals inside: a
 * menu or dialog would escape the stage and keep the page's material. */
function Scene() {
  return (
    <div className="home-mat__scene">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Grain className="size-8" />Rice field</CardTitle>
          <CardDescription>Ready in 2 minutes</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3">
          <Progress value={70} tone="success" aria-label="Growth" />
          <div className="flex flex-wrap gap-2"><Badge variant="primary">Lv 4</Badge><Badge>+14</Badge><Badge variant="info">Rain</Badge></div>
          <div className="flex items-center gap-2"><Switch id="home-mat-auto" defaultChecked /><Label htmlFor="home-mat-auto">Auto-harvest</Label></div>
        </CardContent>
        <CardFooter className="flex flex-wrap gap-2">
          <Button variant="reward">Harvest</Button>
          <Button>Sell</Button>
          <Button variant="secondary">Later</Button>
        </CardFooter>
      </Card>
      <Card>
        <CardHeader><CardTitle>Settings</CardTitle></CardHeader>
        <CardContent className="grid gap-3">
          <div className="grid gap-1"><Label htmlFor="home-mat-name">Farm name</Label><Input id="home-mat-name" defaultValue="Lotus Pond" /></div>
          <div className="grid gap-1"><Label>Volume</Label><Slider defaultValue={[60]} aria-label="Volume" /></div>
          <ToggleGroup type="single" defaultValue="day" aria-label="Time of day">
            <ToggleGroupItem value="dawn">Dawn</ToggleGroupItem><ToggleGroupItem value="day">Day</ToggleGroupItem><ToggleGroupItem value="dusk">Dusk</ToggleGroupItem>
          </ToggleGroup>
        </CardContent>
      </Card>
    </div>
  );
}

export function MaterialsSection() {
  const material = useMaterial();
  const palette = usePalette();   // the site's palette, like the material: a pick here is kept in the link (?palette=)
  const active = readyMaterials().find((m) => m.id === material) ?? MATERIALS[0];
  const soon = soonMaterials();
  return (
    <section id="materials" className="home-section" aria-labelledby="materials-title">
      <div className="home-section__head">
        <p className="home-kit__eyebrow">Materials</p>
        <h2 id="materials-title" className="home-h2">One kit, {MATERIALS.length} feels.</h2>
        <p className="home-p">The same components, switched live. Pick a material, then a palette ({palettes.length} of them, plus Auto for light and dark).</p>
      </div>
      <div className="home-mat__bar">
        <ToggleGroup type="single" value={material} onValueChange={(v) => v && setMaterial(v)} aria-label="Material" className="home-mat__switch">
          {MATERIALS.map((m) => (
            <ToggleGroupItem key={m.id} value={m.id} disabled={m.status === "soon"}>
              {m.name}{m.status === "soon" && <Badge variant="outline" className="ml-2">Soon</Badge>}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <ToggleGroup type="single" value={palette} onValueChange={(v) => v && setPalette(v)} aria-label="Palette" className="home-mat__switch">
          <ToggleGroupItem value="auto">Auto</ToggleGroupItem>
          {palettes.map(([key, p]) => <ToggleGroupItem key={key} value={key}>{p.label}</ToggleGroupItem>)}
        </ToggleGroup>
      </div>
      <div data-material={active.attr} data-palette={palette === "auto" ? undefined : palette}>
        <div className={`doc-stage home-mat__stage ${active.stageClass ?? ""}`}>
          <Scene />
        </div>
      </div>
      <p className="home-mat__note" aria-live="polite">
        <strong>{active.name}.</strong> {active.tagline}
        {soon.map((m) => <span key={m.id}> {m.name} is coming soon: <a href={SITE.repo} rel="noopener">follow it on GitHub</a>.</span>)}
      </p>
      <div className="home-cta">
        <Button asChild variant="outline"><Link to="/docs/materials">How materials work</Link></Button>
        <Button asChild variant="ghost"><Link to="/docs/palettes">Palettes</Link></Button>
      </div>
    </section>
  );
}
