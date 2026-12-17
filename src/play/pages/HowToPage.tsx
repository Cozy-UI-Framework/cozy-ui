import { Fragment } from "react";
import { TINT_DEFAULT_SENTENCE } from "@goozz-ui/icons";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CodeBlock } from "@/docs/site/CodeBlock";
import { DEEPER, installPaths, QUEST_STEPS, SAMPLES } from "../data/howto";
import { sourceUrl } from "../data/inventory";
import { AGENT_PROMPT, ICON_COUNT, REGISTRY_NAMESPACE } from "../data/source";
import { DOCS_ORIGIN, docsUrl, playFileUrl } from "../config";
import { PlayLink } from "../router";
import { QuestChecklist } from "../components/QuestChecklist";

/** `code` spans of a sentence drawn as code. */
const Ticked = ({ text }: { text: string }) => <>{text.split("`").map((part, i) => (i % 2 ? <code key={i} className="pl-code">{part}</code> : <Fragment key={i}>{part}</Fragment>))}</>;

export function HowToPage() {
  const paths = installPaths(REGISTRY_NAMESPACE);
  return (
    <div className="pl-page pl-howto">
      <header className="pl-item__head">
        <p className="pl-eyebrow">Guide</p>
        <h1 className="pl-h1">How to use Goozz</h1>
        <p className="pl-lead">
          For people and for agents: pick an install path, run the quest, then theme it. Every command and import below is checked against the package&rsquo;s real exports.
          Agents can read the same thing as plain text in <a href={`${DOCS_ORIGIN}/llms.txt`}>llms.txt</a> and <a href={`${DOCS_ORIGIN}/llms-full.txt`}>llms-full.txt</a>.
        </p>
      </header>

      <section aria-labelledby="install-h" id="install" className="pl-section">
        <h2 id="install-h" className="pl-h2">Choose an install path</h2>
        <Table>
          <TableHeader><TableRow><TableHead scope="col">You are</TableHead><TableHead scope="col">Run or add</TableHead><TableHead scope="col">Docs</TableHead></TableRow></TableHeader>
          <TableBody>
            {paths.map((x) => <TableRow key={x.id}><TableHead scope="row">{x.who}</TableHead><TableCell><code className="pl-code">{x.how}</code></TableCell><TableCell><a href={docsUrl(x.docs.to)}>{x.docs.label}</a></TableCell></TableRow>)}
          </TableBody>
        </Table>
      </section>

      <section aria-labelledby="quest-h" id="quest" className="pl-section">
        <h2 id="quest-h" className="pl-h2">Getting started quest</h2>
        <p className="pl-prose">{QUEST_STEPS.length} steps from an empty project to a themed screen. Tick a step when you have done it: your ticks are saved on this device and count towards the Apprentice and Builder achievements.</p>
        <QuestChecklist>
          {(id) => {
            const step = QUEST_STEPS.find((s) => s.id === id)!;
            return (
              <>
                <p className="pl-prose">{step.text} <a href={docsUrl(step.docs.to)}>{step.docs.label}</a></p>
                {step.samples.map((s) => <CodeBlock key={s.title} title={s.title} code={s.code} />)}
              </>
            );
          }}
        </QuestChecklist>
      </section>

      <section aria-labelledby="theming-h" id="theming" className="pl-section">
        <h2 id="theming-h" className="pl-h2">Theming: materials, palettes and tokens</h2>
        <p className="pl-prose">
          Four 2D materials (Plastic, Liquid Glass, Paper, Business) and five palettes (Village, Meadow, Lotus, River, Lantern) work in every combination.
          Set <code className="pl-code">data-material</code> and <code className="pl-code">data-palette</code> on the page or on any section, and write your own CSS with the <code className="pl-code">--gz-*</code> tokens.
          The palette button in this store&rsquo;s top bar changes this page too. See <a href={docsUrl("/docs/materials")}>Materials</a>, <a href={docsUrl("/docs/palettes")}>Palettes</a> and <a href={docsUrl("/docs/tokens")}>Tokens</a>.
        </p>
        <CodeBlock title={SAMPLES.section.title} code={SAMPLES.section.code} />
        <CodeBlock title={SAMPLES.tokens.title} code={SAMPLES.tokens.code} />
      </section>

      <section aria-labelledby="icons-h" id="icons" className="pl-section">
        <h2 id="icons-h" className="pl-h2">Icons</h2>
        <p className="pl-prose">
          <code className="pl-code">@goozz-ui/icons</code> has {ICON_COUNT} original line icons with lucide-react&rsquo;s names and props. <Ticked text={TINT_DEFAULT_SENTENCE} /> <a href={docsUrl("/docs/icons")}>Browse the gallery</a>.
        </p>
        <CodeBlock title={SAMPLES.icon.title} code={SAMPLES.icon.code} />
      </section>

      <section aria-labelledby="agents-h" id="agents" className="pl-section">
        <h2 id="agents-h" className="pl-h2">For AI agents</h2>
        <p className="pl-prose">
          Paste this prompt into Claude Code, Cursor or GitHub Copilot. The agent reads <a href={`${DOCS_ORIGIN}/llms.txt`}>llms.txt</a>, which holds the install procedure, every component with its exports, the materials and the palettes.
          For lookups while it works, add the MCP server (quest step 7). Agents should not invent props: use documented components, tokens and APIs, and keep game state outside the kit.
        </p>
        <CodeBlock code={AGENT_PROMPT} title="Install Goozz UI (prompt)" copyLabel="Copy prompt" prose maxHeight={260} />
        <ul className="pl-list">
          <li><a href={`${DOCS_ORIGIN}/llms.txt`}>/llms.txt</a>: the index, with a Markdown twin (<code className="pl-code">&lt;page&gt;.md</code>) for every docs page, and this store.</li>
          <li><a href={`${DOCS_ORIGIN}/llms-full.txt`}>/llms-full.txt</a>: every component with usage, props, an example and source.</li>
          <li><a href={playFileUrl("catalog.json")}>catalog.json</a> and <a href={playFileUrl("catalog.md")}>catalog.md</a>: every item of this store, machine-readable.</li>
          <li><a href={docsUrl("/docs/mcp")}>@goozz-ui/mcp</a>: <code className="pl-code">list_components</code>, <code className="pl-code">get_component</code>, <code className="pl-code">get_guide</code>, <code className="pl-code">search_docs</code>, <code className="pl-code">get_install_command</code>, <code className="pl-code">get_recipe</code>, <code className="pl-code">validate_scene</code>.</li>
          <li><a href={sourceUrl("skills/goozz-ui")} rel="noopener">skills/goozz-ui</a>: a skill file with the rules and the install steps.</li>
        </ul>
      </section>

      <section aria-labelledby="deeper-h" id="deeper" className="pl-section">
        <h2 id="deeper-h" className="pl-h2">Go deeper</h2>
        <ul className="pl-deeper">
          {DEEPER.map((d) => <li key={d.to}><a href={docsUrl(d.to)}>{d.label}</a> <span>{d.text}</span></li>)}
          <li><a href={docsUrl("/playground")}>Playground</a> <span>Every demo and screen block in the hub, with live source and fullscreen.</span></li>
        </ul>
        <p><PlayLink to="/">Back to the store</PlayLink></p>
      </section>
    </div>
  );
}
