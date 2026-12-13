// The kit's quest log (quest-log-state.ts) held against the 2D component (src/components/ui/quest-log.tsx) and the rules it
// names (.gz-quests* and .gz-qtrack* in components.css). Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { plastic } from "./kit-css.mjs";
import {
  QUEST_LOG_LABELS, fill, isOpenStatus, objectiveDone, objectiveFraction, questFraction, questsOn, statusWord, summaryText, timeLeftText, trackerLine,
} from "../src/spatial/quest-log-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const quest = source("../src/components/ui/quest-log.tsx");
const component = source("../src/spatial/components/spatial-quest-log.tsx");

test("the rules the quest log names are in the stylesheet", () => {
  plastic.declares(".gz-quests__bar", "border-radius: 99px");
  plastic.declares(".gz-quests__bar-fill", "background: var(--gz-success)");
});

test("the 2D file's lines this file copies", () => {
  for (const line of [
    "const objDone = (o: QuestObjective) => o.current >= o.target;",
    "const objFraction = (o: QuestObjective) => (o.target > 0 ? Math.max(0, Math.min(1, o.current / o.target)) : 1);",
    "const fraction = (q: Quest<any>) => (q.objectives.length ? q.objectives.reduce((s, o) => s + objFraction(o), 0) / q.objectives.length : q.status === \"active\" ? 0 : 1);",
    "const isOpen = (q: Quest<any>) => q.status === \"active\" || q.status === \"complete\";",
    "const fill = (text: string, vars: Record<string, string | number>) => text.replace(/\\{(\\w+)\\}/g, (m, k) => (k in vars ? String(vars[k]) : m));",
    "  summary: \"{done} of {total} done\", progress: \"{current} of {target}\", ready: \"Ready\", claimed: \"Claimed\", failed: \"Failed\",",
    "  track: \"Track\", tracking: \"Tracking\", claim: \"Claim rewards\", abandon: \"Abandon\", abandonTitle: \"Abandon this quest?\",",
  ]) {
    assert.ok(quest.includes(line), `the 2D source has no line: ${line}`);
  }
  assert.equal(QUEST_LOG_LABELS.abandonTitle, "Abandon this quest?");
});

test("the tabs split the quests, and the fractions and words are the 2D ones", () => {
  const list = [
    { id: "a", status: "active", objectives: [{ current: 1, target: 2 }, { current: 3, target: 3 }] },
    { id: "b", status: "complete", objectives: [{ current: 5, target: 5 }] },
    { id: "c", status: "claimed", objectives: [] },
    { id: "d", status: "failed", objectives: [] },
  ];
  assert.deepEqual(questsOn(list, "active").map((q) => q.id), ["a", "b"]);
  assert.deepEqual(questsOn(list, "completed").map((q) => q.id), ["c", "d"]);
  assert.equal(isOpenStatus("complete"), true);
  assert.equal(isOpenStatus("claimed"), false);
  assert.equal(objectiveDone({ current: 3, target: 3 }), true);
  assert.equal(objectiveFraction({ current: 1, target: 2 }), 0.5);
  assert.equal(objectiveFraction({ current: 1, target: 0 }), 1, "no target is complete");
  assert.equal(questFraction(list[0]), 0.75, "the mean of 0.5 and 1");
  assert.equal(questFraction(list[2]), 1, "no objectives, over: full");
  assert.equal(questFraction({ status: "active", objectives: [] }), 0);
  assert.equal(statusWord("complete", QUEST_LOG_LABELS), "Ready");
  assert.equal(statusWord("active", QUEST_LOG_LABELS), null);
  assert.equal(summaryText(list[0], QUEST_LOG_LABELS), "1 of 2 done");
  assert.equal(trackerLine(list[1], QUEST_LOG_LABELS), "Ready to turn in");
  assert.equal(trackerLine(list[0], QUEST_LOG_LABELS), "1 of 2 done");
  assert.equal(timeLeftText(undefined, 0, "", QUEST_LOG_LABELS), "No time limit");
  assert.equal(timeLeftText(100, 200, "", QUEST_LOG_LABELS), "Out of time");
  assert.equal(timeLeftText(300, 200, "1:40", QUEST_LOG_LABELS), "1:40 left");
  assert.equal(fill("Your progress on {quest} will be lost.", { quest: "Rice" }), "Your progress on Rice will be lost.");
});

test("negative: a claimed quest is not in the Active tab", () => {
  assert.equal(questsOn([{ status: "claimed" }], "active").length, 0);
});

test("the component is the tabs, the list of quests, the details with their objectives and rewards, and the abandon confirm", () => {
  assert.ok(component.includes("export { SpatialQuestLog };"), "one export");
  assert.ok(component.includes("<SpatialTabs") && component.includes("<SpatialTabsTrigger"), "the tabs");
  assert.ok(component.includes("<SpatialList") && component.includes("<SpatialScroller"), "the quests are a list in a scroller");
  assert.ok(component.includes("<SpatialProgress"), "progress bars");
  assert.ok(component.includes("<SpatialRewardChip"), "the rewards are the reward chip");
  assert.ok(component.includes("<SpatialDialog"), "abandon asks first");
  assert.ok(component.includes("questsOn("), "the tab split is the copied rule");
});

test("the abandon confirm and keep buttons carry the quest's id, not one fixed id for every quest", () => {
  assert.ok(component.includes("id={`${id}-abandon-confirm`}"), "the confirm id is per quest");
  assert.ok(component.includes("id={`${id}-abandon-keep`}"), "the keep id is per quest");
  assert.ok(!component.includes('id="quest-abandon-confirm"'), "no fixed confirm id");
});

test("the abandon dialog takes the log's distance, as the game menu's and the reward reveal's do", () => {
  assert.ok(component.includes("distance?: number;"), "SpatialQuestLogProps has distance");
  assert.ok(/<SpatialDialog[\s\S]*?distance=\{distance\}/.test(component), "AbandonDialog passes distance to SpatialDialog");
  assert.ok(component.includes("distance={distance}"), "SpatialQuestLog passes distance down to Details");
});
