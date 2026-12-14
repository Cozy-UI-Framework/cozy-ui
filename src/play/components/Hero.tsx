import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tags } from "./Tags";
import { SHELVES, type PlayItem } from "../data/inventory";
import { heroArt, SIZES } from "../art";
import { PlayLink } from "../router";
import { Cover } from "./Cover";
import { LaunchVideo, isYouTubeFilm } from "./LaunchVideo";
import { PlayButton } from "./PlayButton";
import { ChevronLeft, ChevronRight, Pause, Play } from "./icons";

const ROTATE_MS = 7000;

/**
 * The featured carousel. The launch film is the first slide; a film that lives on YouTube (the launch film, the Aegon film) shows a click-to-load
 * poster, and YouTube is not contacted before the press. The other slides are games and apps. It rotates by itself only when the visitor has not asked for reduced motion, and stops while the pointer
 * or focus is inside, while a film plays, or after the visitor presses Pause. Previous and Next name the slide they go to.
 * Every slide is in the HTML (hidden ones are `hidden`), so a reader without JavaScript or an agent sees all of them.
 */
export function Hero({ slides }: { slides: PlayItem[] }) {
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState<"next" | "prev">("next");
  const [reduced, setReduced] = useState(true);   // assume reduced until measured: nothing moves before we know
  const [paused, setPaused] = useState(false);
  const [inside, setInside] = useState(false);
  const [playing, setPlaying] = useState(false);
  const id = useId();
  const root = useRef<HTMLElement>(null);
  const n = slides.length;
  const go = (i: number, d?: "next" | "prev") => { setDir(d ?? (i < index ? "prev" : "next")); setIndex(((i % n) + n) % n); };

  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(q.matches);
    on();
    q.addEventListener("change", on);
    return () => q.removeEventListener("change", on);
  }, []);
  const rotating = !reduced && !paused && !inside && !playing;
  useEffect(() => {
    if (!rotating) return;
    const t = window.setInterval(() => { setDir("next"); setIndex((i) => (i + 1) % n); }, ROTATE_MS);
    return () => window.clearInterval(t);
  }, [rotating, n]);

  const prev = slides[(index - 1 + n) % n], next = slides[(index + 1) % n];
  return (
    <section
      ref={root} className="pl-hero" aria-roledescription="carousel" aria-label="Featured"
      data-dir={dir} data-rotating={rotating || undefined} style={{ "--pl-rotate-ms": `${ROTATE_MS}ms` } as CSSProperties}
      onMouseEnter={() => setInside(true)} onMouseLeave={() => setInside(false)}
      onFocus={() => setInside(true)} onBlur={(e) => { if (!root.current?.contains(e.relatedTarget as Node | null)) setInside(false); }}
    >
      <div className="pl-hero__stage" aria-live={rotating ? "off" : "polite"} id={`${id}-stage`}>
        {slides.map((item, i) => {
          const shelf = SHELVES.find((s) => s.id === item.category)!;
          const art = heroArt(item.id);
          const video = isYouTubeFilm(item.id);
          return (
            <div key={item.id} className="pl-slide" role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${n}: ${item.title}`} hidden={i !== index} data-tone={item.art.tone}>
              <div className="pl-slide__bg" aria-hidden>
                {art ? <img src={art.src} srcSet={art.srcSet} sizes={SIZES.hero} alt="" width={1920} height={620} loading={i === 0 ? "eager" : "lazy"} decoding="async" /> : <span className="pl-slide__scene" />}
              </div>
              <Card className="pl-slide__copy">
                <p className="pl-eyebrow">{video ? "Featured film" : `Featured · ${shelf.short}`}</p>
                <h2 className="pl-slide__title">{item.title}</h2>
                <p className="pl-slide__pitch">{item.pitch}</p>
                <Tags tags={item.tags} max={4} label={`Tags of ${item.title}`} />
                <div className="pl-slide__actions">
                  {video ? <Button asChild variant="reward" size="lg"><PlayLink to={`/${item.id}`}><Play size={20} tint={false} aria-hidden />Details<span className="gz-sr-only">: {item.title}</span></PlayLink></Button> : <PlayButton item={item} size="lg" />}
                  {!video && <Button asChild variant="outline" size="lg"><PlayLink to={`/${item.id}`}>Details<span className="gz-sr-only">: {item.title}</span></PlayLink></Button>}
                </div>
              </Card>
              <div className="pl-slide__media">
                {video ? <LaunchVideoSlot id={item.id as "launch-film"} onPlay={() => setPlaying(true)} /> : <Cover item={item} size="slide" eager={i === 0} />}
              </div>
            </div>
          );
        })}
      </div>
      <div className="pl-hero__controls">
        <Button variant="secondary" size="icon" onClick={() => go(index - 1, "prev")} aria-label={`Previous: ${prev.title}`}><ChevronLeft size={20} tint={false} aria-hidden /></Button>
        <ol className="pl-hero__dots" aria-label="Choose a featured item">
          {slides.map((item, i) => (
            <li key={item.id}>
              <button type="button" className="pl-dot" aria-current={i === index ? "true" : undefined} onClick={() => go(i)}>
                <span className="gz-sr-only">{item.title}</span><span className="pl-dot__label" aria-hidden>{item.title}</span>
              </button>
            </li>
          ))}
        </ol>
        {!reduced && (
          <Button variant="outline" size="icon" onClick={() => setPaused((p) => !p)} aria-pressed={paused} aria-label={paused ? "Resume the carousel" : "Pause the carousel"}>
            {paused ? <Play size={18} tint={false} aria-hidden /> : <Pause size={18} tint={false} aria-hidden />}
          </Button>
        )}
        <Button variant="secondary" size="icon" onClick={() => go(index + 1, "next")} aria-label={`Next: ${next.title}`}><ChevronRight size={20} tint={false} aria-hidden /></Button>
      </div>
    </section>
  );
}

/** The film poster inside the hero; its press also stops the carousel for good. */
function LaunchVideoSlot({ id, onPlay }: { id: "launch-film" | "aegon-film"; onPlay: () => void }) {
  return <div onClickCapture={onPlay}><LaunchVideo id={id} size="slide" /></div>;
}
