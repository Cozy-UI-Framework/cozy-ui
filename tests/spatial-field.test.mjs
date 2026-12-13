// Text entry in Goozz Spatial (SpatialField): how a value is laid out on the lines of a field, where the caret and
// a selection stand, what a point means for the caret, and how the keyboard takes it by lines, with the numbers of
// the 2D rule it mirrors (.gz-input) held against components.css and glass.css. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  caretAnchor,
  caretEdge,
  caretIsCollapsed,
  caretPlace,
  caretScroll,
  fieldWheel,
  caretTo,
  graphemeStarts,
  layoutText,
  lineCaretStep,
  lineEnd,
  moveCaret,
  offsetAtPoint,
  selectionRects,
  wordAround,
  SPATIAL_CARET_BLINK_MS,
  SPATIAL_TAB_SIZE,
} from "../src/spatial/text-state.ts";
import { SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";
import { resolveSpatialSkin, mixHexColors } from "../src/spatial/material.ts";
import { plasticRecipe } from "../src/spatial/shadows.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const components = source("../src/styles/components.css");
const glass = source("../src/styles/glass.css");
const field = source("../src/spatial/field.tsx");
const entry = source("../src/spatial/text-entry.tsx");
const surface = source("../src/spatial/surface.tsx");

/** The body of the rule one of whose selectors is `selector`, as written: a rule may share its body with others, comma-separated. */
function rule(text, selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const at = text.search(new RegExp(`\\n\\s+${escaped}(?=\\s*[{,])`));
  assert.ok(at >= 0, `${selector} { is not a rule of the stylesheet`);
  return text.slice(text.indexOf("{", at) + 1, text.indexOf("}", at));
}

/** What a rule declares, checked one declaration at a time. */
function declares(text, selector, ...declarations) {
  const body = rule(text, selector);
  for (const declaration of declarations) assert.ok(body.includes(declaration), `${selector} no longer says "${declaration}". It says:${body}`);
}

/** A monospace world to lay out in: every character 10 wide, a space 5, a tab SPATIAL_TAB_SIZE spaces, a line break nothing. */
const MONO = (text) => [...text].reduce((width, ch) => width + (ch === "\t" ? SPATIAL_TAB_SIZE * 5 : ch === " " ? 5 : ch === "\n" || ch === "\r" ? 0 : 10), 0);
const wrap = (text, width = 100) => layoutText(text, width, 20, MONO);
const one = (text) => layoutText(text, null, 20, MONO);

/** The lines of a layout, as the text each one holds. */
const texts = (layout) => layout.lines.map((line) => line.text);
/** The last x of each line: how far each one reaches. */
const reaches = (layout) => layout.lines.map((line) => line.xs[line.xs.length - 1]);

/* ------------------------------------------------------------------ graphemes */

test("a field counts what the platform counts as one character: a surrogate pair, a CRLF, a combining mark", () => {
  assert.deepEqual(graphemeStarts("a😀b"), [0, 1, 3, 4]);
  assert.deepEqual(graphemeStarts("a\r\nb"), [0, 1, 3, 4]);
  assert.deepEqual(graphemeStarts(""), [0]);
  assert.deepEqual(graphemeStarts("e\u0301x"), [0, 2, 3], "a base letter and its mark are one grapheme");
});

test("a double click selects the word the platform finds, a run of spaces included, and at the end the last word", () => {
  assert.deepEqual(wordAround("Hello warm world", 8), { from: 6, to: 10 });
  // On a boundary, the word that starts there.
  assert.deepEqual(wordAround("Hello warm world", 6), { from: 6, to: 10 });
  assert.deepEqual(wordAround("Hello warm world", 5), { from: 5, to: 6 }, "the space is a word of its own");
  assert.deepEqual(wordAround("Hello warm world", 16), { from: 11, to: 16 });
  assert.deepEqual(wordAround("Xin chào", 4), { from: 4, to: 8 }, "a word with diacritics is one");
  assert.deepEqual(wordAround("", 0), { from: 0, to: 0 });
});

/* ------------------------------------------------------------------ the layout */

test("a field that does not wrap has one line, however long, and an empty value is one empty line", () => {
  const long = one("Hello warm world");
  assert.equal(long.lines.length, 1);
  assert.equal(long.wrapped, false);
  assert.equal(long.width, 14 * 10 + 2 * 5);
  assert.equal(long.height, 20);
  assert.equal(long.lines[0].breaks.length, long.lines[0].xs.length, "every boundary has a place");
  assert.equal(long.lines[0].xs[5], 50, "the caret after Hello");
  const empty = one("");
  assert.deepEqual(texts(empty), [""]);
  assert.deepEqual(reaches(empty), [0]);
  assert.equal(empty.height, 20);
  assert.equal(empty.length, 0);
});

test("a line break ends its line and belongs to it, a CRLF is one, and a value that ends in a break has an empty last line", () => {
  const laid = one("ab\ncd");
  assert.deepEqual(texts(laid), ["ab\n", "cd"]);
  assert.deepEqual(laid.lines.map((line) => line.from), [0, 3]);
  assert.deepEqual([...laid.lines[0].xs], [0, 10, 20, 20], "the break has no advance");
  assert.deepEqual(texts(one("ab\r\ncd")), ["ab\r\n", "cd"]);
  assert.deepEqual(texts(one("ab\n")), ["ab\n", ""]);
  assert.deepEqual(texts(one("\n\n")), ["\n", "\n", ""]);
});

test("a tab is as wide as its spaces and is cut after like a space", () => {
  assert.deepEqual([...one("a\tb").lines[0].xs], [0, 10, 10 + SPATIAL_TAB_SIZE * 5, 20 + SPATIAL_TAB_SIZE * 5]);
  assert.deepEqual([...one("a\tb\tc").lines[0].xs], [0, 10, 50, 60, 100, 110], "each tab from where the text before it ended");
  // In a line 45 wide, "a" (10), the tab (50) and "b" do not fit: the line is cut after the tab.
  assert.deepEqual(texts(layoutText("a\tb", 45, 20, MONO)), ["a\t", "b"]);
});

test("a field that wraps cuts its lines at the last space that fits", () => {
  // "aaaa bb cc " reaches 95 in a line 100 wide; the "d" after it reaches 105.
  const laid = wrap("aaaa bb cc d");
  assert.deepEqual(texts(laid), ["aaaa bb cc ", "d"]);
  assert.deepEqual([...laid.lines[0].xs], [0, 10, 20, 30, 40, 45, 55, 65, 70, 80, 90, 95]);
  assert.equal(laid.wrapped, true);
  assert.equal(laid.lines[1].from, 11);
  assert.equal(laid.height, 40);
});

test("a space that does not fit stays at the end of its line, and a word too long for a line of its own is cut where the line is full", () => {
  // "aaaa bbb" reaches 75 and "aaaa bbbb" 85 in a line 80 wide: the second word fits on a line by itself, so it goes there whole.
  assert.deepEqual(texts(wrap("aaaa bbbb", 80)), ["aaaa ", "bbbb"]);
  // In a line 45 wide no word of five fits with another: each is cut where the line is full.
  assert.deepEqual(texts(wrap("aaaaa bbbbb", 45)), ["aaaa", "a ", "bbbb", "b"]);
  // 55 wide: "aaaa b" reaches 55, and the space after it does not fit: it stays, past the edge.
  const hung = wrap("aaaa b c", 55);
  assert.deepEqual(texts(hung), ["aaaa b ", "c"]);
  assert.equal(reaches(hung)[0], 60, "the space hangs beyond the line");
  // A line narrower than a character still takes one at a time.
  assert.deepEqual(texts(wrap("abc", 0)), ["a", "b", "c"]);
});

test("a field that wraps keeps the hard breaks of its value", () => {
  assert.deepEqual(texts(wrap("aaaa\nbbbb aaaa", 80)), ["aaaa\n", "bbbb ", "aaaa"]);
});

test("every boundary lands where the whole string puts it, in a long line and a short one", () => {
  const exact = (s) => [...s].length * 7;
  for (const text of ["abc", "The quick brown fox jumps over the lazy dog and on and on and on and on and on"]) {
    const laid = layoutText(text, null, 23.2, exact);
    for (let at = 0; at <= text.length; at++) assert.equal(caretPlace(laid, at).x, at * 7, `"${text.slice(0, 12)}" at ${at}`);
    assert.equal(laid.width, [...text].length * 7);
  }
});

/* ------------------------------------------------------------------ the caret */

test("the caret stands at the boundary of its offset, on the line that holds it, and one inside a character reads as the start of the next", () => {
  const laid = wrap("aaaa bb cc d");
  assert.deepEqual(caretPlace(laid, 0), { line: 0, col: 0, x: 0, y: 0 });
  assert.deepEqual(caretPlace(laid, 11), { line: 1, col: 0, x: 0, y: 20 }, "the offset a wrapped line ends at is the start of the next one");
  assert.deepEqual(caretPlace(laid, 10), { line: 0, col: 10, x: 90, y: 0 });
  assert.deepEqual(caretPlace(laid, 99), { line: 1, col: 1, x: 10, y: 20 }, "past the end: the end");
  assert.deepEqual(caretPlace(laid, -4), { line: 0, col: 0, x: 0, y: 0 }, "before the start: the start");
  // Half of a surrogate pair is the character after it.
  assert.equal(caretPlace(one("a😀b"), 2).col, 2);
});

test("a point of the lines is the nearest boundary of the line it is on, and before the first line or past the last one the very start or end", () => {
  const laid = wrap("aaaa bb cc d");
  assert.equal(offsetAtPoint(laid, 4, 5), 0);
  assert.equal(offsetAtPoint(laid, 14, 5), 1, "before the middle of a character: the boundary before it");
  assert.equal(offsetAtPoint(laid, 16, 5), 2, "after the middle: the boundary after it");
  assert.equal(offsetAtPoint(laid, 42, 5), 4, "in the space before its middle");
  assert.equal(offsetAtPoint(laid, 42.5, 5), 4, "as near the one as the other: the one before");
  assert.equal(offsetAtPoint(laid, 44, 5), 5);
  assert.equal(offsetAtPoint(laid, 900, 5), 10, "past the last word of a wrapped line: the end of what it shows");
  assert.equal(offsetAtPoint(laid, 900, 25), 12, "past the last line: the end of the value");
  assert.equal(offsetAtPoint(laid, 12, -5), 0, "above the first line");
  assert.equal(offsetAtPoint(laid, 12, 900), 12, "below the last line");
  assert.equal(offsetAtPoint(one(""), 30, 4), 0);
  assert.equal(offsetAtPoint(one("ab\ncd"), 900, 5), 2, "past a line that ends in a break: before the break");
});

test("a point anywhere on a field of one line reads along that line; on one that wraps, above its lines is the start, below them the end", () => {
  // A field 26 tall holds one line 20 tall, set 3 from its top: the room above the line and under it is the line's too.
  const tall = { top: 3, height: 26 };
  const single = one("aaaa bb cc d");
  assert.equal(offsetAtPoint(single, 16, 1, tall), 2, "above the line, inside the field");
  assert.equal(offsetAtPoint(single, 16, 22.9, tall), 2, "under the line, inside the field");
  assert.equal(offsetAtPoint(single, 16, 25.9, tall), 2);
  assert.equal(offsetAtPoint(single, 16, 60, tall), 2, "the hit volume is the field: no point on it is past the line");
  // One that wraps goes to the start of its value above its lines, and to the end below them and under its last one.
  const lines = { top: 0, height: 60 };
  assert.equal(offsetAtPoint(laid2(), 16, -1, lines), 0, "above the lines");
  assert.equal(offsetAtPoint(laid2(), 16, 45, lines), 12, "under its last line");
  assert.equal(offsetAtPoint(laid2(), 16, 61, lines), 12, "below the field");
  assert.equal(offsetAtPoint(laid2(), 16, 22.9, lines), 12, "on its last line: along it");
  assert.equal(offsetAtPoint(laid2(), 2, 22.9, lines), 11);
  assert.equal(offsetAtPoint(laid2(), 14, 5, lines), 1, "on its first line: along it");
});

/** The two lines of "aaaa bb cc d" in a line 100 wide. */
function laid2() {
  return wrap("aaaa bb cc d");
}

test("up and down keep the place across the line the caret aims at, and the caret stays at the first line and the last", () => {
  const laid = wrap("aaaa bb cc d");
  assert.deepEqual(moveCaret(laid, 3, "down"), { offset: 12, goal: 30 });
  // From the short last line back up: 30 is aimed at again, not the end the caret stood at.
  assert.deepEqual(moveCaret(laid, 12, "up", 30), { offset: 3, goal: 30 });
  assert.deepEqual(moveCaret(laid, 12, "up"), { offset: 1, goal: 10 }, "without a place aimed at, the caret's own x");
  assert.deepEqual(moveCaret(laid, 4, "up"), { offset: 4, goal: null }, "above the first line nothing moves");
  assert.deepEqual(moveCaret(laid, 12, "down"), { offset: 12, goal: null }, "below the last line nothing moves");
  // Three lines, with a short one in the middle: the place aimed at survives it.
  const three = wrap("aaaaaaaa bb cccc dd eeeeeeee");
  assert.deepEqual(texts(three), ["aaaaaaaa ", "bb cccc dd ", "eeeeeeee"]);
  assert.deepEqual(moveCaret(three, 7, "down"), { offset: 17, goal: 70 });
  assert.deepEqual(moveCaret(three, 17, "down", 70), { offset: 27, goal: 70 }, "70 again on the last line");
});

test("the start and the end of a line are before its line break, and before the spaces a wrapped line was cut after", () => {
  const laid = one("ab\ncd");
  assert.equal(lineEnd(laid.lines[0], true), 2);
  assert.equal(lineEnd(laid.lines[1], false), 5, "the last line ends at the end of the value");
  assert.deepEqual(moveCaret(laid, 4, "line-start"), { offset: 3, goal: null });
  assert.deepEqual(moveCaret(laid, 3, "line-end"), { offset: 5, goal: null });
  const wrapped = wrap("aaaa bb cc d");
  assert.equal(lineEnd(wrapped.lines[0], true), 10, "the space the line was cut after is not part of what End reaches");
  assert.equal(lineEnd(wrapped.lines[1], false), 12);
});

test("in a field that wraps the keys by lines are Up and Down, Home and End on Windows and Linux, and Cmd with Left and Right on a Mac", () => {
  const none = { meta: false, ctrl: false, alt: false };
  assert.equal(lineCaretStep("ArrowUp", none, false), "up");
  assert.equal(lineCaretStep("ArrowDown", none, true), "down");
  assert.equal(lineCaretStep("Home", none, false), "line-start");
  assert.equal(lineCaretStep("End", none, false), "line-end");
  // On a Mac Home and End only scroll.
  assert.equal(lineCaretStep("Home", none, true), null);
  assert.equal(lineCaretStep("End", none, true), null);
  assert.equal(lineCaretStep("ArrowLeft", { meta: true, ctrl: false, alt: false }, true), "line-start");
  assert.equal(lineCaretStep("ArrowRight", { meta: true, ctrl: false, alt: false }, true), "line-end");
  // What is left to the browser.
  assert.equal(lineCaretStep("ArrowLeft", none, true), null);
  assert.equal(lineCaretStep("a", none, false), null);
  assert.equal(lineCaretStep("Home", { meta: true, ctrl: false, alt: false }, false), null, "Cmd+Home is the browser's");
  assert.equal(lineCaretStep("ArrowUp", { meta: false, ctrl: true, alt: false }, false), null);
  assert.equal(lineCaretStep("ArrowUp", { meta: false, ctrl: false, alt: true }, false), null);
});

/* ------------------------------------------------------------------ what is painted */

test("a selection is the nearest piece of each line it touches, a half-selected character counted whole", () => {
  const laid = wrap("aaaa bb cc d");
  assert.deepEqual(selectionRects(laid, 2, 4), [{ x: 20, y: 0, width: 20, height: 20 }]);
  assert.deepEqual(selectionRects(laid, 4, 2), [{ x: 20, y: 0, width: 20, height: 20 }], "either way round");
  assert.deepEqual(selectionRects(laid, 3, 3), [], "a bare caret selects nothing");
  // Across the wrap: to the end of the first line, the space it was cut after included, and from the start of the next.
  assert.deepEqual(selectionRects(laid, 8, 12), [
    { x: 70, y: 0, width: 25, height: 20 },
    { x: 0, y: 20, width: 10, height: 20 },
  ]);
  // A line break of its own paints nothing; what is on either side of it does.
  assert.deepEqual(selectionRects(one("ab\ncd"), 2, 3), []);
  assert.deepEqual(selectionRects(one("ab\ncd"), 1, 4), [
    { x: 10, y: 0, width: 10, height: 20 },
    { x: 0, y: 20, width: 10, height: 20 },
  ]);
  assert.deepEqual(selectionRects(one("a😀b"), 0, 1), [{ x: 0, y: 0, width: 10, height: 20 }], "a selection that starts inside a character takes it whole");
  assert.deepEqual(selectionRects(one("a😀b"), 0, 2), [{ x: 0, y: 0, width: 20, height: 20 }], "and one that ends inside one takes it whole too");
});

test("the text scrolls just enough to keep the caret whole in view, and no further than its own length allows", () => {
  // One line 105 wide, its caret 2 wide: along the line.
  const laid = one("aaaa bb cc d");
  const view = { width: 60, height: 20 };
  assert.equal(caretScroll(laid, 0, view, 0, 2), 0);
  assert.equal(caretScroll(laid, 0, view, 7, 2), 7, "the caret at 65 does not fit in 60: the text moves by what does not");
  assert.equal(caretScroll(laid, 80, view, 2, 2), 20, "a caret before the window brings the text back to it");
  assert.equal(caretScroll(laid, 0, view, 12, 2), 47, "at the end: the caret's far edge, and never empty room beyond it");
  assert.equal(caretScroll(laid, 20, view, 4, 2), 20, "a caret already in view moves nothing");
  // Many lines: down the lines.
  const lines = wrap("aaaa bb cc d");
  assert.equal(caretScroll(lines, 0, { width: 100, height: 20 }, 12, 2), 20);
  assert.equal(caretScroll(lines, 20, { width: 100, height: 40 }, 0, 2), 0);
  assert.equal(caretScroll(lines, 7, { width: 100, height: 40 }, 0, 2), 0, "the first line comes back to the top to be seen whole");
});

test("a caret that moves is a bare caret where it goes, and a selection extended grows from where it started", () => {
  assert.deepEqual(caretTo({ start: 3, end: 3, direction: "none" }, 7, 10), { start: 7, end: 7, direction: "none" });
  const forward = { start: 2, end: 6, direction: "forward" };
  assert.deepEqual(caretTo(forward, 9, 10, true), { start: 2, end: 9, direction: "forward" });
  assert.deepEqual(caretTo(forward, 1, 10, true), { start: 1, end: 2, direction: "backward" }, "back past where it started");
  assert.deepEqual(caretTo(forward, 2, 10, true), { start: 2, end: 2, direction: "none" }, "back to where it started");
  const backward = { start: 2, end: 6, direction: "backward" };
  assert.deepEqual(caretTo(backward, 0, 10, true), { start: 0, end: 6, direction: "backward" }, "a selection made backwards grows from its end");
  assert.deepEqual(caretTo(forward, 99, 10), { start: 10, end: 10, direction: "none" }, "never past the value");
  assert.deepEqual(caretTo(forward, -3, 10, true), { start: 0, end: 2, direction: "backward" });
  assert.equal(caretEdge(backward), 2);
  assert.equal(caretAnchor(backward), 6);
  assert.equal(caretAnchor(forward), 2);
  assert.equal(caretIsCollapsed({ start: 4, end: 4, direction: "none" }), true);
  assert.equal(caretIsCollapsed(backward), false);
});

/* ------------------------------------------------------------------ the 2D rule */

test("a field is the .gz-input of the kit: its padding, its border, its height, its type, and the caret and selection of its focus", () => {
  declares(
    components,
    ".gz-input",
    "min-height: var(--gz-size-control-md);",
    "padding: var(--gz-space-2) var(--gz-space-4);",
    "border: var(--gz-border-thick) solid var(--gz-outline);",
    "border-radius: var(--gz-radius-md);",
    "font-size: var(--gz-font-size-md);",
    "line-height: var(--gz-font-line-height);",
    "background: linear-gradient(180deg, var(--gz-surface-sunken) 0, var(--gz-surface) 14px);",
  );
  declares(components, ".gz-input:hover:not(:disabled)", "background: linear-gradient(180deg, var(--gz-surface-sunken) 0, var(--gz-surface-top) 14px);");
  declares(components, ".gz-input:focus", "outline: none;", "border-color: var(--gz-primary);", "background: var(--gz-surface-top);", "box-shadow: var(--gz-shadow-well), inset 0 0 0 1px var(--gz-primary);", "caret-color: var(--gz-primary);");
  declares(components, ".gz-input::selection", "background: color-mix(in srgb, var(--gz-reward) 45%, transparent);");
  declares(components, ".gz-input::placeholder", "color: color-mix(in srgb, var(--gz-text-muted) 82%, var(--gz-surface));");
  declares(components, ".gz-input[aria-invalid=\"true\"]", "border-color: var(--gz-danger);", "0 0 0 3px color-mix(in srgb, var(--gz-danger) 25%, transparent);", "animation: gz-shake 360ms var(--gz-motion-ease-out) 1;");
  declares(components, ".gz-input:disabled", "background: var(--gz-surface-sunken);", "color: var(--gz-text-muted);", "border-style: dashed;");
  declares(components, "textarea.gz-input", "min-height: 96px;");
  // The shares the rules keep, and the tokens they are written with, are the ones the field paints with.
  assert.match(entry, /SPATIAL_FIELD_SELECTION = 0\.45/, ".gz-input::selection keeps --gz-reward at 45%");
  assert.match(entry, /SPATIAL_FIELD_PLACEHOLDER = 0\.82/, ".gz-input::placeholder mixes --gz-text-muted at 82%");
  assert.match(field, /invalidAlpha:\s*0\.25/);
  assert.match(field, /minHeight:\s*96/);
  assert.match(field, /padding:\s*\{[^}]*x:\s*"4"[^}]*y:\s*"2"/);
  assert.match(field, /height:\s*"controlMd"/);
  assert.match(field, /resolveSpatialKeyframes\("shake", tokens\)/, "an invalid field shakes once, as the rule plays gz-shake");
  assert.equal(tokens.font.sizeMd * tokens.font.lineHeight, 23.2, "the line box of a field: size-md at the font's line height");
});

test("under Liquid Glass a field is a board of glass with a clear border, and on focus its rim takes the primary colour", () => {
  declares(glass, ".gz-input:where(:not(:disabled)), .gz-menu__search, .gz-dt__facet", "border-color: transparent;", "background: color-mix(in srgb, var(--gz-surface) var(--gz-glass-board), transparent);");
  declares(glass, ".gz-input:where(:focus-visible, [data-force=\"focus\"]), .gz-menu__search:focus-within", "border-color: var(--gz-primary);", "background: color-mix(in srgb, var(--gz-surface-top) 88%, transparent);");
  assert.match(surface, /SPATIAL_FIELD_FOCUS_KEEP = 0\.88/);
  assert.match(field, /focusKeep:\s*SPATIAL_FIELD_FOCUS_KEEP/);
  // .gz-input:hover comes over the glass rule: the opaque well of the plastic field.
  assert.match(surface, /anatomy\.hover && !focus/);
});

test("a disabled field is --gz-surface-sunken alone: the well's gradient is left out, its shadows stay, and under glass it is the plastic field", () => {
  // .gz-input:disabled replaces the background and says nothing of the shadows, so the well's are still there.
  assert.ok(rule(components, ".gz-input").includes("box-shadow: var(--gz-shadow-well)"));
  assert.ok(!/box-shadow/.test(rule(components, ".gz-input:disabled")), ".gz-input:disabled now sets box-shadow: the field must follow");
  // The painter leaves the well's gradient out for a disabled field, as it does for one with the focus; the
  // shadows stay in every state (plasticRecipe, tested with the shadows), and begin at the padding edge, inside the
  // 3px border. Checked as text: assert.match would print the whole source should it fail.
  assert.ok(surface.includes("if (field && relief === \"sunken\" && !anatomy.focus && !anatomy.disabled && room) {"), "a disabled field paints no well over its colour");
  assert.ok(surface.includes("disabled: state === \"disabled\", pressed: state === \"pressed\""));
  assert.deepEqual(plasticRecipe("field", "sunken", "disabled"), { dome: false, insets: ["well"] });
  assert.deepEqual(plasticRecipe("field", "sunken", "rest"), { dome: false, insets: ["well"] });
  assert.match(components, /\.gz-input \{[^}]*box-shadow: var\(--gz-shadow-well\), 0 2px 0 color-mix\(in srgb, var\(--gz-surface-top\) 70%, transparent\);/);
  // The skin it paints with: the sunken face, and the dashed border is outline half mixed with it.
  const colors = { surfaceSunken: "#e8d7ae", outline: "#5a3a28", textMuted: "#6b4e36" };
  const disabled = resolveSpatialSkin(colors, "surface", "disabled", tokens);
  assert.equal(disabled.face, "#e8d7ae");
  assert.equal(disabled.dashed, true);
  assert.equal(disabled.border, mixHexColors("#5a3a28", "#e8d7ae", 0.5));
  // glass.css leaves a disabled field out of its rule.
  assert.match(glass, /\.gz-input:where\(:not\(:disabled\)\)/);
});

test("a field of plastic has the kit's light line under it, which the focus and an invalid field replace and glass leaves out", () => {
  // The bug this holds: the line (.gz-input, 0 2px 0 color-mix(in srgb, var(--gz-surface-top) 70%, transparent)) was
  // not painted in 3D, and the edge under a field read 50 to 80 levels darker than the 2D one.
  assert.match(components, /\.gz-input \{[^}]*box-shadow: var\(--gz-shadow-well\), 0 2px 0 color-mix\(in srgb, var\(--gz-surface-top\) 70%, transparent\);/);
  assert.match(field, /light: \{ y: 2, keep: 0\.7 \}/);
  assert.ok(field.includes("!glass && !field.focused && !invalid && ("), "at rest and hovered only: .gz-input:focus and .gz-input[aria-invalid] name another shadow");
  assert.ok(field.includes("<SpatialCast size={size} radius={tokens.radius.md} shadow={`0 ${FIELD.light.y}px 0 ${colorWithAlpha(colors.surfaceTop, FIELD.light.keep)}`} />"));
  declares(components, ".gz-input:focus", "box-shadow: var(--gz-shadow-well), inset 0 0 0 1px var(--gz-primary);");
  declares(components, ".gz-input[aria-invalid=\"true\"]", "box-shadow: var(--gz-shadow-well), 0 0 0 3px color-mix(in srgb, var(--gz-danger) 25%, transparent);");
  declares(glass, ".gz-input:where(:not(:disabled)), .gz-menu__search, .gz-dt__facet", "box-shadow: var(--gz-glass-rim), inset 0 2px 6px rgb(0 0 0 / 0.08);");
  // The plane stands between what the field is on and the field's face (a gap is 0.6mm; the face is one above
  // where the field stands), and is drawn after the face it falls on and before the field's own.
  const cast = source("../src/spatial/cast.tsx");
  assert.ok(cast.includes("position = [0, 0, SPATIAL_PLANE_GAP / 2]"));
  assert.ok(cast.includes("renderOrder={order + 1}"));
  // The bug this holds too: the piece's box was handed to the painter in design px where it takes canvas px, and
  // the line was a speck in a corner of its plane.
  assert.ok(cast.includes("paintOuterShadows(made.ctx, shadows, { x: x * k, y: y * k, w: w * k, h: h * k }, k, layout.radius * k, shape)"), "the box is painted in canvas px");
});

test("a release over a field is the field's only when the field took the press: a drag of the window around it, let go over the field, leaves the focus where it was", () => {
  // The bug this holds: the field gave itself the focus on any pointer up that landed on it, so a drag of the
  // window it stands in, let go over the field, put the keyboard focus there, as a 2D page never does.
  const pressed = field.indexOf("onPointerDown: (event) => {");
  assert.ok(pressed > 0);
  assert.ok(field.slice(pressed, pressed + 400).includes("down.current = event.pointerId;"), "the field keeps the pointer whose press it took");
  for (const name of ["onPointerUp", "onPointerCancel"]) {
    const at = field.indexOf(`${name}: (event) => {`);
    assert.ok(at > 0, name);
    assert.ok(field.slice(at, at + 160).includes("if (event.pointerId === undefined || down.current !== event.pointerId) return;"), `${name} lets a pointer go that the field did not press`);
  }
  assert.ok(field.includes("if (!live.current.disabled && !live.current.focused) focusMirror?.(id);"), "the focus still comes back to the field after its own press");
});

test("the caret blinks on its own clock, a tab is as wide as the browser makes one, and the caret is as wide as the kit's hairline", () => {
  assert.equal(SPATIAL_CARET_BLINK_MS, 500);
  assert.equal(SPATIAL_TAB_SIZE, 8);
  assert.match(surface, /SPATIAL_CARET_PX = "thin"/);
  assert.equal(tokens.border.thin, 2);
  assert.match(entry, /tokens\.border\[SPATIAL_CARET_PX\]/);
});

test("a wheel scrolls a field along the one axis the field has: down the lines of one that wraps, along the line of one that does not", () => {
  assert.equal(fieldWheel(true, 0, 40, false), 40, "a field that wraps scrolls by how far the wheel turned");
  assert.equal(fieldWheel(true, 30, 40, true), 40, "and only by that, however the wheel is held");
  assert.equal(fieldWheel(false, 0, 40, false), 0, "a field of one line ignores a wheel that only turns down");
  assert.equal(fieldWheel(false, 0, 40, true), 40, "and scrolls by one held with Shift");
  assert.equal(fieldWheel(false, 30, 40, true), 30, "a wheel that turns sideways scrolls it, before anything else asks to");
});
