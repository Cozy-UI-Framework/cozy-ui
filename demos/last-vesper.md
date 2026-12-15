# The Last Vesper

Six witnesses, five duels and a bell that steals memories. Choose a fighter in this Gothic paper theatre and reclaim a lost name.

Open Code to copy the example or Inspect to adjust the stage and appearance.

## Source

```tsx
import { useState, useRef, useEffect, useReducer } from "react";
import {
  Button,
  GameShell,
  GameShellStage,
  GameShellHud,
  useGameShell,
  Progress,
  PaperTear,
  usePaperTear,
} from "@/index";
import { useOptionalGoozzSound } from "@/components/ui/sound";
import { duel, souls, type Action, type Fighter } from "../vesper/duel";
import { XScenes, Cutout } from "../vesper/XScenes";
import { score } from "../vesper/score";
import "../vesper/paper.css";
const moves = {
  j: "strike",
  k: "spell",
  l: "guard",
  i: "dash",
  u: "rite",
} as const;
const perks = [
  "Close the gap",
  "Extra damage",
  "Recover 12 HP",
  "Break guard",
  "Slow movement",
  "Drain 32 ink",
];
const words = [
  "The bell took one memory from every house at dusk. Five witnesses know who rang it.",
  "In the infirmary the beds are still warm. A list of names lies beneath each pillow.",
  "Under the chapel floor a child has scratched a date. It is tomorrow.",
  "The fourth rope leads through the wall to a room full of wedding rings.",
  "At the last stair, a hand closes over yours. Someone must hold the bell still.",
];
function Vitals({ u }: { u: Fighter }) {
  return (
    <div className="v-vitals">
      <strong>
        {souls[u.id].name} <small>{u.hp} HP</small>
      </strong>
      <Progress
        value={u.hp}
        max={100}
        aria-label={souls[u.id].name + " health"}
      />
      <Progress
        className="v-ink"
        tone="primary"
        aria-label={souls[u.id].name + " ink"}
        value={u.ink}
        max={100}
      />
    </div>
  );
}
function Battle() {
  const outer = useGameShell().parent;
  const sound = useOptionalGoozzSound(),
    music = useRef<ReturnType<typeof score> | null>(null);
  const [quiet, mute] = useState(false),
    [phase, set] = useState<
      "choose" | "story" | "fight" | "pause" | "end" | "final"
    >("choose");
  const [id, pick] = useState(0),
    [chapter, turn] = useState(0),
    [, paint] = useReducer((n) => n + 1, 0);
  const [game, load] = useState(() => duel(0, 1)),
    held = useRef(new Set<string>());
  const [reduced, reduce] = useState(false);
  const tear = usePaperTear(0.28);
  const [seals, mark] = useState<number[]>([]);
  useEffect(() => {
    try {
      const values: unknown = JSON.parse(
        localStorage.getItem("vesper.endings.v1") || "[]",
      );
      if (Array.isArray(values))
        mark(
          values.filter(
            (n) => Number.isInteger(n) && n >= 0 && n < souls.length,
          ),
        );
    } catch {
      /* Storage is optional. */
    }
  }, []);
  const roster = souls.map((_, i) => i).filter((i) => i !== id),
    enemy = roster[chapter],
    hero = souls[id],
    other = souls[enemy];
  const active = phase === "fight",
    live = active || phase === "pause" || phase === "end",
    muted = sound ? sound.muted : quiet;
  function unlock() {
    if (!muted && window.AudioContext) {
      music.current ??= score();
      music.current.enable(true);
    }
  }
  useEffect(() => {
    const q = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => reduce(q.matches);
    sync();
    q.addEventListener("change", sync);
    return () => {
      q.removeEventListener("change", sync);
      music.current?.close();
      music.current = null;
    };
  }, []);
  useEffect(() => {
    const sync = () =>
      music.current?.enable(!muted && phase !== "pause" && !document.hidden);
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, [muted, phase]);
  useEffect(() => {
    if (outer?.topLayerId && active) set("pause");
  }, [outer?.topLayerId, active]);
  function start() {
    unlock();
    if (!muted) music.current?.play("page");
    if (!reduced) tear.play();
    load(duel(id, enemy, chapter, (k) => music.current?.play(k)));
    set("fight");
  }
  function press(key: string, on: boolean) {
    const keys = held.current;
    if (!on) {
      keys.delete(key);
      if (key === "l") game.a.guard = false;
    } else if (active && !keys.has(key)) {
      keys.add(key);
      const action: Action | undefined = moves[key as keyof typeof moves];
      if (action) game.act(game.a, action, game.direction);
    }
    game.direction = Number(keys.has("d")) - Number(keys.has("a"));
  }
  useEffect(() => {
    if (!active) return;
    let prev = performance.now(),
      raf = 0;
    function loop(now: number) {
      let t = Math.min(0.12, (now - prev) / 1000);
      prev = now;
      while (t > 0) {
        if (held.current.has("l") && !game.a.guard) game.act(game.a, "guard");
        game.tick(Math.min(t, 1 / 90));
        t -= 1 / 90;
      }
      paint();
      if (game.ended) {
        set("end");
        return;
      }
      raf = requestAnimationFrame(loop);
    }
    function down(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === "p") {
        set("pause");
        return;
      }
      if (["a", "d", ...Object.keys(moves)].includes(k)) {
        e.preventDefault();
        press(k, true);
      }
    }
    const up = (e: KeyboardEvent) => press(e.key.toLowerCase(), false);
    const suspend = () => {
      set("pause");
      music.current?.enable(false);
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", suspend);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", suspend);
      held.current.clear();
      game.a.guard = false;
      game.direction = 0;
    };
  }, [active, game]);
  function control(key: string, label: string, cd = 0) {
    return (
      <Button
        type="button"
        key={key}
        className={"v-key v-" + key}
        aria-label={label}
        aria-disabled={cd > 0}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          press(key, true);
        }}
        onLostPointerCapture={() => press(key, false)}
        onClick={(e) => {
          if (!e.detail) {
            press(key, true);
            press(key, false);
          }
        }}
      >
        <kbd>{key.toUpperCase()}</kbd>
        {cd > 0 ? Math.ceil(cd) : label}
      </Button>
    );
  }
  const a = game.a,
    win = game.ended === "win";
  return (
    <>
      <GameShellStage label="The Last Vesper" className="v-stage">
        <XScenes selected={id} game={game} live={live} reduced={reduced} />
        {phase === "choose" && (
          <div className="v-select">
            <div className="v-title">
              <small>THE BOOK OF LOST NAMES</small>
              <h2>The Last Vesper</h2>
            </div>
            <div className="v-roster">
              {souls.map((h, i) => (
                <button
                  type="button"
                  key={h.name}
                  aria-pressed={id === i}
                  onClick={() => {
                    unlock();
                    if (!muted) music.current?.play("pencil");
                    pick(i);
                  }}
                >
                  <Cutout id={i} />
                  <b>
                    {h.name}
                    {seals.includes(i) && (
                      <span aria-label="Ending read"> ◆</span>
                    )}
                  </b>
                </button>
              ))}
            </div>
            <div className="v-trait">
              <b>{hero.role}</b> · {hero.spell} — {perks[id]}
            </div>
            <Button
              className="v-seal"
              onClick={() => {
                unlock();
                if (!muted) music.current?.play("page");
                if (!reduced) tear.play();
                turn(0);
                set("story");
              }}
            >
              Begin story
            </Button>
          </div>
        )}
        {active && (
          <>
            <div className="v-bars">
              <Vitals u={a} />
              <span>{Math.ceil(game.time)}</span>
              <Vitals u={game.b} />
            </div>
            <Button
              className="v-pause"
              aria-label="Pause duel"
              onClick={() => set("pause")}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="currentColor"
                aria-hidden
              >
                <path d="M2 1h3v12H2zm7 0h3v12H9z" />
              </svg>
            </Button>
            {game.cinema > 0 ? (
              <div className="v-rite">{souls[game.caster.id].rite}</div>
            ) : (
              <div className="v-call">
                {game.flash && game.impact === "parry"
                  ? "Perfect parry"
                  : a.combo && a.chain > 1
                    ? a.chain + " hit combo"
                    : game.b.pending
                      ? "Incoming · " + game.b.pending.kind
                      : game.time > 58
                        ? "Duel " + (chapter + 1) + " / 5"
                        : ""}
              </div>
            )}
            <div className="v-controls">
              <div
                className="v-pad"
                aria-label="Move"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  steer(e.currentTarget, e.clientX);
                }}
                onPointerMove={(e) => {
                  if (e.currentTarget.hasPointerCapture(e.pointerId))
                    steer(e.currentTarget, e.clientX);
                }}
                onLostPointerCapture={() => {
                  press("a", false);
                  press("d", false);
                }}
              >
                <span>A</span>
                <i style={{ left: 50 + game.direction * 26 + "%" }} />
                <span>D</span>
              </div>
              <div className="v-buttons">
                {control("i", "Dash", a.dashCD)}
                {control("l", "Guard")}
                {control("k", hero.spell, a.spellCD)}
                {control("j", "Strike")}
                {control("u", a.ink >= 100 ? "Rite" : Math.floor(a.ink) + "%")}
              </div>
            </div>
          </>
        )}
        {phase !== "choose" && !active && (
          <div className="v-veil">
            <article className="v-page" aria-live="polite">
              <svg
                aria-hidden
                width="90"
                height="14"
                viewBox="0 0 90 14"
                fill="var(--red)"
              >
                <path d="M0 7 34 6 38 7 34 8ZM45 0 48 5 54 7 48 9 45 14 42 9 36 7 42 5ZM90 7 56 6 52 7 56 8Z" />
              </svg>
              <small>
                {phase === "final"
                  ? "EPILOGUE"
                  : "CHAPTER " +
                    ["I", "II", "III", "IV", "V"][chapter] +
                    " / V"}
              </small>
              <h2>
                {phase === "story"
                  ? other.role
                  : phase === "pause"
                    ? "Intermission"
                    : phase === "final"
                      ? "The bell falls silent"
                      : win
                        ? "Memory reclaimed"
                        : game.ended === "draw"
                          ? "A draw"
                          : "Your name fades"}
              </h2>
              {phase === "story" ? (
                <>
                  <p>{words[chapter]}</p>
                  <p>
                    <i>
                      {other.name} · “{other.line}”
                    </i>
                  </p>
                </>
              ) : phase === "final" ? (
                <p>{hero.ending}</p>
              ) : phase === "pause" ? (
                <p>
                  {hero.spell} · {perks[id]}. Fill ink for {hero.rite}.
                </p>
              ) : (
                <p>
                  {win
                    ? "One more name appears in the book."
                    : "Watch for the wind-up. Guard just before impact to parry."}
                </p>
              )}
              {(phase === "pause" || phase === "story") && (
                <aside>
                  A / D Move · I Dash · J Strike · K Spell · L Hold guard · U
                  Rite at 100% · P Pause
                </aside>
              )}
              <footer>
                <Button
                  onClick={() => {
                    turn(0);
                    set("choose");
                  }}
                >
                  Choose fighter
                </Button>
                {phase !== "final" && (
                  <Button
                    className="v-seal"
                    onClick={() => {
                      if (phase === "pause") set("fight");
                      else if (phase === "end" && win) {
                        if (chapter === 4) {
                          const earned = Array.from(new Set([...seals, id]));
                          mark(earned);
                          try {
                            localStorage.setItem(
                              "vesper.endings.v1",
                              JSON.stringify(earned),
                            );
                          } catch {
                            /* Keep this session's seals. */
                          }
                          set("final");
                        } else {
                          turn(chapter + 1);
                          set("story");
                        }
                      } else start();
                    }}
                  >
                    {phase === "pause"
                      ? "Resume"
                      : phase === "story"
                        ? "Enter duel"
                        : win
                          ? "Continue"
                          : "Retry"}
                  </Button>
                )}
              </footer>
            </article>
          </div>
        )}
        {tear.playing && !reduced && (
          <PaperTear
            aria-hidden
            className="v-turn"
            from={<div className="v-sheet" />}
            to={null}
            progress={tear.progress}
          />
        )}
      </GameShellStage>
      {!active && (
        <GameShellHud position="top-right">
          <Button
            className="v-audio"
            onClick={() => {
              if (sound) sound.setMuted(!muted);
              else mute(!muted);
              if (muted && !music.current && window.AudioContext) {
                music.current = score();
                music.current.enable(true);
              }
            }}
          >
            {muted ? "Sound off" : "Sound on"}
          </Button>
        </GameShellHud>
      )}
    </>
  );
  function steer(el: HTMLElement, x: number) {
    const r = el.getBoundingClientRect(),
      dx = (x - r.left) / r.width - 0.5;
    press("a", dx < -0.08);
    press("d", dx > 0.08);
  }
}
export default function LastVesper() {
  return (
    <GameShell
      className="vesper"
      data-material="paper"
      data-palette="village"
      layout="fill"
    >
      <Battle />
    </GameShell>
  );
}
```

Docs: https://www.goozz.io/demos/last-vesper/
