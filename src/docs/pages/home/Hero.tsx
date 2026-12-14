import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { components, NPM_URL, VERSION } from "../../content";
import { palettes } from "../../site/PaletteButton";
import { Link, withBase } from "../../site/router";
import { ICON_COUNT } from "./icon-count";
import { MATERIALS, readyMaterials } from "./materials-data";

/** The Paper video (video/, GoozzPaper): muted autoplay loop with a sound toggle; a still poster under reduced motion. */
function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.play().then(() => setPlaying(true)).catch(() => {});
  }, []);
  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) { v.play(); setPlaying(true); } else { v.pause(); setPlaying(false); }
  };
  return (
    <figure className="home-video">
      <video
        ref={ref}
        className="home-video__media"
        src={withBase("/media/goozz-ui-paper.mp4")}
        poster={withBase("/media/goozz-ui-paper.jpg")}
        width={1280}
        height={720}
        muted={muted}
        loop
        playsInline
        preload="metadata"
        onClick={toggle}
        aria-label="A 40-second tour of Paper: the three ways components appear (at once, drawn in, drawn in with the pencil), switching material and palette, pressing buttons and toasts"
      />
      <div className="home-video__bar">
        <Button size="sm" variant="secondary" onClick={toggle}>{playing ? "Pause" : "Play"}</Button>
        <Button size="sm" variant="secondary" onClick={() => { setMuted((m) => !m); if (ref.current?.paused) toggle(); }} aria-pressed={!muted}>{muted ? "Sound on" : "Sound off"}</Button>
      </div>
    </figure>
  );
}

export function Hero() {
  const ready = readyMaterials().map((m) => m.name).join(" & ");
  return (
    <section className="home-hero">
      <div className="home-hero__copy">
        <Link to="/docs/materials" className="home-pill">
          <Badge variant="primary">New</Badge> Paper is here: every component, drawn in coloured pencil →
        </Link>
        <h1 className="home-title">Goozz UI you can press — in 2D,{" "}3D, VR{" "}&amp;{" "}AR.</h1>
        <p className="home-lead">
          Chunky, toy-like React components for shadcn/ui, web apps, games and spatial worlds. Every button, card, gauge and 3D control has a face,
          a wall and a satisfying press, in {MATERIALS.length} materials.
        </p>
        <div className="home-cta">
          <Button asChild size="lg"><Link to="/docs/installation">Get started</Link></Button>
          <Button asChild size="lg" variant="outline"><a href="#install-with-ai">Install with AI</a></Button>
        </div>
        <p className="home-meta"><a href={NPM_URL} rel="noopener">v{VERSION}</a> · Free &amp; MIT · {components.length} components · {ready} · {palettes.length} palettes · <Link to="/docs/icons">{ICON_COUNT} icons</Link> · 3D / VR / AR</p>
        <a className="home-ph" href="https://www.producthunt.com/posts/goozz-ui?embed=true&utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-goozz-ui" target="_blank" rel="noopener noreferrer" aria-label="Goozz UI on Product Hunt">
          <img className="home-ph__light" src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1345855&theme=light" alt="Goozz UI on Product Hunt" width={250} height={54} loading="lazy" />
          <img className="home-ph__dark" src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1345855&theme=dark" alt="" width={250} height={54} loading="lazy" />
        </a>
      </div>
      <HeroVideo />
    </section>
  );
}
