// The conversation box's state (src/spatial/dialogue-box-state.ts) held against the rule that draws it (.gz-dialogue in
// components.css and glass.css) and the 2D component it copies (src/components/ui/dialogue-box.tsx): the declarations
// and numbers, the typewriter's arithmetic, what a key and a click do, the choice names, the tones.
// Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-dialogue-box.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { glass, plastic } from "./kit-css.mjs";
import {
  DIALOGUE,
  DIALOGUE_BOX_LABELS,
  DIALOGUE_RULE,
  DIALOGUE_SPEED,
  boxMetrics,
  choiceLabel,
  clickAct,
  keyAct,
  speakerColour,
  speakerSide,
  splitText,
  visibleChars,
} from "../src/spatial/dialogue-box-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoD = source("../src/components/ui/dialogue-box.tsx");
const css = source("../src/styles/components.css");
const spatial = source("../src/spatial/components/spatial-dialogue-box.tsx");

test("the box, its portrait, its plate and its choices are drawn with the declarations of .gz-dialogue", () => {
  plastic.declares(".gz-dialogue", ...DIALOGUE_RULE.root);
  plastic.declares('.gz-dialogue[data-size="sm"]', ...DIALOGUE_RULE.sm);
  plastic.declares('.gz-dialogue[data-size="lg"]', ...DIALOGUE_RULE.lg);
  plastic.declares(".gz-dialogue__portrait", ...DIALOGUE_RULE.portrait);
  plastic.declares('.gz-dialogue[data-size="sm"] .gz-dialogue__portrait', ...DIALOGUE_RULE.portraitSmall);
  plastic.declares('.gz-dialogue[data-size="lg"] .gz-dialogue__portrait', ...DIALOGUE_RULE.portraitLarge);
  plastic.declares(".gz-dialogue__name", ...DIALOGUE_RULE.name);
  plastic.declares(".gz-dialogue__text", ...DIALOGUE_RULE.text);
  plastic.declares(".gz-dialogue__main", ...DIALOGUE_RULE.main);
  plastic.declares(".gz-dialogue__choices", ...DIALOGUE_RULE.choices);
  plastic.declares(".gz-dialogue__choice", ...DIALOGUE_RULE.choice);
  plastic.declares(".gz-dialogue__choice:hover:not([aria-disabled])", DIALOGUE_RULE.choiceHover);
  plastic.declares(".gz-dialogue__choice[aria-disabled]", ...DIALOGUE_RULE.choiceDisabled);
  plastic.declares(".gz-dialogue__key", ...DIALOGUE_RULE.key);
  plastic.declares(".gz-dialogue__next", ...DIALOGUE_RULE.next);
  plastic.declares(".gz-dialogue__next svg", ...DIALOGUE_RULE.nextGlyph);
  plastic.declares(".gz-dialogue__skip.gz-button", ...DIALOGUE_RULE.skip);
  assert.ok(css.includes("@media (max-width: 520px)") && css.includes(".gz-dialogue { gap: 12px; }"), "the narrow gap is no longer the rule's");
});

test("the glass half keeps the choices and the plate as glass, as glass.css writes them", () => {
  glass.declares(".gz-dialogue__key", "border-width: 0");
  glass.declares(".gz-dialogue__next", "color: var(--gz-text)");
});

test("the numbers are the rule's, in design px", () => {
  assert.equal(DIALOGUE.maxWidth, 960);
  assert.equal(DIALOGUE.gap, 16);
  assert.equal(DIALOGUE.text.md, 16.8, "1.05rem");
  assert.equal(DIALOGUE.text.sm, 15.2, "0.95rem");
  assert.equal(DIALOGUE.text.lg, 20, "1.25rem");
  assert.equal(DIALOGUE.line, 1.5);
  assert.equal(DIALOGUE.portrait.md, 96);
  assert.equal(DIALOGUE.portrait.sm, 72);
  assert.equal(DIALOGUE.portrait.lg, 120);
  assert.equal(DIALOGUE.portrait.narrow, 64);
  assert.equal(DIALOGUE.choiceMinHeight, 48);
  assert.equal(DIALOGUE.keySize, 30);
  assert.equal(DIALOGUE.nextSide, 44);
  assert.equal(DIALOGUE.skipHeight, 36);
  assert.equal(DIALOGUE.narrowBelow, 520);
  assert.equal(DIALOGUE_SPEED, 40, "the 2D default speed");
  assert.ok(twoD.includes("speed = 40"), "the 2D default speed is no longer 40");
});

test("the labels are the 2D defaults, word for word", () => {
  for (const text of ["Conversation", "Next", "Skip", "Your answer"]) assert.ok(twoD.includes(`"${text}"`), `the 2D default "${text}" is gone`);
  assert.equal(DIALOGUE_BOX_LABELS.choices, "Your answer");
});

test("the typewriter shows the count of characters the time allows, the whole line at 0 or reduced", () => {
  assert.equal(visibleChars("Hello", 0, 40), 0);
  assert.equal(visibleChars("Hello", 25, 40), 1, "one character at 25 ms of 40 per second");
  assert.equal(visibleChars("Hello", 1000, 40), 5, "never more than the line holds");
  assert.equal(visibleChars("Hello", 10, 0), 5, "speed 0 shows the whole line at once");
  assert.equal(visibleChars("Hello", 10, 40, true), 5, "reduced motion shows the whole line");
  assert.equal(visibleChars("héllo ✨", 1000, 40), 7, "characters, not code units");
  const split = splitText("héllo", 2);
  assert.deepEqual(split, { shown: "hé", rest: "llo" });
});

test("a key: 1 to 9 chooses once the line is shown, Enter or Space finish or advance, a disabled choice does nothing", () => {
  const choices = [{ id: "a", label: "Yes" }, { id: "b", label: "No", disabled: true }];
  assert.deepEqual(keyAct("1", { done: true, choices }), { type: "choose", index: 0 });
  assert.equal(keyAct("2", { done: true, choices }), null, "a disabled choice is not chosen");
  assert.equal(keyAct("1", { done: false, choices }), null, "a choice waits for the line");
  assert.equal(keyAct("1", { done: true, choices: null }), null, "a line without choices has none to choose");
  assert.deepEqual(keyAct("Enter", { done: false, choices: null }), { type: "finish" });
  assert.deepEqual(keyAct(" ", { done: true, choices: null }), { type: "advance" });
  assert.equal(keyAct("Enter", { done: true, choices }), null, "Enter does not advance past choices");
  assert.equal(keyAct("x", { done: true, choices: null }), null);
});

test("a click finishes a line still typing, and advances a finished one without choices", () => {
  assert.deepEqual(clickAct(false, false), { type: "finish" });
  assert.deepEqual(clickAct(true, false), { type: "advance" });
  assert.equal(clickAct(true, true), null);
});

test("a choice is named by its number, its plain label and its hint, as the 2D aria-label", () => {
  assert.equal(choiceLabel({ id: "a", label: "Buy seeds", hint: "Costs 20 coins" }, 0), "1. Buy seeds, Costs 20 coins");
  assert.equal(choiceLabel({ id: "b", label: "Leave" }, 9), "Leave", "from the tenth choice there is no number");
  assert.equal(choiceLabel({ id: "c", label: "Plain", ariaLabel: "Plain words" }, 1), "2. Plain words");
});

test("a tone is the kit's variable, and any other colour is taken as it is; the speaker's side is left unless right", () => {
  assert.equal(speakerColour("success"), "var(--gz-success)");
  assert.equal(speakerColour(undefined), "var(--gz-reward)");
  assert.equal(speakerColour("#123456"), "#123456");
  assert.equal(speakerSide("right"), "right");
  assert.equal(speakerSide(undefined), "left");
});

test("the metrics follow the size and the width: the narrow box has the smaller portrait and gap", () => {
  assert.deepEqual(boxMetrics("md", 600), { text: 16.8, pad: 16, portrait: 96, gap: 16 });
  assert.deepEqual(boxMetrics("sm", 600), { text: 15.2, pad: 12, portrait: 72, gap: 16 });
  assert.deepEqual(boxMetrics("md", 400), { text: 16.8, pad: 16, portrait: 64, gap: 12 });
});

test("the component writes its choices and its skip through the kit's controls, with the 2D names", () => {
  assert.ok(spatial.includes("useSpatialControl"), "the choices are not controls on the mirror");
  assert.ok(spatial.includes("keyAct") && spatial.includes("clickAct"), "a key or a click is not the state module's");
  assert.ok(spatial.includes("visibleChars"), "the typewriter is not the state module's");
  assert.ok(!/rgb\(|rgba\(|#[0-9a-f]{3,8}\b|getContext\(/i.test(spatial), "the component holds a colour literal or a canvas");
});

test("one negative: the rule's name plate offset changed by one unit is named by the stylesheet", () => {
  assert.throws(() => plastic.declares(".gz-dialogue__name", "padding: 3px 17px 4px"), /padding/);
});
