var e=`// SpatialTextEntry: what a field you write in shows of its value (SpatialField), painted to one canvas texture on
// a plane over the field's face: the selection behind the text, the text, the caret and, while nothing is
// written, the placeholder. The canvas is drawn into again as the value and the caret change and as the caret
// blinks; the texture itself stays, so nothing is made or thrown away while someone types.
import * as React from "react";
import { useFrame } from "@react-three/fiber";
import { colorWithAlpha, mixHexColors, type GoozzSpatialMaterial } from "./material";
import { createCanvas, measureCanvasText } from "./paint";
import { makeCanvasTexture } from "./texture";
import { useSpatialFontsReady } from "./fonts";
import { scrollRange } from "./scroll-state";
import { SPATIAL_CARET_PX, SpatialInkContext, SpatialOrderContext, useSpatialFrame, type SpatialBox } from "./surface";
import { textDensity } from "./text";
import {
  SPATIAL_CARET_BLINK_MS,
  caretEdge,
  caretIsCollapsed,
  caretPlace,
  caretScroll,
  graphemeStarts,
  layoutText,
  selectionRects,
  type SpatialCaret,
  type SpatialTextLayout,
  type SpatialTextLine,
} from "./text-state";
import { fontShorthand, lineHeightPx, type SpatialTextStyle } from "./text-style";
import { useGoozzSpatialTheme } from "./theme";
import { SpatialUnlitMaterial } from "./materials";

/** .gz-input::selection: --gz-reward kept at this share. */
export const SPATIAL_FIELD_SELECTION = 0.45;
/** .gz-input::placeholder: --gz-text-muted, with this share of itself mixed into --gz-surface. */
export const SPATIAL_FIELD_PLACEHOLDER = 0.82;

/**
 * What the painter of a field's text knows and the pointer handlers of the field need: the layout, the box the
 * text is drawn in, how far the text is scrolled and the size of the face. Written on each render of
 * SpatialTextEntry; read by SpatialField when a pointer lands on the field.
 */
export type SpatialFieldView = {
  layout: SpatialTextLayout;
  /** The box the text is drawn in, in design px of the face. */
  box: SpatialBox;
  /** Where the first line starts in that box: one line is centred in it, several are set from its top. */
  top: number;
  /** How far the text has left its box: along the line, or down the lines. */
  scroll: number;
  /** The face of the field, in design px. */
  face: [number, number];
};

export type SpatialTextEntryProps = {
  value: string;
  caret: SpatialCaret;
  focused: boolean;
  view: React.MutableRefObject<SpatialFieldView | null>;
  /** The box the text is drawn in, on the face, in design px: inside the field's border and its padding. */
  box: SpatialBox;
  /** Whether the text wraps inside the box; without it the one line scrolls along. */
  multiline: boolean;
  /** Hides what is written behind a bullet for each character, as type="password" does. */
  masked?: boolean;
  placeholder?: string;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  /** A scroll asked from outside, by a wheel: applied once, then the caret rules again. */
  scrollTo?: { at: number } | null;
};

/** The character a field that hides its text shows for each of its characters. */
const BULLET = "\\u2022";

/**
 * The pieces of a line to draw, each from where it stands: one, except after a tab, which the canvas draws a
 * single space wide where the field makes it SPATIAL_TAB_SIZE. The line break at the end of a line is not drawn.
 */
function runsOf(line: SpatialTextLine, text: string): { text: string; x: number }[] {
  const runs: { text: string; x: number }[] = [];
  const last = line.breaks.length - 1;
  const put = (from: number, to: number, x: number) => {
    if (to > from) runs.push({ text: text.slice(line.from + from, line.from + to), x });
  };
  let start = 0;
  for (let col = 1; col <= last; col++) {
    const at = line.breaks[col];
    if (col === last) {
      put(start, at, line.xs[start]);
      break;
    }
    // A run ends before a tab; the tab is blank, and the next run starts after it, where the tab ended.
    if (line.text[at - 1] === "\\t") {
      put(start, at - 1, line.xs[start]);
      start = col;
    }
  }
  return runs;
}

/**
 * What a field shows of its value, on the face it is given a box on. The value and the caret are the field's
 * (useSpatialField); the text is laid out here, in the kit's own type (size-md at the font's line height, as
 * .gz-input is set), and kept where the caret can be seen.
 */
function SpatialTextEntry({ value, caret, focused, view, box, multiline, masked = false, placeholder, material, scrollTo = null }: SpatialTextEntryProps) {
  const theme = useGoozzSpatialTheme(material);
  const { colors, tokens, px, scale } = theme;
  const frame = useSpatialFrame();
  const order = React.useContext(SpatialOrderContext);
  const ink = React.useContext(SpatialInkContext) ?? colors.text;
  const family = tokens.font.family;
  // .gz-input: font-size-md at the font's line height, in the regular weight.
  const { sizeMd: size, weightRegular: weight, lineHeight: fontLineHeight } = tokens.font;
  const style = React.useMemo<SpatialTextStyle>(() => ({ size, weight, lineHeight: fontLineHeight }), [size, weight, fontLineHeight]);
  // A web font only loads once something asks for it; the first layout may be in the fallback face and is made again.
  const fontsReady = useSpatialFontsReady(family, [weight]);
  const lineHeight = lineHeightPx(style);
  const caretWidth = tokens.border[SPATIAL_CARET_PX];

  const font = fontShorthand(style, family);
  const measure = React.useCallback((text: string) => measureCanvasText(font, text), [font]);
  // A field that hides its text is a bullet for each character, each as wide as a bullet is.
  const bullet = React.useCallback((text: string) => (graphemeStarts(text).length - 1) * measureCanvasText(font, BULLET), [font]);
  const layout = React.useMemo(
    () => layoutText(value, multiline ? box.width : null, lineHeight, masked ? bullet : measure),
    // fontsReady lays the text out again once the real face has loaded
    [value, multiline, box.width, lineHeight, masked, bullet, measure, fontsReady],
  );

  // The text moves for two reasons. The caret, when it moves or the field takes the focus, is brought into view.
  // And a wheel, which scrolls a field of several lines wherever it likes: the caret then stays where it is,
  // out of view if need be, until it moves again. Otherwise the text stays where it was, and never further than
  // its own length lets it go.
  const room = { width: box.width, height: box.height };
  const lastScroll = React.useRef(0);
  const taken = React.useRef<{ at: number } | null>(null);
  // What the caret was the last time the text was brought to it.
  const kept = React.useRef<{ focused: boolean; value: string; start: number; end: number } | null>(null);
  if (scrollTo && scrollTo !== taken.current) {
    taken.current = scrollTo;
    lastScroll.current = scrollTo.at;
  }
  const now = { focused, value, start: caret.start, end: caret.end };
  const moved = kept.current === null || kept.current.focused !== now.focused || kept.current.value !== now.value || kept.current.start !== now.start || kept.current.end !== now.end;
  if (moved) {
    kept.current = now;
    if (focused) lastScroll.current = caretScroll(layout, lastScroll.current, room, caretEdge(caret), caretWidth);
  }
  const scroll = Math.min(lastScroll.current, scrollRange(multiline ? box.height : box.width, multiline ? layout.height : layout.width + caretWidth));
  lastScroll.current = scroll;
  // One line is centred in the box, as an input centres it; several are set from the top, as a textarea sets them.
  const top = multiline ? 0 : (box.height - layout.height) / 2;
  // What the pointer handlers of the field read: where the text is, this render.
  view.current = { layout, box, top, scroll, face: [frame?.width ?? 0, frame?.height ?? 0] };

  const k = textDensity(scale, box.width, box.height);
  const sheet = React.useMemo(() => {
    const made = createCanvas(box.width * k, box.height * k);
    return made && { ctx: made.ctx, canvas: made.canvas, texture: makeCanvasTexture(made.canvas) };
  }, [box.width, box.height, k]);
  React.useEffect(() => () => sheet?.texture.dispose(), [sheet]);

  const drawnFont = fontShorthand({ ...style, size: style.size * k }, family);
  const placeholderColour = mixHexColors(colors.textMuted, colors.surface, SPATIAL_FIELD_PLACEHOLDER);
  const selectionColour = colorWithAlpha(colors.reward, SPATIAL_FIELD_SELECTION);

  const paint = React.useCallback(
    (caretOn: boolean) => {
      if (!sheet) return;
      const { ctx, canvas } = sheet;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const x = (at: number) => (at - (multiline ? 0 : scroll)) * k;
      const y = (at: number) => (at + top - (multiline ? scroll : 0)) * k;

      // The selection, behind the text.
      if (!caretIsCollapsed(caret)) {
        ctx.fillStyle = selectionColour;
        for (const rect of selectionRects(layout, caret.start, caret.end)) ctx.fillRect(x(rect.x), y(rect.y), rect.width * k, rect.height * k);
      }

      // The text: only the lines that are in view are drawn.
      ctx.font = drawnFont;
      ctx.fillStyle = ink;
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      const first = multiline ? Math.max(0, Math.floor(scroll / lineHeight) - 1) : 0;
      const lastLine = multiline ? Math.min(layout.lines.length, Math.ceil((scroll + box.height) / lineHeight) + 1) : 1;
      for (let row = first; row < lastLine; row++) {
        const line = layout.lines[row];
        const middle = y(row * lineHeight + lineHeight / 2);
        if (masked) {
          // A line break is no character: it is no bullet either.
          const marks = line.breaks.length - 1 - (line.text.length > 0 && ["\\n", "\\r"].includes(line.text[line.text.length - 1]) ? 1 : 0);
          if (marks > 0) ctx.fillText(BULLET.repeat(marks), x(line.xs[0]), middle);
        } else {
          for (const run of runsOf(line, value)) ctx.fillText(run.text, x(run.x), middle);
        }
      }

      if (value === "" && placeholder) {
        ctx.fillStyle = placeholderColour;
        ctx.fillText(placeholder, x(0), y(top + lineHeight / 2));
      }

      // The caret: as wide as the kit's hairline, as tall as a line, in --gz-primary (.gz-input:focus caret-color).
      if (caretOn) {
        const place = caretPlace(layout, caretEdge(caret));
        ctx.fillStyle = colors.primary;
        ctx.fillRect(x(place.x), y(place.y), caretWidth * k, lineHeight * k);
      }
      sheet.texture.needsUpdate = true;
    },
    [sheet, k, multiline, box.width, box.height, layout, lineHeight, top, scroll, caret, masked, ink, value, drawnFont, placeholder, placeholderColour, selectionColour, colors.primary, caretWidth],
  );

  // The caret is shown while the field has the focus and nothing is selected. Every change shows it again, as
  // typing does; then it blinks on the frame loop, without a render.
  const shown = focused && caretIsCollapsed(caret);
  const blink = React.useRef({ since: 0, on: false });
  React.useLayoutEffect(() => {
    blink.current = { since: performance.now(), on: shown };
    paint(shown);
  }, [paint, shown]);
  useFrame(() => {
    if (!shown) return;
    const on = Math.floor((performance.now() - blink.current.since) / SPATIAL_CARET_BLINK_MS) % 2 === 0;
    if (on === blink.current.on) return;
    blink.current.on = on;
    paint(on);
  });

  if (!frame) return null;
  return (
    <mesh name="spatial-text-entry" position={frame.place(box)} renderOrder={order + 2}>
      <planeGeometry args={[box.width * px(1), box.height * px(1)]} />
      <SpatialUnlitMaterial map={sheet?.texture ?? null} depthWrite={false} />
    </mesh>
  );
}

export { SpatialTextEntry };
`;export{e as default};