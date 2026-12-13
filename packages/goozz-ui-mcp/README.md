# @0xtrou/goozz-ui-mcp

[![0xtrou/goozz-ui MCP server](https://glama.ai/mcp/servers/0xtrou/cozy-ui/badges/score.svg)](https://glama.ai/mcp/servers/0xtrou/cozy-ui)

An [MCP](https://modelcontextprotocol.io) server for **[Goozz UI](https://framework.solo.engineer/goozz-ui/)**. It gives AI assistants the
component docs, install commands, design tokens and palettes, offline and matched to the published version.

## What it serves

**Resources**

| URI | What |
|---|---|
| `goozz-ui://overview.md` | What Goozz UI is and every page of the docs |
| `goozz-ui://install.md` | npm and shadcn CLI install steps |
| `goozz-ui://palettes.md` | The five palettes and their colour roles |
| `goozz-ui://tokens.json` | All design tokens |
| `goozz-ui://guides/<slug>.md` | One per guide: installation, palettes, materials (Plastic, Liquid Glass, Paper), motion, tokens, sound, spatial (3D / VR / AR), game UI, Unity, MCP |
| `goozz-ui://components/<slug>.md` | One per component: description, install, usage, props, example, source |

**Tools**

| Tool | Input | Returns |
|---|---|---|
| `list_components` | – | every component grouped by section (game kit first), with a one-line description and its exports |
| `get_component` | `name` | the full docs of one component |
| `get_guide` | `name` | one guide, e.g. `spatial`, `sound`, `materials`, `game-ui`, `installation` |
| `search_docs` | `query`, `limit?` | full-text search (BM25) over components and guides: the best pages, the matching section and an excerpt |
| `get_install_command` | `components[]`, `method?` (`npm` or `shadcn`) | the exact install command and import |

## Use it

Claude Code:

```bash
claude mcp add goozz-ui -- npx -y @0xtrou/goozz-ui-mcp
```

Claude Desktop, Cursor, VS Code and other clients (`mcpServers` / `servers` config):

```json
{
  "mcpServers": {
    "goozz-ui": { "command": "npx", "args": ["-y", "@0xtrou/goozz-ui-mcp"] }
  }
}
```

### mcpfs

[mcpfs](https://github.com/openai/mcpfs) mounts MCP servers as a read-only filesystem. Mount Goozz UI next to your project:

```bash
npm install -g @0xtrou/goozz-ui-mcp
mkdir -p /tmp/goozz
mcpfs-fusefs mount stdio:// /tmp/goozz -- goozz-ui-mcp

ls /tmp/goozz/resources/goozz-ui/components        # button.md, quest-log.md, …
ls /tmp/goozz/resources/goozz-ui/guides            # materials.md, game-ui.md, …
cat /tmp/goozz/resources/goozz-ui/components/sheet.md

/tmp/goozz/tools/search_docs --query 'farming game plots' --limit 3   # full-text
/tmp/goozz/tools/get_guide --name materials
/tmp/goozz/tools/get_install_command --components '["button","sheet"]' --method npm
/tmp/goozz/search quest   # mcpfs: file names and descriptions only

fusermount3 -u -- /tmp/goozz
```

With other servers: `mcpfs-fusefs mount /tmp/mcp --server goozz stdio:// --command goozz-ui-mcp --server …`.

## License

MIT
