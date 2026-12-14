import { useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tags } from "../components/Tags";
import { Check, ExternalLink } from "@goozz-ui/icons";
import { CodeBlock } from "@/docs/site/CodeBlock";
import { PAPER_VIDEO, SHELVES, sourceUrl, type PlayItem } from "../data/inventory";
import { docsUrl, playUrl } from "../config";
import { playArtKit } from "../config";
import { PlayLink } from "../router";
import { useProgress } from "../progress";
import { useStore } from "../store";
import { Cover } from "../components/Cover";
import { LaunchVideo, isYouTubeFilm } from "../components/LaunchVideo";
import { PlayButton } from "../components/PlayButton";
import { Tile } from "../components/Tile";
import { NotFound } from "./NotFound";

const MATERIAL_NAMES = [["plastic", "Plastic"], ["glass", "Glass"], ["paper", "Paper"]] as const;

function Media({ item, onFilm }: { item: PlayItem; onFilm: () => void }) {
  if (isYouTubeFilm(item.id)) return <LaunchVideo id={item.id} className="pl-video--page" />;
  if (item.id === "paper-film") {
    return (
      <video className="pl-video__file" src={PAPER_VIDEO.mp4} poster={PAPER_VIDEO.poster} width={1280} height={720} controls preload="none" playsInline onPlay={onFilm}
        aria-label={`${PAPER_VIDEO.title}: a 40-second tour of the Paper material`} />
    );
  }
  return <div className="pl-itemhero"><Cover item={item} variant="hero" eager /></div>;
}

export function ItemPage({ id }: { id: string }) {
  const { items } = useStore();
  const progress = useProgress();
  const item = items.find((i) => i.id === id);
  const open = progress.open;
  useEffect(() => { if (item) open(item.id); }, [item?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!item) return <NotFound />;
  const shelf = SHELVES.find((s) => s.id === item.category)!;
  const more = items.filter((i) => i.category === item.category && i.id !== item.id).slice(0, 4);
  const collected = progress.state.collected.includes(item.id);
  return (
    <div className="pl-page pl-item">
      <nav aria-label="Breadcrumb" className="pl-crumbs">
        <ol>
          <li><PlayLink to="/">Store</PlayLink></li>
          <li><PlayLink to={`/#shelf-${shelf.id}`}>{shelf.title}</PlayLink></li>
          <li aria-current="page">{item.title}</li>
        </ol>
      </nav>
      <header className="pl-item__head">
        <p className="pl-eyebrow">{shelf.title}</p>
        <h1 className="pl-h1">{item.title}</h1>
        <p className="pl-lead">{item.pitch}</p>
      </header>
      <div className="pl-item__layout">
        <div className="pl-item__main">
          <Media item={item} onFilm={progress.video} />
          {item.art.kit && (
            <section aria-labelledby="gallery-h">
              <h2 id="gallery-h" className="pl-h3">In every material</h2>
              <ul className="pl-gallery">
                {MATERIAL_NAMES.map(([m, label]) => (
                  <li key={m}>
                    <img src={playArtKit(m, item.art.kit!)} alt={`The kit's "${item.art.kit}" illustration drawn in the ${label} material`} width={320} height={240} loading="lazy" decoding="async" />
                    <span>{label}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section aria-labelledby="about-h">
            <h2 id="about-h" className="pl-h3">About this item</h2>
            <p className="pl-prose">{item.description}</p>
            <Tags tags={item.tags} label="Tags" />
          </section>
          <section aria-labelledby="inside-h">
            <h2 id="inside-h" className="pl-h3">What is inside</h2>
            <ul className="pl-inside">{item.inside.map((line) => <li key={line}>{line}</li>)}</ul>
          </section>
          <Card className="pl-get" role="region" aria-labelledby="get-h">
            <h2 id="get-h" className="pl-h3">Get it</h2>
            {item.get.note && <p className="pl-prose">{item.get.note}</p>}
            {item.get.install && <CodeBlock title="Terminal" code={item.get.install} />}
            {item.get.samples.map((s) => <CodeBlock key={s.title + s.code} title={s.title} code={s.code} />)}
            <p className="pl-muted">{item.terms ?? "Free and open source (MIT)."} <a href={sourceUrl(item.source)} rel="noopener">Source: <code>{item.source}</code></a></p>
          </Card>
        </div>
        <aside className="pl-item__side" aria-label="Open this item">
          <Card className="pl-buybox">
            <div className="pl-buybox__thumb" aria-hidden><Cover item={item} /></div>
            <p className="pl-buybox__status">{collected ? <Badge variant="success"><Check size={14} tint={false} aria-hidden /> Collected</Badge> : <Badge variant="outline">Not collected yet</Badge>}</p>
            <PlayButton item={item} size="lg" className="pl-buybox__play" />
            <ul className="pl-links">
              {item.docs && <li><a href={docsUrl(item.docs.to)}>{item.docs.label}</a></li>}
              {!item.play.store && <li><a href={docsUrl(item.play.to)}>Docs page</a></li>}
              {item.external && <li><a href={item.external.href} rel="noopener">{item.external.label} <ExternalLink size={14} aria-hidden /></a></li>}
              <li><a href={sourceUrl(item.source)} rel="noopener">Source on GitHub</a></li>
              <li><a href={playUrl(`/${item.id}`)}>Permanent link</a></li>
            </ul>
          </Card>
        </aside>
      </div>
      {more.length > 0 && (
        <section className="pl-more" aria-labelledby="more-h">
          <h2 id="more-h" className="pl-h2">More in {shelf.title}</h2>
          <ul className="pl-grid">{more.map((m) => <li key={m.id}><Tile item={m} /></li>)}</ul>
        </section>
      )}
      <div className="pl-item__button-row"><Button asChild variant="outline" size="sm"><PlayLink to="/">Back to the store</PlayLink></Button></div>
    </div>
  );
}
