var e=`// Pure state machines for Goozz Spatial controls (shared across Desktop 3D, VR ray, AR and Keyboard/DOM mirror)
// and AR placement flow (preview -> place -> reposition). Zero DOM or Three.js dependencies so tests run in Node.

export type SpatialInputMode = "desktop" | "vr" | "ar";

export type SpatialControlPhase = "idle" | "hovered" | "pressed";

export type SpatialControlState = {
  phase: SpatialControlPhase;
  focused: boolean;
  disabled: boolean;
  pending: boolean;
  activePointerId: number | null;
};

export type SpatialControlEvent =
  | { type: "pointerEnter" }
  | { type: "pointerLeave" }
  | { type: "pointerDown"; pointerId?: number }
  | { type: "pointerUp"; pointerId?: number }
  | { type: "pointerCancel" }
  | { type: "focus" }
  | { type: "blur" }
  | { type: "keyActivate" }
  | { type: "sync"; disabled: boolean; pending: boolean };

export type SpatialControlTransition = {
  state: SpatialControlState;
  action: "none" | "press" | "release" | "activate" | "cancel";
};

export function createSpatialControlState(disabled = false, pending = false): SpatialControlState {
  return { phase: "idle", focused: false, disabled, pending, activePointerId: null };
}

export function reduceSpatialControl(
  state: SpatialControlState,
  event: SpatialControlEvent,
): SpatialControlTransition {
  if (event.type === "sync") {
    const blocked = event.disabled || event.pending;
    if (blocked && state.phase === "pressed") {
      return {
        state: { ...state, disabled: event.disabled, pending: event.pending, phase: "idle", activePointerId: null },
        action: "cancel",
      };
    }
    return {
      state: { ...state, disabled: event.disabled, pending: event.pending, phase: blocked ? "idle" : state.phase },
      action: "none",
    };
  }

  const blocked = state.disabled || state.pending;

  switch (event.type) {
    case "focus":
      return { state: { ...state, focused: !state.disabled }, action: "none" };
    case "blur":
      return { state: { ...state, focused: false }, action: "none" };
    case "pointerEnter":
      if (blocked) return { state, action: "none" };
      return { state: { ...state, phase: state.phase === "pressed" ? "pressed" : "hovered" }, action: "none" };
    case "pointerLeave":
      if (state.phase === "pressed") {
        return { state: { ...state, phase: "idle", activePointerId: null }, action: "cancel" };
      }
      return { state: { ...state, phase: "idle" }, action: "none" };
    case "pointerDown":
      if (blocked) return { state, action: "none" };
      return {
        state: { ...state, phase: "pressed", activePointerId: event.pointerId ?? 0 },
        action: "press",
      };
    case "pointerUp": {
      if (state.phase !== "pressed") return { state, action: "none" };
      if (event.pointerId != null && state.activePointerId != null && event.pointerId !== state.activePointerId) {
        return { state, action: "none" };
      }
      return {
        state: { ...state, phase: blocked ? "idle" : "hovered", activePointerId: null },
        action: blocked ? "cancel" : "activate",
      };
    }
    case "pointerCancel":
      if (state.phase !== "pressed") return { state: { ...state, phase: "idle", activePointerId: null }, action: "none" };
      return { state: { ...state, phase: "idle", activePointerId: null }, action: "cancel" };
    case "keyActivate":
      if (blocked) return { state, action: "none" };
      return { state, action: "activate" };
  }
}

/* ------------------------------------------------------------------ slider */

/** The keys that move a slider (Radix Slider): an arrow is one step, ten with Shift; Page Up and Down are ten steps. */
export type SpatialSliderKey = "decrement" | "increment" | "pageDown" | "pageUp" | "min" | "max";

const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));
const clamp01 = (n: number) => clamp(n, 0, 1);

/** Decimal places it takes to write \`n\`: 1 and 0.25 have none and two. */
function decimalPlaces(n: number): number {
  const [base, exponent] = String(n).split("e");
  return Math.max(0, (base.split(".")[1]?.length ?? 0) - Number(exponent ?? 0));
}

/** A slider value rounded to what its step can write, so a step of 0.1 lands on 0.3 and not on 0.30000000000000004. */
function snap(value: number, min: number, step: number): number {
  return Number(value.toFixed(Math.min(15, Math.max(decimalPlaces(min), decimalPlaces(step)))));
}

/** Where a value sits on its track: 0 at min, 1 at max. */
export function sliderFractionOf(value: number, min: number, max: number): number {
  const span = max - min;
  return span > 0 ? clamp01((value - min) / span) : 0;
}

/** The value a slider takes when its thumb is put at \`fraction\` of the track (0 to 1), snapped to its step. */
export function sliderValueAt(fraction: number, min: number, max: number, step: number): number {
  const span = max - min;
  if (!(span > 0)) return min;
  const size = step > 0 ? step : 1;
  return clamp(snap(min + Math.round((clamp01(fraction) * span) / size) * size, min, size), min, max);
}

/** The value one key gives a slider: one step, or ten, the way of the key; min and max for Home and End. */
export function sliderStepped(value: number, key: SpatialSliderKey, min: number, max: number, step: number, shift = false): number {
  if (key === "min") return min;
  if (key === "max") return max;
  const size = (step > 0 ? step : 1) * (key === "pageDown" || key === "pageUp" || shift ? 10 : 1);
  const direction = key === "increment" || key === "pageUp" ? 1 : -1;
  return clamp(snap(value + direction * size, min, step), min, max);
}

export type SpatialSliderDrag = { dragging: boolean; pointerId: number | null };

export type SpatialSliderDragEvent =
  | { type: "down"; pointerId: number }
  | { type: "up"; pointerId: number }
  | { type: "cancel" };

/** Which pointer holds a slider thumb: the one that pressed it, until that pointer releases it or the gesture is cancelled. */
export function reduceSpatialSliderDrag(state: SpatialSliderDrag, event: SpatialSliderDragEvent): SpatialSliderDrag {
  switch (event.type) {
    case "down":
      return { dragging: true, pointerId: event.pointerId };
    case "up":
      return !state.dragging || state.pointerId === event.pointerId ? { dragging: false, pointerId: null } : state;
    case "cancel":
      return { dragging: false, pointerId: null };
  }
}

export type ArPlacementStatus = "idle" | "preview" | "placed";

export type ArPlacementState = {
  status: ArPlacementStatus;
  position: [number, number, number];
  rotationY: number;
};

export type ArPlacementEvent =
  | { type: "startPreview" }
  | { type: "movePreview"; position: [number, number, number] }
  | { type: "rotatePreview"; deltaY: number }
  | { type: "confirmPlace" }
  | { type: "reposition" }
  | { type: "reset" };

export function createArPlacementState(position: [number, number, number] = [0, 0, 0]): ArPlacementState {
  return { status: "idle", position, rotationY: 0 };
}

export function reduceArPlacement(state: ArPlacementState, event: ArPlacementEvent): ArPlacementState {
  switch (event.type) {
    case "startPreview":
      return { ...state, status: "preview" };
    case "movePreview":
      if (state.status !== "preview") return state;
      return { ...state, position: event.position };
    case "rotatePreview":
      if (state.status !== "preview") return state;
      return { ...state, rotationY: state.rotationY + event.deltaY };
    case "confirmPlace":
      if (state.status !== "preview") return state;
      return { ...state, status: "placed" };
    case "reposition":
      return { ...state, status: "preview" };
    case "reset":
      return { status: "idle", position: [0, 0, 0], rotationY: 0 };
  }
}
`;export{e as default};