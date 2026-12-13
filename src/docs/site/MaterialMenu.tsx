import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MATERIALS, resolveMaterial } from "../pages/home/materials-data";
import { MaterialButton, MaterialGlyph } from "./MaterialButton";
import { setPaperMotion, usePaperMotion } from "./palette";

const MOTIONS = [
  { id: "off", name: "Off", tag: "Drawn at once" },
  { id: "draw", name: "Animation", tag: "Drawn in, no pencil" },
  { id: "pencil", name: "Animation with pencil", tag: "A pencil draws it in" },
] as const;

export default function MaterialMenu({ material, setMaterial }: { material: string; setMaterial: (id: string) => void }) {
  const motion = usePaperMotion();
  const hasMotionChoice = !!resolveMaterial(material).motionChoice;
  // Not modal: a modal menu locks the page (pointer-events and a scroll lock on <body>, a <style> added and taken away) and
  // undoing that on close made the browser restyle the whole page twice more, on top of the restyle the new look needs.
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <MaterialButton material={material} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="site-mat-menu">
        <DropdownMenuLabel>Material</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={resolveMaterial(material).id} onValueChange={setMaterial}>
          {MATERIALS.map((m) => {
            const soon = m.status === "soon";
            return (
              <DropdownMenuRadioItem
                key={m.id}
                value={m.id}
                disabled={soon}
                className="site-mat-item"
                aria-label={soon ? `${m.name}, coming soon` : m.name}
                aria-describedby={`site-mat-tag-${m.id}`}
              >
                <MaterialGlyph attr={m.attr} size={24} />
                <span className="site-mat-item__text">
                  <span className="site-mat-item__name">{m.name}{soon && <Badge variant="outline">Soon</Badge>}</span>
                  <span id={`site-mat-tag-${m.id}`} className="site-mat-item__tag">{m.tagline}</span>
                </span>
              </DropdownMenuRadioItem>
            );
          })}
        </DropdownMenuRadioGroup>
        {hasMotionChoice && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>Paper motion</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={motion} onValueChange={setPaperMotion}>
              {MOTIONS.map((m) => (
                <DropdownMenuRadioItem key={m.id} value={m.id} className="site-mat-item" data-paper-motion={m.id}>
                  <span className="site-mat-item__text">
                    <span className="site-mat-item__name">{m.name}</span>
                    <span className="site-mat-item__tag">{m.tag}</span>
                  </span>
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
