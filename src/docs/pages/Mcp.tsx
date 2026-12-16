import { CodeBlock } from "../site/CodeBlock";
import { pages } from "../content";

// The guides the server serves are the Getting started and Fonts pages (scripts/prerender.mjs writes them into data.json): listed from `pages`, never typed.
const GUIDE_SLUGS = pages.filter((p) => p.group === "Getting started" || p.group === "Fonts").map((p) => (p.path === "/docs" ? "introduction" : p.path.split("/").pop()!));

const resources: [string, string][] = [
  ["goozz-ui://overview.md", "What Goozz UI is and every page of the docs"],
  ["goozz-ui://install.md", "npm and shadcn CLI install steps"],
  ["goozz-ui://palettes.md", "The five palettes and their colour roles"],
  ["goozz-ui://tokens.json", "All design tokens"],
  ["goozz-ui://guides/<slug>.md", `One per guide: ${GUIDE_SLUGS.join(", ")}`],
  ["goozz-ui://components/<slug>.md", "One per component: description, install, usage, props, example and source"],
];
const tools: [string, string, string][] = [
  ["list_components", "detail?, surface?, category?, cursor?, limit?", "All sections by default. Use compact for pages of 12 components."],
  ["get_component", "name, target?, detail?, fields?, prop?, cursor?", "Full docs by default. Use compact for setup and required props, usage for a snippet or reference for paged props."],
  ["get_recipe", "intent or surface, target?, budget?", "One npm scene with setup, peers and bindings. Request usage for a React example."],
  ["validate_scene", "scene, repair?", "Check a scene offline. Opt in to receive a corrected copy for safe timing fixes."],
  ["get_guide", "name", "One guide, e.g. spatial, sound, materials, game-ui, installation"],
  ["search_docs", "query, limit?, surface?, locale?, detail?", "Full-text search (BM25) over components and guides: the best pages, the matching section and an excerpt"],
  ["get_install_command", "components[], method?, detail?", "The exact install command and import"],
];

export function Mcp() {
  return (
    <article>
      <h1 className="doc-h1">MCP server</h1>
      <p className="doc-lead">
        Give your AI assistant the Goozz UI docs. <code className="doc-inline">@goozz-ui/mcp</code> is a Model Context Protocol
        server with every component’s docs, install commands, tokens and palettes. It runs locally over stdio and works offline.
      </p>

      <h2 className="doc-h2">Claude Code</h2>
      <CodeBlock code="claude mcp add goozz-ui -- npx -y @goozz-ui/mcp" />

      <h2 className="doc-h2">Claude Desktop, Cursor, VS Code</h2>
      <CodeBlock title="mcp config" code={`{\n  "mcpServers": {\n    "goozz-ui": { "command": "npx", "args": ["-y", "@goozz-ui/mcp"] }\n  }\n}`} />

      <h2 className="doc-h2">mcpfs</h2>
      <p className="doc-p">
        <a href="https://github.com/openai/mcpfs" rel="noopener">mcpfs</a> mounts MCP servers as a read-only folder, so agents and
        scripts can use <code className="doc-inline">ls</code>, <code className="doc-inline">cat</code> and{" "}
        <code className="doc-inline">grep</code> on the docs, and run tools as commands. Use <code className="doc-inline">tools/search_docs</code> for full-text search;
        the mount's own <code className="doc-inline">search</code> only matches file names and descriptions.
      </p>
      <CodeBlock code={`npm install -g @goozz-ui/mcp\nmkdir -p /tmp/goozz\nmcpfs-fusefs mount stdio:// /tmp/goozz -- goozz-ui-mcp\n\nls /tmp/goozz/resources/goozz-ui/components   # button.md, quest-log.md, …\nls /tmp/goozz/resources/goozz-ui/guides       # materials.md, game-ui.md, …\ncat /tmp/goozz/resources/goozz-ui/components/sheet.md\n\n/tmp/goozz/tools/search_docs --query 'farming game plots' --limit 3   # full-text\n/tmp/goozz/tools/get_guide --name materials\n/tmp/goozz/tools/get_install_command --components '["button","sheet"]' --method npm\n/tmp/goozz/search quest   # mcpfs: file names and descriptions only\n\nfusermount3 -u -- /tmp/goozz`} />

      <h2 className="doc-h2">Resources</h2>
      <div className="doc-table-wrap">
        <table className="doc-table">
          <thead><tr><th>URI</th><th>What</th></tr></thead>
          <tbody>{resources.map(([u, d]) => <tr key={u}><td><code>{u}</code></td><td>{d}</td></tr>)}</tbody>
        </table>
      </div>

      <h2 className="doc-h2">Tools</h2>
      <dl className="doc-table-wrap doc-mcp-tools">
        {tools.map(([name, input, description]) => (
          <div key={name}>
            <dt><code>{name}</code></dt>
            <dd><code>{input}</code><p>{description}</p></dd>
          </div>
        ))}
      </dl>
      <p className="doc-note mt-6">Prefer plain text? The same content is at <a href="https://www.goozz.io/llms.txt">llms.txt</a> and <a href="https://www.goozz.io/llms-full.txt">llms-full.txt</a>.</p>
    </article>
  );
}
