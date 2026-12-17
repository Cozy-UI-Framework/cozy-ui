# MCP server

Give your AI assistant the Goozz UI docs. `@goozz-ui/mcp` is a Model Context Protocol server with every component’s docs, install commands, tokens and palettes. It runs locally over stdio and works offline.

## Claude Code

```bash
claude mcp add goozz-ui -- npx -y @goozz-ui/mcp
```

## Claude Desktop, Cursor, VS Code

mcp config:

```json
{
  "mcpServers": {
    "goozz-ui": { "command": "npx", "args": ["-y", "@goozz-ui/mcp"] }
  }
}
```

## mcpfs

[mcpfs](https://github.com/openai/mcpfs) mounts MCP servers as a read-only folder, so agents and scripts can use `ls`, `cat` and `grep` on the docs, and run tools as commands. Use `tools/search_docs` for full-text search; the mount's own `search` only matches file names and descriptions.

```bash
npm install -g @goozz-ui/mcp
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
| `goozz-ui://guides/<slug>.md` | One per guide: introduction, installation, palettes, materials, motion, tokens, icons, sound, spatial, game-ui, mcp, unity, fonts, goozz-sans, goozz-paper |
| `goozz-ui://components/<slug>.md` | One per component: description, install, usage, props, example and source |

## Tools

`list_components``detail?, surface?, category?, cursor?, limit?`All sections by default. Use compact for pages of 12 components.`get_component``name, target?, detail?, fields?, prop?, cursor?`Full docs by default. Use compact for setup and required props, usage for a snippet or reference for paged props.`get_recipe``intent or surface, target?, budget?`One npm scene with setup, peers and bindings. Request usage for a React example.`validate_scene``scene, repair?`Check a scene offline. Opt in to receive a corrected copy for safe timing fixes.`get_guide``name`One guide, e.g. spatial, sound, materials, game-ui, installation`search_docs``query, limit?, surface?, locale?, detail?`Full-text search (BM25) over components and guides: the best pages, the matching section and an excerpt`get_install_command``components[], method?, detail?`The exact install command and import

Prefer plain text? The same content is at [llms.txt](https://www.goozz.io/llms.txt) and [llms-full.txt](https://www.goozz.io/llms-full.txt).

Docs: https://www.goozz.io/docs/mcp/
