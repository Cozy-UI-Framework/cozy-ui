import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Spring, stretchWeight } from "./spring";
import { zones, type PlayState } from "./collection";

const rainbow = ["#fc7e96", "#ffa552", "#ffda65", "#a5de79", "#68d9c2", "#7cb5ff", "#b593fa", "#f693da"];
type Tick = (s: Spring, goal: number, k?: number, drag?: number) => number;

// Record bind coordinates once. All decorations follow the same displacement
// field as the body, including the nested eyes and smile.
function jellySkin(group: T.Group) {
  group.updateMatrixWorld(true);
  const samples: ((s: PlayState, x: number, y: number) => void)[] = [];
  group.traverse(obj => {
    if (!(obj instanceof T.Mesh)) return;
    const geo: T.BufferGeometry = obj.geometry.clone();
    obj.geometry = geo;
    const pos = geo.getAttribute("position");
    const bind = Array.from({length: pos.count}, (_, i) =>
      new T.Vector3().fromBufferAttribute(pos, i).applyMatrix4(obj.matrixWorld));
    const inverse = obj.matrixWorld.clone().invert();
    const temp = new T.Vector3();
    const weights = new Float32Array(pos.count);
    let gx = NaN, gy = NaN;
    samples.push((state, x, y) => {
      const moved = gx !== state.grabX || gy !== state.grabY;
      gx = state.grabX;
      gy = state.grabY;
      for (let j = 0; j < pos.count; j++) {
        const v = bind[j];
        if (moved) weights[j] = stretchWeight(v.x, v.y, gx, gy);
        temp.set(v.x + x * weights[j], v.y + y * weights[j], v.z).applyMatrix4(inverse);
        pos.setXYZ(j, temp.x, temp.y, temp.z);
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    });
  });
  return (s: PlayState, x: number, y: number) => samples.forEach(update => update(s, x, y));
}

export function buildModel(id: number, fade: T.Texture) {
  const root = new T.Group();
  const globe = new T.SphereGeometry(1, 28, 20);
  const paints = new Map<string, T.MeshStandardMaterial>();
  function mesh(parent: T.Object3D, geo: T.BufferGeometry, color: string, x: number, y: number, z: number) {
    if (!paints.has(color)) paints.set(color, new T.MeshStandardMaterial({ color, roughness: id === 1 ? 0.24 : 0.4 }));
    const m = new T.Mesh(geo, paints.get(color)!);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  function oval(parent: T.Object3D, color: string, x: number, y: number, z: number, w: number, h: number, d: number) {
    const m = mesh(parent, globe, color, x, y, z);
    m.scale.set(w, h, d);
    return m;
  }
  function box(parent: T.Object3D, color: string, x: number, y: number, z: number, w: number, h: number, d: number, r: number) {
    return mesh(parent, new RoundedBoxGeometry(w, h, d, 3, r), color, x, y, z);
  }
  function shade(parent: T.Object3D, x: number, y: number, z: number, w: number, h: number) {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({
      color: "#532131", map: fade, opacity: 0.45, transparent: true, depthWrite: false,
    }));
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  function face(parent: T.Object3D, y: number, z: number, size: number) {
    const g = new T.Group();
    g.position.set(0, y, z);
    g.scale.setScalar(size);
    parent.add(g);
    for (const sign of [-1, 1]) {
      oval(g, "#341832", sign * 5, 0, 0, 1.15, 1.65, 1);
      oval(g, "#ffffff", sign * 5 - 0.27, 0.45, 0.92, 0.28, 0.33, 0.2);
      oval(g, "#ff858d", sign * 7.2, -2, 0, 1.75, 0.81, 0.4);
    }
    mesh(g, new T.TorusGeometry(1.45, 0.36, 8, 16, Math.PI), "#421932", 0, -1, 0).rotation.z = Math.PI;
    return g;
  }
  shade(root, 1.5, -4, -18, 113, 103);
  if (id === 1) {
    oval(root, "#e7909f", 0, -25, -8, 43, 17, 5);
    oval(root, "#fff3d6", 0, -23, -6, 43, 17, 5);
    oval(root, "#db8656", 0, -23, -2, 36, 11, 2);
  } else if (id === 2) {
    box(root, "#af603c", 0, -2, -8, 85, 82, 10, 5);
    box(root, "#97c659", 0, 0, -4, 85, 82, 10, 5);
    box(root, "#a0d45a", 0, 0, 0, 80, 77, 5, 2);
  } else if (id === 3) {
    box(root, "#ab5736", 0, -3, -9, 96, 61, 12, 6);
    box(root, "#ffd184", 0, 0, -6, 95, 61, 9, 4);
  } else if (id === 4) {
    box(root, "#e88497", 0, -2, -9, 86, 80, 10, 5);
    box(root, "#ffdc8b", 0, 0, -6, 84, 78, 8, 4);
    box(root, "#693826", 0, 0, -3, 80, 74, 6, 3);
  } else {
    oval(root, "#368794", 0, -2, -7, 47, 47, 6);
    oval(root, "#8deddf", 0, 0, -5, 47, 47, 6);
    oval(root, "#50cabc", 0, 0, -1, 44, 44, 5);
    for (let i = 0; i < 18; i++) {
      const a = i * 2.4, r = 18 + (i * 7) % 24;
      oval(root, "#cbfff7", Math.sin(a) * r, Math.cos(a) * r, 4, 0.9, 0.9, 0.65);
    }
  }
  const pieces = zones(id).map(([x, y], i) => {
    const g = new T.Group(), petals: T.Group[] = [];
    g.name = "piece" + i;
    root.add(g);
    g.position.set(x, y, 0);
    const travel = new Spring(), wobble = new Spring(), sway = new Spring();
    let last = 0;
    if (id === 1) {
      oval(g, "#ffb346", 0, -6, 3, 34, 27, 24);
      oval(g, "#ffce63", 0, -12, 5, 35, 21, 21);
      for (const side of [-1, 1]) {
        const ear = mesh(g, new T.ConeGeometry(10, 18, 36), "#ffae42", side * 20, 17, 8);
        ear.rotation.z = -side * 0.34;
        oval(g, "#ff8b76", side * 20, 15, 15, 4.6, 6.9, 2).rotation.z = ear.rotation.z;
        oval(g, "#ffdc77", side * 21, -22, 19, 7, 5.2, 6);
      }
      oval(g, "#b04b22", 0, 14, 17, 19, 6.5, 6);
      for (let j = 0; j < 3; j++) oval(g, "#fff4d7", -j, 20 + j * 3.9, 20, 11 - j * 2, 4, 5);
      oval(g, "#eb3354", 4, 33, 22, 5.8, 5.8, 5.8);
      oval(g, "#6bb958", 8, 39, 22, 5, 2.5, 2).rotation.z = 0.4;
      face(g, -6, 27.5, 2.2);
    } else if (id === 2) {
      oval(root, "#693d32", x, y - 5, 3, 10.5, 5.5, 2);
      shade(root, x + 1, y - 4, 5, 28, 20);
      for (const sign of [-1, 0, 1])
        oval(g, sign ? "#349a54" : "#6bcb52", sign * 3.3, 7, 7, 2.6, 5.4, 2).rotation.z = -sign * 0.75;
      oval(g, i % 3 === 1 ? "#ffb32c" : "#ff822a", 0, -1, 9, 8, 9.7, 7);
      face(g, 0, 16, 0.72);
      oval(g, "#df6724", -1, -5, 15, 2.2, 0.46, 0.5);
    } else if (id === 3) {
      box(g, "#bd6836", 0, 0, 2, 10.7, 54, 11, 4.6);
      box(g, rainbow[i], 0, 0, 4, 10.2, 52.5, 11, 4.6);
      oval(g, "#fff0c0", 0, 16, 9.5, 3, 3, 1);
      face(g, -11, 9.7, 0.49);
    } else if (id === 4) {
      const chocolate = ["#995333", "#673225", "#f9cf9c"][i % 3];
      box(g, chocolate, 0, 0, 4, 25, 23, 9, 3);
      box(g, chocolate, 0, 0, 8, 20.5, 18.5, 7, 3);
      for (const side of [-1, 1])
        oval(g, chocolate, side * 5.6, 4.2, 11, 2.8, 2.8, 1.9);
      oval(g, chocolate, 0, 0, 11, 7.5, 6, 2.3);
      face(g, 0, 13.4, 0.65);
    } else {
      oval(g, "#329a6d", 0, -1, 4, 13.4, 12.8, 2);
      for (let j = 0; j < 8; j++) {
        const petal = new T.Group();
        g.add(petal);
        petal.rotation.z = j * Math.PI / 4;
        petals.push(petal);
        oval(petal, ["#ffc3d7", "#fff8ef", "#c5adff"][i % 3], 0, 6, 8, 3.5, 6.6, 3);
      }
      oval(g, "#ffbc36", 0, 0, 12, 4.8, 4.8, 4);
      face(g, 0, 16, 0.43);
    }
    const deform = id === 1 ? jellySkin(g) : undefined;
    return (s: PlayState, tick: Tick, reduced: boolean) => {
      const held = s.active === i;
      if (last !== s.hits[i]) {
        last = s.hits[i];
        wobble.speed = reduced ? 0 : 11;
      }
      const b = tick(wobble, 0, 270, 11);
      const t = tick(travel, id === 1 ? s.dy : id === 3 ? +held : +s.toggles[i], 260, 18);
      if (id === 1) {
        const dx = tick(sway, s.dx, 185, 12);
        deform?.(s, dx * 15, t * 14);
        g.position.y = -b * 3;
        g.scale.set(1 + b * 0.12, 1 - b * 0.18, 1);
      } else if (id === 2) {
        const pull = tick(sway, held ? Math.max(0, s.dy) : 0);
        g.position.y = y + 10 * t + 3 * b + 8 * pull;
        g.position.z = 7 * t + 8 * pull;
        g.rotation.z = 0.32 * t * (i % 2 ? 1 : -1);
      } else if (id === 3) {
        g.position.y = -3 * t - 6 * b;
        g.rotation.x = -0.19 * t - 0.2 * b;
      } else if (id === 4) {
        const side = i % 2 ? 1 : -1;
        g.rotation.y = side * (0.38 * t + b * 0.45);
        g.rotation.z = side * 0.16 * t;
        g.scale.setScalar(1 - 0.24 * t);
        g.position.set(x * (1 + t * 0.12) - side * 2 * t, y * (1 + t * 0.12) + 3 * b, 13 * t);
      } else {
        g.rotation.z = t * 0.6 + b * 0.17;
        for (const p of petals) p.scale.set(0.65 + t * 0.35, 0.49 + t * 0.51, 1);
      }
    };
  });
  return { root, draw(s: PlayState, tick: Tick, reduced: boolean) {
    pieces.forEach(update => update(s, tick, reduced));
  }};
}
