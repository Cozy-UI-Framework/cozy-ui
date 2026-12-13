var e=`// SpatialLayer: the one floating board of Goozz Spatial. A tooltip, a popover, a menu, a dialog, a sheet and a
// toast are each a board that stands over the scene, beside what opened it or in front of the camera, comes in
// and goes out with the kit's animations, and is reached by the keyboard through the DOM mirror. The component
// that uses a layer gives its kind, its size and its content in design px; the look, the motion, where it goes
// and how it is dismissed are decided here, once, from the rule of each in components.css and glass.css.
import * as React from "react";
import * as THREE from "three";
import { useFrame, useThree, type FilterFunction } from "@react-three/fiber";
import { createSpatialOpenState, reduceSpatialOpen, spatialLayerMounted, type SpatialOpenEvent, type SpatialOpenState, type SpatialOpenTiming } from "./open-state";
import { layerMarkOf, layersFirst, type LayerMark } from "./layer-order";
import { placeSpatialLayer, placeSpatialLayerInView, type LayerMargin, type LayerRect, type SpatialLayerAlign, type SpatialLayerSide, type SpatialLayerView } from "./layer-layout";
import { LAYER_LOOK, LAYER_ORIGIN, LAYER_RULE, SPATIAL_LAYER_DISTANCE, type SpatialLayerKind } from "./layer-rule";
import {
  prefersReducedMotion,
  resolveSpatialLayerMotion,
  resolveSpatialShade,
  type GoozzSpatialMaterial,
  type SpatialLayerMotion,
  type SpatialPose,
  type SpatialTone,
} from "./material";
import { SpatialOrderContext, SpatialSurface, spatialBorderPx } from "./surface";
import { SpatialOverlayContext, SpatialLitMaterial } from "./materials";
import { SpatialLayerMirrorContext, SpatialLayerStackContext, useOptionalSpatialContext, type SpatialLayerRole } from "./input";
import { useSpatialValue } from "./state";
import { useGoozzSpatialTheme } from "./theme";
import { useSpatialPose } from "./use-motion";
import { createPointerShape, extrudeShape } from "./shapes";
import { fadeGroup } from "./group-effects";
import { SpatialScroller, SpatialWindowContext } from "./scroller";

/** Space between the back of a layer anchored to a trigger and the surface the trigger stands on, in metres. */
const ANCHOR_GAP = 0.002;
/** Where a layer's arrow sits in the order of its board: above the face and its paint, like text. */
const ARROW_ORDER = 2.5;
/** Where the layer's frame loop runs: before everything inside the layer, which is placed from where the layer was put this frame. */
const PLACE_FIRST = -1;

/** What a layer is attached to: a 3D object (a trigger's ref), which it stands beside, or "view", the middle of what the camera sees. */
export type SpatialLayerAnchor = "view" | React.RefObject<THREE.Object3D | null> | THREE.Object3D;

export type SpatialLayerProps = {
  kind: SpatialLayerKind;
  /**
   * The board's size in design px. Its height is a number, "fill" for all the room there is (a sheet), or
   * "auto" to grow with the content, the room the rule keeps around it and the border, as the 2D box is sized
   * by what it holds, and no taller than the view: past that the content scrolls, when its rule scrolls.
   */
  size: { width: number; height: number | "fill" | "auto" };
  /**
   * The most a board that grows with its content may grow, in design px: the max-height its 2D rule gives it where
   * that is not the whole view (.gz-map[data-layout="narrow"] .gz-map__panel: max-height min(50%, 230px)). Past it
   * the content scrolls, when its rule scrolls.
   */
  maxHeight?: number;
  /**
   * What the layer is to a screen reader, when the component that opens it is not the rule's own kind: a
   * select's board is the menu's and reads a listbox, as the 2D content does. Default: the rule's own role.
   */
  role?: SpatialLayerRole;
  /** What the layer is attached to. Default "view". */
  anchor?: SpatialLayerAnchor;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The layer's name for a screen reader. The text of a tooltip. */
  label?: string;
  /** Beside an anchor: the side it stands on. Anchored to the view: the edge it stands along, or the middle. */
  side?: SpatialLayerView;
  /** How the layer lines up with its anchor, or inside the room an edge leaves it. */
  align?: SpatialLayerAlign;
  sideOffset?: number;
  /** Space kept free at every edge of the frame, in design px, when the layer is anchored to a trigger. */
  collisionPadding?: number;
  /** Space kept free at every edge of the frame, in design px, when the layer is anchored to the view. */
  margin?: Partial<LayerMargin>;
  /**
   * The room the board keeps around its content at every edge, in design px, where its rule pads it otherwise:
   * for a board of the kit's own that keeps another room than its kind does (.gz-dt__pop keeps --gz-space-2
   * where .gz-popover keeps --gz-space-4).
   */
  padding?: Partial<LayerMargin>;
  /** Whether the rest of the scene is out of reach while the layer is open. The default is what the 2D component does. */
  modal?: boolean;
  /** Whether a press outside closes the layer. The default is what the 2D component does: a tooltip and a toast are not dismissed by one. */
  dismissible?: boolean;
  /** The face a toast is cut from (.gz-toast--success and the like). Every other kind keeps the surface. */
  tone?: SpatialTone;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  /** How far in front of the camera a layer anchored to the view stands, in metres. */
  distance?: number;
  /** The layer's id: a trigger that opens it names it (aria-controls on the mirror). Default: the kind and a generated id. */
  id?: string;
  /** The content of the board, in design px from the top-left corner of the room its rule keeps for it (useSpatialFrame), inside the border. */
  children: React.ReactNode;
  /**
   * A piece of the board that stands outside its window, in the board's own frame: the sticky head of a menu's
   * search (the 2D wrap stands outside the overflow). It is drawn over what the window shows, and takes its room
   * at the head of the board first: the content starts below it, as it does in 2D where a sticky head is in the
   * flow at the top of the scroll, and it slides under the head once the window scrolls.
   */
  unscrolled?: React.ReactNode;
  /** How much of the room the unscrolled piece takes, in design px, from the top of the room its rule keeps. */
  unscrolledHeight?: number;
};

/** The room a floating layer gives its content, in design px: inside its border. Null outside a layer. */
export const SpatialLayerSpaceContext = React.createContext<{ width: number; height: number } | null>(null);

/** The room a floating layer gives its content, in design px, or null when the content is not in a layer. */
export function useSpatialLayerSpace() {
  return React.useContext(SpatialLayerSpaceContext);
}

/**
 * True while a real WebXR session is running. A layer anchored to the view is then put down in the world when it
 * opens and stays there, as a board put in front of someone is: locked to the head, it would swim. On a screen,
 * where the camera is orbited with the pointer, it keeps facing the camera as a 2D overlay faces the viewport.
 */
export const SpatialSessionContext = React.createContext(false);

/* ------------------------------------------------------------------ scratch */

type Scratch = {
  bounds: THREE.Box3;
  own: THREE.Box3;
  inverse: THREE.Matrix4;
  matrix: THREE.Matrix4;
  corner: THREE.Vector3;
  position: THREE.Vector3;
  quaternion: THREE.Quaternion;
  scale: THREE.Vector3;
  xs: Float64Array;
  ys: Float64Array;
  depths: Float64Array;
};
const SCRATCH: Scratch = {
  bounds: new THREE.Box3(),
  own: new THREE.Box3(),
  inverse: new THREE.Matrix4(),
  matrix: new THREE.Matrix4(),
  corner: new THREE.Vector3(),
  position: new THREE.Vector3(),
  quaternion: new THREE.Quaternion(),
  scale: new THREE.Vector3(),
  xs: new Float64Array(8),
  ys: new Float64Array(8),
  depths: new Float64Array(8),
};

/**
 * What an anchor shows of itself, in world space: its meshes, texts and boards, and not the invisible volumes its
 * controls are pressed by. Nor a layer opened from it, where that is declared inside the anchor (a map's sheet,
 * inside the map's own group): a layer stands over the scene, and the scrim of one is as large as the frame, so
 * measured with its anchor it pushed its own board off the stage for good. Null for an object that draws nothing.
 */
function measureAnchor(object: THREE.Object3D, into: THREE.Box3): THREE.Box3 | null {
  object.updateWorldMatrix(true, true);
  into.makeEmpty();
  const walk = (node: THREE.Object3D) => {
    if (node !== object && node.userData.spatialLayer) return;
    const mesh = node as THREE.Mesh;
    if (mesh.isMesh && !mesh.userData.spatialHit && mesh.geometry) {
      if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
      if (mesh.geometry.boundingBox) into.union(SCRATCH.own.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld));
    }
    for (const child of node.children) walk(child);
  };
  walk(object);
  return into.isEmpty() ? null : into;
}

/**
 * For the group a layer's own component holds its trigger in (the menu, the popover, the tooltip and the inventory's
 * tag): the layer is anchored to that group, and drawn at the scale of the control the group holds.
 */
export const SPATIAL_HOLDS_TRIGGER = { spatialHoldsTrigger: true } as const;

/**
 * The scale an anchor draws at, read from the matrices as measureAnchor left them. A group that holds a trigger
 * (SPATIAL_HOLDS_TRIGGER) scales nothing itself: the scale is the largest of the controls it holds, so a trigger that
 * was shrunk opens a board as shrunk, where it stands. Any other anchor is a control's own root and keeps its scale:
 * what the control swells to inside that root is not read.
 */
function drawnScale(object: THREE.Object3D): number {
  let most = 0;
  const of = (node: THREE.Object3D) => {
    SCRATCH.matrix.copy(node.matrixWorld).decompose(SCRATCH.position, SCRATCH.quaternion, SCRATCH.scale);
    most = Math.max(most, Math.abs(SCRATCH.scale.x), Math.abs(SCRATCH.scale.y), Math.abs(SCRATCH.scale.z));
  };
  if (object.userData.spatialHoldsTrigger === true) for (const child of object.children) of(child);
  else of(object);
  return most;
}

/** An rgb(r g b / a) colour of the palette, as three.js writes it: the colour, and the share of it that shows. */
export function rgbaColour(color: string): { color: string; alpha: number } {
  const parts = color.match(/^rgba?\\(\\s*([\\d.]+)[\\s,]+([\\d.]+)[\\s,]+([\\d.]+)(?:\\s*[,/]\\s*([\\d.]+))?/);
  if (!parts) return { color, alpha: 1 };
  return { color: \`rgb(\${parts[1]}, \${parts[2]}, \${parts[3]})\`, alpha: parts[4] === undefined ? 1 : Number(parts[4]) };
}

/** Handlers that keep a press on the board from reaching what is behind it. */
const stop = (event: { stopPropagation: () => void }) => event.stopPropagation();
const nothing = () => {};
const HOLD: Record<"onPointerOver" | "onPointerOut" | "onPointerDown" | "onPointerMove" | "onPointerUp" | "onClick", (event: { stopPropagation: () => void }) => void> = {
  onPointerOver: stop,
  onPointerOut: stop,
  onPointerDown: stop,
  onPointerMove: stop,
  onPointerUp: stop,
  onClick: stop,
};

/** Later layers draw over the scene and over the layers opened before them. */
let sequence = 0;

/** Every layer on stage, so a scrim can tell whether the pointer is on a board: its own, or one of a layer opened over it. */
const ON_STAGE = new Set<THREE.Group>();
const VEIL_HITS: THREE.Intersection[] = [];
/** The trigger each scrim belongs to: a press on it is the trigger's own to act on, not a press outside the layer. */
const TRIGGER_OF = new WeakMap<THREE.Object3D, THREE.Object3D>();

/**
 * True while a scrim asks whether the ray meets an object (its trigger, the board of a layer over it). That object
 * may hold the scrim itself: a map declares its sheet inside the map's own group, and the sheet's anchor is that group.
 * The scrim's own raycast was then asked again from inside the question, which asked it again, with no end.
 */
let asking = false;
/** Whether the ray meets anything of \`object\`, its scrims left out of the answer (see \`asking\`). */
function meets(raycaster: THREE.Raycaster, object: THREE.Object3D): boolean {
  asking = true;
  try {
    VEIL_HITS.length = 0;
    return raycaster.intersectObject(object, true, VEIL_HITS).length > 0;
  } finally {
    asking = false;
  }
}

/**
 * How the scrim of a layer is hit, by a pointer on the screen and by the ray of an XR controller alike (both
 * ask each object what the ray meets and take what is nearest): in front of everything that is not in a layer
 * opened over it, and not at all where the ray meets a board. That is this layer's own board, which the press
 * is meant for, or the board of a layer opened from this one, which stands over it. Nor where it meets the
 * layer's own trigger: opening and closing is what the trigger does itself.
 */
function veilRaycast(this: THREE.Mesh, raycaster: THREE.Raycaster, hits: THREE.Intersection[]) {
  // A scrim met while another one asks what the ray meets is not what is asked (and is full-frame: it would always say yes).
  if (asking) return;
  const layer = layerMarkOf(this);
  if (!layer || !this.parent?.visible) return;
  const trigger = TRIGGER_OF.get(this);
  if (trigger && meets(raycaster, trigger)) return;
  for (const other of ON_STAGE) {
    const board = other.userData.spatialBoard as THREE.Object3D | undefined;
    const over = layerMarkOf(other);
    if (!board || !over || over.order < layer.order || !other.visible) continue;
    if (meets(raycaster, board)) return;
  }
  const first = hits.length;
  THREE.Mesh.prototype.raycast.call(this, raycaster, hits);
  // Before every hit that stands in no layer and in no layer opened over this one: no distance is negative otherwise.
  for (let i = first; i < hits.length; i++) hits[i].distance = -layer.order;
}

/** Says of a filter that Goozz Spatial installed it, so the next layer does not wrap it again. */
const SPATIAL_FILTER = Symbol("spatial");
type Installed = FilterFunction & { [SPATIAL_FILTER]?: true };

/**
 * Makes the pointer reach what it sees first: the layer drawn last is reached first, and what a layer holds
 * out of reach is neither pressed nor hovered (layer-order.ts). It is put on the Canvas's events once, by the
 * first layer to mount, and stays: with no layer on stage it changes nothing. The filter of the app, if it has
 * one, keeps running first, as it did.
 */
function orderPointerHits(put: (events: { filter: FilterFunction }) => void, current: FilterFunction | undefined) {
  if ((current as Installed | undefined)?.[SPATIAL_FILTER]) return;
  const theirs = current;
  const ours: Installed = (hits, state) => {
    const kept = theirs ? theirs(hits, state) : hits;
    return ON_STAGE.size ? layersFirst(kept) : kept;
  };
  ours[SPATIAL_FILTER] = true;
  put({ filter: ours });
}

/**
 * The one floating board of Goozz Spatial. See the top of this file.
 */
function SpatialLayer({
  kind,
  id: idGiven,
  size,
  maxHeight,
  role: roleGiven,
  anchor = "view",
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  label,
  side,
  align,
  sideOffset,
  collisionPadding = 8,
  margin,
  padding: paddingGiven,
  modal,
  dismissible,
  tone,
  material,
  distance = SPATIAL_LAYER_DISTANCE,
  children,
  unscrolled,
  unscrolledHeight = 0,
}: SpatialLayerProps) {
  const generated = \`\${kind}-\${React.useId()}\`;
  const id = idGiven ?? generated;
  const theme = useGoozzSpatialTheme(material);
  const { colors, tokens, px } = theme;
  const glass = colors.isGlass;
  const camera = useThree((state) => state.camera);
  const setEvents = useThree((state) => state.setEvents);
  const canvasState = useThree((state) => state.get);
  const invalidate = useThree((state) => state.invalidate);
  const spatial = useOptionalSpatialContext();
  const registerMirror = spatial?.registerMirror;
  const unregisterMirror = spatial?.unregisterMirror;
  const subscribePress = spatial?.subscribePress;
  const parentLayer = React.useContext(SpatialLayerMirrorContext);
  const parentStack = React.useContext(SpatialLayerStackContext);
  const inSession = React.useContext(SpatialSessionContext);
  const stack = React.useMemo(() => [...parentStack, id], [parentStack, id]);

  const rule = LAYER_RULE[kind];
  const look = LAYER_LOOK[kind];
  const toView = anchor === "view";
  const sideWanted: SpatialLayerView = side ?? rule.side;
  const role = roleGiven ?? rule.role;
  const isModal = modal ?? rule.modal;
  const canDismiss = dismissible ?? rule.dismissible;
  const thickness = (look.depth === "frame" ? tokens.border.frame : look.depth) * px(1);
  const face = kind === "tooltip" ? "tooltip" : (tone ?? "surface");
  const shade = look.shade ? resolveSpatialShade(colors, look.shade) : undefined;
  const scrim = rgbaColour(colors.overlay);

  // The content is kept inside the border of the board, in the room its rule pads around it — or in the room the
  // board is given instead.
  const border = spatialBorderPx(look.finish, glass, tokens);
  const pad: LayerMargin = { ...rule.padding, ...paddingGiven };
  /** How tall the board is with no content in it: its border, the room the rule keeps around the content, and what stands outside the window. */
  const empty = 2 * border + pad.top + pad.bottom + unscrolledHeight;
  /** How tall the board is once it has grown with its content (size.height "auto"); null until the content has been measured. */
  const [grown, setGrown] = React.useState<number | null>(null);
  const grownRef = React.useRef(grown);
  grownRef.current = grown;

  // What the layer ended up with, and whether it has been placed once.
  const [space, setSpace] = React.useState({ width: size.width, height: typeof size.height === "number" ? size.height : 0 });
  const spaceRef = React.useRef(space);
  spaceRef.current = space;
  const [placed, setPlaced] = React.useState(false);
  const placedRef = React.useRef(false);
  /** Says the layer has been placed once, so its board can be drawn. */
  const spaceReady = React.useCallback(() => {
    if (placedRef.current) return;
    placedRef.current = true;
    setPlaced(true);
  }, []);

  // ---- open, and the animations that come with it

  const motion = React.useMemo(
    () => resolveSpatialLayerMotion(kind === "sheet" ? (\`sheet-\${sideWanted}\` as SpatialLayerMotion) : kind, tokens, space),
    [kind, sideWanted, tokens, space],
  );
  const overlay = React.useMemo(() => resolveSpatialLayerMotion("overlay", tokens), [tokens]);

  const [open, setOpen] = useSpatialValue(controlledOpen, defaultOpen, onOpenChange);
  const timing = React.useMemo<SpatialOpenTiming>(
    () => (prefersReducedMotion() ? { enterMs: 0, exitMs: 0 } : { enterMs: motion.enter.durationMs, exitMs: motion.exit.durationMs }),
    [motion],
  );
  const timingRef = React.useRef(timing);
  timingRef.current = timing;
  const [state, dispatch] = React.useReducer((state: SpatialOpenState, event: SpatialOpenEvent) => reduceSpatialOpen(state, event, timingRef.current), open, (initial) =>
    createSpatialOpenState(initial, timing),
  );
  const stateRef = React.useRef(state);
  stateRef.current = state;
  React.useLayoutEffect(() => {
    dispatch({ type: "set", open });
  }, [open]);
  const mounted = spatialLayerMounted(state);

  // Every opening and every closing is a new run of its animation.
  const runs = React.useRef({ open: 0, close: 0, seen: open });
  if (runs.current.seen !== open) {
    runs.current.seen = open;
    if (open) runs.current.open += 1;
    else runs.current.close += 1;
  }
  const enterPose = useSpatialPose(motion.enter, runs.current.open, open);
  const exitPose = useSpatialPose(motion.exit, runs.current.close, !open);
  const veilIn = useSpatialPose(overlay.enter, runs.current.open, open);
  const veilOut = useSpatialPose(overlay.exit, runs.current.close, !open);
  // Above the scene and above every layer opened before it.
  const order = React.useMemo(() => ++sequence * 100, [runs.current.open]);
  // What the pointer makes of what stands in the layer: its board holds what is behind it out of reach, and
  // so does the whole scrim of a modal layer.
  const scrimMark = React.useMemo<LayerMark>(() => ({ order, solid: isModal }), [order, isModal]);
  const boardMark = React.useMemo<LayerMark>(() => ({ order, solid: true }), [order]);
  // The root and its board carry their marks from the frame they are first drawn, before the frame loop below has
  // marked them: a layer declared inside its own anchor is left out of what the anchor shows from its first frame.
  const rootData = React.useMemo(() => ({ spatialLayer: scrimMark }), [scrimMark]);
  const boardData = React.useMemo(() => ({ spatialLayer: boardMark }), [boardMark]);

  const close = React.useCallback(() => setOpen(false), [setOpen]);

  React.useEffect(() => {
    orderPointerHits((events) => setEvents(events), canvasState().events.filter);
  }, [setEvents, canvasState]);

  // The keyboard reaches the layer through the DOM mirror: a node with its role, holding the nodes of what is inside it.
  React.useEffect(() => {
    if (!mounted || !role || !registerMirror || !unregisterMirror) return;
    registerMirror({ id, kind: "layer", role, label: label ?? kind, modal: isModal, onClose: canDismiss ? close : undefined, autoFocus: role !== "tooltip", layer: parentLayer ?? undefined });
    return () => unregisterMirror(id);
  }, [mounted, role, registerMirror, unregisterMirror, id, label, kind, isModal, canDismiss, close, parentLayer]);

  // A press on any 3D control outside the layer closes it, unless the control is the layer's own trigger.
  React.useEffect(() => {
    if (!mounted || !canDismiss || !subscribePress) return;
    return subscribePress((layers, pressed) => {
      if (layers.includes(id)) return;
      const object = anchor === "view" ? null : "current" in anchor ? anchor.current : anchor;
      // The anchor is the layer's trigger, named with its control's id, or holds what was pressed.
      if (object && (object.name === pressed || object.getObjectByName(pressed))) return;
      close();
    });
  }, [mounted, canDismiss, subscribePress, id, anchor, close]);

  // ---- where the layer goes

  const rootRef = React.useRef<THREE.Group>(null);
  const poseRef = React.useRef<THREE.Group>(null);
  const veilRef = React.useRef<THREE.Mesh>(null);
  const veilMaterial = React.useRef<THREE.MeshBasicMaterial>(null);
  const arrowRef = React.useRef<THREE.Mesh>(null);
  /** Where a view layer was put down in a session, until it closes. */
  const putDown = React.useRef<{ position: THREE.Vector3; quaternion: THREE.Quaternion } | null>(null);
  if (!open) putDown.current = null;
  const faded = React.useRef(1);
  const arrowAt = React.useRef(0);
  /** Frames left before what the pointer is over is worked out again: the board has to have been drawn once, at its place. */
  const settle = React.useRef(0);

  const arrow = rule.arrow;
  const arrowGeometry = React.useMemo(
    () => (arrow ? extrudeShape(createPointerShape((arrow[0] / 2) * px(1), 0, arrow[1] * px(1)), thickness) : null),
    [arrow, px, thickness],
  );
  React.useEffect(() => () => arrowGeometry?.dispose(), [arrowGeometry]);

  useFrame((_, delta) => {
    if (stateRef.current.phase === "enter" || stateRef.current.phase === "exit") dispatch({ type: "tick", ms: Math.min(delta, 0.1) * 1000 });

    // In a headset the renderer's camera is an array of one camera per eye; the first stands for the view.
    const eye = ((camera as THREE.ArrayCamera).cameras?.[0] ?? camera) as THREE.PerspectiveCamera;
    eye.updateWorldMatrix(true, false);
    SCRATCH.inverse.copy(eye.matrixWorld).invert();
    const projection = eye.projectionMatrix.elements;
    if (projection[0] === 0 || projection[5] === 0) return;
    const unit = px(1);
    const { xs, ys, depths } = SCRATCH;

    // How far the front of the board is from the camera, and at what scale the layer is drawn.
    let depth = distance;
    let scale = 1;
    let anchorRect: LayerRect | null = null;
    const object = anchor === "view" ? null : "current" in anchor ? anchor.current : anchor;
    // An anchor that shows nothing, or stands behind the camera, takes its layer out of sight until it is back.
    let hidden = false;
    const near = eye.near + 0.01;
    // Out of sight, and said to be placed: the board is not left standing where it was declared, empty.
    const hide = () => {
      if (rootRef.current) rootRef.current.visible = false;
      spaceReady();
    };
    if (!toView && object) {
      const bounds = measureAnchor(object, SCRATCH.bounds);
      hidden = !bounds;
      if (!bounds) {
        hide();
        return;
      }
      let back = 0;
      for (let i = 0; i < 8; i++) {
        SCRATCH.corner.set(i & 1 ? bounds.max.x : bounds.min.x, i & 2 ? bounds.max.y : bounds.min.y, i & 4 ? bounds.max.z : bounds.min.z).applyMatrix4(SCRATCH.inverse);
        depths[i] = -SCRATCH.corner.z;
        if (depths[i] <= near) hidden = true;
        xs[i] = SCRATCH.corner.x;
        ys[i] = SCRATCH.corner.y;
        if (!hidden) back = Math.max(back, depths[i]);
      }
      if (hidden) {
        hide();
        return;
      }
      // A layer is drawn at the scale of what it is anchored to, so it keeps its size next to a trigger that shrinks.
      scale = Math.max(drawnScale(object), 1e-3);
      // Just in front of the surface the anchor stands on: the layer grows out of the same place as its trigger.
      depth = Math.max(near, back - thickness * scale - ANCHOR_GAP);
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (let i = 0; i < 8; i++) {
        const k = depth / depths[i];
        minX = Math.min(minX, xs[i] * k);
        maxX = Math.max(maxX, xs[i] * k);
        minY = Math.min(minY, ys[i] * k);
        maxY = Math.max(maxY, ys[i] * k);
      }
      anchorRect = { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
    }

    // The frame at that depth, in design px, its origin at the bottom left.
    const frameUnit = unit * scale;
    const frame: LayerRect = { x: 0, y: 0, width: (2 * depth) / projection[0] / frameUnit, height: (2 * depth) / projection[5] / frameUnit };
    // A board that grows with its content takes what the content measured, and no more than its rule lets it or
    // the frame leaves.
    const auto = Math.min(grownRef.current ?? empty, maxHeight ?? Infinity, Math.max(0, frame.height - 2 * collisionPadding));
    const wanted = { width: size.width, height: size.height === "fill" ? frame.height : size.height === "auto" ? auto : size.height };
    let box: LayerRect;
    let side: SpatialLayerSide = sideWanted === "center" ? "bottom" : sideWanted;
    if (anchorRect && object) {
      const placement = placeSpatialLayer(
        { x: anchorRect.x / frameUnit + frame.width / 2, y: anchorRect.y / frameUnit + frame.height / 2, width: anchorRect.width / frameUnit, height: anchorRect.height / frameUnit },
        wanted,
        frame,
        { side: sideWanted as SpatialLayerSide, align: align ?? rule.align, sideOffset: sideOffset ?? rule.offset, collisionPadding },
      );
      box = placement.box;
      side = placement.side;
      // The arrow points at the anchor from along the edge that faces it, kept inside that edge.
      const across = side === "top" || side === "bottom";
      const room = (across ? box.width : box.height) - 2 * tokens.radius.lg;
      arrowAt.current = Math.max(tokens.radius.lg, Math.min(tokens.radius.lg + room, (across ? anchorRect.x + anchorRect.width / 2 : anchorRect.y + anchorRect.height / 2) / frameUnit + (across ? frame.width : frame.height) / 2 - (across ? box.x : box.y)));
    } else {
      box = placeSpatialLayerInView(wanted, frame, { view: sideWanted, margin: { ...rule.margin, ...margin }, align: align ?? rule.align, stretch: rule.stretch });
    }
    const width = Math.round(box.width * 2) / 2;
    const height = Math.round(box.height * 2) / 2;
    const next = { width, height };
    if (width !== spaceRef.current.width || height !== spaceRef.current.height) {
      spaceRef.current = next;
      setSpace(next);
    }
    spaceReady();

    // The centre of the board, in camera space, then in the world.
    const cx = (box.x + box.width / 2 - frame.width / 2) * frameUnit;
    const cy = (box.y + box.height / 2 - frame.height / 2) * frameUnit;
    const root = rootRef.current;
    if (!root) return;
    root.visible = !hidden;
    root.userData.spatialLayer = scrimMark;
    root.userData.spatialBoard = poseRef.current;
    if (hidden) return;
    if (!toView || !inSession) {
      SCRATCH.position.set(cx, cy, -depth).applyMatrix4(eye.matrixWorld);
      eye.getWorldQuaternion(SCRATCH.quaternion);
      putDown.current = null;
    } else if (!putDown.current) {
      SCRATCH.position.set(cx, cy, -depth).applyMatrix4(eye.matrixWorld);
      eye.getWorldQuaternion(SCRATCH.quaternion);
      putDown.current = { position: SCRATCH.position.clone(), quaternion: SCRATCH.quaternion.clone() };
    } else {
      SCRATCH.position.copy(putDown.current.position);
      SCRATCH.quaternion.copy(putDown.current.quaternion);
    }
    // The layer is placed in the world whatever branch of the scene it was declared in, at the scale of its anchor.
    root.matrixWorld.compose(SCRATCH.position, SCRATCH.quaternion, SCRATCH.scale.setScalar(scale));
    root.matrixWorldNeedsUpdate = true;

    // Behind the board, a plane as large as the frame: the scrim of a modal layer, or the unseen ground a press
    // outside lands on. It follows the camera's axis, not the board.
    const behind = thickness + ANCHOR_GAP / scale;
    const veilDepth = depth + thickness * scale + ANCHOR_GAP;
    const veil = veilRef.current;
    if (veil) {
      veil.position.set(-cx / scale, -cy / scale, -behind);
      veil.scale.set((2 * veilDepth) / projection[0] / scale, (2 * veilDepth) / projection[5] / scale, 1);
      // What the layer is anchored to is its trigger, as far as the scrim is concerned.
      if (object) TRIGGER_OF.set(veil, object);
      else TRIGGER_OF.delete(veil);
    }
    if (veilMaterial.current) {
      // .gz-overlay: var(--gz-overlay), and color-mix(in srgb, var(--gz-overlay) 70%, transparent) under Liquid Glass.
      veilMaterial.current.opacity = isModal ? scrim.alpha * (glass ? 0.7 : 1) * (open ? veilIn.current : veilOut.current).opacity : 0;
    }

    // The entrance and the exit, from the edge that faces the anchor (CSS transform-origin of the Radix content).
    const poseGroup = poseRef.current;
    if (poseGroup) {
      poseGroup.userData.spatialLayer = boardMark;
      const pose: SpatialPose = open ? enterPose.current : exitPose.current;
      const origin = toView || kind === "sheet" ? { x: 0.5, y: 0.5 } : LAYER_ORIGIN[side];
      const w = spaceRef.current.width * unit;
      const h = spaceRef.current.height * unit;
      poseGroup.position.set(pose.x * unit + origin.x * w * (1 - pose.scaleX), pose.y * unit + (1 - origin.y) * h * (1 - pose.scaleY), 0);
      poseGroup.scale.set(pose.scaleX, pose.scaleY, 1);
      poseGroup.rotation.z = (-pose.turn * Math.PI) / 180;
      if (pose.opacity !== faded.current) {
        fadeGroup(poseGroup, pose.opacity);
        faded.current = pose.opacity;
      }
    }

    const arrowMesh = arrowRef.current;
    if (arrowMesh) {
      const w = spaceRef.current.width * unit;
      const h = spaceRef.current.height * unit;
      const at = arrowAt.current * unit;
      if (side === "top") {
        arrowMesh.position.set(at - w / 2, -h / 2, 0);
        arrowMesh.rotation.set(0, 0, Math.PI);
      } else if (side === "bottom") {
        arrowMesh.position.set(at - w / 2, h / 2, 0);
        arrowMesh.rotation.set(0, 0, 0);
      } else if (side === "left") {
        arrowMesh.position.set(w / 2, at - h / 2, 0);
        arrowMesh.rotation.set(0, 0, -Math.PI / 2);
      } else {
        arrowMesh.position.set(-w / 2, at - h / 2, 0);
        arrowMesh.rotation.set(0, 0, Math.PI / 2);
      }
    }

    if (settle.current > 0 && --settle.current === 0) canvasState().events.update?.();
  }, PLACE_FIRST);

  const shown = mounted && placed;

  React.useEffect(() => {
    if (!shown) return;
    const root = rootRef.current;
    if (!root) return;
    ON_STAGE.add(root);
    // What the pointer is over is worked out again once the board has been drawn at its place, so that what
    // the layer has just covered is no longer hovered.
    settle.current = 2;
    invalidate();
    return () => {
      ON_STAGE.delete(root);
      canvasState().events.update?.();
    };
  }, [shown, canvasState, invalidate]);

  /** The room the board gives its content, in design px: the board inside its border. */
  const room = React.useMemo(
    () => ({ width: Math.max(0, space.width - 2 * border), height: Math.max(0, space.height - 2 * border) }),
    [space.width, space.height, border],
  );

  if (!shown) return null;

  const w = space.width * px(1);
  const h = space.height * px(1);
  return (
    <group ref={rootRef} matrixAutoUpdate={false} matrixWorldAutoUpdate={false} name={id} userData={rootData}>
      <mesh
        ref={veilRef}
        raycast={veilRaycast}
        renderOrder={order - 1}
        // Over, out and move do nothing on the scrim. They make it part of what a pointer move asks, so that
        // what a modal layer holds out of reach is not hovered either.
        onPointerOver={nothing}
        onPointerOut={nothing}
        onPointerMove={nothing}
        onPointerDown={(event) => {
          // A modal layer's scrim keeps the press from the scene; whether the press closes is the rule's to say.
          if (isModal) event.stopPropagation();
          if (canDismiss) close();
        }}
      >
        <planeGeometry args={[1, 1]} />
        {/* The one material a layer makes itself: it stands outside the board, and is never tested against depth. */}
        <meshBasicMaterial ref={veilMaterial} color={scrim.color} transparent opacity={0} depthTest={false} depthWrite={false} toneMapped={false} />
      </mesh>
      <group ref={poseRef} userData={boardData}>
        <SpatialOverlayContext.Provider value={order}>
          <SpatialOrderContext.Provider value={order}>
            <SpatialLayerMirrorContext.Provider value={id}>
              <SpatialLayerStackContext.Provider value={stack}>
                <SpatialLayerSpaceContext.Provider value={room}>
                  <SpatialSurface
                    size={[w, h]}
                    tone={face}
                    finish={look.finish}
                    shade={shade}
                    material={material}
                    depth={look.depth === "frame" ? tokens.border.frame : look.depth}
                    band={0}
                    wall={colors.outline}
                    animate={false}
                    handlers={HOLD}
                    name={\`\${id}-board\`}
                  >
                    {/* What the board holds: cut to the board, inside its border, and scrolling when the rule of the board scrolls.
                        The board is placed in the world wherever the layer was declared, so it is a world of its own for windows
                        too: what it holds is cut by the windows the board declares, never by the one the layer was opened in. */}
                    <SpatialWindowContext.Provider value={null}>
                    <SpatialScroller
                      width={room.width}
                      height={room.height}
                      // The window is the whole room, the scrollbar beside the head too; the content starts below what
                      // stands outside the window, as a 2D row starts below a sticky head, and scrolls up under it.
                      padding={{ ...pad, top: pad.top + unscrolledHeight }}
                      scrollable={rule.scrolls}
                      onMeasure={(content) => {
                        const total = content.height + pad.top + pad.bottom + 2 * border + unscrolledHeight;
                        if (grown !== total) setGrown(total);
                      }}
                    >
                      {children}
                    </SpatialScroller>
                    </SpatialWindowContext.Provider>
                    {/* What stands outside the window, over what it shows (the sticky head of a menu's search). */}
                    {unscrolled}
                  </SpatialSurface>
                </SpatialLayerSpaceContext.Provider>
              </SpatialLayerStackContext.Provider>
            </SpatialLayerMirrorContext.Provider>
          </SpatialOrderContext.Provider>
        </SpatialOverlayContext.Provider>
        {/* The arrow of a popover and a tooltip (Radix Arrow): hidden under Liquid Glass, as glass.css hides it. */}
        {arrowGeometry && !glass && (
          <mesh ref={arrowRef} geometry={arrowGeometry} renderOrder={order + ARROW_ORDER}>
            {/* .gz-popover__arrow is the outline colour; .gz-tooltip__arrow is the tag's own. */}
            <SpatialLitMaterial color={kind === "tooltip" ? colors.tooltip : colors.outline} />
          </mesh>
        )}
      </group>
    </group>
  );
}

export { SpatialLayer };
`;export{e as default};