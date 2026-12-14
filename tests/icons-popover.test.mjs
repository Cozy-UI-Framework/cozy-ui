// The icons gallery: a click copies the import line and opens a popover on the clicked icon. The behaviour that can run
// without a browser is run here (what is copied, the clipboard fallbacks, the SVG writer); the wiring (popover on the
// kit's own Popover, click, keyboard, Escape, switching icons) is held in the source of the page. The browser pass of
// the same paths is by hand against `pnpm dev` (see the PR). Dependency-free: the PR workflow runs it without node_modules.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { copyText } from "../src/docs/site/clipboard.ts";
import { announce, importLine, jsxLine, pascal, svgOf } from "../src/docs/pages/icon-copy.ts";
import { ICON_DATA } from "../packages/goozz-ui-icons/src/data/index.ts";
import { iconToSvg } from "../packages/goozz-ui-icons/src/svg.ts";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const page = read("../src/docs/pages/Icons.tsx");

test("a click copies the import line, and the popover shows the import and the JSX", () => {
  assert.equal(importLine("house"), 'import { House } from "@goozz-ui/icons";');
  assert.equal(jsxLine("house"), "<House />");
  assert.equal(importLine("chevron-down"), 'import { ChevronDown } from "@goozz-ui/icons";');
  assert.equal(pascal("gamepad-2"), "Gamepad2");
  assert.match(page, /onClick=\{\(e\) => choose\(icon\.name, e\.currentTarget, e\.detail === 0\)\}/);
  assert.ok(page.includes("const result = await copyText(line);"), "the click copies at once, with no extra button");
  assert.ok(page.includes("<CodeBlock title=\"Import\" code={importLine(open.name)} />"));
  assert.ok(page.includes("<CodeBlock title=\"JSX\" code={jsxLine(open.name)} />"), "each line has its own copy button (CodeBlock)");
  assert.ok(page.includes("Copy SVG"));
});

test("the popover is the kit's Popover, anchored on the clicked cell", () => {
  assert.ok(page.includes('from "@/components/ui/popover"'));
  assert.ok(page.includes("<PopoverAnchor virtualRef={anchor"));
  assert.ok(page.includes("anchor.current = cell;"), "clicking another icon moves the anchor, and the popover follows");
  assert.ok(page.includes("collisionPadding={12}"), "the board flips and shifts to stay on screen");
  assert.match(page, /aria-expanded=\{active\?\.name === icon\.name\}/);
  // The tile keeps its accessible name.
  assert.ok(page.includes("aria-label={`${icon.name}: copy the import of ${pascal(icon.name)}${also}`}"));
});

test("closing: outside click and Escape close it, another icon does not, Escape returns focus to the cell", () => {
  assert.ok(page.includes("onOpenChange={(next) => !next && setActive(null)}"));
  assert.ok(page.includes('closest?.(".gz-icons-gallery__tile")) e.preventDefault()'), "a click on another cell is not an outside click");
  assert.ok(page.includes("onEscapeKeyDown={() => { escaped.current = true; }}"));
  assert.ok(page.includes("if (escaped.current) anchor.current?.focus();"));
  assert.ok(page.includes("if (!focusIn.current) e.preventDefault();"), "a pointer click keeps focus on the cell; the keyboard moves it in");
  assert.ok(page.includes("focusIn.current = byKeyboard;"));
});

test("the live region still announces the copy", () => {
  assert.ok(page.includes('role="status" aria-live="polite"'));
  assert.equal(announce("copied", "x"), "Copied: x");
  assert.match(announce("manual", "x"), /^Press Ctrl\/Cmd\+C to copy: x$/);
  assert.ok(page.includes("setCopied(announce(result, line));"));
});

test("an unavailable clipboard falls back, and says so instead of claiming Copied", async () => {
  const ok = []; const written = [];
  assert.equal(await copyText("a", { clipboard: { writeText: async (t) => { written.push(t); } } }), "copied");
  assert.deepEqual(written, ["a"]);
  // The API rejects (permission denied): the legacy route.
  assert.equal(await copyText("b", { clipboard: { writeText: async () => { throw new Error("denied"); } }, legacy: (t) => (ok.push(t), true) }), "copied");
  assert.deepEqual(ok, ["b"]);
  // The API is missing: the legacy route.
  assert.equal(await copyText("c", { clipboard: undefined, legacy: () => true }), "copied");
  // Neither works: manual, never "copied".
  assert.equal(await copyText("d", { clipboard: null, legacy: () => false }), "manual");
  assert.equal(await copyText("e", { clipboard: { writeText: async () => { throw new Error("x"); } }, legacy: () => { throw new Error("y"); } }), "manual");
  assert.equal(await copyText("f", {}), "manual");
  // The page words it as a hint and selects the line for Ctrl/Cmd+C.
  assert.ok(page.includes("Press Ctrl/Cmd+C to copy the import line."));
  assert.ok(page.includes("selection?.addRange(range);"));
  assert.ok(!/active\?\.result === "manual"[^:]*"Copied"/.test(page.replace(/\s+/g, " ")));
});

test("Copy SVG copies the package's own SVG writer output", () => {
  // The /svg files of the package are written by iconToSvg; the popover calls the same function.
  const build = read("../packages/goozz-ui-icons/scripts/build.mjs");
  assert.ok(build.includes('writeFileSync(join(outDir, "svg", `${icon.name}.svg`), iconToSvg(icon));'));
  const svg = svgOf("house", { size: 24 });
  assert.equal(svg + "\n", iconToSvg(ICON_DATA.house));
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="24" height="24" viewBox="0 0 24 24"/);
  assert.ok(svg.includes('class="gz-icon gz-icon-house"') && svg.includes("<path d="));
  assert.ok(!svgOf("house", { tint: false }).includes("gz-icon__tint"), "the tint switch carries into the SVG");
  assert.throws(() => svgOf("not-an-icon"));
  assert.ok(page.includes("onClick={async () => setSvgResult(await copyText(svgOf(open.name"));
});

test("reduced motion: the popover does not animate in or out", () => {
  const css = read("../src/styles/docs.css");
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{\s*\.gz-popover\.gz-icons-pop, \.gz-popover\.gz-icons-pop\[data-state="closed"\] \{ animation: none; \}/);
});
