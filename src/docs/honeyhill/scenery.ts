import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { createFaceGeometry } from "@/spatial";
import {
  course,
  heading,
  length,
  boxes,
  pads,
  ramps,
  paints,
  bend,
} from "./race";
export const pi = Math.PI;
export function point(s: number, x = 0, y = 0) {
  const a = heading(s),
    p = course(s);
  return new T.Vector3(p.x - x * Math.cos(a), p.y + y, p.z + x * Math.sin(a));
}
const shapes = () => ({
  box: new T.BoxGeometry(),
  round: new RoundedBoxGeometry(1, 1, 1, 1, 0.18),
  egg: new T.SphereGeometry(0.5, 12, 8),
  cone: new T.ConeGeometry(0.68, 1, 8),
  tube: new T.CylinderGeometry(0.5, 0.5, 1, 14),
  badge: createFaceGeometry("rect", 1, 1, 0.19),
});
type Shape = keyof ReturnType<typeof shapes>;
// Batch the entire village by shape. Each instance carries its own candy colour.
function batch() {
  const geo = shapes(),
    group = new T.Group(),
    dummy = new T.Object3D();
  const rows = new Map<Shape, [T.Matrix4, T.Color][]>();
  function add(
    k: Shape,
    color: string,
    pos: T.Vector3,
    w: number,
    h: number,
    d: number,
    yaw = 0,
    roll = 0,
    pitch = 0,
  ) {
    dummy.position.copy(pos);
    dummy.rotation.set(pitch, yaw, roll, "YXZ");
    dummy.scale.set(w, h, d);
    dummy.updateMatrix();
    if (!rows.has(k)) rows.set(k, []);
    rows.get(k)!.push([dummy.matrix.clone(), new T.Color(color)]);
  }
  function finish() {
    for (const [k, r] of rows) {
      const mesh = new T.InstancedMesh(
        geo[k],
        new T.MeshLambertMaterial({
          side: k === "badge" ? T.DoubleSide : T.FrontSide,
        }),
        r.length,
      );
      r.forEach(([m, c], i) => {
        mesh.setMatrixAt(i, m);
        mesh.setColorAt(i, c);
      });
      group.add(mesh);
    }
    return group;
  }
  return { add, finish };
}
const cream = "#fff3c9",
  gold = "#ffb421",
  berry = "#fd4156",
  ink = "#282042";
export const mills = [32, 276, 440, 654];
export function village() {
  const { add, finish } = batch();
  const V = T.Vector3;
  add("box", "#83cf5d", new V(0, -11, 0), 800, 4, 800);
  const rand = (n: number) => Math.abs(Math.sin(n * 123.4567) * 1973) % 1;
  for (let i = 0; i < 46; i++) {
    const a = (2 * pi * i) / 46,
      r = 225 + rand(i) * 65;
    add(
      "egg",
      i % 2 ? "#62bba6" : "#98dd78",
      new V(Math.cos(a) * r, -14, Math.sin(a) * r),
      90,
      65 + rand(i) * 85,
      90,
    );
    for (let j = -1; j <= 1; j++)
      add(
        "egg",
        "#fffef6",
        new V(Math.cos(a) * 180 + j * 9, 28 + rand(i) * 41, Math.sin(a) * 180),
        20,
        j ? 10 : 17,
        16,
      );
  }
  const vertices: number[] = [],
    colors: number[] = [];
  function band(
    s: number,
    t: number,
    l: number,
    r: number,
    color: string,
    h = 0,
    end = h,
  ) {
    const a = point(s, l, h),
      b = point(s, r, h),
      c = point(t, l, end),
      d = point(t, r, end),
      col = new T.Color(color);
    for (const v of [a, c, b, b, c, d]) {
      vertices.push(...v.toArray());
      colors.push(...col.toArray());
    }
  }
  for (let i = 0; i < length; i++) {
    band(i, i + 1, -22, 22, "#97da54", -0.13);
    band(i, i + 1, -8, 8, "#75668a");
    for (const side of [-1, 1]) {
      band(i, i + 1, side * 7.8, side * 8.65, i % 4 < 2 ? cream : berry, 0.045);
      band(i, i + 1, side * 7.35, side * 7.52, cream, 0.04);
      if (i % 7 < 3) band(i, i + 1, side * 2.55, side * 2.66, "#cdbcc2", 0.04);
      const x = side * 9,
        a = heading(i),
        at = (dx: number, y: number) => point(i, side * dx, y);
      if (i % 3 === 0) {
        add(
          "round",
          i % 6 ? gold : cream,
          at(9, 0.46),
          0.9,
          1,
          point(i - 1.5, x).distanceTo(point(i + 1.5, x)) + 0.18,
          a,
        );
      }
      if (i % 6 === 0) {
        const n = rand(i + side),
          size = 2 + n * 3;
        add("egg", n > 0.5 ? "#41b66e" : "#74c546", at(11, 0.5), 4, 2.4, 5);
        for (let j = 0; j < 3; j++)
          add(
            "egg",
            j ? cream : "#ff82af",
            point(i + j, side * 10, 1.35),
            0.45,
            0.45,
            0.45,
          );
        if (n < 0.65) {
          add("tube", "#915038", at(14, 1.9), 0.85, 5, 0.85);
          add(
            "egg",
            n < 0.3 ? "#229872" : "#70bd31",
            at(14, 5),
            size + 1,
            size + 3,
            size + 1,
          );
          add("egg", gold, at(12.4, 5), 1, 1, 1);
        } else {
          const h = 4 + n * 3;
          add(
            "round",
            n > 0.8 ? "#ffcf85" : "#fff4db",
            at(18, h / 2 - 1),
            6,
            h + 2,
            6,
            a,
          );
          add("cone", n > 0.75 ? berry : "#199fc0", at(18, h + 2), 8, 5, 8, a);
          add("round", "#673751", at(14.94, 2), 0.3, 4, 2, a);
          for (const offset of [-2, 2])
            add(
              "round",
              "#6fcbe6",
              point(i + offset, side * 14.9, 4.8),
              0.4,
              1.6,
              1.1,
              a,
            );
        }
      }
      if (i % 12 === 0 && bend(i) * side > 0.18) {
        add("round", ink, at(9.7, 2.2), 0.3, 2, 3.2, a);
        for (const j of [-1, 1])
          add(
            "box",
            gold,
            at(9.48, 2.2 + j * 0.38),
            0.22,
            0.31,
            1.45,
            a,
            0,
            -j * 0.57,
          );
      }
    }
  }
  for (const s of pads)
    for (let j = 0; j < 6; j++)
      band(s + j, s + j + 1, -2.8, 2.8, j % 2 ? "#00dedc" : "#fff680", 0.075);
  for (const s of ramps)
    for (let j = 0; j < 6; j++)
      band(
        s + j - 6,
        s + j - 5,
        -3.8,
        3.8,
        j % 2 ? gold : berry,
        0.06 + j * 0.15,
        0.21 + j * 0.15,
      );
  for (let j = 0; j < 16; j++)
    for (let k = 0; k < 2; k++)
      band(k, k + 1, j - 8, j - 7, (k + j) % 2 ? ink : cream, 0.08);
  for (const x of [-8, 8]) {
    add("round", berry, point(0, x, 4), 1.2, 8, 1.2);
    for (let i = 0; i < 4; i++)
      add("tube", cream, point(0, x, i * 2 + 1), 1.45, 0.77, 1.45);
    add("egg", gold, point(0, x, 8), 2, 2, 2);
  }
  add("round", "#433067", point(0, 0, 7), 16, 2.2, 1);
  for (let j = -7; j <= 7; j++)
    if (Math.abs(j) > 4)
      for (let k = 0; k < 2; k++)
        add(
          "badge",
          (j + k) % 2 ? ink : cream,
          point(0, -j, 6.52 + k * 0.93),
          0.95,
          0.92,
          1,
          pi,
        );
  // Windmill towers sit beyond the track barriers.
  for (const s of mills) {
    add("tube", cream, point(s, 23, 4), 7, 21, 7);
    add("cone", berry, point(s, 23, 17), 8, 6, 8);
    for (const y of [4, 8, 12])
      add("round", "#533154", point(s, 19.6, y), 0.3, 2, 1.2, heading(s));
  }
  const group = finish(),
    road = new T.BufferGeometry();
  road.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  road.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  group.add(
    new T.Mesh(
      road,
      new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
    ),
  );
  return group;
}
export function kart(id: number, color: number) {
  const { add, finish } = batch(),
    paint = paints[color],
    fur = [
      gold,
      cream,
      "#95ed89",
      "#84cfff",
      "#ac653f",
      "#ffafd4",
      "#87e1d6",
      "#c7a3ff",
    ][id];
  const V = T.Vector3;
  add("round", ink, new V(0, 0.49, 0), 1.94, 0.48, 2.84);
  add("round", paint, new V(0, 0.79, 0), 1.95, 0.68, 2.72);
  add("round", cream, new V(0, 0.85, -1.37), 1.7, 0.18, 0.1);
  add("round", paint, new V(0, 1.19, -1.26), 2.23, 0.18, 0.47);
  add("round", ink, new V(0, 0.49, -1.46), 0.87, 0.38, 0.22);
  add("egg", paint, new V(0, 1.26, 0), 1.23, 1.35, 1.23);
  add("egg", cream, new V(0, 1.87, 0.81), 0.53, 0.34, 0.19);
  add("egg", ink, new V(0, 1.96, 0.91), 0.15, 0.11, 0.1);
  add("round", cream, new V(0, 0.83, 1.34), 0.39, 0.47, 0.1);
  add("egg", fur, new V(0, 2.03, 0.08), 1.67, 1.49, 1.53);
  for (const side of [-1, 1]) {
    add(
      "egg",
      fur,
      new V(side * 0.51, 2.58, 0.06),
      0.52,
      id % 3 === 1 ? 1.22 : 0.59,
      0.5,
      0,
      -side * 0.21,
    );
    add("egg", "#ff9587", new V(side * 0.54, 1.92, 0.66), 0.23, 0.12, 0.13);
    add(
      "egg",
      cream,
      new V(side * 0.36 - 0.018, 2.11, 0.81),
      0.05,
      0.065,
      0.04,
    );
    add("egg", ink, new V(side * 0.36, 2.06, 0.75), 0.15, 0.24, 0.12);
    add("round", "#ffde65", new V(side * 0.72, 0.78, -1.38), 0.33, 0.27, 0.14);
    add(
      "tube",
      ink,
      new V(side * 0.57, 0.4, -1.47),
      0.31,
      0.31,
      0.31,
      0,
      0,
      pi / 2,
    );
    add("egg", fur, new V(side * 0.6, 1.33, 0.47), 0.42, 0.43, 0.76);
  }
  add("tube", cream, new V(0, 1.51, 0), 1.26, 0.2, 1.26);
  add("egg", cream, new V(0, 1.15, -0.7), 0.57, 0.55, 0.55);
  const body = finish(),
    group = new T.Group();
  group.add(body);
  const wheels = new T.Group();
  for (const side of [-1, 1])
    for (const end of [-1, 1]) {
      const wheel = new T.Group();
      wheel.position.set(side * 1, 0.45, end * 0.93);
      const tire = new T.Mesh(
        new T.CylinderGeometry(0.46, 0.46, 0.43, 16),
        new T.MeshLambertMaterial({ color: ink }),
      );
      tire.rotation.z = pi / 2;
      wheel.add(tire);
      const rim = new T.Mesh(
        new T.BoxGeometry(0.47, 0.18, 0.55),
        new T.MeshLambertMaterial({ color: gold }),
      );
      wheel.add(rim);
      wheels.add(wheel);
    }
  group.add(wheels);
  const shadow = new T.Mesh(
    new T.CircleGeometry(1, 20),
    new T.MeshBasicMaterial({
      color: "#23183e",
      transparent: true,
      opacity: 0.34,
    }),
  );
  shadow.rotation.x = -pi / 2;
  shadow.scale.set(1.5, 1.95, 1);
  shadow.position.y = 0.11;
  group.add(shadow);
  return { group, body, wheels, shadow };
}
export const gates = boxes.flatMap((s) =>
  [-4, 0, 4].map((x) => point(s, x, 1.55)),
);
