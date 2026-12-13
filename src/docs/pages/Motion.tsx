import { useState } from "react";
import tokens from "@/tokens/tokens.json";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "../site/CodeBlock";
import { Coin } from "@/docs/art";

const utilities = [
  { cls: "gz-motion-pop", use: "Rewards and toasts appearing" },
  { cls: "gz-motion-bounce-in", use: "Cards dealt onto the table" },
  { cls: "gz-motion-rise", use: "Content fading up into place" },
  { cls: "gz-motion-jelly", use: "Something just got filled or ticked" },
  { cls: "gz-motion-wiggle", use: "Nudge: “tap me”" },
  { cls: "gz-motion-shake", use: "Not allowed / wrong input" },
  { cls: "gz-motion-swing", use: "Hanging tags and signs" },
  { cls: "gz-motion-float", use: "Idle bubbles over the world (loops)" },
];

const interactions = [
  ["Button", "Hover lifts 2 px and grows the wall; press sinks it with a 2% squash (80 ms), release springs back with overshoot."],
  ["Checkbox", "Box does a jelly wobble; the tick is stamped in, rotating from −12°."],
  ["Switch", "Thumb rolls with a bounce and squashes as it lands."],
  ["Slider", "Thumb swells on hover and flattens while dragged."],
  ["Tabs", "One raised tile slides to the active tab with overshoot; the panel rises in."],
  ["Progress", "Fill springs to its value; stripes roll; at 100% it glints."],
  ["Tooltip", "Swings in like a hanging tag."],
  ["Dialog", "Overlay fades; the board bounces in and drops away on close."],
  ["Input", "Shakes once when it becomes invalid."],
];

export function Motion() {
  const [runs, setRuns] = useState<Record<string, number>>({});
  const replay = (k: string) => setRuns((r) => ({ ...r, [k]: (r[k] ?? 0) + 1 }));
  const m = tokens.base.motion;
  return (
    <article>
      <h1 className="doc-h1">Motion</h1>
      <p className="doc-lead">
        Short, springy and physical, like soft toys. Durations stay between 80 and 360 ms. Everything stops under{" "}
        <code className="doc-inline">prefers-reduced-motion</code>.
      </p>

      <h2 className="doc-h2">Utilities</h2>
      <p className="doc-p">Add a class to any element. Click a tile to replay it.</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {utilities.map((u) => (
          <button key={u.cls} type="button" onClick={() => replay(u.cls)} className="gz-card gz-card--interactive items-center gap-2 p-4 text-center" style={{ font: "inherit" }}>
            <span className="grid h-20 place-items-center">
              <Coin key={runs[u.cls] ?? 0} className={`h-14 w-14 ${u.cls}`} />
            </span>
            <code className="doc-inline">{u.cls}</code>
            <span className="text-sm text-text-muted">{u.use}</span>
          </button>
        ))}
      </div>

      <h2 className="doc-h2">Built into components</h2>
      <div className="doc-table-wrap">
        <table className="doc-table">
          <thead><tr><th>Component</th><th>Motion</th></tr></thead>
          <tbody>{interactions.map(([c, d]) => <tr key={c}><td>{c}</td><td>{d}</td></tr>)}</tbody>
        </table>
      </div>
      <div className="mt-6 flex flex-wrap items-start gap-3">
        <Button>Try a press</Button>
        <Button variant="reward" className="gz-motion-wiggle" key={runs.w ?? 0} onClick={() => replay("w")}>Wiggle me</Button>
      </div>

      <h2 className="doc-h2">Tokens</h2>
      <div className="doc-table-wrap">
        <table className="doc-table">
          <thead><tr><th>Token</th><th>Value</th><th>Use</th></tr></thead>
          <tbody>
            {Object.entries(m).map(([k, v]) => (
              <tr key={k}><td><code>--gz-motion-{k}</code></td><td><code>{v.value}</code></td><td>{"note" in v ? (v as { note: string }).note : ""}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="doc-p mt-4">Keyframes animate the individual <code className="doc-inline">translate</code>, <code className="doc-inline">scale</code> and <code className="doc-inline">rotate</code> properties, so they never fight the <code className="doc-inline">transform</code> that Radix and sonner use for positioning.</p>
      <CodeBlock code={`.my-coin-burst {\n  animation: gz-pop var(--gz-motion-slow) var(--gz-motion-ease-out) both;\n}`} />
    </article>
  );
}
