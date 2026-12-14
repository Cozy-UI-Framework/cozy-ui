import { Activity, Camera, Code, Droplet, FileText, Gamepad2, Globe, InventoryBag, Monitor, Palette, Pencil, Play, QuestScroll, Sparkles, Terminal, Volume2, Wrench, type GoozzIcon } from "@goozz-ui/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LIBRARY } from "../../play/data/source";
import { LIBRARY_GROUPS, sourceUrl } from "../../play/data/inventory";
import { PLAY_BASE } from "../../play/config";

const STORE = `${PLAY_BASE}/`;
import { Link } from "../site/router";

const ICONS: Record<string, GoozzIcon> = { Activity, Camera, Code, Droplet, FileText, Gamepad2, Globe, InventoryBag, Monitor, Palette, Pencil, Play, QuestScroll, Sparkles, Terminal, Volume2, Wrench };

/**
 * The library showcase (/showcase): the pieces of Goozz UI that the games and apps in the store are made from, in the docs
 * layout. The finished games, apps and films live in the Goozz Play store (src/play), which this page
 * links to. The entries come from the same inventory as the store (src/play/data), so nothing is typed twice.
 */
export function Showcase() {
  return (
    <div className="showcase">
      <h1 className="doc-h1">Library showcase</h1>
      <p className="doc-lead">
        The parts of Goozz UI that games and apps are made from: the Game Kit, Spatial, materials and palettes, fonts, icons, sound and the tools for AI agents, each with its docs page and its source.
        The complete games, apps and films made with them are in the <a href={STORE}>Made with Goozz store</a>; every demo, 3D scene, game screen and illustration is in the <Link to="/playground">Playground</Link>.
      </p>
      <p className="doc-p">
        <Button asChild variant="reward"><a href={STORE}>Open Made with Goozz</a></Button>{" "}
        <Button asChild variant="secondary"><Link to="/playground">Open the Playground</Link></Button>
      </p>
      {LIBRARY_GROUPS.map((g) => {
        const list = LIBRARY.filter((i) => i.category === g.id);
        if (!list.length) return null;
        return (
          <section key={g.id} aria-labelledby={`lib-${g.id}`}>
            <h2 className="doc-h2" id={`lib-${g.id}`}>{g.title}</h2>
            <p className="doc-p">{g.blurb}</p>
            <ul className="showcase-grid">
              {list.map((i) => {
                const Icon = ICONS[i.art.icon] ?? Sparkles;
                return (
                  <li key={i.id}>
                    <Card className="showcase-card">
                      <CardContent className="showcase-card__body">
                        <h3 className="showcase-card__title" id={`lib-${i.id}`}><Icon size={26} aria-hidden /> {i.title}</h3>
                        <p className="showcase-card__tag"><Badge variant="outline">{i.tagline}</Badge></p>
                        <p className="showcase-card__text">{i.pitch}{i.fact && <> {i.fact.split("`").map((part, k) => (k % 2 ? <code key={k} className="doc-inline">{part}</code> : part))}</>}</p>
                        <p className="showcase-card__links">
                          <Link to={i.play.to}>{i.play.label}</Link>
                          {i.docs && <Link to={i.docs.to}>{i.docs.label}</Link>}
                          <a href={sourceUrl(i.source)} rel="noopener">Source <code>{i.source}</code></a>
                        </p>
                      </CardContent>
                    </Card>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      <h2 className="doc-h2">Made something with it?</h2>
      <p className="doc-p">
        The store lists only what lives in this repository. If you built a game, app or film with Goozz UI, tell us on{" "}
        <a href="https://github.com/goozz-ui/goozz-ui/issues/new/choose" rel="noopener">GitHub</a>; the store is at <a href={STORE}>{PLAY_BASE}</a>.
      </p>
    </div>
  );
}
