import { Fx } from "./Fx";
import { ParallaxScene, ParallaxLayer, Button, Progress, Badge } from "@/index";
import { useState } from "react";
export const asset = (s: string) => "/play/assets/duck-siege/" + s;
export const machine = (i: number) => asset("m" + i + ".webp");
import { machines, type Game } from "./game";
import { at, pads, radius, road, type Point } from "./path";
import { memo, useRef } from "react";
const pos = ({ x, y }: Point) => ({ left: x / 10 + "%", top: y / 6 + "%" });
const Track = memo(function Track() {
  return (
    <svg viewBox="0 0 1000 600" preserveAspectRatio="none" className="shots">
      <defs>
        <pattern id="sand" width="54" height="43" patternUnits="userSpaceOnUse">
          <rect width="54" height="43" fill="#f6c778" />
          <ellipse cx="23" cy="32" rx="3" ry="1.5" fill="#d49b56" />
          <ellipse cx="28" cy="34" rx="1.8" ry="1" fill="#ffe8af" />
          <path d="M0 10l10 -2 6 2 -9 1Z" fill="#efb765" />
        </pattern>
      </defs>
      {["#88a43c", "#b8893c", "#ffe199", "url(#sand)"].map((stroke, i) => (
        <polyline
          key={i}
          points={road}
          fill="none"
          stroke={stroke}
          strokeWidth={[68, 60, 56, 48][i]}
        />
      ))}
      {[167, 420, 695, 947, 1190].map((d) => {
        const p = at(d),
          q = at(d + 4);
        return (
          <path
            key={d}
            transform={
              "translate(" +
              p.x +
              " " +
              p.y +
              ") rotate(" +
              (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI +
              ")"
            }
            d="M-6 -8L3 0L-6 8M3 -8L12 0L3 8"
            fill="none"
            stroke="#fff1ba"
            strokeWidth="4"
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
});
export function Board({
  g,
  choose,
  motion,
  choice,
  selected,
}: {
  g: Game;
  choose: (i: number) => void;
  motion: boolean;
  choice: number;
  selected: number;
}) {
  const [hover, focus] = useState(-1),
    [zoom, scale] = useState(1),
    [pan, move] = useState({ x: 500, y: 500 });
  const drag = useRef<number | null>(null);
  const boss = g.mobs.find((m) => m.boss);
  const follow = motion && boss && zoom === 1;
  const z = follow ? 1.12 : zoom;
  const clamp = (n: number) => Math.max(500 / z, Math.min(1000 - 500 / z, n));
  const camera = {
    x:
      clamp(follow ? 500 + (boss.x - 500) * 0.11 : pan.x) +
      (motion && g.shake > 0 ? Math.sin(g.time * 100) * 5 : 0),
    y: clamp(follow ? 500 + (boss.y - 300) * 0.15 : pan.y),
    z,
  };
  const i = selected >= 0 ? selected : hover;
  const range = radius[g.towers.find((t) => t.i === i)?.k ?? choice];
  const dots =
    g.phase === "build"
      ? [77, 141, 205].map((s, j) => ({
          s,
          id: j,
          k: j % 2,
          boss: 0,
          ...at(s),
          hp: 1,
          max: 1,
          hit: 0,
          slow: 0,
          stop: 0,
        }))
      : g.mobs;
  const change = (n: number) => {
    scale(Math.max(1, Math.min(1.65, n)));
    if (n <= 1) move({ x: 500, y: 500 });
  };
  return (
    <>
      <ParallaxScene
        className="world"
        camera={camera}
        onWheel={(e) => change(zoom - Math.sign(e.deltaY) * 0.1)}
        onPointerDown={(e) => {
          if (zoom > 1 && !(e.target as Element).closest("button")) {
            drag.current = e.pointerId;
            e.currentTarget.setPointerCapture(e.pointerId);
          }
        }}
        onLostPointerCapture={() => (drag.current = null)}
        onPointerMove={(e) => {
          if (drag.current === e.pointerId)
            move((p) => ({
              x: clamp(p.x - (e.movementX * 1000) / window.innerWidth / z),
              y: clamp(p.y - (e.movementY * 1000) / window.innerHeight / z),
            }));
        }}
      >
        <ParallaxLayer depth={0.4}>
          <img className="valley" alt="" src={asset("grove.png")} />
          <div
            className="weather"
            style={{
              background: [
                "#13205e75",
                "transparent",
                "transparent",
                "#ff6a183b",
              ][g.wave % 4],
            }}
          />
        </ParallaxLayer>
        <ParallaxLayer depth={1}>
          <Track />
          <img className="gate" src={asset("jade.png")} alt="Lotus Gate" />
          <img className="duck" src={asset("guard.png")} alt="" />
          {i >= 0 && range > 0 && (
            <svg
              className="shots"
              viewBox="0 0 1000 600"
              preserveAspectRatio="none"
            >
              <circle
                cx={pads[i].x}
                cy={pads[i].y}
                r={range}
                fill="#fffad944"
                stroke="#fffcd9"
                strokeDasharray="8 5"
                strokeWidth="3"
              />
            </svg>
          )}
          {pads.map((p, j) => {
            const a = g.towers.find((t) => t.i === j);
            return (
              <Button
                key={j}
                variant="outline"
                aria-label={"Bend " + (j + 1)}
                className={
                  "pad " + (a ? "built " : "") + (a && a.hit > 0 ? "hit" : "")
                }
                style={pos(p)}
                onMouseEnter={() => focus(j)}
                onFocus={() => focus(j)}
                onBlur={() => focus(-1)}
                onMouseLeave={() => focus(-1)}
                onClick={() => choose(j)}
                disabled={!a && g.gold < machines[choice][2]}
              >
                {a ? (
                  <>
                    <img src={machine(a.k)} alt="" />
                    {a.level > 1 && (
                      <Badge className="lv" variant="reward">
                        {a.level}
                      </Badge>
                    )}
                    {a.hp < 120 * a.level && (
                      <Progress
                        className="life"
                        value={a.hp / (1.2 * a.level)}
                      />
                    )}
                  </>
                ) : (
                  <span>+</span>
                )}
              </Button>
            );
          })}
          <Fx g={g} ground />
          {dots.map((m) => {
            const q = at(m.s + 10),
              theta = Math.atan2(m.y - q.y, m.x - q.x);
            return (
              <div
                key={m.id}
                className={
                  "mob " + (m.boss ? "king " : "") + (m.hit > 0 ? "hit" : "")
                }
                style={{
                  ...pos(m),
                  filter:
                    m.stop > 0
                      ? "sepia(1)"
                      : m.slow > 0
                        ? "hue-rotate(85deg)"
                        : undefined,
                }}
              >
                <img
                  alt=""
                  style={{ transform: "rotate(" + theta * 0.26 + "rad)" }}
                  src={asset(
                    "e" + (4 * m.k + (Math.floor(m.s / 11) % 4)) + ".webp",
                  )}
                />
                {m.hp < m.max && (
                  <Progress className="life" value={(100 * m.hp) / m.max} />
                )}
              </div>
            );
          })}
          <Fx g={g} />
        </ParallaxLayer>
        <ParallaxLayer depth={1.22}>
          <img className="lotus" alt="" src={asset("grove.png")} />
          {g.wave % 4 === 0 && motion && <div className="rain" />}
        </ParallaxLayer>
      </ParallaxScene>
      <div className="zoom">
        <Button
          variant="outline"
          aria-label="Zoom in"
          onClick={() => change(zoom + 0.2)}
        >
          +
        </Button>
        <Button
          variant="outline"
          aria-label="Reset camera"
          onClick={() => change(1)}
        >
          1×
        </Button>
        <Button
          variant="outline"
          aria-label="Zoom out"
          onClick={() => change(zoom - 0.2)}
        >
          −
        </Button>
      </div>
    </>
  );
}
