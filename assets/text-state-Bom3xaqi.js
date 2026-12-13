var e=`// Text entry in Goozz Spatial (SpatialField, which SpatialInput and SpatialTextarea are built on): how the value
// of a field is laid out on its lines, where the caret and a selection stand, what a point on the field means for
// the caret, and how the keyboard takes the caret by lines. Pure and dependency-free: the PR workflow runs the
// tests without node_modules. \`measure\` gives the advance of a string in design px. Places are in design px from
// the top-left corner of the field's content box; offsets are in UTF-16 code units, as selectionStart counts them.
import { scrollToShow } from "./scroll-state";

/**
 * How long the caret stays on, and stays off, while it blinks. A number of the interaction, not of a rule: the
 * browser times its own caret and no stylesheet says it.
 */
export const SPATIAL_CARET_BLINK_MS = 500;

/** How wide the caret is drawn, in design px: --gz-border-thin, the kit's own hairline. The browser draws its caret about a CSS px wide; there is no token for it. */
export const SPATIAL_CARET_PX = "thin";

/** tab-size, the user agent's default for a field: a tab is as wide as this many spaces. */
export const SPATIAL_TAB_SIZE = 8;

/**
 * The boundaries of a line are measured as one whole string this often, and from the one before them in between:
 * a long line is laid out in a little more than one pass over its length instead of one pass per character. A
 * number of the implementation: where the boundaries fall changes nothing that is drawn.
 */
const MEASURE_BLOCK = 16;

export type SpatialCaret = {
  start: number;
  end: number;
  /** Which way the selection was made: from its end backwards, or from its start forwards. "none" when the field does not say. */
  direction: "forward" | "backward" | "none";
};

/** Whether nothing is selected: the caret stands alone. */
export const caretIsCollapsed = (caret: SpatialCaret): boolean => caret.start === caret.end;

/** The offset the caret is at: the end it was drawn towards. */
export const caretEdge = (caret: SpatialCaret): number => (caret.direction === "backward" ? caret.start : caret.end);

/** The end a selection grows from while Shift is held: where it started. */
export const caretAnchor = (caret: SpatialCaret): number => (caret.direction === "backward" ? caret.end : caret.start);

/**
 * The selection that puts the caret at \`to\`, in a value \`length\` long: a bare caret there, or from where the
 * selection started to \`to\` when it is extended.
 */
export function caretTo(caret: SpatialCaret, to: number, length: number, extend = false): SpatialCaret {
  const at = Math.min(Math.max(0, to), length);
  const anchor = extend ? caretAnchor(caret) : at;
  if (anchor === at) return { start: at, end: at, direction: "none" };
  return at < anchor ? { start: at, end: anchor, direction: "backward" } : { start: anchor, end: at, direction: "forward" };
}

/* ------------------------------------------------------------------ graphemes */

let segmenting: boolean | undefined;

/** The graphemes, or the words, of \`text\`, as the platform divides them. Without Intl.Segmenter each code point is a grapheme and words are runs of letters, of spaces, or one character. */
function segments(text: string, granularity: "grapheme" | "word"): string[] {
  segmenting ??= typeof Intl !== "undefined" && typeof Intl.Segmenter === "function";
  if (segmenting) return Array.from(new Intl.Segmenter(undefined, { granularity }).segment(text), (part) => part.segment);
  return granularity === "grapheme" ? Array.from(text) : (text.match(/[\\p{L}\\p{N}_]+|\\s+|./gu) ?? []);
}

/** Where each grapheme of \`text\` begins, in code units from its start, and where the text ends. */
export function graphemeStarts(text: string): number[] {
  const starts = [0];
  for (const part of segments(text, "grapheme")) starts.push(starts[starts.length - 1] + part.length);
  return starts;
}

/**
 * The word a double click selects at \`at\`: the word the platform finds there, a run of spaces included, from
 * its first code unit to one past its last. At the end of the value the last word.
 */
export function wordAround(text: string, at: number): { from: number; to: number } {
  const offset = Math.min(Math.max(0, at), text.length);
  let from = 0;
  let found: { from: number; to: number } | null = null;
  let last: { from: number; to: number } | null = null;
  for (const part of segments(text, "word")) {
    const word = { from, to: from + part.length };
    last = word;
    if (!found && word.to > offset) found = word;
    from = word.to;
  }
  return found ?? last ?? { from: 0, to: 0 };
}

const isSpace = (part: string) => part === " " || part === "\\t";
const isLineBreak = (part: string) => part === "\\n" || part === "\\r" || part === "\\r\\n";

/* ------------------------------------------------------------------ the layout */

export type SpatialTextLine = {
  /** Offset of the line's first code unit in the value. */
  from: number;
  /** The line's own text, the line break at its end included when it has one. */
  text: string;
  /** Where each grapheme of the line begins, in code units from the start of the line; where the line ends is the last. */
  breaks: number[];
  /** Where each of those boundaries stands across the line, in design px from its start. */
  xs: Float64Array;
};

export type SpatialTextLayout = {
  lines: SpatialTextLine[];
  /** The value, in code units. */
  length: number;
  /** Advance of the longest line, in design px. */
  width: number;
  /** All the line boxes stacked, in design px. */
  height: number;
  /** Height of one line box, in design px. */
  lineHeight: number;
  /** Whether the text wraps inside a width; a field that does not wrap has one line, however long. */
  wrapped: boolean;
};

/**
 * How \`text\` is laid out at \`lineHeight\` design px a line. Without a \`width\` every line break of the text makes a
 * line and nothing wraps, as in an input. With one, a line breaks at the spaces and tabs that do not fit, as a
 * textarea does with white-space: pre-wrap: a space that does not fit stays at the end of its line, a word too
 * long for a line of its own is cut where the line is full (overflow-wrap: break-word), and a tab is as wide as
 * SPATIAL_TAB_SIZE spaces. An empty value is one empty line.
 */
export function layoutText(text: string, width: number | null, lineHeight: number, measure: (text: string) => number): SpatialTextLayout {
  const bounds = graphemeStarts(text);
  const count = bounds.length - 1;
  const room = width === null ? null : Math.max(0, width);
  const lines: SpatialTextLine[] = [];
  let space = -1;

  for (let start = 0; start <= count; ) {
    const xs = [0];
    // Where the text a tab did not interrupt starts and where that start stands; where the last whole measure started and where that one stands.
    let run = start;
    let runX = 0;
    let block = start;
    let blockX = 0;
    // The boundary after the last space or tab of this line: where it may be cut.
    let afterSpace = -1;
    let end = count;
    // Whether the line ends in a line break of the value: the value then goes on with another line, an empty one if need be.
    let broke = false;
    const xOf = (g: number): number => {
      // A tab starts a new run, as wide as its spaces, wherever the text before it ended.
      if (text.slice(bounds[g - 1], bounds[g]) === "\\t") {
        if (space < 0) space = measure(" ");
        run = block = g;
        runX = xs[xs.length - 1] + SPATIAL_TAB_SIZE * space;
        blockX = 0;
        return runX;
      }
      if (g === run || (g - run) % MEASURE_BLOCK === 0) {
        block = g;
        blockX = measure(text.slice(bounds[run], bounds[g]));
        return runX + blockX;
      }
      return runX + blockX + measure(text.slice(bounds[block], bounds[g]));
    };

    for (let g = start; g < count; g++) {
      const part = text.slice(bounds[g], bounds[g + 1]);
      // A line break belongs to the line it ends.
      if (isLineBreak(part)) {
        xs.push(xs[xs.length - 1]);
        end = g + 1;
        broke = true;
        break;
      }
      const x = xOf(g + 1);
      if (room !== null && x > room) {
        if (isSpace(part)) {
          // A space that does not fit hangs at the end of the line.
          xs.push(x);
          end = g + 1;
          break;
        }
        if (afterSpace > start) {
          // Back to the space before it: the word goes on whole, to the next line.
          xs.length = afterSpace - start + 1;
          end = afterSpace;
          break;
        }
        if (g > start) {
          // A word longer than a line is cut where the line is full.
          xs.push(xOf(g));
          end = g;
          break;
        }
      }
      xs.push(x);
      if (isSpace(part)) afterSpace = g + 1;
    }

    const from = bounds[start];
    lines.push({ from, text: text.slice(from, bounds[end]), breaks: bounds.slice(start, end + 1).map((at) => at - from), xs: Float64Array.from(xs) });
    if (end >= count && !broke) break;
    start = end;
  }

  return {
    lines,
    length: text.length,
    lineHeight,
    height: lineHeight * lines.length,
    width: Math.max(0, ...lines.map((line) => line.xs[line.xs.length - 1])),
    wrapped: width !== null,
  };
}

/* ------------------------------------------------------------------ the caret */

export type SpatialCaretPlace = { line: number; col: number; x: number; y: number };

/** The first place of a sorted list at or after \`value\`; the last place when there is none. */
function atOrAfter(list: ArrayLike<number>, value: number): number {
  let low = 0;
  let high = list.length - 1;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (list[mid] < value) low = mid + 1;
    else high = mid;
  }
  return low;
}

/** The first place of a sorted list at or before \`value\`; the first place when there is none. */
function beforeOrAt(list: ArrayLike<number>, value: number): number {
  let low = 0;
  let high = list.length - 1;
  while (low < high) {
    const mid = (low + high + 1) >> 1;
    if (list[mid] <= value) low = mid;
    else high = mid - 1;
  }
  return low;
}

/** The place of a sorted list nearest to \`value\`, the one before when they are as near. */
function nearest(list: ArrayLike<number>, value: number): number {
  const after = atOrAfter(list, value);
  return after > 0 && value - list[after - 1] <= list[after] - value ? after - 1 : after;
}

/**
 * Where the offset \`at\` stands: its line, the boundary of that line, and its place in the content box. An offset
 * inside a grapheme is read as the start of the one that follows it.
 */
export function caretPlace(layout: SpatialTextLayout, at: number): SpatialCaretPlace {
  const lines = layout.lines;
  const offset = Math.min(Math.max(0, at), layout.length);
  // The last line that starts at or before it: one that ends in a line break ends where the next one starts.
  let low = 0;
  let high = lines.length - 1;
  while (low < high) {
    const mid = (low + high + 1) >> 1;
    if (lines[mid].from <= offset) low = mid;
    else high = mid - 1;
  }
  const line = lines[low];
  const col = atOrAfter(line.breaks, offset - line.from);
  return { line: low, col, x: line.xs[col], y: low * layout.lineHeight };
}

/**
 * The offset a point of the field puts the caret at: the boundary nearest to it on the line it is on. Past the
 * last word of a line that another one follows it is the end of what the line shows, before the spaces it was cut
 * after. \`box\` says where the lines stand in the field (its content box: \`top\` is where the first line starts
 * and \`height\` how tall it is), for a point anywhere on the field: a field of one line reads every point along
 * that line, whatever its height, as an input does; one that wraps goes to the start of the value above its box
 * and to the end below it, and under its last line, as a textarea does.
 */
export function offsetAtPoint(layout: SpatialTextLayout, x: number, y: number, box?: { top: number; height: number }): number {
  const lines = layout.lines;
  if (!box) return y < 0 ? 0 : pointOnLine(layout, lines[pointRow(layout, y)], x, pointRow(layout, y), y >= layout.height);
  // A field of one line is that line, all of it.
  if (!layout.wrapped) return pointOnLine(layout, lines[0], x, 0, false);
  if (y < 0) return 0;
  if (y >= box.top + box.height) return layout.length;
  const line = y - box.top;
  const row = pointRow(layout, line);
  return pointOnLine(layout, lines[row], x, row, line >= layout.height);
}

/** The line a point of the lines is on: the first before them, the last past them. */
function pointRow(layout: SpatialTextLayout, y: number): number {
  return Math.min(layout.lines.length - 1, Math.max(0, Math.floor(y / layout.lineHeight)));
}

/** The boundary of a line nearest to a point across it, or the end of the value when \`past\` the lines altogether. */
function pointOnLine(layout: SpatialTextLayout, line: SpatialTextLine, x: number, row: number, past: boolean): number {
  if (past) return line.from + line.breaks[line.breaks.length - 1];
  let col = nearest(line.xs, x);
  if (row < layout.lines.length - 1) col = Math.min(col, beforeOrAt(line.breaks, lineEnd(line, true) - line.from));
  return line.from + line.breaks[col];
}

/** The end of a line as its End key means it: before its line break, and before the spaces a wrapped line was cut after. */
export function lineEnd(line: SpatialTextLine, wrapped: boolean): number {
  const ends = line.breaks.length - 1;
  let end = line.breaks[ends];
  if (isLineBreak(line.text.slice(line.breaks[ends - 1]))) end = line.breaks[ends - 1];
  else if (wrapped) while (end > 0 && isSpace(line.text.slice(line.breaks[end - 1], line.breaks[end]))) end -= 1;
  return line.from + end;
}

/** A step of the keyboard by lines: one line up or down, or to the start or the end of the line. */
export type SpatialCaretStep = "up" | "down" | "line-start" | "line-end";

/**
 * Where the caret goes from \`at\` with a step by lines. Up and down keep the place across the line the caret is
 * aiming at (\`goal\`, from the step before; the caret's own place when there is none), so a short line in between
 * does not lose it, as a textarea does. At the first line and the last the caret stays. \`goal\` is null again when
 * the step went to a line's end.
 */
export function moveCaret(layout: SpatialTextLayout, at: number, step: SpatialCaretStep, goal: number | null = null): { offset: number; goal: number | null } {
  const place = caretPlace(layout, at);
  const lines = layout.lines;
  if (step === "line-start") return { offset: lines[place.line].from, goal: null };
  if (step === "line-end") return { offset: lineEnd(lines[place.line], place.line < lines.length - 1), goal: null };
  const row = place.line + (step === "down" ? 1 : -1);
  if (row < 0 || row >= lines.length) return { offset: at, goal: null };
  const want = goal ?? place.x;
  return { offset: lines[row].from + lines[row].breaks[nearest(lines[row].xs, want)], goal: want };
}

/**
 * The step by lines a key asks for in a field that wraps, when the key is not left to the browser (a character,
 * a grapheme or a word, the whole value): Up and Down, Home and End on Windows and Linux, and on a Mac Cmd with
 * Left and Right, where Home and End only scroll. Null for every other key.
 */
export function lineCaretStep(key: string, mods: { meta: boolean; ctrl: boolean; alt: boolean }, mac: boolean): SpatialCaretStep | null {
  if (mods.meta || mods.ctrl || mods.alt) {
    if (mac && mods.meta && !mods.ctrl && !mods.alt) return key === "ArrowLeft" ? "line-start" : key === "ArrowRight" ? "line-end" : null;
    return null;
  }
  if (key === "ArrowUp") return "up";
  if (key === "ArrowDown") return "down";
  if (mac) return null;
  return key === "Home" ? "line-start" : key === "End" ? "line-end" : null;
}

/* ------------------------------------------------------------------ what is painted */

export type SpatialTextRect = { x: number; y: number; width: number; height: number };

/**
 * The pieces of a selection, one for each line it touches, in the content box: from where it starts to where it
 * ends, a grapheme that is only partly selected counted whole. A line break of its own paints nothing.
 */
export function selectionRects(layout: SpatialTextLayout, from: number, to: number): SpatialTextRect[] {
  const first = Math.min(Math.max(0, Math.min(from, to)), layout.length);
  const last = Math.min(Math.max(0, Math.max(from, to)), layout.length);
  const rects: SpatialTextRect[] = [];
  if (first >= last) return rects;
  for (let row = 0; row < layout.lines.length; row++) {
    const line = layout.lines[row];
    const end = line.from + line.breaks[line.breaks.length - 1];
    if (end <= first) continue;
    if (line.from >= last) break;
    const fromCol = beforeOrAt(line.breaks, Math.max(first, line.from) - line.from);
    const toCol = atOrAfter(line.breaks, Math.min(last, end) - line.from);
    if (toCol > fromCol && line.xs[toCol] > line.xs[fromCol]) {
      rects.push({ x: line.xs[fromCol], y: row * layout.lineHeight, width: line.xs[toCol] - line.xs[fromCol], height: layout.lineHeight });
    }
  }
  return rects;
}

/**
 * How far the text has to be scrolled for the caret at \`edge\` to be seen in a window of the content box: along
 * the one line of a field that does not wrap, or down the lines of one that does. The caret is \`caret\` design px
 * wide, and is kept whole in view.
 */
/**
 * What a wheel asks of the text of a field, along the one axis the field scrolls on: down its lines when the
 * field wraps, and along its line when it does not, which a wheel asks for by turning sideways (deltaX) or by
 * being held with Shift while it turns (deltaY), as a browser scrolls a strip sideways. A wheel that turns
 * neither way asks nothing.
 */
export function fieldWheel(wrapped: boolean, deltaX: number, deltaY: number, shift: boolean): number {
  return wrapped ? deltaY : deltaX || (shift ? deltaY : 0);
}

export function caretScroll(layout: SpatialTextLayout, scroll: number, view: { width: number; height: number }, edge: number, caret: number): number {
  const place = caretPlace(layout, edge);
  if (layout.wrapped) return scrollToShow(scroll, view.height, layout.height, place.y, place.y + layout.lineHeight);
  return scrollToShow(scroll, view.width, layout.width + caret, place.x, place.x + caret);
}
`;export{e as default};