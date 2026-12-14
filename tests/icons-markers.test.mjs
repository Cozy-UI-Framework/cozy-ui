// The kit's game markers drawn as Goozz Icons (packages/goozz-ui-icons/inventory.md, section 6): each marker is an
// icon in the line hand, its line the outline and its tint a strong colour, never a solid fill; and every registry
// item whose files import the icons installs them.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ICON_DATA } from "../packages/goozz-ui-icons/src/data/index.ts";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const ui = (name) => read(`../src/components/ui/${name}.tsx`);

/** [file, the icon element the marker is drawn with] for every marker of inventory.md section 6. */
const MARKERS = [
  ["economy-core", '<Coin size={16} color="var(--gz-outline)" colors={{ secondary: "#F2C14E" }} />'],
  ["economy-core", '<Gem color="var(--gz-outline)" colors={{ soft: "#7FC4E0" }} />'],
  ["daily-reward", '<Flame size={20} color="var(--gz-outline)" colors={{ secondary: "#F2A33A", accent: "#FFE08A" }} />'],
  ["plot-grid", '<SeedIcon className="gz-plot__seed" color="var(--gz-outline)" colors={{ primary: "#E2A93A" }} />'],
  ["plot-grid", '<Droplet key={i} x={x - 4.8} y={y - 1.4} size={9.6} color="var(--gz-outline)" colors={{ soft: "#8CC8EE" }} />'],
  ["plot-grid", '<Sparkle className="gz-plot__spark" size={22} color="var(--gz-outline)" colors={{ secondary: "#9BD25C" }} />'],
  ["reward-reveal", '<RewardStar className={className} size={size} strokeWidth={size > 48 ? 1.4 : 2} color="var(--gz-outline)" colors={{ secondary: "var(--gz-reward)" }} />'],
  ["reward-reveal", '<ArrowBigUp className="gz-reward__badge-arrow" size={44} color="var(--gz-outline)" colors={{ secondary: "#FFF6DA" }} />'],
  ["game-map", '<NavigationVertical size={34} strokeWidth={2.4} color="var(--gz-outline)" colors={{ secondary: "var(--gz-reward)" }} />'],
  ["game-map", '<FlagIcon size={40} viewBox={FLAG_FRAME} width={32} height={40} overflow="visible" color="var(--gz-outline)" colors={{ accent: "var(--gz-danger)" }} />'],
  ["quest-log", '<MapPin className="gz-quests__pin" size={20} color="var(--gz-outline)" colors={{ accent: "currentColor" }} />'],
  ["quest-log", '<MapPin className="gz-quests__btn-pin" size={18} />'],
  ["dialogue-box", '<DialogueNext size={28} colors={{ secondary: "var(--gz-reward)" }} />'],
];

test("every game marker is a Goozz Icon, an outline line over a tint", () => {
  for (const [file, element] of MARKERS) assert.ok(ui(file).includes(element), `${file}: ${element}`);
  // The new icons are in the set, in the line hand: a line and a tint under it.
  for (const name of ["reward-star", "dialogue-next"]) {
    assert.ok(ICON_DATA[name], `${name} is a Goozz Icon`);
    assert.equal(ICON_DATA[name].style, "cozy");
    assert.ok(ICON_DATA[name].tint.length > 0, `${name} carries a tint`);
  }
});

test("no marker is drawn as filled art any more", () => {
  // The old markers were <svg>s of their own with filled paths: none is left in these files.
  for (const file of ["economy-core", "daily-reward", "dialogue-box", "quest-log"]) assert.ok(!/<svg\b/.test(ui(file)), `${file} draws no <svg> of its own`);
  const plot = ui("plot-grid");
  assert.ok(!/fill="#/.test(plot), "plot-grid fills no marker with a colour");
  const reward = ui("reward-reveal");
  // The chest is an illustration and stays; the star and the arrow are icons.
  assert.ok(!/function Star[\s\S]*?<svg/.test(reward.slice(reward.indexOf("function Star"), reward.indexOf("type RewardRevealProps"))), "the star is no <svg> of its own");
  const map = ui("game-map");
  assert.ok(!map.includes('d="M16 3 27 27 16 21 5 27Z"') && !map.includes('d="M9 5h17l-4 6 4 6H9Z"'), "the old arrow and pennant are gone");
});

test("every registry item whose files import Goozz Icons installs them", () => {
  const registry = JSON.parse(read("../registry.json"));
  for (const item of registry.items) {
    const imports = item.files.some((file) => /from "@goozz-ui\/icons"/.test(read(`../${file.path}`)));
    if (imports) assert.ok((item.dependencies ?? []).includes("@goozz-ui/icons"), `${item.name} imports @goozz-ui/icons but does not list it in dependencies`);
  }
});
