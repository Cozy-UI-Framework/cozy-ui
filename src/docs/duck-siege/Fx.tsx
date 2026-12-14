import { useLayoutEffect, useRef } from "react";
import type { Game } from "./game";
import { pads, radius } from "./path";
const colors = [
  "#ffb546",
  "#b6ff70",
  "#52ebff",
  "#bb89ff",
  "#ffac13",
  "#ff6e39",
  "#5fffa6",
  "#ffe26b",
];
const tau = 2 * Math.PI;
export function Fx({ g, ground = false }: { g: Game; ground?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current!.getContext("2d")!;
    c.setTransform(1.5, 0, 0, 1.5, 0, 0);
    c.clearRect(0, 0, 1000, 600);
    c.lineCap = "round";
    c.lineJoin = "round";
    function oval(
      x: number,
      y: number,
      r: number,
      h: number,
      color: string,
      stroke = 0,
    ) {
      c.beginPath();
      c.ellipse(x, y, r, h, 0, 0, tau);
      if (stroke) {
        c.lineWidth = stroke;
        c.strokeStyle = color;
        c.stroke();
      } else {
        c.fillStyle = color;
        c.fill();
      }
    }
    function star(x: number, y: number, r: number, color: string) {
      c.fillStyle = color;
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * tau) / 8,
          s = i % 2 ? r * 0.28 : r;
        c.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s);
      }
      c.closePath();
      c.fill();
    }
    function halo(x: number, y: number, r: number, color: string) {
      const f = c.createRadialGradient(x, y, 0, x, y, r);
      f.addColorStop(0, "#fffde9");
      f.addColorStop(0.3, color + "cc");
      f.addColorStop(1, color + "00");
      c.fillStyle = f;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (const m of g.mobs) {
      if (m.stop <= 0 && m.slow <= 0) continue;
      c.save();
      c.translate(m.x, m.y + 15);
      if (ground) {
        if (m.stop > 0) {
          for (let j = 0; j < 8; j++) {
            const a = (j * tau) / 8;
            oval(Math.cos(a) * 17, Math.sin(a) * 6, 12, 6, "#be6309");
            oval(Math.cos(a) * 17, Math.sin(a) * 6 - 2, 11, 5, "#ffb617");
          }
          oval(0, -1, 21, 9, "#ffca36");
        } else oval(0, 0, 26, 10, "#86e8ffbc");
      } else if (m.stop > 0) {
        for (let i = -2; i <= 2; i++) {
          const h = 6 + 4 * Math.cos(g.time * 6 + i);
          oval(i * 9, -h, 4, h, "#ffbc1c");
          oval(i * 9 - 1, -h * 1.5, 1.4, 2, "#fff6a2");
        }
      } else {
        for (let j = 0; j < 6; j++) {
          const a = g.time * 2 + (j * tau) / 6;
          star(Math.cos(a) * 23, Math.sin(a) * 9 - 9, 5, "#edffff");
        }
      }
      c.restore();
    }
    if (ground) return;
    for (const a of g.towers) {
      const p = pads[a.i];
      if (g.boost > 0) {
        halo(p.x, p.y - 23, 19, "#ffba28");
        star(p.x, p.y - 28, 7, "white");
      }
    }
    for (const shot of g.shots) {
      const { from, to, k } = shot;
      for (let j = 7; j >= 0; j--) {
        const t = Math.max(0, shot.age / shot.duration - j * 0.04);
        const x = from.x + (to.x - from.x) * t,
          y = from.y + (to.y - from.y) * t - 108 * t * (1 - t);
        if (!j) {
          halo(x, y, 20, colors[k]);
          oval(x, y, 6, 7, k === 4 ? "#f49806" : "#a15124");
          oval(x - 2, y - 2, 2, 2, "#fff5aa");
        } else oval(x, y, 5 - j * 0.55, 5 - j * 0.55, colors[k] + "aa");
      }
    }
    for (const { from, to, k, t, amount } of g.effects) {
      const color = colors[k],
        p = Math.max(0, 1 - t / 0.48),
        q = 1 - (1 - p) ** 3;
      c.save();
      c.globalAlpha = Math.min(1, t * 3);
      if (k === 3 && p < 0.68) {
        const dx = to.x - from.x,
          dy = to.y - from.y;
        c.beginPath();
        c.moveTo(from.x, from.y);
        for (let i = 1; i <= 12; i++) {
          const off =
            i === 12
              ? 0
              : Math.sin(i * 71 + Math.floor(p * 12) * 9 + to.x) * 10;
          c.lineTo(
            from.x + (dx * i) / 12 + off,
            from.y + (dy * i) / 12 + off * 0.75,
          );
        }
        for (const [w, col] of [
          [15, "#9a4fff55"],
          [7, "#a069ff"],
          [2.6, "#fffaff"],
        ] as const) {
          c.strokeStyle = col;
          c.lineWidth = w;
          c.stroke();
        }
      }
      if (k === 6) {
        c.setLineDash([3, 9]);
        c.lineDashOffset = -p * 55;
        c.strokeStyle = color;
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(from.x, from.y);
        c.lineTo(to.x, to.y);
        c.stroke();
        c.setLineDash([]);
      }
      c.translate(to.x, to.y);
      if (k === 1 || k === 2) {
        const r = radius[k] * q;
        oval(0, 0, r, r, color + "19");
        oval(0, 0, r, r, color + "aa", 3);
        for (let j = 0; j < (k === 1 ? 3 : 12); j++) {
          c.save();
          c.rotate((j * tau) / (k === 1 ? 3 : 12) + p * (k === 1 ? 5 : 0.3));
          if (k === 1) {
            c.beginPath();
            c.arc(0, 0, r, 0.2, 1.45);
            c.arc(0, 0, r * 0.86, 1.45, 0.2, true);
            c.closePath();
            c.fillStyle = "#e7ffbb";
            c.fill();
            star(Math.cos(1.45) * r, Math.sin(1.45) * r, 9, "#fff");
          } else {
            c.translate(0, -r);
            c.fillStyle = "#c0faff";
            c.beginPath();
            c.moveTo(-5, 0);
            c.lineTo(0, -15);
            c.lineTo(5, 0);
            c.lineTo(0, 9);
            c.fill();
            star(0, -4, 5, "white");
          }
          c.restore();
        }
      } else if (k === 7 || k === 6) {
        c.translate(0, -q * 47);
        halo(0, 0, 23, color);
        if (k === 7) {
          oval(0, 0, 9, 9, "#bf7213");
          oval(0, -2, 8, 8, "#ffe53a");
          oval(0, -2, 5, 5, "#efa113", 2);
        } else {
          c.fillStyle = "#079e75";
          c.fillRect(-9, -3, 18, 6);
          c.fillRect(-3, -9, 6, 18);
        }
        c.font = "bold 14px sans-serif";
        c.lineWidth = 3;
        c.strokeStyle = "#543605";
        c.strokeText("+" + amount, 12, 3);
        c.fillStyle = "#fffbd5";
        c.fillText("+" + amount, 12, 3);
      } else {
        halo(0, 0, 36 * (1 - p) + 5, color);
        for (let j = 0; j < 9; j++) {
          const a = (j * tau) / 9 + to.x,
            d = (24 + 14 * Math.sin(j * 4)) * q;
          star(
            Math.cos(a) * d,
            Math.sin(a) * d + 15 * p * p,
            6 * (1 - p),
            j % 2 ? color : "white",
          );
        }
      }
      c.restore();
    }
  });
  return <canvas className="magic" width={1500} height={900} ref={ref} />;
}
