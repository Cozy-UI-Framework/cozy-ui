# @goozz-ui/mcp

[![goozz-ui/goozz-ui MCP server](https://glama.ai/mcp/servers/goozz-ui/goozz-ui/badges/score.svg)](https://glama.ai/mcp/servers/goozz-ui/goozz-ui)

An [MCP](https://modelcontextprotocol.io) server for **[Goozz UI](https://www.goozz.io/)**. It gives AI assistants the
component docs, install commands, design tokens and palettes, offline and matched to the published version.

## What it serves

**Resources**

| URI | What |
|---|---|
| `goozz-ui://overview.md` | What Goozz UI is and every page of the docs |
| `goozz-ui://install.md` | npm and shadcn CLI install steps |
| `goozz-ui://palettes.md` | The five palettes and their colour roles |
| `goozz-ui://tokens.json` | All design tokens |
| `goozz-ui://guides/<slug>.md` | One per guide: introduction, installation, palettes, materials, motion, tokens, icons, sound, spatial, game-ui, mcp, unity, fonts, goozz-sans, goozz-paper |
| `goozz-ui://components/<slug>.md` | One per component: description, install, usage, props, example, source |

**Tools**

| Tool | Input | Returns |
|---|---|---|
| `list_components` | `surface?, category?, detail?, cursor?, limit?` | every component grouped by section (game kit first), with a one-line description and its exports |
| `get_component` | `name, target?, detail?, fields?, prop?, cursor?` | the full docs of one component |
| `get_guide` | `name` | one guide, e.g. `spatial`, `sound`, `materials`, `game-ui`, `installation` |
| `search_docs` | `query, limit?, surface?, locale?, detail?` | full-text search (BM25) over components and guides: the best pages, the matching section and an excerpt |
| `get_install_command` | `components[]`, `method?` (`npm` or `shadcn`), `detail?` | the exact install command and import |
| `get_recipe` | `intent` or `surface`, `target?`, `budget?` | one npm scene, setup, fallback and bindings |
| `validate_scene` | `scene`, `repair?` | validity, issues and optional corrected document |

### Small requests

Check `tools/list` for installed capabilities. Existing calls and Markdown resources retain their full output. The new path returns JSON in a text content block. Pass the arguments below to each tool.

| Tool | Arguments |
|---|---|
| list_components | `{"detail":"compact","surface":"game","limit":12}` |
| search_docs | `{"query":"áp phích giấy","locale":"vi","detail":"compact"}` |
| get_component | `{"name":"Button","detail":"compact","prop":"variant"}` |
| get_install_command | `{"method":"npm","components":["DialogTrigger","Button"],"detail":"compact"}` |
| get_recipe | `{"surface":"artwork","budget":"usage"}` |
| validate_scene | `{"scene":{"version":1,"surface":"app","children":[{"type":"Metric","label":"Days","value":"7"}]}}` |

- Lists use numeric offsets. Pass nextCursor back as cursor with the same filters until it is null. Category matches a section substring. Surface selects relevant catalog sections. Use recipes for compositions.
- Component detail defaults to compact on the new path. Use usage for a docs fragment, reference for eight props at a time or full for legacy Markdown. Fields can request props, exports, usage, example or source. Examples and source are original project excerpts. Required props cover direct named Props fields and documented requirements. Consult types for unions and inherited fields.
- Search recognizes both English and Vietnamese recipe intents regardless of locale. Component docs remain in English. Exact symbols rank before recipe hints and BM25 matches.
- Recipes support app, game, artwork, video, spatial, ar and vr. An explicit surface wins over intent. Target is npm. Budget selects compact, usage (React TSX), or reference (also the module graph). Replace example action handlers and the transparent placeholder with application bindings. Use React 19 for Fiber 9.
- Send only the scene object (up to 128 KiB) to validate_scene. Inspect valid and the first 12 issues. Request repair explicitly to migrate legacy layers and clamp safe timing endpoints on a copy. Invalid documents never receive a partial fix. No file writes, external fetches, rendering or execution of submitted code.

Rebuild the catalog and bundled pure runtime from the repository root with `pnpm build`. To exercise stdio, install this package’s dependencies locally with `npm install --ignore-scripts --no-package-lock` in this directory, then run `node --test tests/mcp.test.mjs` from the root.

## Use it

Claude Code:

```bash
claude mcp add goozz-ui -- npx -y @goozz-ui/mcp
```

Claude Desktop, Cursor, VS Code and other clients (`mcpServers` / `servers` config):

```json
{
  "mcpServers": {
    "goozz-ui": { "command": "npx", "args": ["-y", "@goozz-ui/mcp"] }
  }
}
```

### mcpfs

[mcpfs](https://github.com/openai/mcpfs) mounts MCP servers as a read-only filesystem. Mount Goozz UI next to your project:

```bash
npm install -g @goozz-ui/mcp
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
