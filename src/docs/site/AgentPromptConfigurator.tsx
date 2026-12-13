import { useEffect, useId, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  AGENT_EXTRAS, AGENT_LABELS, AGENT_MATERIALS, AGENT_PALETTES, AGENT_SURFACES, DEFAULT_AGENT_SELECTION, buildAgentPrompt,
  type AgentMaterial, type AgentSelection,
} from "../agent-prompt";
import { CodeBlock } from "./CodeBlock";
import { Link } from "./router";

const GROUPS = [
  { key: "surfaces", title: "Surfaces", items: AGENT_SURFACES },
  { key: "materials", title: "Materials", items: AGENT_MATERIALS },
  { key: "palettes", title: "Palettes", items: AGENT_PALETTES },
  { key: "extras", title: "Extras", items: AGENT_EXTRAS },
] as const;

/**
 * The landing page's "Install it in one prompt": tick what you want, the prompt follows, one Copy button.
 * Everything is ticked at first, which means "no restriction: discover it from the docs". The text comes from
 * buildAgentPrompt (src/docs/agent-prompt.ts), the same template the READMEs, llms.txt and the MCP data are generated from.
 * A ?material= in the link ticks only that material.
 */
export function AgentPromptConfigurator({ className }: { className?: string }) {
  const id = useId();
  const [selection, setSelection] = useState<AgentSelection>(DEFAULT_AGENT_SELECTION);

  useEffect(() => {
    const m = new URLSearchParams(window.location.search).get("material")?.trim().toLowerCase();
    if (m && (AGENT_MATERIALS as readonly string[]).includes(m)) setSelection((s) => ({ ...s, materials: [m as AgentMaterial] }));
  }, []);

  const toggle = (key: keyof AgentSelection, item: string) =>
    setSelection((s) => ({ ...s, [key]: (s[key] as readonly string[]).includes(item) ? (s[key] as readonly string[]).filter((x) => x !== item) : [...(s[key] as readonly string[]), item] }) as AgentSelection);

  const prompt = buildAgentPrompt(selection);
  const count = GROUPS.reduce((n, g) => n + selection[g.key].length, 0);

  return (
    <section className={className ? `doc-agent home-agent ${className}` : "doc-agent home-agent"} aria-labelledby={`${id}-title`}>
      <h3 className="doc-agent__title" id={`${id}-title`}>Copy prompt for your AI agent</h3>
      <p className="doc-agent__lead">Everything ticked means no restriction: your agent reads the docs and decides. Untick what you do not want.</p>
      <div className="home-agent__grid">
        {GROUPS.map((g) => (
          <fieldset key={g.key} className="home-agent__group">
            <legend className="home-agent__legend">{g.title}</legend>
            {g.items.map((item) => {
              const boxId = `${id}-${g.key}-${item}`;
              return (
                <div key={item} className="home-agent__check">
                  <Checkbox id={boxId} checked={(selection[g.key] as readonly string[]).includes(item)} onCheckedChange={() => toggle(g.key, item)} />
                  <Label htmlFor={boxId}>{AGENT_LABELS[item]}</Label>
                </div>
              );
            })}
          </fieldset>
        ))}
      </div>
      <CodeBlock code={prompt} title="Install Goozz UI (prompt)" copyLabel="Copy prompt" prose maxHeight={260} />
      <p className="gz-sr-only" role="status">Prompt updated: {count} options ticked</p>
      <p className="home-agent__links">
        <Link to="/docs/mcp">Connect MCP</Link>
        <span aria-hidden="true"> · </span>
        <Link to="/docs/installation">Manual installation</Link>
      </p>
    </section>
  );
}
