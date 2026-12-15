import { useLandscapePhone } from "../../docs/game-phone";
import { requestLandscape } from "../orientation";
import { nextSteady, type Steady } from "../steady-height";
import { Suspense, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { GameShell, GameShellMenu, GameShellMenuItem, GameShellStage, useGameShell } from "@/components/ui/game-shell";
import { GoozzSoundProvider } from "@/components/ui/sound";
import { ArrowLeft, CircleQuestionMark, Play, Trophy, Volume2, VolumeX } from "@goozz-ui/icons";
import type { CSSProperties, ReactNode } from "react";
import { gameComponent } from "../data/source";
import { playerFullscreen } from "../fullscreen";
import { PlayLink } from "../router";
import { useProgress } from "../progress";
import { useStore } from "../store";
import { NotFound } from "./NotFound";

const useFullscreen = () => useSyncExternalStore(playerFullscreen.subscribe, playerFullscreen.get, () => "off" as const);

/** In the CSS fullscreen mode, a height that ignores Safari's bars coming and going (see ../steady-height.ts). */
function useSteadyHeight(on: boolean) {
  const [steady, setSteady] = useState<Steady | null>(null);
  useEffect(() => {
    if (!on) { setSteady(null); return; }
    const measure = () => setSteady((prev) => nextSteady(prev, window.innerWidth, window.innerHeight));
    measure();
    // A turning phone reports its new size a moment after the event: read it again once it settles.
    let t = 0;
    const onResize = () => { measure(); window.clearTimeout(t); t = window.setTimeout(measure, 300); };
    window.addEventListener("resize", onResize);
    return () => { window.removeEventListener("resize", onResize); window.clearTimeout(t); };
  }, [on]);
  return steady?.height;
}

/** iPhone Safari has no fullscreen for a page: only a site opened from the Home Screen fills the screen. */
function useNoNativeFullscreen() {
  const [none, setNone] = useState(false);
  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches || (navigator as { standalone?: boolean }).standalone === true;
    setNone(!standalone && typeof document.documentElement.requestFullscreen !== "function");
  }, []);
  return none;
}

function FullscreenIcon({ exit }: { exit: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={exit ? "M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" : "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"} />
    </svg>
  );
}

/**
 * The in-store player (/play/<id>/play): a game or app of the store inside a Goozz GameShell, with a top bar (Back, title, sound,
 * fullscreen, the collection chip) and the game filling the rest. The game is the docs example itself, loaded when the visitor
 * starts it. Pressing Play on a tile enters fullscreen from that click (see ../fullscreen.ts) and the game starts at once; a direct
 * visit shows a Start button, because a browser only grants fullscreen to a press.
 */
/**
 * The bar over the game. Wide screens keep every control in it (Back, title, sound, fullscreen, the collection chip); a
 * phone keeps only the title and one "⋯" menu holding the same controls, so the screen is about the game. The game's
 * own menu entries (Shop, Restart…) join that menu through GameShellMenu's merging.
 */
function PlayerBar({ title, desktop, menu, active }: { active: boolean; title: string; desktop: ReactNode; menu: ReactNode }) {
  const { isMobile } = useGameShell();

  const hide = active && !isMobile;

  return (
    <div data-running={active || undefined}
      className="pl-player__bar" data-compact={isMobile || undefined} role="toolbar" aria-label={`${title}: controls`}>
      {isMobile ? (
        <>
          <h1 className="pl-player__title">{title}</h1>
          {menu}
        </>
      ) : <>
        {desktop}
        {hide && <button type="button" className="pl-player__handle" aria-label="Show player controls" onClick={(e) => e.currentTarget.parentElement?.querySelector("a")?.focus()}>•••</button>}
      </>}
    </div>
  );
}

export function PlayerPage({ id }: { id: string }) {
  const { items } = useStore();
  const item = items.find((i) => i.id === id);
  const progress = useProgress();
  const fs = useFullscreen();
  const [started, setStarted] = useState(false);
  const [muted, setMuted] = useState(false);
  const landscape = useLandscapePhone();
  const steadyHeight = useSteadyHeight(fs === "css");
  const noNativeFullscreen = useNoNativeFullscreen();
  const game = item?.category === "games";
  const [portraitAllowed, setPortraitAllowed] = useState(false);
  useEffect(() => {
    if (!game || !started || fs === "off" || !window.matchMedia("(pointer: coarse) and (max-width: 540px), (pointer: coarse) and (max-height: 540px)").matches) return;
    if (screen.orientation && "lock" in screen.orientation) return requestLandscape(screen.orientation);
  }, [game, started, fs]);
  // After the first rotation, never cover a running round if the phone turns back.
  useEffect(() => { if (started && landscape) setPortraitAllowed(true); }, [started, landscape]);
  const gameRef = useRef<HTMLDivElement>(null);
  const Game = useMemo(() => (item?.game ? gameComponent(item.game.example) : null), [item?.game]);
  const open = progress.open;
  const [reward, setReward] = useState("");
  useEffect(() => {
    if (!reward) return;
    const t = window.setTimeout(() => setReward(""), 2400);
    return () => window.clearTimeout(t);
  }, [reward]);

  // Arriving from the Play button: its click already asked for fullscreen, so start the game now.
  useEffect(() => { if (playerFullscreen.consumeIntent()) setStarted(true); }, []);
  // Leaving the player leaves fullscreen.
  useEffect(() => () => { void playerFullscreen.exit(); }, []);
  // Starting counts the game toward the collection, and moves focus into it.
  useEffect(() => {
    if (!started || !item) return;
    open(item.id, setReward);
    const t = window.requestAnimationFrame(() => gameRef.current?.focus({ preventScroll: true }));
    return () => window.cancelAnimationFrame(t);
  }, [started, item?.id, open]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!item || !Game) return <NotFound />;
  const on = fs !== "off";
  const start = () => { void playerFullscreen.enter(); setStarted(true); };
  return (
    <div className="pl-player" data-material={id === "last-vesper" ? "paper" : undefined} data-game={game ? id : undefined} data-wide-phone={landscape || undefined} data-fullscreen={on || undefined} data-mode={fs} style={steadyHeight ? { "--pl-steady-h": `${steadyHeight}px` } as CSSProperties : undefined}>
      <GoozzSoundProvider muted={muted} onMutedChange={setMuted} defaultVolume={0.65}>
        <GameShell layout="container" mobileBreakpoint={landscape ? 1025 : undefined} className="pl-player__shell">
          <PlayerBar active={started}
            title={item.title}
            desktop={
              <>
                <Button asChild variant="outline" size="sm">
                  <PlayLink to={`/${item.id}`}><ArrowLeft size={18} tint={false} aria-hidden />Back<span className="gz-sr-only"> to {item.title}</span></PlayLink>
                </Button>
                <h1 className="pl-player__title">{item.title}</h1>
                <div className="pl-player__tools">
                  <Button variant="outline" size="icon-sm" aria-pressed={!muted} aria-label={muted ? "Sound is off. Turn sound on" : "Sound is on. Turn sound off"} onClick={() => setMuted((m) => !m)}>
                    {muted ? <VolumeX size={20} tint={false} aria-hidden /> : <Volume2 size={20} tint={false} aria-hidden />}
                  </Button>
                  <Button variant="outline" size="icon-sm" aria-pressed={on} aria-label={on ? "Exit fullscreen" : "Enter fullscreen"} title={on ? "Exit fullscreen" : "Fullscreen"} onClick={() => void playerFullscreen.toggle()}>
                    <FullscreenIcon exit={on} />
                  </Button>
                  <PlayLink to="/collection" className="gz-card gz-card--interactive pl-chip pl-player__chip">
                    <Trophy size={20} aria-hidden />
                    <span className="pl-chip__text"><strong>{progress.state.collected.length}/{progress.total}</strong><span className="gz-sr-only"> collected. Rank {progress.rank}. Open your collection</span></span>
                    <Progress value={progress.state.collected.length} max={progress.total} size="sm" tone={progress.complete ? "success" : "reward"} aria-hidden className="pl-chip__bar" />
                  </PlayLink>
                </div>
              </>
            }
            menu={
              <GameShellMenu title={`${item.title} menu`}>
                <GameShellMenuItem asChild icon={<ArrowLeft size={20} tint={false} />}>
                  <PlayLink to={`/${item.id}`}>Back to {item.title}</PlayLink>
                </GameShellMenuItem>
                <GameShellMenuItem icon={muted ? <VolumeX size={20} tint={false} /> : <Volume2 size={20} tint={false} />} pressed={!muted} detail={muted ? "Off" : "On"} aria-label={muted ? "Sound is off. Turn sound on" : "Sound is on. Turn sound off"} onClick={() => setMuted((m) => !m)}>
                  Sound
                </GameShellMenuItem>
                <GameShellMenuItem icon={<FullscreenIcon exit={on} />} pressed={on} detail={noNativeFullscreen ? "Safari keeps its bars" : undefined} aria-label={on ? "Exit fullscreen" : "Enter fullscreen"} onClick={() => void playerFullscreen.toggle()}>
                  {on ? "Exit fullscreen" : "Fullscreen"}
                </GameShellMenuItem>
                <GameShellMenuItem asChild icon={<Trophy size={20} />} detail={`${progress.state.collected.length}/${progress.total}`}>
                  <PlayLink to="/collection">Collection<span className="gz-sr-only">: {progress.state.collected.length} of {progress.total} collected. Rank {progress.rank}. Open your collection</span></PlayLink>
                </GameShellMenuItem>
                <GameShellMenuItem asChild icon={<CircleQuestionMark size={20} tint={false} />}>
                  <PlayLink to="/how-to">How to play</PlayLink>
                </GameShellMenuItem>
              </GameShellMenu>
            }
          />
          {reward && <div role="status" className="pl-player__reward"><Trophy size={18} aria-hidden />{reward}</div>}
          <GameShellStage label={`${item.title}, playing area`} className="pl-player__stage">
            {game && started && !portraitAllowed && (
              <div className="pl-rotate">
                <Card className="pl-player__card">
                  <h2 className="pl-h2">Turn your phone sideways</h2>
                  <p className="pl-muted">Rotate to landscape for a wider view and room for the controls.</p>
                  <Button variant="outline" onClick={() => setPortraitAllowed(true)}>Play in portrait</Button>
                </Card>
              </div>
            )}
            {started ? (
              <div ref={gameRef} tabIndex={-1} className="pl-player__game" data-flush={item.game?.flush || undefined}>
                <div className={item.game?.flush ? "doc-stage doc-stage--flush" : "doc-stage"}>
                  <Suspense fallback={<div className="pl-player__loading" role="status">Loading {item.title}</div>}><Game /></Suspense>
                </div>
              </div>
            ) : (
              <div className="pl-player__start">
                <Card className="pl-player__card">
                  <p className="pl-eyebrow">Ready to play</p>
                  <h2 className="pl-h2">{item.title}</h2>
                  <p className="pl-muted">{item.pitch}</p>
                  <Button variant="reward" size="lg" autoFocus onClick={start}><Play size={20} tint={false} aria-hidden />Start<span className="gz-sr-only">: {item.title}, in fullscreen</span></Button>
                  {noNativeFullscreen ? (
                    <p className="pl-muted pl-player__home-hint">Safari on iPhone keeps its bars. For the whole screen, tap Share, then Add to Home Screen, and play from there.</p>
                  ) : (
                    <p className="pl-muted pl-player__hint">Starts in fullscreen. Press Esc to leave it; move to the top edge to show controls.</p>
                  )}
                </Card>
              </div>
            )}
          </GameShellStage>
        </GameShell>
      </GoozzSoundProvider>
    </div>
  );
}
