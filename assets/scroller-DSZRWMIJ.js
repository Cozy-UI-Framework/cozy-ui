var e=`// SpatialScroller: a window of content that moves inside its frame, as overflow: auto moves it in the 2D kit: a
// menu longer than its board, a list, the body of a sheet. The content is laid out in design px of the window,
// from its top-left corner (useSpatialFrame gives the window), inside the room the rule pads around it. What has
// left the window — cut where its edges are seen from, so that a row standing off the face does not show past
// them — is neither drawn nor reached by the pointer. A wheel over the window, a drag on it and the thumb of its
// scrollbar move the content, and the control the keyboard focus comes to is brought into the window. The
// scrollbar stands along the edge of the window, outside the room, as a 2D scrollbar does. A list in the window
// (SpatialList) mounts only the rows the window shows, and says how far its rows go as a whole.
import * as React from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { resolveSpatialShade } from "./material";
import { pointerOnCanvas, useOptionalSpatialContext, SpatialLayerStackContext } from "./input";
import { useSpatialWheel } from "./wheel";
import {
  beginScrollDrag,
  clampScroll,
  dragScroll,
  scrollbarOf,
  scrollAtThumb,
  scrollMoves,
  scrollToShow,
  thumbAt,
  wheelScroll,
  SPATIAL_SCROLLBAR_PX,
  SPATIAL_SCROLL_SLOP,
  type SpatialScrollAxis,
  type SpatialScrollDrag,
} from "./scroll-state";
import { useSpatialValue } from "./state";
import { SpatialSurface, SpatialSurfaceFrameContext, type SpatialBox, type SpatialSurfaceFrame, type SpatialSurfaceHandlers, type SpatialSurfacePointerEvent } from "./surface";
import { useGoozzSpatialTheme, type GoozzSpatialMaterial } from "./theme";
import type { LayerMargin } from "./layer-layout";

export type SpatialScrollerProps = {
  /** Where the window stands in the frame around it (useSpatialFrame), in design px: its place and its size, the way a piece of content is placed on a board. */
  box?: SpatialBox;
  /** How far the window stands off the face it is on, in design px, when \`box\` places it. */
  lift?: number;
  /** Where the centre of the window stands, in metres, when \`box\` does not place it. */
  position?: [number, number, number];
  /** The window's size in design px, when \`box\` does not give it. */
  width?: number;
  height?: number;
  /** The axis the content moves along. Default "y". */
  axis?: SpatialScrollAxis;
  /** Room kept around the content inside the window, in design px, as the padding of a 2D scroller. The content starts inside it. */
  padding?: Partial<LayerMargin>;
  /** "auto" draws a scrollbar when the content does not fit (default); "none" never does, as .gz-tabs__list hides its scrollbar. */
  scrollbar?: "auto" | "none";
  /** Whether the content moves at all. Off for a window that only cuts what it shows (.gz-popover shows all of what it holds). Default true. */
  scrollable?: boolean;
  scroll?: number;
  defaultScroll?: number;
  onScrollChange?: (scroll: number) => void;
  /** Called with the scroll after it moved, by a wheel, a drag, a key or a change of \`scroll\`. */
  onScroll?: (scroll: number) => void;
  /** How far the content goes from its top-left corner, in design px — what the frame laid out and what a list in it says it is — once that is known and whenever it changes. */
  onMeasure?: (content: { width: number; height: number }) => void;
  /** Override surface material ("plastic" | "glass") for the scrollbar. Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  /** The group of the window: what a layer anchors to and measures. */
  ref?: React.Ref<THREE.Group>;
  children: React.ReactNode;
};

/** How wide the scrollbar is, in design px: .gz-slider__track stood on end. */
const BAR_TRACK = SPATIAL_SCROLLBAR_PX;

/**
 * How long a pointer no canvas holds may go without saying where it is before its drag is over, in ms: a
 * controller's pointer says so every frame (about 16 of them). A number of the interaction, not of a rule.
 */
const GONE_MS = 250;

/** What everything under a window keeps: how it is cut to the window, and how a hit on it is told from outside the window. */
type SpatialWindow = {
  /**
   * The clipping planes, in world space, each with the window on its positive side: this window's own, behind
   * those of the windows it stands in. What is drawn is cut by them, and so is what the pointer can reach.
   */
  planes: THREE.Plane[];
  /** This window's four planes alone: left, right, bottom, top. */
  own: THREE.Plane[];
  /** The inverse of the window's world matrix. */
  inverse: THREE.Matrix4;
  /** Half the window's size, in metres. */
  halfWidth: number;
  halfHeight: number;
};

/** The window what is being drawn stands in, when it stands in one: what is cut to its own window is cut to this one too. A floating layer gives its board null (layer.tsx): the board is placed in the world wherever the layer was declared, so no window of the scene reaches it. */
export const SpatialWindowContext = React.createContext<SpatialWindow | null>(null);

/** What a window tells what it holds, for a list that mounts only the rows the window shows (SpatialList). */
export type SpatialViewport = {
  axis: SpatialScrollAxis;
  /** How far the content has been scrolled, in design px. */
  scroll: number;
  /** What the window shows of the content, in design px: \`along\` the axis it scrolls on, and \`across\` it. */
  along: number;
  across: number;
  /** Scrolls so that the window shows the content from \`from\` to \`to\` px along the axis, when it does not. */
  show: (from: number, to: number) => void;
  /**
   * Says how far the content goes from its top-left corner, in design px, for content that knows it itself (a
   * list that mounts only some of its rows) instead of being measured; \`null\` takes it back. What is said and
   * what is measured both count.
   */
  setContent: (owner: string, size: { width: number; height: number } | null) => void;
};

/** The window that scrolls what it holds. A SpatialList reads it. */
export const SpatialViewportContext = React.createContext<SpatialViewport | null>(null);

const CUT = {
  right: new THREE.Vector3(),
  up: new THREE.Vector3(),
  centre: new THREE.Vector3(),
  eye: new THREE.Vector3(),
  edge: new THREE.Vector3(),
  flip: new THREE.Vector3(),
  inverse: new THREE.Matrix4(),
  local: new THREE.Matrix4(),
  corner: new THREE.Vector3(),
  hit: new THREE.Vector3(),
};
/** How far outside the window a hit may still land, in metres: the rounding of a measure. */
const INSIDE = 0.0002;
const NO_RAYCAST = THREE.Object3D.prototype.raycast;

/**
 * What cuts a raycast: the raycast the object came with, and the window. Kept here and not on userData, which a
 * prop can replace under it. The windows themselves are kept by their group.
 */
const CUT_BY = new WeakMap<THREE.Object3D, { own: THREE.Object3D["raycast"]; window: SpatialWindow }>();
const WINDOWS = new WeakMap<THREE.Object3D, SpatialWindow>();

/**
 * The raycast of everything under a window: what the object's own found, less what lies outside the window, by
 * the same planes that keep it from being drawn. A ray from a controller passes through the same raycast as a
 * pointer's, so what is cut out of the window is out of the reach of both.
 */
function windowedRaycast(this: THREE.Object3D, raycaster: THREE.Raycaster, hits: THREE.Intersection[]) {
  const cut = CUT_BY.get(this);
  if (!cut) return;
  const first = hits.length;
  cut.own.call(this, raycaster, hits);
  let kept = first;
  for (let i = first; i < hits.length; i++) {
    const planes = cut.window.planes;
    let inside = true;
    for (let p = 0; p < planes.length; p++) {
      if (planes[p].distanceToPoint(hits[i].point) < -INSIDE) {
        inside = false;
        break;
      }
    }
    if (inside) hits[kept++] = hits[i];
  }
  hits.length = kept;
}

const IDENTITY = new THREE.Matrix4();
/** One matrix per step down the walk, so that no step allocates. */
const STEPS: THREE.Matrix4[] = [];
const FRAME = new THREE.Box3();

/**
 * Walks what stands under \`root\`, in the space of \`root\`. \`see\` is told of each node and of the matrix that
 * takes it there, made of the local matrices along the way as they are this frame: a world matrix is only as
 * new as the last frame drawn, and content that has just moved would be measured where it was. What \`see\`
 * returns false is not walked into.
 */
function walkLocal(root: THREE.Object3D, see: (node: THREE.Object3D, to: THREE.Matrix4) => boolean | void) {
  const visit = (node: THREE.Object3D, depth: number, from: THREE.Matrix4) => {
    if (node.matrixAutoUpdate) node.updateMatrix();
    const to = depth === 0 ? IDENTITY : (STEPS[depth] ??= new THREE.Matrix4()).multiplyMatrices(from, node.matrix);
    if (see(node, to) === false) return;
    for (const child of node.children) visit(child, depth + 1, to);
  };
  visit(root, 0, IDENTITY);
}

/** The matrix that takes the space of \`node\` into the space of its ancestor, from the local matrices along the way. */
function chainIn(ancestor: THREE.Object3D, node: THREE.Object3D, into: THREE.Matrix4): THREE.Matrix4 {
  into.identity();
  for (let hop: THREE.Object3D | null = node; hop && hop !== ancestor; hop = hop.parent) {
    if (hop.matrixAutoUpdate) hop.updateMatrix();
    into.premultiply(hop.matrix);
  }
  return into;
}

/** One box per step of a walk, for a cap shrunk back to its block's box. */
const BEVEL = new THREE.Box3();

/**
 * The box of what a node shows, or null for what shows nothing: not a mesh, a hit volume, or a mesh hidden — nor
 * the shadow a piece stands on (userData.spatialShadow: its ring, band and wall, a cast's plane). The rounded
 * edge of a block's cap stands a bevel past the block's own box (userData.spatialBevel): the content reaches as
 * far as the box. The bug this holds: a grid whose rows ended at its window's foot showed a scrollbar for the
 * 1.6px the rounded edges of its cards stood past them, and the bar covered the end of every row. A 2D box-shadow
 * never makes a page scroll.
 */
function shownBox(node: THREE.Object3D): THREE.Box3 | null {
  const mesh = node as THREE.Mesh;
  if (!mesh.isMesh || !mesh.geometry || mesh.userData.spatialHit || mesh.userData.spatialShadow || !mesh.visible) return null;
  // The box of a geometry is worked out when something asks for it; here something does.
  if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
  const bounds = mesh.geometry.boundingBox;
  if (!bounds) return null;
  const bevel = mesh.userData.spatialBevel;
  if (typeof bevel !== "number" || !(bevel > 0)) return bounds;
  BEVEL.copy(bounds);
  BEVEL.min.x += bevel;
  BEVEL.max.x -= bevel;
  BEVEL.min.y += bevel;
  BEVEL.max.y -= bevel;
  return BEVEL;
}

/** Where something stands in the content, in metres from its top-left corner: x runs right, y runs down, as the content is laid out. */
type Reach = { left: number; top: number; right: number; bottom: number };

/** What nothing reaches. */
const noReach = (): Reach => ({ left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity });

const reach = (bounds: THREE.Box3, to: THREE.Matrix4, into: Reach) => {
  for (let i = 0; i < 8; i++) {
    CUT.corner.set(i & 1 ? bounds.max.x : bounds.min.x, i & 2 ? bounds.max.y : bounds.min.y, i & 4 ? bounds.max.z : bounds.min.z).applyMatrix4(to);
    into.left = Math.min(into.left, CUT.corner.x);
    into.right = Math.max(into.right, CUT.corner.x);
    into.top = Math.min(into.top, -CUT.corner.y);
    into.bottom = Math.max(into.bottom, -CUT.corner.y);
  }
};

/**
 * Cuts \`content\`, and everything in it, to the window of \`window\`, and says how far the content reaches from
 * its top-left corner. A window of its own inside it is left alone (it cuts what is in it) and counts for what
 * it shows.
 */
function cutToWindow(window: SpatialWindow, content: THREE.Object3D): Reach {
  const into = noReach();
  walkLocal(content, (node, to) => {
    // A piece that stands nowhere — a number of its place is not a number — reaches nothing, nor does what stands
    // in it. However it came to stand there, it must not make how far the content goes unreadable: a window that
    // measured NaN scrolled its rows out of the list and back in, every frame.
    if (to.elements.some(Number.isNaN)) return false;
    // A floating layer is placed in the world wherever it was declared (layer.tsx): the window does not cut it, nor
    // keep its board out of the pointer's reach.
    if (node !== content && node.userData.spatialLayer) return false;
    const inner = WINDOWS.get(node);
    if (node !== content && inner) {
      FRAME.min.set(-inner.halfWidth, -inner.halfHeight, 0);
      FRAME.max.set(inner.halfWidth, inner.halfHeight, 0);
      reach(FRAME, to, into);
      return false;
    }
    const mesh = node as THREE.Mesh;
    if (mesh.isMesh && mesh.material) {
      for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
        if (material.clippingPlanes !== window.planes) material.clippingPlanes = window.planes;
        // What is cut out of the window casts no shadow either: a shadow is drawn without the planes unless told.
        material.clipShadows = true;
      }
    }
    if (node.raycast !== NO_RAYCAST && node.raycast !== windowedRaycast) {
      // The raycast the object came with is kept: what it finds is only sorted by the window.
      CUT_BY.set(node, { own: node.raycast, window });
      node.raycast = windowedRaycast;
    }
    const bounds = shownBox(node);
    if (bounds) reach(bounds, to, into);
  });
  return into;
}

const NDC = new THREE.Vector2();
const RAY = new THREE.Raycaster();
const PLANE = new THREE.Plane();
const NORMAL = new THREE.Vector3();
const WORLD = new THREE.Vector3();
const CHAIN = new THREE.Matrix4();
const STEP = new THREE.Matrix4();

/**
 * Where \`target\` reaches in the content: what it shows itself, or, when it is a window with a window of its
 * own (\`window\`), the rectangle that window shows, since the window shows the rest as it pleases.
 */
function reachIn(content: THREE.Object3D, target: THREE.Object3D, window: SpatialWindow | null): Reach {
  const into = noReach();
  const toContent = chainIn(content, target, CHAIN);
  if (window) {
    FRAME.min.set(-window.halfWidth, -window.halfHeight, 0);
    FRAME.max.set(window.halfWidth, window.halfHeight, 0);
    reach(FRAME, toContent, into);
    return into;
  }
  walkLocal(target, (node, to) => {
    const bounds = shownBox(node);
    if (bounds) reach(bounds, STEP.multiplyMatrices(toContent, to), into);
  });
  return into;
}

/** Whether \`object\` is inside \`content\`, stopping at a window of its own on the way up. */
function standsIn(object: object | null | undefined, content: THREE.Object3D | null): boolean {
  for (let node = object as THREE.Object3D | null | undefined; node && content; node = node.parent) {
    if (node === content) return true;
    if (WINDOWS.has(node)) return false;
  }
  return false;
}

/**
 * A plane that keeps the side its \`axis\` points to, at \`distance\` of it from the origin. The axis comes scaled
 * from a matrix and the distance on the same scale: the two are divided alike, so the normal is a unit one and
 * a distance to the plane is in metres.
 */
function plane(into: THREE.Plane, axis: THREE.Vector3, distance: number) {
  const k = axis.length();
  into.normal.copy(axis).divideScalar(k);
  into.constant = distance / k;
}

/**
 * The plane through the eye and an edge of the window: the edge lies \`half\` metres from the centre along
 * \`across\`, and runs along \`along\`. What the plane keeps is the window's own side.
 */
function edge(into: THREE.Plane, across: THREE.Vector3, along: THREE.Vector3, half: number) {
  CUT.edge.copy(CUT.centre).addScaledVector(across, half);
  CUT.corner.copy(CUT.edge).add(along);
  CUT.edge.sub(along);
  into.setFromCoplanarPoints(CUT.edge, CUT.corner, CUT.eye);
  if (into.distanceToPoint(CUT.centre) < 0) into.negate();
}

const setCursor = (value: string) => {
  if (typeof document !== "undefined") document.body.style.cursor = value;
};

/**
 * A window of content that moves inside its frame. See the top of this file.
 */
function SpatialScroller({
  box,
  lift = 0,
  position = [0, 0, 0],
  width,
  height,
  axis = "y",
  padding,
  scrollbar = "auto",
  scrollable = true,
  scroll: controlledScroll,
  defaultScroll = 0,
  onScrollChange,
  onScroll,
  onMeasure,
  material,
  ref,
  children,
}: SpatialScrollerProps) {
  const { tokens, colors, px } = useGoozzSpatialTheme(material);
  const unit = px(1);
  const around = React.useContext(SpatialSurfaceFrameContext);
  const spatial = useOptionalSpatialContext();
  const reportPress = spatial?.reportPress;
  const cancelPress = spatial?.cancelPress;
  const pressDraggedAlong = spatial?.pressDraggedAlong;
  // A pointer that drags the content or the thumb of this window is not the camera's to orbit meanwhile.
  const holdNavigation = spatial?.holdNavigation;
  const releaseNavigation = spatial?.releaseNavigation;
  const stack = React.useContext(SpatialLayerStackContext);
  const gl = useThree((state) => state.gl);
  const camera = useThree((state) => state.camera);
  const get = useThree((state) => state.get);
  const id = \`spatial-scroller-\${React.useId()}\`;

  // ---- the window

  const room: LayerMargin = { top: padding?.top ?? 0, right: padding?.right ?? 0, bottom: padding?.bottom ?? 0, left: padding?.left ?? 0 };
  const windowWidth = Math.max(0, box?.width ?? width ?? 0);
  const windowHeight = Math.max(0, box?.height ?? height ?? 0);
  const innerWidth = Math.max(0, windowWidth - room.left - room.right);
  const innerHeight = Math.max(0, windowHeight - room.top - room.bottom);
  const where: [number, number, number] = box ? (around?.place(box, lift) ?? [0, 0, unit * lift]) : position;

  const parent = React.useContext(SpatialWindowContext);
  const parentPlanes = parent?.planes;
  const [window] = React.useState<SpatialWindow>(() => ({
    planes: [],
    own: [new THREE.Plane(), new THREE.Plane(), new THREE.Plane(), new THREE.Plane()],
    inverse: new THREE.Matrix4(),
    halfWidth: 0,
    halfHeight: 0,
  }));
  const planes = React.useMemo(() => [...(parentPlanes ?? []), ...window.own], [parentPlanes, window]);
  window.planes = planes;

  // What leaves the window is not drawn: the renderer is told to honour the clipping planes of a material.
  React.useEffect(() => {
    gl.localClippingEnabled = true;
  }, [gl]);

  // ---- how far the content goes, and where it stands

  /** What the frame laid out, in design px. */
  const [laidOut, setLaidOut] = React.useState({ width: 0, height: 0 });
  /** What lists in the window say of how far their rows go, each by its id: the rows a list does not mount cannot be measured. */
  const [said, setSaid] = React.useState<ReadonlyMap<string, { width: number; height: number }>>(() => new Map());
  const setContent = React.useCallback((owner: string, size: { width: number; height: number } | null) => {
    setSaid((prev) => {
      if (size === null ? !prev.has(owner) : prev.get(owner) === size) return prev;
      const next = new Map(prev);
      if (size === null) next.delete(owner);
      else next.set(owner, size);
      return next;
    });
  }, []);
  const extent = React.useMemo(() => {
    let width = laidOut.width;
    let height = laidOut.height;
    for (const size of said.values()) {
      width = Math.max(width, size.width);
      height = Math.max(height, size.height);
    }
    return { width, height };
  }, [laidOut, said]);
  const [scroll, setScroll] = useSpatialValue(controlledScroll, defaultScroll, onScrollChange);
  const alongX = axis === "x";
  const view = alongX ? innerWidth : innerHeight;
  const content = alongX ? extent.width : extent.height;
  // A content that reaches less than the measure's step past the window is one the window holds (scrollMoves):
  // the grid of a gallery laid out to be as tall as its window drew a scrollbar for its own rounding.
  const moves = scrollable && scrollMoves(view, content);
  const thick = tokens.border.thick;
  const bar = moves && scrollbar === "auto" ? scrollbarOf(view, content, alongX ? innerWidth : innerHeight, BAR_TRACK - 2 * thick) : null;
  // What the scrollbar takes from the content, as a 2D scrollbar takes it from the padding box.
  const taken = bar ? BAR_TRACK : 0;
  const at = clampScroll(scroll, view, content);

  const whole = React.useRef(extent);
  const measured = React.useRef(onMeasure);
  measured.current = onMeasure;
  React.useEffect(() => {
    if (whole.current.width === extent.width && whole.current.height === extent.height) return;
    whole.current = extent;
    measured.current?.(extent);
  }, [extent]);

  const frame = React.useMemo<SpatialSurfaceFrame>(
    () => ({
      width: alongX ? innerWidth : innerWidth - taken,
      height: alongX ? innerHeight - taken : innerHeight,
      px: unit,
      place: ({ x, y, width: boxWidth, height: boxHeight }, liftPx = 0) => [(x + boxWidth / 2) * unit, -(y + boxHeight / 2) * unit, unit * liftPx],
    }),
    [innerWidth, innerHeight, taken, alongX, unit],
  );

  const rootRef = React.useRef<THREE.Group>(null);
  const contentRef = React.useRef<THREE.Group>(null);
  const backRef = React.useRef<THREE.Mesh>(null);
  const barRef = React.useRef<THREE.Group>(null);
  const thumbRef = React.useRef<THREE.Group>(null);
  React.useImperativeHandle(ref, () => rootRef.current as THREE.Group, []);

  const drag = React.useRef<SpatialScrollDrag | null>(null);
  const thumbDrag = React.useRef<number | null>(null);
  /** Whether the pointer is over the back of the window, as R3F tells it: only for the cursor it shows. */
  const over = React.useRef(false);
  /** The pointers on the canvas whose press began in this window: the canvas follows them itself, so what they report over a control is not followed again. */
  const canvasDown = React.useRef(new Set<number>());
  /** When a pointer last said where it is, for a pointer no canvas holds: one that has stopped saying so is gone. */
  const seenAt = React.useRef(new Map<number, number>());

  // What the pointer handlers and the listeners read on the frame they run: no closure goes stale.
  const live = React.useRef({ at, view, content, moves, hasBar: bar !== null, windowWidth, windowHeight, innerWidth, innerHeight, room, alongX, slop: tokens.space[SPATIAL_SCROLL_SLOP] });
  live.current = { at, view, content, moves, hasBar: bar !== null, windowWidth, windowHeight, innerWidth, innerHeight, room, alongX, slop: tokens.space[SPATIAL_SCROLL_SLOP] };

  /** Where a point of the world is in the window, in design px from its top-left corner: x to the right, y down. */
  const localOf = React.useCallback(
    (point: { x: number; y: number; z: number }) => {
      const root = rootRef.current;
      if (!root) return null;
      CUT.hit.set(point.x, point.y, point.z);
      root.worldToLocal(CUT.hit);
      const now = live.current;
      return { x: CUT.hit.x / unit + now.windowWidth / 2, y: now.windowHeight / 2 - CUT.hit.y / unit };
    },
    [unit],
  );

  /** Where the ray of a pointer on the canvas meets the plane of the window. */
  const pointFromClient = React.useCallback(
    (clientX: number, clientY: number) => {
      const root = rootRef.current;
      const rect = gl.domElement.getBoundingClientRect();
      if (!root || !rect.width || !rect.height) return null;
      NDC.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
      RAY.setFromCamera(NDC, camera);
      root.updateWorldMatrix(true, false);
      PLANE.setFromNormalAndCoplanarPoint(NORMAL.set(0, 0, 1).transformDirection(root.matrixWorld), WORLD.setFromMatrixPosition(root.matrixWorld));
      return RAY.ray.intersectPlane(PLANE, CUT.hit) ? localOf(CUT.hit) : null;
    },
    [gl, camera, localOf],
  );

  const inside = (point: { x: number; y: number }) => point.x >= 0 && point.y >= 0 && point.x <= live.current.windowWidth && point.y <= live.current.windowHeight;
  /** Whether a point of the window is on its scrollbar: a press there drags the thumb, not the content. */
  const onBar = (point: { x: number; y: number }) => {
    const now = live.current;
    if (!now.hasBar) return false;
    return now.alongX ? point.y >= now.windowHeight - BAR_TRACK : point.x >= now.windowWidth - BAR_TRACK;
  };

  /** Whether what was hit is this window's own: its back, what stands in it, or its scrollbar. A window of its own inside it, and a control that merely stands in front of it, are not. */
  const owns = (object: object | null) =>
    object === backRef.current || standsIn(object, contentRef.current) || standsIn(object, barRef.current);

  /** A press in the window: until the pointer has moved, it is the press of what it went down on. Where the content can move, the press is not the camera's: the pointer may drag the content. */
  const begin = (pointerId: number, point: { x: number; y: number } | null) => {
    if (drag.current || !point || !inside(point) || onBar(point)) return;
    const now = live.current;
    drag.current = beginScrollDrag(pointerId, now.at, now.alongX ? point.x : point.y, now.alongX ? point.y : point.x);
    if (now.moves) holdNavigation?.(pointerId);
  };

  /**
   * Once the drag has begun, the pointer is held so that the content follows it past the window's edge: by the
   * canvas, for a pointer on the page; by the back of the window, for the pointer of a controller, which the
   * scene keeps (Object3D.setPointerCapture) and goes on telling where it is.
   */
  const hold = (pointerId: number, canvas: boolean) => {
    try {
      if (canvas) gl.domElement.setPointerCapture(pointerId);
      else backRef.current?.setPointerCapture?.(pointerId);
    } catch {
      // A pointer that is already up cannot be held: the drag ends on its own.
    }
  };

  const moveTo = (pointerId: number, point: { x: number; y: number } | null) => {
    const held = drag.current;
    const now = live.current;
    if (!held || held.pointerId !== pointerId || !point) return;
    if (held.phase === "press" && !now.moves) return;
    // The thumb of a slider under the pointer keeps its drag: the window does not scroll under a slider dragged along its own axis.
    if (held.phase === "press" && pressDraggedAlong?.(pointerId) === axis) {
      drag.current = { ...held, phase: "held" };
      return;
    }
    const result = dragScroll(held, now.alongX ? point.x : point.y, now.alongX ? point.y : point.x, now.view, now.content, now.slop);
    drag.current = result.drag;
    if (result.began) {
      // It was not a press on what it went down on.
      cancelPress?.(pointerId);
      holdNavigation?.(pointerId);
      hold(pointerId, canvasDown.current.has(pointerId));
      setCursor("grabbing");
    }
    if (result.scroll !== now.at) setScroll(result.scroll);
  };

  const end = (pointerId: number) => {
    canvasDown.current.delete(pointerId);
    seenAt.current.delete(pointerId);
    // What held the pointer of a controller lets it go, when the pointer itself did not end the drag.
    backRef.current?.releasePointerCapture?.(pointerId);
    if (drag.current?.pointerId !== pointerId) return;
    drag.current = null;
    releaseNavigation?.(pointerId);
    setCursor(over.current ? "grab" : "");
  };

  /** Scrolls so that the window shows the control the keyboard focus came to, when it is in this window. */
  const show = React.useCallback(
    (controlId: string) => {
      const content = contentRef.current;
      if (!content) return;
      const target = content.getObjectByName(controlId);
      if (!target) return;
      // The nearest window inside this one that holds the control shows it itself: what this window has to show is that window.
      let holder: THREE.Object3D | null = null;
      for (let node: THREE.Object3D | null = target; node && node !== content; node = node.parent) {
        if (WINDOWS.has(node)) holder = node;
      }
      const place = reachIn(content, holder ?? target, holder ? (WINDOWS.get(holder) ?? null) : null);
      if (!Number.isFinite(place.top)) return;
      const now = live.current;
      const from = (alongX ? place.left : place.top) / unit;
      const to = (alongX ? place.right : place.bottom) / unit;
      setScroll(scrollToShow(now.at, now.view, now.content, from, to));
    },
    [unit, alongX, setScroll],
  );

  // A pointer the canvas holds is followed on the canvas itself, wherever it goes: a press is not read here, it
  // is told by what it went down on (the pointer report), on the canvas and by a controller's ray alike.
  React.useEffect(() => {
    const canvas = gl.domElement;
    const move = (event: PointerEvent) => {
      if (!canvasDown.current.has(event.pointerId)) return;
      moveTo(event.pointerId, pointFromClient(event.clientX, event.clientY));
    };
    const up = (event: PointerEvent) => end(event.pointerId);
    canvas.addEventListener("pointermove", move, true);
    canvas.addEventListener("pointerup", up, true);
    canvas.addEventListener("pointercancel", up, true);
    canvas.addEventListener("lostpointercapture", up, true);
    return () => {
      canvas.removeEventListener("pointermove", move, true);
      canvas.removeEventListener("pointerup", up, true);
      canvas.removeEventListener("pointercancel", up, true);
      canvas.removeEventListener("lostpointercapture", up, true);
    };
    // moveTo and end read the frame they run on, so they are not dependencies.
  }, [gl, pointFromClient]);

  // The wheel: the window takes it while the pointer is over it and its content has somewhere to go. A horizontal
  // window takes a wheel's own delta, or a vertical one while Shift is held, as a 2D one does. Only a wheel the
  // content can take is kept from the page: at an end the page goes on, or the window around this one.
  useSpatialWheel(rootRef, (event) => {
    const now = live.current;
    if (!now.moves) return false;
    const delta = now.alongX ? (event.shiftKey ? event.deltaY : event.deltaX) : event.deltaY;
    const next = wheelScroll(now.at, delta, event.deltaMode, now.view, now.content);
    if (next === now.at) return false;
    setScroll(next);
    return true;
  });

  // What a pointer does over the window, as what it went down on or moves over says so: the one way a
  // controller's ray reaches the window, and on the canvas the way a press is told wherever in the window it is.
  React.useEffect(() => {
    if (!spatial?.subscribePointer) return;
    return spatial.subscribePointer((report) => {
      if (report.type === "down" || report.type === "move") seenAt.current.set(report.pointerId, performance.now());
      if (report.type === "move") {
        // A pointer on the canvas is followed by the canvas itself.
        if (!canvasDown.current.has(report.pointerId) && report.point) moveTo(report.pointerId, localOf(report.point));
        return;
      }
      if (report.type === "down") {
        if (report.onCanvas) canvasDown.current.add(report.pointerId);
        if (drag.current || !report.point) return;
        const point = localOf(report.point);
        if (!point || !owns(report.object) || !inside(point) || onBar(point)) return;
        begin(report.pointerId, point);
        return;
      }
      end(report.pointerId);
    });
    // begin, moveTo, end, inside and owns read the frame they run on, so they are not dependencies.
  }, [spatial, localOf]);

  React.useEffect(() => spatial?.subscribeFocus((controlId) => show(controlId)), [spatial, show]);

  React.useEffect(() => {
    onScroll?.(at);
  }, [at]);

  const laid = React.useRef(laidOut);
  /** The scroll the pointer's hover was last brought up to date with, and the frames left before it is. */
  const settle = React.useRef<{ at: number; frames: number }>({ at: NaN, frames: 0 });
  useFrame(() => {
    const root = rootRef.current;
    const contentGroup = contentRef.current;
    if (!root || !contentGroup) return;
    root.updateWorldMatrix(true, false);

    // The pointer of a controller says where it is from frame to frame. One that has stopped saying so is gone,
    // and the drag it held is over.
    const held = drag.current;
    if (held && !canvasDown.current.has(held.pointerId) && performance.now() - (seenAt.current.get(held.pointerId) ?? 0) > GONE_MS) end(held.pointerId);

    // The window in the world: what cuts the content to it, and what tells a hit from outside it.
    window.halfWidth = (windowWidth * unit) / 2;
    window.halfHeight = (windowHeight * unit) / 2;
    window.inverse.copy(root.matrixWorld).invert();
    WINDOWS.set(root, window);
    const e = root.matrixWorld.elements;
    CUT.right.set(e[0], e[1], e[2]);
    CUT.up.set(e[4], e[5], e[6]);
    CUT.centre.set(e[12], e[13], e[14]);
    // A plane keeps what stands on the side its normal points to, the window's own side.
    if ((camera as THREE.OrthographicCamera).isOrthographicCamera) {
      // Seen without perspective, an edge is a line wherever the viewer stands: the planes are the edge itself, moved out.
      const kx = CUT.right.length();
      const ky = CUT.up.length();
      const right = CUT.right.dot(CUT.centre);
      const up = CUT.up.dot(CUT.centre);
      plane(window.own[0], CUT.right, window.halfWidth * kx - right);
      plane(window.own[1], CUT.flip.copy(CUT.right).negate(), window.halfWidth * kx + right);
      plane(window.own[2], CUT.up, window.halfHeight * ky - up);
      plane(window.own[3], CUT.flip.copy(CUT.up).negate(), window.halfHeight * ky + up);
    } else {
      // Seen in perspective, the window cuts what it shows where its edge is seen from: each plane runs from the
      // eye through an edge, so that a row standing off the face does not show past the edge. In a headset the
      // planes run from midway between the eyes.
      camera.updateWorldMatrix(true, false);
      const eyes = (camera as THREE.ArrayCamera).cameras;
      if (eyes && eyes.length > 1) {
        CUT.eye.set(0, 0, 0);
        for (const eye of eyes) CUT.eye.add(eye.getWorldPosition(CUT.corner));
        CUT.eye.divideScalar(eyes.length);
      } else {
        CUT.eye.setFromMatrixPosition(camera.matrixWorld);
      }
      edge(window.own[0], CUT.right, CUT.up, window.halfWidth);
      edge(window.own[1], CUT.right, CUT.up, -window.halfWidth);
      edge(window.own[2], CUT.up, CUT.right, window.halfHeight);
      edge(window.own[3], CUT.up, CUT.right, -window.halfHeight);
    }

    // How far the content goes, to half a design px: what the frame laid out. What a list says of the rows it
    // does not mount is added to it where it is read.
    const size = cutToWindow(window, contentGroup);
    const width = Math.ceil((Math.max(0, size.right) / unit) * 2 - 1e-6) / 2;
    const height = Math.ceil((Math.max(0, size.bottom) / unit) * 2 - 1e-6) / 2;
    if (width !== laid.current.width || height !== laid.current.height) {
      laid.current = { width, height };
      setLaidOut(laid.current);
    }

    // Where the content stands: its top-left corner inside the room, moved back along the axis by what has been
    // scrolled out of the window, so that what comes next in the content comes into the window.
    const now = live.current;
    contentGroup.position.set(
      (-now.windowWidth / 2 + now.room.left + (now.alongX ? now.at : 0)) * unit,
      (now.windowHeight / 2 - now.room.top + (now.alongX ? 0 : now.at)) * unit,
      0,
    );
    // The content has moved under a pointer that has not: what it is over is worked out again, as a page does
    // after it scrolls, once what moved has been drawn where it is now.
    if (settle.current.at !== now.at) settle.current = { at: now.at, frames: 2 };
    if (settle.current.frames > 0 && --settle.current.frames === 0) get().events.update?.();

    if (thumbRef.current && bar) {
      const t = thumbAt(now.at, now.view, now.content, bar);
      // The scrollbar stands along the edge of the window, outside the room, as long as the room is inside.
      if (now.alongX) {
        thumbRef.current.position.set(((now.room.left - now.room.right) / 2 - now.innerWidth / 2 + t + bar.length / 2) * unit, (-now.windowHeight / 2 + BAR_TRACK / 2) * unit, unit);
      } else {
        thumbRef.current.position.set((now.windowWidth / 2 - BAR_TRACK / 2) * unit, ((now.room.bottom - now.room.top) / 2 + now.innerHeight / 2 - t - bar.length / 2) * unit, unit);
      }
    }
  });

  // ---- pointer handlers

  const backHandlers = {
    onPointerOver: (event: { stopPropagation: () => void }) => {
      event.stopPropagation();
      over.current = true;
      if (live.current.moves) setCursor(drag.current ? "grabbing" : "grab");
    },
    onPointerOut: (event: { stopPropagation: () => void }) => {
      event.stopPropagation();
      over.current = false;
      if (!drag.current) setCursor("");
    },
    onPointerDown: (event: { stopPropagation: () => void; pointerId: number; point: THREE.Vector3; object: THREE.Object3D; nativeEvent?: unknown }) => {
      event.stopPropagation();
      reportPress?.(stack, id);
      spatial?.reportPointer({ type: "down", pointerId: event.pointerId, point: event.point, object: event.object, onCanvas: pointerOnCanvas(event) });
    },
    onPointerMove: (event: { pointerId: number; point: THREE.Vector3; object: THREE.Object3D; nativeEvent?: unknown }) => {
      spatial?.reportPointer({ type: "move", pointerId: event.pointerId, point: event.point, object: event.object, onCanvas: pointerOnCanvas(event) });
    },
    onPointerUp: (event: { pointerId: number }) => spatial?.reportPointer({ type: "up", pointerId: event.pointerId }),
    onPointerCancel: (event: { pointerId: number }) => spatial?.reportPointer({ type: "cancel", pointerId: event.pointerId }),
  };

  /** The scroll that puts the top of the thumb under a point of the window. */
  const dragThumbTo = (event: SpatialSurfacePointerEvent) => {
    const point = event.point ? localOf(event.point) : null;
    if (!point || !bar) return;
    const now = live.current;
    const along = (now.alongX ? point.x - now.room.left : point.y - now.room.top) - bar.length / 2;
    setScroll(scrollAtThumb(along, now.view, now.content, bar));
  };
  /** The thumb is let go: the pointer that dragged it is the camera's again. */
  const letThumb = () => {
    if (thumbDrag.current !== null) releaseNavigation?.(thumbDrag.current);
    thumbDrag.current = null;
  };
  const barHandlers: SpatialSurfaceHandlers = {
    onPointerOver: (event) => {
      event.stopPropagation();
      over.current = true;
      setCursor("grab");
    },
    onPointerOut: (event) => {
      event.stopPropagation();
      over.current = false;
      if (!drag.current) setCursor("");
    },
    onPointerDown: (event) => {
      event.stopPropagation();
      if (event.pointerId === undefined) return;
      event.target?.setPointerCapture?.(event.pointerId);
      thumbDrag.current = event.pointerId;
      // A pointer on the thumb drags the content, never the camera.
      holdNavigation?.(event.pointerId);
      setCursor("grabbing");
      dragThumbTo(event);
    },
    onPointerMove: (event) => {
      event.stopPropagation();
      if (thumbDrag.current !== null && event.pointerId === thumbDrag.current) dragThumbTo(event);
    },
    onPointerUp: (event) => {
      event.stopPropagation();
      if (event.pointerId !== undefined) event.target?.releasePointerCapture?.(event.pointerId);
      letThumb();
      setCursor("grab");
    },
    onPointerCancel: () => {
      letThumb();
      setCursor("");
    },
    onLostPointerCapture: () => {
      letThumb();
      setCursor("");
    },
  };

  const along = alongX ? innerWidth : innerHeight;
  const across = BAR_TRACK * unit;
  const glass = colors.isGlass;
  const range = React.useMemo(() => resolveSpatialShade(colors, "range"), [colors]);
  const thickM = thick * unit;
  // Where the track stands: along the edge of the window, outside the room, as long as the room is inside. A 2D
  // scrollbar is put between the inner border edge and the outer padding edge, so the room lies between it and
  // the content.
  const trackPosition: [number, number, number] = alongX
    ? [((room.left - room.right) / 2) * unit, (-windowHeight / 2 + BAR_TRACK / 2) * unit, unit]
    : [(windowWidth / 2 - BAR_TRACK / 2) * unit, ((room.bottom - room.top) / 2) * unit, unit];

  /** Scrolls so that the window shows the content from \`from\` to \`to\` px along the axis, when it does not. */
  const showAlong = React.useCallback(
    (from: number, to: number) => {
      const now = live.current;
      setScroll(scrollToShow(now.at, now.view, now.content, from, to));
    },
    [setScroll],
  );
  const viewport = React.useMemo<SpatialViewport>(
    () => ({ axis, scroll: at, along: view, across: alongX ? innerHeight : innerWidth, show: showAlong, setContent }),
    [axis, at, view, alongX, innerHeight, innerWidth, showAlong, setContent],
  );

  return (
    <group ref={rootRef} position={where} name={id}>
      <group ref={contentRef}>
        <SpatialWindowContext.Provider value={window}>
          <SpatialViewportContext.Provider value={viewport}>
            <SpatialSurfaceFrameContext.Provider value={frame}>{children}</SpatialSurfaceFrameContext.Provider>
          </SpatialViewportContext.Provider>
        </SpatialWindowContext.Provider>
      </group>
      {bar && (
        <group ref={barRef}>
          {/* .gz-slider__track, stood on end along the edge the content moves towards */}
          <SpatialSurface
            size={alongX ? [along * unit, across] : [across, along * unit]}
            tone="sunken"
            material={material}
            relief={glass ? "flat" : "sunken"}
            finish="plain"
            radius={tokens.radius.full}
            band={0}
            animate={false}
            position={trackPosition}
            hitPadding={0}
            handlers={barHandlers}
          />
          {/* .gz-slider__range: a run of it as long as the window's share of the content */}
          <group ref={thumbRef} position={[0, 0, unit]}>
            <SpatialSurface
              size={alongX ? [bar.length * unit, across - 2 * thickM] : [across - 2 * thickM, bar.length * unit]}
              tone="reward"
              material={material}
              relief="flat"
              depth={0}
              finish="plain"
              border={0}
              band={0}
              radius={tokens.radius.full}
              shade={range}
              animate={false}
            />
          </group>
        </group>
      )}
      {/* The back of the window: what the pointer meets where the content shows nothing, and what holds the pointer of a controller during a drag. */}
      <mesh ref={backRef} position={[0, 0, -0.0004]} {...backHandlers} userData={{ spatialHit: true }}>
        <planeGeometry args={[Math.max(windowWidth * unit, 0.0001), Math.max(windowHeight * unit, 0.0001)]} />
        <meshBasicMaterial visible={false} />
      </mesh>
    </group>
  );
}

export { SpatialScroller };
`;export{e as default};