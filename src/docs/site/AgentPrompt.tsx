import { AGENT_PROMPT } from "../agent-prompt";
import { CodeBlock } from "./CodeBlock";

/** The copyable install prompt for AI coding agents (Claude Code, Cursor, Copilot). */
export function AgentPrompt({ className, maxHeight = 260 }: { className?: string; maxHeight?: number }) {
  return (
    <section className={className ? `doc-agent ${className}` : "doc-agent"} aria-labelledby="agent-prompt">
      <h2 className="doc-agent__title" id="agent-prompt">Copy prompt for your AI agent</h2>
      <p className="doc-agent__lead">
        Paste it into Claude Code, Cursor or GitHub Copilot. The agent detects your stack, picks the npm package, the shadcn
        registry or CSS only, installs it, adds the imports, renders one sample button and runs your build.
      </p>
      <CodeBlock code={AGENT_PROMPT} title="Install Goozz UI (prompt)" copyLabel="Copy prompt" prose maxHeight={maxHeight} />
    </section>
  );
}
