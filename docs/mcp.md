# MCP server

Give your AI assistant the Cozy UI docs. `@0xtrou/cozy-ui-mcp` is a Model Context Protocol server with every component’s docs, install commands, tokens and palettes. It runs locally over stdio and works offline.

## Claude Code

```bash
claude mcp add cozy-ui -- npx -y @0xtrou/cozy-ui-mcp
```

## Claude Desktop, Cursor, VS Code

mcp config:

```json
{
  "mcpServers": {
    "cozy-ui": { "command": "npx", "args": ["-y", "@0xtrou/cozy-ui-mcp"] }
  }
}
```

## mcpfs

[mcpfs](https://github.com/openai/mcpfs) mounts MCP servers as a read-only folder, so agents and scripts can use `ls`, `cat` and `grep` on the docs, and run tools as commands. Use `tools/search_docs` for full-text search; the mount's own `search` only matches file names and descriptions.

```bash
npm install -g @0xtrou/cozy-ui-mcp
mkdir -p /tmp/cozy
mcpfs-fusefs mount stdio:// /tmp/cozy -- cozy-ui-mcp

ls /tmp/cozy/resources/cozy-ui/components   # button.md, quest-log.md, …
ls /tmp/cozy/resources/cozy-ui/guides       # materials.md, game-ui.md, …
cat /tmp/cozy/resources/cozy-ui/components/sheet.md

/tmp/cozy/tools/search_docs --query 'farming game plots' --limit 3   # full-text
/tmp/cozy/tools/get_guide --name materials
/tmp/cozy/tools/get_install_command --components '["button","sheet"]' --method npm
/tmp/cozy/search quest   # mcpfs: file names and descriptions only

fusermount3 -u -- /tmp/cozy
```

## Resources

| URI | What |
|---|---|
| `cozy-ui://overview.md` | What Cozy UI is and every page of the docs |
| `cozy-ui://install.md` | npm and shadcn CLI install steps |
| `cozy-ui://palettes.md` | The five palettes and their colour roles |
| `cozy-ui://tokens.json` | All design tokens |
| `cozy-ui://guides/<slug>.md` | One per guide: installation, palettes, materials (Plastic, Liquid Glass, Paper), motion, tokens, sound, spatial (3D / VR / AR), game UI, Unity, MCP |
| `cozy-ui://components/<slug>.md` | One per component: description, install, usage, props, example and source |

## Tools

| Tool | Input | Returns |
|---|---|---|
| `list_components` | `–` | Every component grouped by section (game kit first), with a one-line description and its exports |
| `get_component` | `name` | The full docs of one component |
| `get_guide` | `name` | One guide, e.g. spatial, sound, materials, game-ui, installation |
| `search_docs` | `query, limit?` | Full-text search (BM25) over components and guides: the best pages, the matching section and an excerpt |
| `get_install_command` | `components[], method? (npm \| shadcn)` | The exact install command and import |

Prefer plain text? The same content is at [llms.txt](https://framework.solo.engineer/cozy-ui/llms.txt) and [llms-full.txt](https://framework.solo.engineer/cozy-ui/llms-full.txt).

Docs: https://framework.solo.engineer/cozy-ui/docs/mcp/
