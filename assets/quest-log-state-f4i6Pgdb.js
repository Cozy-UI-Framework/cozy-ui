var e=`// The arithmetic of the kit's quest log (src/components/ui/quest-log.tsx, its .gz-quests and .gz-qtrack rules): which
// tab holds a quest, how far a quest has got (the mean of its objectives, each clamped to 0 to 1), the words of its status
// tag and its summary, the time left and the tracker's lines, and the strings the 2D file builds. Copied from the 2D file
// and held to its source by tests/spatial-quest-log.test.mjs.

export type QuestSpatialStatus = "active" | "complete" | "claimed" | "failed";
export type QuestSpatialTab = "active" | "completed";

export type QuestSpatialLabels = {
  log: string;
  active: string;
  completed: string;
  empty: string;
  pick: string;
  objectives: string;
  rewards: string;
  from: string;
  timeLeft: string;
  expired: string;
  noLimit: string;
  summary: string;
  progress: string;
  ready: string;
  claimed: string;
  failed: string;
  track: string;
  tracking: string;
  claim: string;
  abandon: string;
  abandonTitle: string;
  abandonBody: string;
  abandonConfirm: string;
  abandonCancel: string;
  tracker: string;
  turnIn: string;
};

/** The built-in English strings, as the 2D file gives them. */
export const QUEST_LOG_LABELS: QuestSpatialLabels = {
  log: "Quest log", active: "Active", completed: "Completed", empty: "No quests here yet.", pick: "Pick a quest to see the details.",
  objectives: "Objectives", rewards: "Rewards", from: "From", timeLeft: "{time} left", expired: "Out of time", noLimit: "No time limit",
  summary: "{done} of {total} done", progress: "{current} of {target}", ready: "Ready", claimed: "Claimed", failed: "Failed",
  track: "Track", tracking: "Tracking", claim: "Claim rewards", abandon: "Abandon", abandonTitle: "Abandon this quest?",
  abandonBody: "Your progress on {quest} will be lost.", abandonConfirm: "Abandon", abandonCancel: "Keep it", tracker: "Tracked quests", turnIn: "Ready to turn in",
};

/** The 2D \`fill\`, copied: replaces \`{name}\` by the value given for it. */
export const fill = (text: string, vars: Record<string, string | number>): string =>
  text.replace(/\\{(\\w+)\\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

/** An objective is done once its progress has reached its target (the 2D \`objDone\`, copied). */
export const objectiveDone = (o: { current: number; target: number }): boolean => o.current >= o.target;

/** An objective's fraction, 0 to 1; with no target it is complete (the 2D \`objFraction\`, copied). */
export const objectiveFraction = (o: { current: number; target: number }): number =>
  o.target > 0 ? Math.max(0, Math.min(1, o.current / o.target)) : 1;

/** A quest's fraction: the mean of its objectives; with none, 0 while active and 1 once it is over (the 2D \`fraction\`, copied). */
export function questFraction(q: { status: QuestSpatialStatus; objectives: { current: number; target: number }[] }): number {
  return q.objectives.length
    ? q.objectives.reduce((s, o) => s + objectiveFraction(o), 0) / q.objectives.length
    : q.status === "active" ? 0 : 1;
}

/** Active holds the active and the complete quests; Completed holds the claimed and the failed ones (the 2D split, copied). */
export const isOpenStatus = (status: QuestSpatialStatus): boolean => status === "active" || status === "complete";
export function questsOn<Q extends { status: QuestSpatialStatus }>(quests: Q[], tab: QuestSpatialTab): Q[] {
  return quests.filter((q) => (tab === "active" ? isOpenStatus(q.status) : !isOpenStatus(q.status)));
}

/** The words of a quest's status tag: "Ready" for complete, "Claimed", "Failed", and none while active (copied). */
export function statusWord(status: QuestSpatialStatus, L: Pick<QuestSpatialLabels, "ready" | "claimed" | "failed">): string | null {
  if (status === "complete") return L.ready;
  if (status === "claimed") return L.claimed;
  if (status === "failed") return L.failed;
  return null;
}

/** The summary line of a quest, "2 of 3 done" (the 2D summary, with the done count of its objectives). */
export function summaryText(q: { objectives: { current: number; target: number }[] }, L: Pick<QuestSpatialLabels, "summary">): string {
  const done = q.objectives.filter(objectiveDone).length;
  return fill(L.summary, { done, total: q.objectives.length });
}

/** The time left of a quest with an end: the words for "2m left", "Out of time", or no limit (copied from the 2D details). */
export function timeLeftText(endsAt: number | undefined, now: number, formatted: string, L: Pick<QuestSpatialLabels, "timeLeft" | "expired" | "noLimit">): string {
  if (endsAt == null) return L.noLimit;
  if (endsAt - now <= 0) return L.expired;
  return fill(L.timeLeft, { time: formatted });
}

/** The tracker's line for a tracked quest: "Ready to turn in" when complete, else its summary (copied). */
export function trackerLine(q: { status: QuestSpatialStatus; objectives: { current: number; target: number }[] }, L: Pick<QuestSpatialLabels, "turnIn" | "summary">): string {
  return q.status === "complete" ? L.turnIn : summaryText(q, L);
}
`;export{e as default};