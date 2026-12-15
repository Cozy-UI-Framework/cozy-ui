// Arena coordinates use a thousand horizontal units, independently of the camera.
export const souls = [
  {
    name: "Agnes",
    role: "The Courier",
    spell: "Briar",
    rite: "Red Letter",
    speed: 256,
    power: 12,
    reach: 156,
    color: "#9f241e",
    line: "I carried the order to seal the abbey. The handwriting was mine.",
    ending: "Agnes delivers the last letter to her mother. Inside is the key.",
  },
  {
    name: "Corvin",
    role: "The Physician",
    spell: "Blight",
    rite: "Black Wings",
    speed: 212,
    power: 13,
    reach: 174,
    color: "#373655",
    line: "I certified a hundred deaths that winter. Every wrist was warm.",
    ending:
      "Corvin opens his ledger. One by one he crosses out the dates of death.",
  },
  {
    name: "Iona",
    role: "The Bride",
    spell: "Mercy",
    rite: "White Wake",
    speed: 233,
    power: 11,
    reach: 180,
    color: "#95531e",
    line: "The bell sounded as I lifted my veil. My husband forgot my face.",
    ending:
      "Iona leaves her veil on the altar. In the square a man calls her by her name.",
  },
  {
    name: "Gareth",
    role: "The Warden",
    spell: "Breach",
    rite: "Iron Choir",
    speed: 180,
    power: 17,
    reach: 162,
    color: "#175b55",
    line: "I stood at the door all night. By dawn I had forgotten which side I guarded.",
    ending:
      "Gareth takes the hinges off the abbey doors. He uses them to mend the school gate.",
  },
  {
    name: "Sybil",
    role: "The Seer",
    spell: "Bind",
    rite: "Violet Hour",
    speed: 245,
    power: 10,
    reach: 195,
    color: "#622052",
    line: "I sold tomorrow to the king. He paid me in the names of children.",
    ending:
      "Sybil teaches the town its names again. Hers comes back to her last.",
  },
  {
    name: "Osric",
    role: "The King",
    spell: "Tithe",
    rite: "Hollow Crown",
    speed: 171,
    power: 16,
    reach: 178,
    color: "#79501b",
    line: "A kingdom without grief, I asked. The bell took every memory that hurt.",
    ending:
      "Osric remembers his little boy. For the first time in a hundred years the king weeps.",
  },
];
export type Action = "strike" | "spell" | "dash" | "guard" | "rite";
export type Cue =
  | "hit"
  | "block"
  | "parry"
  | "spell"
  | "dash"
  | "rite"
  | "win"
  | "loss"
  | "miss";
function actor(id: number, x: number) {
  return {
    id,
    x,
    hp: 100,
    ink: 35,
    guard: false,
    parry: 0,
    guardCD: 0,
    stun: 0,
    dash: 0,
    direction: 1,
    dashCD: 0,
    cool: 0,
    spellCD: 0,
    swing: 0,
    chain: 0,
    combo: 0,
    slow: 0,
    pending: null as null | { kind: Action; wind: number },
    step: 0,
  };
}
export type Fighter = ReturnType<typeof actor>;
export function duel(
  id: number,
  enemy: number,
  chapter = 0,
  signal: (event: Cue, target: Fighter) => void = () => {},
) {
  const a = actor(id, 275),
    b = actor(enemy, 725);
  const g = {
    a,
    b,
    time: 60,
    freeze: 0,
    flash: 0,
    impact: "" as Cue | "",
    target: b,
    ended: "" as "" | "win" | "loss" | "draw",
    direction: 0,
    think: 0.6,
    cinema: 0,
    camera: { x: 500, z: 1 },
    caster: a,
  };
  function cue(k: Cue, u: Fighter) {
    g.impact = k;
    g.target = u;
    g.flash = 0.27;
    signal(k, u);
  }
  function act(u: Fighter, k: Action, dir = 0) {
    if (g.ended || g.freeze || u.stun || u.pending || u.dash || u.cool)
      return false;
    if (k === "guard") {
      if (u.guard || u.guardCD) return false;
      u.guard = true;
      u.parry = 0.16;
      u.guardCD = 0.56;
      return true;
    }
    if (u.guard) return false;
    if (k === "dash") {
      if (u.dashCD) return false;
      u.direction = Math.sign(dir) || (u === a ? 1 : -1);
      u.dash = 0.16;
      u.dashCD = 1.35;
      cue(k, u);
      return true;
    }
    if (k === "spell" && u.spellCD) return false;
    if (k === "rite") {
      if (u.ink < 100) return false;
      u.ink = 0;
      g.cinema = 0.65;
      g.caster = u;
      g.freeze = 0.65;
      cue(k, u);
    }
    if (k === "spell") {
      u.spellCD = 4;
      cue(k, u);
    }
    u.pending = {
      kind: k,
      wind: k === "strike" ? 0.12 : k === "spell" ? 0.33 : 0.24,
    };
    return true;
  }
  function resolve(u: Fighter, v: Fighter) {
    const kind = u.pending!.kind,
      s = souls[u.id],
      ult = kind === "rite",
      magic = kind === "spell";
    u.pending = null;
    u.swing = 0.19;
    u.cool = ult ? 0.72 : magic ? 0.55 : 0.265;
    const gap = Math.abs(v.x - u.x);
    if (
      v.dash ||
      gap > (ult ? 650 : magic ? [345, 475, 385, 300, 520, 405][u.id] : s.reach)
    ) {
      cue("miss", v);
      return;
    }
    if (v.guard && v.parry) {
      u.stun = 0.72;
      v.ink = Math.min(100, v.ink + 28);
      cue("parry", v);
      g.freeze = 0.11;
      return;
    }
    const blocked = v.guard && !(magic && u.id === 3);
    u.chain =
      kind === "strike" && !blocked ? (u.combo ? (u.chain % 3) + 1 : 1) : 0;
    u.combo = 0.76;
    const damage = ult
      ? 37
      : magic
        ? s.power + 6
        : s.power + (u.chain === 3 ? 8 : 0);
    v.hp = Math.max(0, v.hp - (blocked ? Math.floor(damage * 0.18) : damage));
    if (!blocked) {
      v.stun = ult ? 0.48 : 0.19;
      v.pending = null;
      v.guard = false;
      if (magic) {
        if (u.id === 0) u.x = v.x - (u === a ? 1 : -1) * 105;
        if (u.id === 1) v.hp = Math.max(0, v.hp - 5);
        if (u.id === 2) u.hp = Math.min(100, u.hp + 12);
        if (u.id === 4) v.slow = 2.3;
        if (u.id === 5) v.ink = Math.max(0, v.ink - 32);
      }
    }
    u.ink = Math.min(100, u.ink + (ult ? 0 : blocked ? 7 : 18));
    v.ink = Math.min(100, v.ink + 11);
    v.x += (u === a ? 1 : -1) * (ult ? 96 : u.chain === 3 ? 72 : 14);
    cue(blocked ? "block" : "hit", v);
    g.freeze = ult ? 0.16 : 0.055;
  }
  const decay = (x: number, d: number) => Math.max(0, x - d);
  function tick(dt: number, ai = true) {
    if (g.ended) return;
    g.cinema = decay(g.cinema, dt);
    if (g.freeze) {
      g.freeze = decay(g.freeze, dt);
      return;
    }
    g.time = decay(g.time, dt);
    g.flash = decay(g.flash, dt);
    const gap = b.x - a.x;
    if (ai && (g.think -= dt) <= 0) {
      b.guard = false;
      const n = Math.random();
      if (a.pending && gap < 250 && n < 0.22 + chapter * 0.05) act(b, "guard");
      else if (b.ink >= 100 && gap < 580) act(b, "rite");
      else if (gap < souls[b.id].reach) {
        act(
          b,
          n < 0.18 ? "guard" : n < 0.38 && !b.spellCD ? "spell" : "strike",
        );
      } else if (gap < 300 && !b.spellCD) act(b, "spell");
      else if (gap > 370 && n < 0.5) act(b, "dash");
      g.think = 0.52 - chapter * 0.065 + Math.random() * 0.23;
    }
    for (const u of [a, b]) {
      for (const key of [
        "cool",
        "stun",
        "spellCD",
        "dashCD",
        "parry",
        "guardCD",
        "combo",
        "swing",
        "slow",
      ] as const)
        u[key] = decay(u[key], dt);
      const dir =
        u === a ? g.direction : ai && gap > souls[b.id].reach * 0.78 ? -1 : 0;
      if (u.dash) {
        u.x += u.direction * Math.min(dt, u.dash) * 1120;
        u.dash = decay(u.dash, dt);
      } else if (u.pending) {
        if ((u.pending.wind -= dt) <= 0) resolve(u, u === a ? b : a);
      } else if (!u.guard && !u.stun && dir) {
        u.x += dir * dt * souls[u.id].speed * (u.slow ? 0.42 : 1);
        u.step += dt * 13;
      }
      if (!a.hp || !b.hp) break;
    }
    a.x = Math.max(74, Math.min(840, a.x));
    b.x = Math.max(160, Math.min(926, b.x));
    if (b.x - a.x < 86) {
      const mid = (a.x + b.x) / 2;
      a.x = mid - 43;
      b.x = mid + 43;
    }
    // Follow both silhouettes. Bound the eased pan even on a teleport.
    const ease = 1 - Math.exp(-7 * dt);
    const zoom =
      1 + Math.max(0, 500 - (b.x - a.x)) * (g.cinema ? 0.0009 : 0.00055);
    const cam = g.camera;
    cam.z += (zoom - cam.z) * ease;
    cam.z = Math.min(cam.z, 1000 / (b.x - a.x + 148));
    const reach = 500 / cam.z - 74;
    cam.x += ((a.x + b.x) / 2 - cam.x) * ease;
    cam.x = Math.max(b.x - reach, Math.min(a.x + reach, cam.x));
    if (!a.hp || !b.hp || !g.time) {
      g.ended = a.hp === b.hp ? "draw" : a.hp > b.hp ? "win" : "loss";
      signal(g.ended === "win" ? "win" : "loss", a);
    }
  }
  return Object.assign(g, { act, tick });
}
export type Duel = ReturnType<typeof duel>;
