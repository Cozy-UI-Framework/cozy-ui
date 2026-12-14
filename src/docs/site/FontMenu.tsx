import {
  DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FONT_CHOICES, resolveFont } from "./font-choice";
import { FontButton, FontGlyph } from "./FontButton";

/** The header's typeface menu: Auto (follows the material), Goozz Sans or Goozz Paper. Built like the material menu. */
export default function FontMenu({ font, setFont }: { font: string; setFont: (id: string) => void }) {
  // Not modal, like the material menu: a modal menu locks the page and makes the browser restyle it on close.
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <FontButton font={font} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="site-mat-menu">
        <DropdownMenuLabel>Font</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={resolveFont(font).id} onValueChange={setFont}>
          {FONT_CHOICES.map((f) => (
            <DropdownMenuRadioItem key={f.id} value={f.id} className="site-mat-item" aria-label={f.name} aria-describedby={`site-font-tag-${f.id}`}>
              <FontGlyph choice={f} size={20} />
              <span className="site-mat-item__text">
                <span className="site-mat-item__name">{f.name}</span>
                <span id={`site-font-tag-${f.id}`} className="site-mat-item__tag">{f.tagline}</span>
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
