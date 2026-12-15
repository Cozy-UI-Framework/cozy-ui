import { ParallaxScene, ParallaxLayer } from "@/index";
import { souls, type Duel, type Fighter } from "./duel";
export function Cutout({ id, pose = 0 }: { id: number; pose?: number }) {
  return (
    <span
      className="v-cut"
      style={{ backgroundPosition: pose * 50 + "% " + id * 20 + "%" }}
    />
  );
}
function Player({ u, right }: { u: Fighter; right: boolean }) {
  const pose = u.guard || u.stun || u.pending ? 2 : u.swing || u.dash ? 1 : 0;
  return (
    <div
      className="v-unit"
      data-state={
        !u.hp
          ? "fallen"
          : u.stun
            ? "hurt"
            : u.guard
              ? "ward"
              : u.dash
                ? "rush"
                : u.pending
                  ? "wind"
                  : ""
      }
      style={{
        left: u.x / 10 + "%",
        transform: "translateX(-50%) scaleX(" + (right ? -1 : 1) + ")",
      }}
    >
      <div style={{ translate: "0 " + -Math.abs(Math.sin(u.step)) * 2 + "%" }}>
        <Cutout id={u.id} pose={pose} />
      </div>
    </div>
  );
}
export function XScenes({
  game: g,
  live,
  selected,
  reduced,
}: {
  game: Duel;
  live: boolean;
  selected: number;
  reduced: boolean;
}) {
  const { a, b } = g,
    hit = g.impact === "hit" || g.impact === "parry" || g.impact === "block";
  const { x, z } = g.camera;
  const cam = live
    ? {
        x: x + (hit && g.flash > 0.19 ? Math.sin(g.flash * 138) * 5 : 0),
        // Anchor the floor at 76% of stage height through the zoom.
        y: 500 + 260 * (1 - 1 / z),
        z,
      }
    : { x: 450 + 20 * selected, y: 500, z: 1.04 };
  return (
    <ParallaxScene
      className="v-scene"
      data-idle={!live || undefined}
      camera={reduced ? { x: 500, y: 500, z: 1 } : cam}
      tilt={0}
      aria-hidden
    >
      <ParallaxLayer depth={0.12}>
        <div className="v-vale" />
      </ParallaxLayer>
      <ParallaxLayer depth={0.32}>
        <div className="v-fog" />
      </ParallaxLayer>
      <ParallaxLayer depth={0.52}>
        <svg viewBox="0 0 1000 500" preserveAspectRatio="none">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <path
              key={i}
              transform={
                "translate(" +
                (610 + i * 21) +
                " " +
                (150 + Math.sin(i) * 14) +
                ")"
              }
              d="M-12 -5 Q-3 -4 0 0 Q4 -6 12 -4 Q5 -3 0 4Z"
              fill="#34292a"
            />
          ))}
        </svg>
      </ParallaxLayer>
      <ParallaxLayer depth={0.78}>
        <div className="v-wings" />
      </ParallaxLayer>
      <ParallaxLayer depth={1}>
        <div className="v-floor" />
        {live && (
          <>
            <Player u={a} right={false} />
            <Player u={b} right />
            {g.flash > 0 && hit && (
              <div
                className="v-burst"
                style={{
                  left: g.target.x / 10 + "%",
                  opacity: Math.min(1, g.flash * 8),
                  scale: 1.65 - g.flash * 4,
                  color: g.impact === "hit" ? "#9f2016" : "#ffe9a4",
                }}
              />
            )}
            {[a, b].map(
              (u, i) =>
                u.swing > 0 && (
                  <div
                    key={i}
                    className="v-slash"
                    style={{
                      left: u.x / 10 + "%",
                      width:
                        (u.cool > 0.3 ? Math.abs(b.x - a.x) / 10 : 14) + "%",
                      transform: i
                        ? "translateX(-100%) rotate(12deg)"
                        : "rotate(-12deg)",
                      opacity: u.swing * 5,
                      borderColor: souls[u.id].color,
                    }}
                  />
                ),
            )}
          </>
        )}
      </ParallaxLayer>
      <ParallaxLayer depth={1.45}>
        <div className="v-lip" />
        <div className="v-ash">
          {Array.from({ length: 23 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 47) % 100) + "%",
                animationDelay: -i * 0.67 + "s",
              }}
            />
          ))}
        </div>
      </ParallaxLayer>
    </ParallaxScene>
  );
}
