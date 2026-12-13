var e=`// SpatialField: a field you write in, on a face of the kit (the .gz-input well). What it shows (the text, the
// caret, the selection) is painted to a canvas texture; what it is is a real <input>, or a <textarea> for several
// lines, in the DOM mirror. The browser types, pastes, undoes and composes through that field as it does for the
// 2D one, and the scene paints what it holds. SpatialInput and SpatialTextarea are this, on one line and on several.
import * as React from "react";
import * as THREE from "three";
import { colorWithAlpha, resolveSpatialKeyframes, type GoozzSpatialMaterial, type SpatialFeedback, type SpatialSurfaceState } from "./material";
import { SpatialLayerMirrorContext, useOptionalSpatialContext, useSpatialPointerVoice, type SpatialFieldHandle } from "./input";
import { wheelScroll } from "./scroll-state";
import { useSpatialValue } from "./state";
import { facePointOf, SPATIAL_FIELD_FOCUS_KEEP, SpatialSurface, spatialBorderPx, useSpatialPlacement, type SpatialBox, type SpatialSurfaceHandlers, type SpatialSurfacePointerEvent } from "./surface";
import { SpatialCast } from "./cast";
import { caretAnchor, caretEdge, caretTo, fieldWheel, lineCaretStep, moveCaret, offsetAtPoint, SPATIAL_CARET_PX, wordAround, type SpatialCaret, type SpatialCaretStep } from "./text-state";
import { SpatialTextEntry, type SpatialFieldView } from "./text-entry";
import { lineHeightPx } from "./text-style";
import { useGoozzSpatialTheme } from "./theme";
import { useSpatialPose } from "./use-motion";
import { useSpatialWheel } from "./wheel";

/**
 * .gz-input, as the kit writes it: --gz-size-control-md tall at the least; --gz-space-2 above and below its text
 * and --gz-space-4 on either side, inside a --gz-border-thick border; a flush 3px ring of --gz-danger at 25%
 * while it is invalid; under Liquid Glass --gz-surface-top kept at 88% with the focus (glass.css). A textarea is
 * 96px tall at the least. The demos of the kit give a field max-w-sm: 384px.
 */
export const FIELD = {
  height: "controlMd",
  padding: { x: "4", y: "2" },
  invalidAlpha: 0.25,
  focusKeep: SPATIAL_FIELD_FOCUS_KEEP,
  /** The light line under a field (.gz-input: 0 2px 0 color-mix(in srgb, var(--gz-surface-top) 70%, transparent)). */
  light: { y: 2, keep: 0.7 },
  minHeight: 96,
  width: 384,
} as const;

/** .gz-input changes its face with the pointer and the focus, never its shape: no lift and no filter in any state. */
const STILL: SpatialFeedback = { brightness: 1, saturate: 1, scaleX: 1, scaleY: 1, lift: null };

/** Where a line's ends are reached with Cmd: a Mac. Home and End only scroll there. */
const MAC = typeof navigator !== "undefined" && /mac/i.test(navigator.platform ?? "");

export type UseSpatialFieldOptions = {
  id: string;
  /** The accessible name of the field. A field shows the words around it with SpatialText, not its own name. */
  label: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Whether the field writes on several lines, as a textarea does. */
  multiline?: boolean;
  masked?: boolean;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  required?: boolean;
  maxLength?: number;
};

export type SpatialFieldState = {
  value: string;
  /** The caret and the selection, as the DOM field holds them. */
  caret: SpatialCaret;
  focused: boolean;
  hovered: boolean;
  /** The group the field stands in: the ray of a pointer is read in its space. */
  root: React.RefObject<THREE.Group | null>;
  /** Where the text was laid out on the last render of its painter: read by the pointer handlers. */
  view: React.MutableRefObject<SpatialFieldView | null>;
  /** For the hit volume of the field's face. */
  handlers: SpatialSurfaceHandlers;
  /** A scroll of the text a wheel asked for, to hand to SpatialTextEntry. */
  scrollTo: { at: number } | null;
  /** Brings the keyboard focus to the DOM field of the field. */
  focus: () => void;
  /** Puts the caret at \`start\`, or the selection from \`start\` to \`end\`. */
  select: (start: number, end?: number, direction?: SpatialCaret["direction"]) => void;
};

/**
 * The state of a field you write in: its value (controlled with \`value\`, kept by the field from \`defaultValue\`),
 * the caret and the selection its DOM field holds, and what the pointer does on the face. The DOM field is a real
 * one in the mirror (kind "textbox"): the browser's own typing, paste, undo and IME, a grapheme or a word at a time
 * by the keyboard; a field that wraps moves its caret by its own lines with Up, Down, Home and End, since the lines
 * it shows are laid out by the scene and not by the browser.
 */
export function useSpatialField({
  id,
  label,
  value,
  defaultValue = "",
  onValueChange,
  multiline = false,
  masked = false,
  placeholder,
  disabled = false,
  readOnly = false,
  invalid = false,
  required = false,
  maxLength,
}: UseSpatialFieldOptions): SpatialFieldState {
  const { px, tokens } = useGoozzSpatialTheme();
  const spatial = useOptionalSpatialContext();
  const registerMirror = spatial?.registerMirror;
  const unregisterMirror = spatial?.unregisterMirror;
  const holdPress = spatial?.holdPress;
  const releasePress = spatial?.releasePress;
  const focusMirror = spatial?.focusMirror;
  const layer = React.useContext(SpatialLayerMirrorContext) ?? undefined;
  const voice = useSpatialPointerVoice(id);
  const [current, set] = useSpatialValue(value, defaultValue, onValueChange);
  const [caret, setCaret] = React.useState<SpatialCaret>({ start: 0, end: 0, direction: "none" });
  const [focused, setFocused] = React.useState(false);
  const [hovered, setHovered] = React.useState(false);
  const [scrollTo, setScrollTo] = React.useState<{ at: number } | null>(null);
  // Read on the event they happen, without a render.
  const live = React.useRef({ value: current, caret, multiline, disabled, focused });
  live.current = { value: current, caret, multiline, disabled, focused };
  const root = React.useRef<THREE.Group>(null);
  const view = React.useRef<SpatialFieldView | null>(null);
  const handle = React.useRef<SpatialFieldHandle>({ select: null });
  const hit = React.useMemo(() => new THREE.Vector3(), []);
  // A press drags a selection from where it put the caret; a step by lines keeps the place across the line it aims at.
  const drag = React.useRef<{ pointerId: number; anchor: number } | null>(null);
  /** The pointer whose press the field took, while it is down. A release over the field that did not press it (the end of a drag of a window around it, let go over the field) is not the field's: it takes no focus and plays nothing. */
  const down = React.useRef<number | null>(null);
  const goal = React.useRef<number | null>(null);

  const focus = React.useCallback(() => spatial?.focusMirror(id), [spatial, id]);
  const select = React.useCallback((start: number, end = start, direction: SpatialCaret["direction"] = "none") => {
    goal.current = null;
    handle.current.select?.(start, end, direction);
  }, []);

  // Registered once, and updated in place: a field keeps its place in the tab order as it is written in.
  React.useEffect(() => () => unregisterMirror?.(id), [id, unregisterMirror]);
  React.useEffect(() => {
    registerMirror?.({
      id,
      kind: "textbox",
      label,
      value: current,
      multiline,
      masked,
      placeholder,
      disabled,
      readOnly,
      invalid,
      required,
      maxLength,
      onChange: set,
      onSelection: setCaret,
      onKeyDown: (event) => {
        if (!multiline || event.nativeEvent.isComposing) return;
        const step: SpatialCaretStep | null = lineCaretStep(event.key, { meta: event.metaKey, ctrl: event.ctrlKey, alt: event.altKey }, MAC);
        if (!step) {
          // Any other key is the browser's own: the place a step by lines aimed at is forgotten.
          goal.current = null;
          return;
        }
        const seen = view.current;
        if (!seen) return;
        event.preventDefault();
        const now = live.current;
        const moved = moveCaret(seen.layout, caretEdge(now.caret), step, goal.current);
        goal.current = moved.goal;
        const anchor = event.shiftKey ? caretAnchor(now.caret) : moved.offset;
        handle.current.select?.(Math.min(anchor, moved.offset), Math.max(anchor, moved.offset), anchor === moved.offset ? "none" : moved.offset < anchor ? "backward" : "forward");
      },
      onFocusChange: (on) => setFocused(on && !disabled),
      handle: handle.current,
      layer,
    });
  }, [id, label, current, multiline, masked, placeholder, disabled, readOnly, invalid, required, maxLength, set, registerMirror, layer]);

  /** The offset of the value a pointer event stands at: where its ray meets the face, in the text's own box. */
  const offsetAt = React.useCallback(
    (event: SpatialSurfacePointerEvent): number | null => {
      const group = root.current;
      const seen = view.current;
      if (!group || !seen || !event.ray || !facePointOf(group, event.ray, hit)) return null;
      // Metres in the group's space, y up, to design px of the text: along its line and down its lines, the scroll taken out.
      const along = hit.x / px(1) + seen.face[0] / 2 - seen.box.x + (multiline ? 0 : seen.scroll);
      const down = seen.face[1] / 2 - hit.y / px(1) - seen.box.y + (multiline ? seen.scroll : 0);
      return offsetAtPoint(seen.layout, along, down, { top: seen.top, height: seen.box.height });
    },
    [hit, px, multiline],
  );

  const handlers = React.useMemo<SpatialSurfaceHandlers>(
    () => ({
      onPointerOver: (event) => {
        event.stopPropagation();
        setHovered(true);
        if (typeof document !== "undefined") document.body.style.cursor = live.current.disabled ? "not-allowed" : "text";
      },
      onPointerOut: (event) => {
        event.stopPropagation();
        setHovered(false);
        if (typeof document !== "undefined") document.body.style.cursor = "";
      },
      onPointerDown: (event) => {
        event.stopPropagation();
        if (event.pointerId === undefined || live.current.disabled) return;
        down.current = event.pointerId;
        // The press is the field's, not the canvas's: left to itself the browser would take the focus from the
        // field for what was pressed on (the canvas), as a press on the page does.
        event.nativeEvent?.preventDefault();
        // Captured, the hit volume goes on telling where the pointer is while a selection is dragged.
        event.target?.setPointerCapture?.(event.pointerId);
        // A drag of the field is the field's (it selects), not the scroll of a window around it; what sits around hears of the press.
        holdPress?.(event.pointerId, () => void (drag.current = null), multiline ? "y" : "x");
        voice.down(event);
        // A press on a field puts the keyboard focus on it, and the caret where the ray met the face; Shift extends the selection.
        focusMirror?.(id);
        const at = offsetAt(event);
        if (at === null) return;
        const now = live.current;
        const next = caretTo(now.caret, at, now.value.length, event.nativeEvent?.shiftKey);
        select(next.start, next.end, next.direction);
        drag.current = { pointerId: event.pointerId, anchor: caretAnchor(next) };
      },
      onPointerMove: (event) => {
        voice.move(event);
        const held = drag.current;
        if (!held || held.pointerId !== event.pointerId) return;
        const at = offsetAt(event);
        if (at === null) return;
        select(Math.min(held.anchor, at), Math.max(held.anchor, at), at < held.anchor ? "backward" : "forward");
      },
      onPointerUp: (event) => {
        if (event.pointerId === undefined || down.current !== event.pointerId) return;
        event.stopPropagation();
        down.current = null;
        releasePress?.(event.pointerId);
        voice.up(event.pointerId);
        event.target?.releasePointerCapture?.(event.pointerId);
        drag.current = null;
        // Where the browser took the focus anyway, the field has it back once the press is over.
        if (!live.current.disabled && !live.current.focused) focusMirror?.(id);
      },
      onPointerCancel: (event) => {
        if (event.pointerId === undefined || down.current !== event.pointerId) return;
        down.current = null;
        releasePress?.(event.pointerId);
        voice.cancel(event.pointerId);
        drag.current = null;
      },
      // The browser took the captured pointer back without a release: the drag is over.
      onLostPointerCapture: (event) => {
        if (event.pointerId === undefined) return;
        down.current = null;
        releasePress?.(event.pointerId);
        voice.cancel(event.pointerId);
        drag.current = null;
      },
      // A double click selects the word it lands on, as it does in any text.
      onDoubleClick: (event) => {
        event.stopPropagation();
        const at = offsetAt(event);
        if (at === null) return;
        const word = wordAround(live.current.value, at);
        select(word.from, word.to, "forward");
      },
    }),
    [voice, holdPress, releasePress, focusMirror, id, multiline, offsetAt, select],
  );

  // The wheel, for a field whose text is longer than the field: down its lines when it has several, along its one
  // line when it has none to spare. At its end the wheel goes on to what is around.
  useSpatialWheel(root, (event) => {
    const seen = view.current;
    if (!seen || live.current.disabled) return false;
    const along = fieldWheel(multiline, event.deltaX, event.deltaY, event.shiftKey);
    const next = wheelScroll(
      seen.scroll,
      along,
      event.deltaMode,
      multiline ? seen.box.height : seen.box.width,
      multiline ? seen.layout.height : seen.layout.width + tokens.border[SPATIAL_CARET_PX],
    );
    if (next === seen.scroll) return false;
    setScrollTo({ at: next });
    return true;
  });

  return { value: current, caret, focused, hovered, root, view, handlers, scrollTo, focus, select };
}

export type SpatialFieldProps = {
  /** Stable id for SpatialA11yMirror focus sync; automatic when omitted. */
  id?: string;
  /** The accessible name of the field. It shows no text of its own: set the words around it with SpatialText. */
  label: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Writes on several lines, as a textarea does; on one line by default, as an input does. */
  multiline?: boolean;
  /** Hides what is written behind a bullet for each character, as type="password" does. */
  masked?: boolean;
  placeholder?: string;
  disabled?: boolean;
  /** The text can be read and selected, not changed (.gz-input[readonly] is the field as it rests). */
  readOnly?: boolean;
  /** Marks the field invalid (.gz-input[aria-invalid="true"]): a --gz-danger border, a flush 3px ring at 25%, and a shake when it turns so. */
  invalid?: boolean;
  required?: boolean;
  maxLength?: number;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  /**
   * Where the field stands in the frame around it (useSpatialFrame: a board, a window that scrolls), in design
   * px, the way it is sized and placed on a board in 2D. \`width\`, \`height\` and \`position\` are then not read.
   */
  box?: SpatialBox;
  /** How far the field stands off the face it is on, in design px, when \`box\` places it. */
  lift?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Physical width in metres when \`box\` does not place it. Default: the 384px (max-w-sm) the kit's own field demos are given. */
  width?: number;
  /** Physical height in metres when \`box\` does not place it. Default: 48px, --gz-size-control-md; 96px for several lines (textarea.gz-input). */
  height?: number;
  /** Drawn on the face after the text: an icon, which the text makes room for with \`inset\`. */
  children?: React.ReactNode;
  /** Room the text leaves at its left and at its right for what is drawn over it, in design px. */
  inset?: { left?: number; right?: number };
  name?: string;
};

/**
 * A field you write in, the .gz-input of the kit with its well cut into the face: tactile plastic that lightens
 * when hovered and takes --gz-primary for its rim with the focus, or Liquid Glass. Press in it to put the caret
 * there and type, drag to select, double click for a word; Tab reaches it and the screen reader reads it as the
 * field it is. With \`multiline\` it wraps its lines and moves the caret by them with Up and Down.
 */
function SpatialField({
  id,
  label,
  value,
  defaultValue,
  onValueChange,
  multiline = false,
  masked = false,
  placeholder,
  disabled = false,
  readOnly = false,
  invalid = false,
  required = false,
  maxLength,
  material,
  box,
  lift = 0,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  width,
  height,
  children,
  inset,
  name,
}: SpatialFieldProps) {
  const controlId = id ?? \`spatial-field-\${React.useId()}\`;
  const { tokens, px, colors } = useGoozzSpatialTheme(material);
  // On a board the field is as big and as far along as its box says, in design px of the board.
  const placed = useSpatialPlacement(box, lift, position, px(1));
  const size: [number, number] = placed.size ?? [width ?? px(FIELD.width), height ?? px(multiline ? FIELD.minHeight : tokens.size[FIELD.height])];
  const field = useSpatialField({ id: controlId, label, value, defaultValue, onValueChange, multiline, masked, placeholder, disabled, readOnly, invalid, required, maxLength });

  const glass = colors.isGlass && !disabled;
  // The content box of the field, where its text is written: inside its border and its padding (.gz-input).
  const border = spatialBorderPx("field", glass, tokens);
  const across = border + tokens.space[FIELD.padding.x];
  const tall = size[1] / px(1);
  // A field of one line keeps its line whole, as an input does: when the box is shorter than padding + line, the
  // padding gives way and the line stays centred inside the border, never cut.
  const line = lineHeightPx({ size: tokens.font.sizeMd, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeight });
  const down = multiline ? border + tokens.space[FIELD.padding.y] : Math.max(border, Math.min(border + tokens.space[FIELD.padding.y], (tall - line) / 2));
  const content: SpatialBox = {
    x: across + (inset?.left ?? 0),
    y: down,
    width: Math.max(0, size[0] / px(1) - 2 * across - (inset?.left ?? 0) - (inset?.right ?? 0)),
    height: Math.max(0, tall - 2 * down),
  };

  // .gz-input:hover:not(:disabled): the well runs out at --gz-surface-top.
  const state: SpatialSurfaceState = disabled ? "disabled" : field.hovered ? "hover" : "rest";
  // .gz-input[aria-invalid="true"]: gz-shake, once, each time the field turns invalid.
  const shake = useSpatialPose(invalid ? resolveSpatialKeyframes("shake", tokens) : null, invalid);

  return (
    <group ref={field.root} position={placed.at} rotation={rotation} scale={scale} name={name ?? controlId} userData={{ spatialLabel: label }}>
      {/* The light line under a field of plastic. .gz-input:focus and .gz-input[aria-invalid] replace it with their own shadow, and glass.css leaves it out. */}
      {!glass && !field.focused && !invalid && (
        <SpatialCast size={size} radius={tokens.radius.md} shadow={\`0 \${FIELD.light.y}px 0 \${colorWithAlpha(colors.surfaceTop, FIELD.light.keep)}\`} />
      )}
      <SpatialSurface
        size={size}
        tone="sunken"
        state={state}
        material={material}
        // A field is a well cut into the face; under Liquid Glass it is the glass of the board itself.
        relief={glass ? "flat" : "sunken"}
        finish="field"
        feedback={STILL}
        animate={false}
        band={0}
        invalid={invalid}
        invalidAlpha={FIELD.invalidAlpha}
        // Any focus shows, from the keyboard or from a press: the rim changes, and there is no ring (.gz-input:focus).
        focus={field.focused && !disabled}
        pose={shake}
        handlers={field.handlers}
        // The press that puts the caret is the press on the field itself, not on the room around it.
        hitPadding={0}
      >
        <SpatialTextEntry
          value={field.value}
          caret={field.caret}
          focused={field.focused && !disabled}
          view={field.view}
          box={content}
          multiline={multiline}
          masked={masked}
          placeholder={placeholder}
          material={material}
          scrollTo={field.scrollTo}
        />
        {children}
      </SpatialSurface>
    </group>
  );
}

export { SpatialField };
`;export{e as default};