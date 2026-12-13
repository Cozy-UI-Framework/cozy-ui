# MCP server

Give your AI assistant the Goozz UI docs. `@0xtrou/goozz-ui-mcp` is a Model Context Protocol server with every component’s docs, install commands, tokens and palettes. It runs locally over stdio and works offline.

## Claude Code

```bash
claude mcp add goozz-ui -- npx -y @0xtrou/goozz-ui-mcp
```

## Claude Desktop, Cursor, VS Code

mcp config:

```json
{
  "mcpServers": {
    "goozz-ui": { "command": "npx", "args": ["-y", "@0xtrou/goozz-ui-mcp"] }
  }
}
```

## mcpfs

[mcpfs](https://github.com/openai/mcpfs) mounts MCP servers as a read-only folder, so agents and scripts can use `ls`, `cat` and `grep` on the docs, and run tools as commands. Use `tools/search_docs` for full-text search; the mount's own `search` only matches file names and descriptions.

```bash
npm install -g @0xtrou/goozz-ui-mcp
mkdir -p /tmp/goozz
mcpfs-fusefs mount stdio:// /tmp/goozz -- goozz-ui-mcp

ls /tmp/goozz/resources/goozz-ui/components   # button.md, quest-log.md, …
ls /tmp/goozz/resources/goozz-ui/guides       # materials.md, game-ui.md, …
cat /tmp/goozz/resources/goozz-ui/components/sheet.md

/tmp/goozz/tools/search_docs --query 'farming game plots' --limit 3   # full-text
/tmp/goozz/tools/get_guide --name materials
/tmp/goozz/tools/get_install_command --components '["button","sheet"]' --method npm
/tmp/goozz/search quest   # mcpfs: file names and descriptions only

fusermount3 -u -- /tmp/goozz
```

## Resources

| URI | What |
|---|---|
| `goozz-ui://overview.md` | What Goozz UI is and every page of the docs |
| `goozz-ui://install.md` | npm and shadcn CLI install steps |
| `goozz-ui://palettes.md` | The five palettes and their colour roles |
| `goozz-ui://tokens.json` | All design tokens |
| `goozz-ui://guides/<slug>.md` | One per guide: installation, palettes, materials (Plastic, Liquid Glass, Paper), motion, tokens, sound, spatial (3D / VR / AR), game UI, Unity, MCP |
| `goozz-ui://components/<slug>.md` | One per component: description, install, usage, props, example and source |

## Tools

| Tool | Input | Returns |
|---|---|---|
| `list_components` | `–` | Every component grouped by section (game kit first), with a one-line description and its exports |
| `get_component` | `name` | The full docs of one component |
| `get_guide` | `name` | One guide, e.g. spatial, sound, materials, game-ui, installation |
| `search_docs` | `query, limit?` | Full-text search (BM25) over components and guides: the best pages, the matching section and an excerpt |
| `get_install_command` | `components[], method? (npm \| shadcn)` | The exact install command and import |

Prefer plain text? The same content is at [llms.txt](https://framework.solo.engineer/goozz-ui/llms.txt) and [llms-full.txt](https://framework.solo.engineer/goozz-ui/llms-full.txt).

Docs: https://framework.solo.engineer/goozz-ui/docs/mcp/
