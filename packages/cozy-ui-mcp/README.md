# @0xtrou/cozy-ui-mcp

[![0xtrou/cozy-ui MCP server](https://glama.ai/mcp/servers/0xtrou/cozy-ui/badges/score.svg)](https://glama.ai/mcp/servers/0xtrou/cozy-ui)

An [MCP](https://modelcontextprotocol.io) server for **[Cozy UI](https://framework.solo.engineer/cozy-ui/)**. It gives AI assistants the
component docs, install commands, design tokens and palettes, offline and matched to the published version.

## What it serves

**Resources**

| URI | What |
|---|---|
| `cozy-ui://overview.md` | What Cozy UI is and every page of the docs |
| `cozy-ui://install.md` | npm and shadcn CLI install steps |
| `cozy-ui://palettes.md` | The five palettes and their colour roles |
| `cozy-ui://tokens.json` | All design tokens |
| `cozy-ui://guides/<slug>.md` | One per guide: installation, palettes, materials (Plastic, Liquid Glass, Paper), motion, tokens, sound, spatial (3D / VR / AR), game UI, Unity, MCP |
| `cozy-ui://components/<slug>.md` | One per component: description, install, usage, props, example, source |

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
claude mcp add cozy-ui -- npx -y @0xtrou/cozy-ui-mcp
```

Claude Desktop, Cursor, VS Code and other clients (`mcpServers` / `servers` config):

```json
{
  "mcpServers": {
    "cozy-ui": { "command": "npx", "args": ["-y", "@0xtrou/cozy-ui-mcp"] }
  }
}
```

### mcpfs

[mcpfs](https://github.com/openai/mcpfs) mounts MCP servers as a read-only filesystem. Mount Cozy UI next to your project:

```bash
npm install -g @0xtrou/cozy-ui-mcp
mkdir -p /tmp/cozy
mcpfs-fusefs mount stdio:// /tmp/cozy -- cozy-ui-mcp

ls /tmp/cozy/resources/cozy-ui/components        # button.md, quest-log.md, …
ls /tmp/cozy/resources/cozy-ui/guides            # materials.md, game-ui.md, …
cat /tmp/cozy/resources/cozy-ui/components/sheet.md

/tmp/cozy/tools/search_docs --query 'farming game plots' --limit 3   # full-text
/tmp/cozy/tools/get_guide --name materials
/tmp/cozy/tools/get_install_command --components '["button","sheet"]' --method npm
/tmp/cozy/search quest   # mcpfs: file names and descriptions only

fusermount3 -u -- /tmp/cozy
```

With other servers: `mcpfs-fusefs mount /tmp/mcp --server cozy stdio:// --command cozy-ui-mcp --server …`.

## License

MIT
