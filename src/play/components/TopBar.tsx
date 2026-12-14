import { useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Progress } from "@/components/ui/progress";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Menu, Palette, Search, Trophy } from "@goozz-ui/icons";
import { iconFor } from "./icons";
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
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const searchInput = useRef<HTMLInputElement>(null);
  const toggleSearch = () => { setSearchOpen((o) => { if (!o) requestAnimationFrame(() => searchInput.current?.focus()); return !o; }); };
  const lookMaterial = (v: string) => { if (v) { setLook("material", v); progress.look("material", v); } };
  const lookPalette = (v: string) => { if (v) { setLook("palette", v); progress.look("palette", v); } };
  const current = path === "/" && !q ? shelf : "";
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
        <form className="pl-search" role="search" data-open={searchOpen || undefined} onSubmit={(e) => { e.preventDefault(); toHome(); }}>
          <label htmlFor={searchId} className="gz-sr-only">Search the store</label>
          <Search size={18} aria-hidden />
          <Input ref={searchInput} id={searchId} type="search" className="pl-search__input" placeholder="Search the store" value={q} autoComplete="off" onChange={(e) => { setQ(e.target.value); toHome(); }} />
        </form>
        <div className="pl-top__tools">
          <PlayLink to="/collection" className="gz-card gz-card--interactive pl-chip">
            <Trophy size={20} aria-hidden />
            <span className="pl-chip__text"><strong>{progress.state.collected.length}/{progress.total}</strong><span className="pl-chip__word"> collected</span><span className="gz-sr-only">. Rank {progress.rank}. Open your collection</span></span>
            <Progress value={progress.state.collected.length} max={progress.total} size="sm" tone={progress.complete ? "success" : "reward"} aria-hidden className="pl-chip__bar" />
          </PlayLink>
          <Button variant="outline" size="icon-sm" className="pl-top__mobile" aria-expanded={searchOpen} aria-label={searchOpen ? "Hide search" : "Search the store"} onClick={toggleSearch}><Search size={20} tint={false} aria-hidden /></Button>
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon-sm" className="pl-top__mobile" aria-label="Menu"><Menu size={20} tint={false} aria-hidden /></Button>
            </SheetTrigger>
            <SheetContent side="right" className="pl-menu">
              <SheetHeader>
                <SheetTitle>Goozz Play</SheetTitle>
                <SheetDescription>Games, apps and films made with Goozz UI.</SheetDescription>
              </SheetHeader>
              <nav className="pl-menu__body" aria-label="Store">
                <p className="pl-menu__label">Browse</p>
                <ul className="pl-menu__list">
                  {[{ id: "all", short: "All", icon: "Sparkles" }, ...SHELVES].map((s) => {
                    const Icon = iconFor(s.icon);
                    return (
                      <li key={s.id}><SheetClose asChild>
                        <Button variant={current === s.id ? "reward" : "outline"} className="pl-menu__item" aria-current={current === s.id ? "page" : undefined} onClick={() => pick(s.id as typeof shelf)}>
                          <Icon size={20} tint={false} aria-hidden />{s.short}
                        </Button>
                      </SheetClose></li>
                    );
                  })}
                </ul>
                <p className="pl-menu__label">You</p>
                <SheetClose asChild>
                  <PlayLink to="/collection" className="gz-card gz-card--interactive pl-chip pl-menu__chip">
                    <Trophy size={20} aria-hidden />
                    <span className="pl-chip__text"><strong>{progress.state.collected.length}/{progress.total}</strong> collected · {progress.rank}</span>
                    <Progress value={progress.state.collected.length} max={progress.total} size="sm" tone={progress.complete ? "success" : "reward"} aria-hidden className="pl-chip__bar" />
                  </PlayLink>
                </SheetClose>
                <ul className="pl-menu__list">
                  <li><SheetClose asChild><Button asChild variant="outline" className="pl-menu__item"><PlayLink to="/how-to">How to use Goozz</PlayLink></Button></SheetClose></li>
                  <li><Button asChild variant="outline" className="pl-menu__item"><a href={docsUrl("/")}>Docs</a></Button></li>
                </ul>
                <p className="pl-menu__label" id="pl-menu-material">Material</p>
                <ToggleGroup type="single" value={material} onValueChange={lookMaterial} aria-labelledby="pl-menu-material" className="pl-menu__look">
                  {MATERIALS.map((m) => <ToggleGroupItem key={m.id} value={m.id}>{m.label}</ToggleGroupItem>)}
                </ToggleGroup>
                <p className="pl-menu__label" id="pl-menu-palette">Palette</p>
                <ToggleGroup type="single" value={palette} onValueChange={lookPalette} aria-labelledby="pl-menu-palette" className="pl-menu__look">
                  {PALETTES.map((p) => <ToggleGroupItem key={p.id} value={p.id}>{p.label}</ToggleGroupItem>)}
                </ToggleGroup>
              </nav>
            </SheetContent>
          </Sheet>
          <DropdownMenu>
            <Tooltip>
              <TooltipTrigger asChild>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon" className="pl-top__desktop" aria-label={`Look: ${material} material, ${palette} palette. Change`}><Palette size={20} tint={false} aria-hidden /></Button>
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
          <PlayLink to="/how-to" className="pl-toplink pl-top__desktop">How to</PlayLink>
          <Button asChild variant="outline" size="sm" className="pl-top__desktop"><a href={docsUrl("/")}>Docs</a></Button>
        </div>
      </div>
      <nav className="pl-tabs" aria-label="Store categories">
        <ToggleGroup type="single" value={current} onValueChange={(v) => { if (v) pick(v as typeof shelf); }} aria-label="Category" className="pl-tabs__group">
          <ToggleGroupItem value="all">All</ToggleGroupItem>
          {SHELVES.map((s) => <ToggleGroupItem key={s.id} value={s.id}>{s.short}</ToggleGroupItem>)}
        </ToggleGroup>
      </nav>
    </header>
  );
}
