import { buildModel } from "./models";
import type { PlayState } from "./collection";
import * as T from "three";
import { worldBudget, worldMaterials } from "../../spatial/world-state";
import { flavours } from "./rules";
import { dimple, Spring } from "./spring";

export type ToyState = {
  game: PlayState;
  level: number;
  pops: number[];
  night: boolean;
  x: number;
  y: number;
  held: boolean;
  hover: number;
  gazeX: number;
  gazeY: number;
};

export function mountToy(canvas: HTMLCanvasElement, state: ToyState) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return;
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const scene = new T.Scene();
  // The same 100-unit square as the accessible hit targets, independent of DPR.
  const camera = new T.OrthographicCamera(-56, 56, 56, -56, 1, 240);
  camera.position.z = 140;
  const fill = new T.HemisphereLight(0xfff6ed, 0xffc2a8, 1.84);
  const key = new T.DirectionalLight(0xfff9e9, 2.05);
  key.position.set(-4, 6, 6);
  const rim = new T.DirectionalLight(0xffefcf, 1.8);
  rim.position.set(4, 3, -3);
  scene.add(fill, key, rim);
  const quality = worldBudget("high", canvas.clientWidth < 430);
  const sphere = new T.SphereGeometry(1, 40, 28);
  const rest = sphere.attributes.position;
  const soft = (color: string, roughness: number = worldMaterials.plastic[0]) =>
    new T.MeshStandardMaterial({ color, roughness });
  const dough = soft("#fff0d9", 0.48);
  const ink = soft("#401d2e", 0.22);
  const pink = soft("#ff9da2");
  const glint = new T.MeshBasicMaterial({ color: 0xffffff });
  function oval(parent: T.Object3D, mat: T.Material, x: number, y: number, z: number, w: number, h: number, depth: number) {
    const mesh = new T.Mesh(sphere, mat);
    mesh.scale.set(w, h, depth);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  // A soft footprint on the table plus smaller blush and occlusion gradients.
  const paper = document.createElement("canvas");
  paper.width = paper.height = 128;
  const ctx = paper.getContext("2d")!;
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [at, alpha] of [[0, 1], [0.48, 0.72], [0.8, 0.16], [1, 0]])
    gradient.addColorStop(at, "rgba(255,255,255," + alpha + ")");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  const fade = new T.CanvasTexture(paper);
  const plane = new T.PlaneGeometry();
  function spot(parent: T.Object3D, x: number, y: number, z: number, size: number, color = "#743123", opacity = 0.42) {
    const m = new T.Mesh(plane, new T.MeshBasicMaterial({
      color, map: fade, transparent: true, opacity, depthWrite: false,
    }));
    m.position.set(x, y, z);
    m.scale.set(size, size, 1);
    parent.add(m);
    return m;
  }
  const sweets = Array.from({ length: 8 }, (_, i) => {
    const angle = i * Math.PI / 4;
    const x = 34.5 * Math.sin(angle), y = 34.5 * Math.cos(angle);
    const mesh = new T.Mesh(sphere.clone(), soft("#ffffff", 0.29));
    mesh.position.set(x, y, 0);
    mesh.rotation.z = -angle;
    scene.add(mesh);
    const shadow = spot(scene, x + 1.25, y - 2.4, -15, 38);
    mesh.material.vertexColors = true;
    mesh.geometry.setAttribute("color", new T.BufferAttribute(new Float32Array(rest.count * 3), 3));
    return { mesh, shadow, wave: new Spring(), press: new Spring(), lift: new Spring(), last: -1 };
  });
  const head = new T.Mesh(sphere.clone(), dough);
  head.position.z = 12;
  scene.add(head);
  const shadow = spot(scene, 1, -3, 11, 64);
  const face = new T.Group();
  scene.add(face);
  const ears = new T.Group();
  scene.add(ears);
  const eyes: T.Group[] = [];
  for (const side of [-1, 1]) {
    const ear = new T.Group();
    ear.position.set(side * 10, 14.5, 14);
    ear.rotation.z = -side * 0.47;
    ears.add(ear);
    oval(ear, dough, 0, 3.7, 0, 4.6, 9.2, 4.6);
    oval(ear, pink, 0, 4.7, 2.7, 2.55, 6.05, 2.15);
    const eye = new T.Group();
    eye.position.set(side * 7.6, 0.3, 29);
    face.add(eye);
    eyes.push(eye);
    oval(eye, ink, 0, 0, 0, 1.75, 2.42, 1.45);
    oval(eye, glint, -0.48, 0.68, 1.37, 0.43, 0.5, 0.3);
    spot(face, side * 11, -3.6, 29, 8.4, "#ff666f", 0.62).scale.y = 5;
    const curve = new T.QuadraticBezierCurve3(
      new T.Vector3(0, -2, 30), new T.Vector3(side * 1.5, -5.4, 30),
      new T.Vector3(side * 3.1, -2.1, 30),
    );
    face.add(new T.Mesh(new T.TubeGeometry(curve, 16, 0.41, 8), ink));
    oval(face, ink, side * 3.1, -2.1, 30, 0.41, 0.41, 0.41);
  }
  oval(face, ink, 0, -1.75, 30, 0.98, 0.72, 0.6);
  const rabbit = scene.children.filter(o => !(o instanceof T.Light));
  const models = new Map<number, ReturnType<typeof buildModel>>();
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const sx = new Spring(), sy = new Spring(), squeeze = new Spring();
  const lookX = new Spring(), lookY = new Spring();
  let previousPops = state.pops;
  let frame = 0, previous = 0, disposed = false;
  function wake() {
    if (!frame && !disposed) frame = requestAnimationFrame(draw);
  }
  function draw(now: number) {
    frame = 0;
    const dt = previous ? (now - previous) / 1000 : 1 / 60;
    previous = now;
    const reduced = motion.matches;
    let moving = false;
    function tick(s: Spring, goal: number, k = 320, drag = 21) {
      const value = s.step(goal, dt, reduced, k, drag);
      if (value !== goal || s.speed) moving = true;
      return value;
    }
    fill.color.set(state.night ? "#ded7ff" : "#fff6ed");
    rim.color.set(state.night ? "#9daaff" : "#ffefcf");
    key.intensity = state.night ? 1.55 : 2.05;
    const id = state.game.id;
    rabbit.forEach(o => { o.visible = id === 0; });
    if (id && !models.has(id)) {
      const model = buildModel(id, fade);
      models.set(id, model);
      scene.add(model.root);
    }
    for (const [key, model] of models) model.root.visible = key === id;
    if (id) models.get(id)!.draw(state.game, tick, reduced);
    else drawRabbit();
    function drawRabbit() {
    for (const i of state.pops) {
      if (previousPops.includes(i) || reduced) continue;
      for (const side of [-1, 1]) sweets[(i + side + 8) % 8].wave.speed += 4.8;
      squeeze.speed += 4;
    }
    previousPops = state.pops;
    sweets.forEach(({ mesh, shadow, wave, press, lift }, i) => {
      const pressed = state.pops.includes(i);
      const p = tick(press, +pressed, 530, 26);
      const h = tick(lift, state.hover === i && !pressed && !reduced ? 1 : 0);
      const color = flavours[state.level === 5 ? i % 6 : state.level][2];
      mesh.material.color.set(color).multiplyScalar(1 - 0.12 * p + h * 0.12);
      const pulse = tick(wave, 0, 280, 13);
      mesh.scale.set(13.25 + h * 0.48 - pulse * 3, 14.3 + h * 0.42 + pulse * 6, 10.5 + h);
      shadow.material.opacity = 0.48 - 0.12 * p;

      if (sweets[i].last === p) return;
      sweets[i].last = p;
      const pos = mesh.geometry.attributes.position;
      const tint = mesh.geometry.attributes.color;
      for (let j = 0; j < pos.count; j++) {
        const z = rest.getZ(j);
        pos.setZ(j, dimple(z, p));
        const ao = Math.max(0, p) * Math.max(z, 0) ** 4;
        tint.setXYZ(j, 1 - 0.52 * ao, 1 - 0.69 * ao, 1 - 0.62 * ao);
      }
      tint.needsUpdate = true;
      pos.needsUpdate = true;
      mesh.geometry.computeVertexNormals();
    });
    const x = tick(sx, state.x, 230, state.held ? 25 : 14);
    const y = tick(sy, state.y, 230, state.held ? 25 : 14);
    const held = tick(squeeze, +state.held);
    const gx = tick(lookX, reduced ? 0 : state.gazeX);
    const gy = tick(lookY, reduced ? 0 : state.gazeY);
    // A weighted displacement field anchors the back and stretches the cheeks
    // and forehead progressively towards the fingertip.
    const pos = head.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const u = rest.getX(i), v = rest.getY(i), z = rest.getZ(i);
      const weight = 0.46 + 0.52 * z + (u * x + v * y) * 0.018;
      pos.setXYZ(i, u * (22 - 1.5 * v + held) + x * weight,
        v * (20 - held) + y * weight - 1, z * (17 - held));
    }
    pos.needsUpdate = true;
    head.geometry.computeVertexNormals();
    shadow.position.set(1 + x * 0.38, -3 + y * 0.38, 11);
    face.position.set(x * 0.94 + gx * 1.35, y * 0.94 + gy - 1, 0);
    face.rotation.z = -x * 0.013;
    ears.position.set(x * 0.5, y * 0.55, 0);
    ears.rotation.z = -x * 0.018 - sx.speed * 0.0016;
    for (const eye of eyes) eye.scale.y = Math.max(0.13, 1 - held * 0.8);
    }
    renderer.render(scene, camera);
    canvas.dataset.model = String(id);
    if (!renderer.getContext().isContextLost()) canvas.dataset.ready = "true";
    if (moving) wake();
    else previous = 0;
  }
  function resize() {
    const size = Math.max(1, canvas.clientWidth);
    renderer.setPixelRatio(Math.min(devicePixelRatio, quality.dpr));
    renderer.setSize(size, size, false);
    wake();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  motion.addEventListener("change", wake);
  canvas.addEventListener("webglcontextrestored", wake);
  resize();
  return { wake, dispose() {
    disposed = true;
    observer.disconnect();
    motion.removeEventListener("change", wake);
    canvas.removeEventListener("webglcontextrestored", wake);
    cancelAnimationFrame(frame);
    const resources = new Set<T.Material | T.BufferGeometry>();
    scene.traverse(obj => {
      if (obj instanceof T.Mesh) {
        resources.add(obj.geometry);
        resources.add(obj.material);
      }
    });
    resources.forEach(r => r.dispose());
    fade.dispose();
    renderer.dispose();
  }};
}
