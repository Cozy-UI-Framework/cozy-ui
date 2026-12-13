import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "daily-reward", title: "Daily Reward", file: "daily-reward", extraFiles: ["game-core", "economy-core", "reward-core", "button", "glyphs"], dependencies: ["radix-ui", "class-variance-authority"],
  description: "A login calendar of N days (7 by default in the examples). Each tile is claimed, today (claimable, gently bouncing), missed or upcoming, and the last day is a bigger tile. A streak chip and a live countdown to the next reward. Use it as an inline board or inside a Dialog. The game owns the clock and the rules; the component reports the claim.",
  examples: [
    { id: "daily-reward-demo", description: "Claim day 4 and watch the countdown. \"Tomorrow\" is 8 seconds away here; when it ends `onCountdownEnd` moves to the next day." },
    { id: "daily-reward-dialog", title: "In a dialog on login", description: "The `bare` variant inside the Goozz Dialog. Open it when your game sees the first login of the day." },
    { id: "daily-reward-missed", title: "Missed days and icons", description: "A skipped day shows as missed. Rewards can be any node, and `columns` fixes the grid." },
  ],
  usage: `import { DailyReward, type DailyRewardDay } from "@/components/ui/daily-reward"\n\nconst days: DailyRewardDay[] = [\n  { day: 1, reward: { currency: "coin", amount: 50 } },\n  { day: 2, reward: { item: rice } },\n  // ...\n  { day: 7, label: "Festival chest", reward: [{ currency: "gem", amount: 5 }, { item: teapot }] },\n]\n\n<DailyReward\n  days={days}\n  claimedDays={[1, 2, 3]}\n  currentDay={4}\n  streak={3}\n  canClaim={canClaim}\n  nextClaimAt={nextClaimAt}\n  onClaim={(d) => game.claimDaily(d.day)}\n  onCountdownEnd={() => game.refreshDaily()}\n/>`,
  props: [
    { name: "days", type: "DailyRewardDay<T>[]", default: "", description: "{ day, reward, label?, big?, data? }. `reward` is a currency or item reward, an array of them, or any ReactNode. The last day is big unless you set `big: false`." },
    { name: "claimedDays", type: "number[]", default: "[]", description: "Day numbers already claimed." },
    { name: "currentDay", type: "number", default: "first unclaimed", description: "Today's day. Earlier unclaimed days show as missed." },
    { name: "streak", type: "number", default: "", description: "Shown as a chip when above 0." },
    { name: "canClaim", type: "boolean", default: "today not claimed", description: "Whether today's tile and button are active." },
    { name: "nextClaimAt", type: "number", default: "", description: "Epoch ms of the next unlock. Shown as a live countdown while `canClaim` is false." },
    { name: "onClaim", type: "(day) => void", default: "", description: "The player tapped today's tile or the button. Add the day to `claimedDays`, set `canClaim` false and pay out." },
    { name: "onCountdownEnd", type: "() => void", default: "", description: "The countdown reached 0, once per `nextClaimAt`. Move `currentDay` on and allow claiming." },
    { name: "currencies", type: "Record<string, Currency>", default: "coin, gem", description: "Names and icons for currency rewards." },
    { name: "columns", type: "number", default: "4, one row when wide", description: "Fix the number of columns." },
    { name: "bare", type: "boolean", default: "false", description: "No panel and no title, for use inside a Dialog." },
    { name: "labels", type: "Partial<DailyRewardLabels>", default: "English", description: "title, day (\"Day {day}\"), claim, claimDay (\"Claim day {day}\"), claimed, missed, today, upcoming, streak (\"{count} day streak\"), next (\"Next reward in {time}\"), ready, allClaimed, calendar." },
  ],
  notes: [
    "Only today's tile is a button, and only while `canClaim` is true. The state of each tile is also in its accessible name.",
    "The countdown is a `role=\"timer\"` that is not announced every second; \"Your reward is ready!\" is.",
    "Reduced motion stops the bounce on today's tile.",
  ],
};
