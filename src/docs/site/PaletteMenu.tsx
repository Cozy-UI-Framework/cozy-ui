import {
  DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PaletteButton, palettes } from "./PaletteButton";

export default function PaletteMenu({ palette, setPalette }: { palette: string; setPalette: (p: string) => void }) {
  // Not modal: a modal menu locks the page (pointer-events and a scroll lock on <body>, a <style> added and taken away) and
  // undoing that on close made the browser restyle the whole page twice more, on top of the restyle the new look needs.
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <PaletteButton palette={palette} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel>Palette</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={palette} onValueChange={setPalette}>
          <DropdownMenuRadioItem value="auto">Auto (light / dark)</DropdownMenuRadioItem>
          {palettes.map(([k, p]) => (
            <DropdownMenuRadioItem key={k} value={k}>
              <span className="site-swatch site-swatch--sm" style={{ background: `linear-gradient(135deg, ${p.colors.primary} 0 50%, ${p.colors.page} 50%)` }} />
              {p.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
