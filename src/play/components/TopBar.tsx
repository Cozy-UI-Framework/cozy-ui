import { useId } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Progress } from "@/components/ui/progress";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Palette, Search, Trophy } from "@goozz-ui/icons";
import { SHELVES } from "../data/inventory";
import { docsUrl } from "../config";
import { PlayLink, usePlayRouter } from "../router";
import { useProgress } from "../progress";
import { useStore } from "../store";
import { MATERIALS, PALETTES, setLook, useMaterialId, usePaletteId } from "../theme";

/** The store's own top bar: logo and Play wordmark, category tabs, search, the player chip, the look switch and the link back to the docs. */
export function TopBar() {
  const { q, setQ, shelf, setShelf } = useStore();
  const { path, navigate } = usePlayRouter();
  const progress = useProgress();
  const material = useMaterialId(), palette = usePaletteId();
  const searchId = useId();
  const toHome = () => { if (path !== "/") navigate("/"); };
  const pick = (s: typeof shelf) => {
    setShelf(s); setQ("");
    if (path !== "/") navigate("/");
    else if (s !== "all") requestAnimationFrame(() => document.getElementById("catalogue")?.scrollIntoView({ block: "start" }));
  };
  return (
    <header className="pl-top">
      <div className="pl-top__row">
        <PlayLink to="/" className="pl-brand" onClick={() => { setShelf("all"); setQ(""); }}>
          <img src="/logo.svg" alt="" width={34} height={34} />
          <span className="pl-brand__name">Goozz</span>{" "}<span className="pl-brand__play">Play</span>
        </PlayLink>
        <form className="pl-search" role="search" onSubmit={(e) => { e.preventDefault(); toHome(); }}>
          <label htmlFor={searchId} className="gz-sr-only">Search the store</label>
          <Search size={18} aria-hidden />
          <Input id={searchId} type="search" className="pl-search__input" placeholder="Search the store" value={q} autoComplete="off" onChange={(e) => { setQ(e.target.value); toHome(); }} />
        </form>
        <div className="pl-top__tools">
          <PlayLink to="/collection" className="gz-card gz-card--interactive pl-chip">
            <Trophy size={20} aria-hidden />
            <span className="pl-chip__text"><strong>{progress.state.collected.length}/{progress.total}</strong> collected<span className="gz-sr-only">. Rank {progress.rank}. Open your collection</span></span>
            <Progress value={progress.state.collected.length} max={progress.total} size="sm" tone={progress.complete ? "success" : "reward"} aria-hidden className="pl-chip__bar" />
          </PlayLink>
          <DropdownMenu>
            <Tooltip>
              <TooltipTrigger asChild>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon" aria-label={`Look: ${material} material, ${palette} palette. Change`}><Palette size={20} tint={false} aria-hidden /></Button>
                </DropdownMenuTrigger>
              </TooltipTrigger>
              <TooltipContent>Material and palette</TooltipContent>
            </Tooltip>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Material</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={material} onValueChange={(v) => { setLook("material", v); progress.look("material", v); }}>
                {MATERIALS.map((m) => <DropdownMenuRadioItem key={m.id} value={m.id}>{m.label}</DropdownMenuRadioItem>)}
              </DropdownMenuRadioGroup>
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Palette</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={palette} onValueChange={(v) => { setLook("palette", v); progress.look("palette", v); }}>
                {PALETTES.map((p) => <DropdownMenuRadioItem key={p.id} value={p.id}>{p.label}</DropdownMenuRadioItem>)}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <PlayLink to="/how-to" className="pl-toplink">How to</PlayLink>
          <Button asChild variant="outline" size="sm"><a href={docsUrl("/")}>Docs</a></Button>
        </div>
      </div>
      <nav className="pl-tabs" aria-label="Store categories">
        <ToggleGroup type="single" value={path === "/" && !q ? shelf : ""} onValueChange={(v) => { if (v) pick(v as typeof shelf); }} aria-label="Category" className="pl-tabs__group">
          <ToggleGroupItem value="all">All</ToggleGroupItem>
          {SHELVES.map((s) => <ToggleGroupItem key={s.id} value={s.id}>{s.short}</ToggleGroupItem>)}
        </ToggleGroup>
      </nav>
    </header>
  );
}
