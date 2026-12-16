// Checks for packages/goozz-ui-mcp/data.json and the stdio MCP server.
// Static data.json checks always run (no node_modules needed); stdio protocol tests run when
// packages/goozz-ui-mcp/node_modules is installed.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const mcpDir = join(root, "packages/goozz-ui-mcp");
const data = JSON.parse(readFileSync(join(mcpDir, "data.json"), "utf8"));
const mcpPkg = JSON.parse(readFileSync(join(mcpDir, "package.json"), "utf8"));
const serverMeta = JSON.parse(readFileSync(join(mcpDir, "server.json"), "utf8"));
const registry = JSON.parse(readFileSync(join(root, "registry.json"), "utf8"));
const hasSdk = existsSync(join(mcpDir, "node_modules/@modelcontextprotocol/sdk/package.json"));

const IDENT = /^[A-Za-z_$][\w$]*$/;

test("MCP data.json exports are valid identifiers and not truncated", () => {
  const bySlug = new Map(data.components.map((c) => [c.slug, c]));
  for (const c of data.components) {
    assert.ok(c.exports.length > 0, `${c.slug} has no exports`);
    for (const ex of c.exports) {
      assert.match(ex, IDENT, `${c.slug} has invalid export identifier: "${ex}"`);
    }
    for (const ty of c.types ?? []) {
      assert.match(ty, IDENT, `${c.slug} has invalid type identifier: "${ty}"`);
    }
    const npmLine = c.markdown.match(/npm: `import \{ ([^}]+) \} from "@goozz-ui\/ui(?:\/spatial)?"`/);
    assert.ok(npmLine, `${c.slug} markdown missing npm import line`);
    if (c.slug.startsWith("spatial-")) {
      assert.ok(c.markdown.includes('from "@goozz-ui/ui/spatial"'), `${c.slug} must import from @goozz-ui/ui/spatial`);
      assert.equal(c.subpath, "/spatial", `${c.slug} missing subpath=/spatial`);
    }
    assert.ok(!npmLine[1].includes(" as "), `${c.slug} markdown contains aliased import: ${npmLine[1]}`);
    assert.ok(c.markdown.includes("@goozz-ui/ui/fonts.css"), `${c.slug} markdown missing fonts.css`);
  }

  for (const [slug, sym] of [
    ["spatial-button", "SpatialButton"],
    ["spatial-label", "SpatialLabel"],
    ["spatial-panel", "SpatialPanel"],
    ["spatial-gauge", "SpatialGauge"],
  ]) {
    assert.ok(bySlug.get(slug)?.exports.includes(sym), `${slug} missing ${sym}`);
  }

  for (const name of ["DialogTitle", "DialogTrigger"]) {
    assert.ok(bySlug.get("dialog").exports.includes(name), `dialog missing ${name}`);
  }
  for (const name of ["DropdownMenuRadioItem", "DropdownMenuSeparator", "DropdownMenuShortcut", "DropdownMenuSearch"]) {
    assert.ok(bySlug.get("dropdown-menu").exports.includes(name), `dropdown-menu missing ${name}`);
  }
  assert.ok(bySlug.get("table").exports.includes("TableSortButton"), "table missing TableSortButton");
  assert.ok(bySlug.get("toast").exports.includes("Toaster"), "toast missing Toaster");
  assert.ok(bySlug.get("toast").exports.includes("toast"), "toast missing toast");
  assert.ok(bySlug.get("shop").exports.includes("DEFAULT_SHOP_LABELS"), "shop missing DEFAULT_SHOP_LABELS");
  assert.ok(bySlug.get("crafting").exports.includes("DEFAULT_CRAFTING_LABELS"), "crafting missing DEFAULT_CRAFTING_LABELS");
  assert.ok(bySlug.get("order-board").exports.includes("DEFAULT_ORDER_BOARD_LABELS"), "order-board missing DEFAULT_ORDER_BOARD_LABELS");
  assert.ok(bySlug.get("leaderboard").exports.includes("DEFAULT_LEADERBOARD_LABELS"), "leaderboard missing DEFAULT_LEADERBOARD_LABELS");
});

test("MCP data.json matches registry.json and has no stale URLs", () => {
  const regNames = new Set(registry.items.map((i) => i.name));
  for (const c of data.components) {
    assert.ok(regNames.has(c.file), `${c.slug} (file=${c.file}) missing from registry.json`);
  }
  for (const item of registry.items) {
    for (const dep of item.registryDependencies ?? []) {
      assert.ok(!dep.startsWith("@goozz/"), `${item.name} uses legacy ${dep} instead of goozz-ui/goozz-ui/... GitHub Registry address`);
      if (dep.includes("/")) assert.ok(dep.startsWith("goozz-ui/goozz-ui/"), `${item.name} uses a non-canonical registry address ${dep}`);
    }
  }
  const raw = JSON.stringify(data);
  assert.doesNotMatch(raw, /goozz-ui\.solo\.engineer|frameworks\.solo\.engineer|localhost:5173/i);
  assert.equal(serverMeta.version, mcpPkg.version, "server.json version must match package.json");
  assert.equal(serverMeta.packages[0].version, mcpPkg.version, "server.json package version must match package.json");
});

test("offline MCP runtime and component metadata ship with the package", async () => {
  const runtime = await import("../packages/goozz-ui-mcp/runtime.js");
  for (const file of ["runtime.js", "creative.js", "data.json"]) assert.ok(mcpPkg.files.includes(file));
  assert.equal(data.uiVersion, JSON.parse(readFileSync(join(root, "packages/goozz-ui/package.json"))).version);
  assert.ok(data.components.every(c => Array.isArray(c.props) && typeof c.usage === "string"));
  assert.ok(data.components.find(c => c.slug === "goozz-frame").requiredByExport.GoozzFrame.includes("time"));
  assert.ok(data.components.find(c => c.slug === "spatial-button").requiredByExport.SpatialButton.includes("label"));
  assert.equal(Object.keys(runtime.recipes).length, 7);
  for (const surface of Object.keys(runtime.recipes)) {
    assert.deepEqual(runtime.validateScene(runtime.getRecipe(surface).scene), []);
  }
});

test("MCP stdio server tools, resources, lookup, search and error semantics", { skip: !hasSdk }, async () => {
  const child = spawn(process.execPath, [join(mcpDir, "server.js")], { stdio: ["pipe", "pipe", "pipe"] });
  let stderr = "";
  child.stderr.on("data", (d) => { stderr += d.toString(); });
  let buf = "";
  const pending = new Map();
  let nextId = 1;
  child.stdout.on("data", (d) => {
    buf += d.toString();
    let idx;
    while ((idx = buf.indexOf("\n")) !== -1) {
      const line = buf.slice(0, idx).trim();
      buf = buf.slice(idx + 1);
      if (!line) continue;
      const msg = JSON.parse(line);
      if (msg.id !== undefined && pending.has(msg.id)) {
        pending.get(msg.id)(msg);
        pending.delete(msg.id);
      }
    }
  });
  const rpc = (method, params = {}) => new Promise((resolve, reject) => {
    const id = nextId++;
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(`Timeout on ${method}`)); }, 10000);
    pending.set(id, (msg) => { clearTimeout(timer); resolve(msg); });
    child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n");
  });

  try {
    const init = await rpc("initialize", {
      protocolVersion: "2025-03-26",
      capabilities: {},
      clientInfo: { name: "mcp-test", version: "1.0.0" },
    });
    assert.equal(init.result.serverInfo.name, "goozz-ui");
    assert.equal(init.result.serverInfo.version, mcpPkg.version);
    child.stdin.write(JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized", params: {} }) + "\n");

    const tools = (await rpc("tools/list")).result.tools;
    assert.equal(tools.length, 7);
    for (const t of tools) {
      assert.equal(t.annotations?.readOnlyHint, true, `${t.name} missing readOnlyHint`);
      assert.equal(t.annotations?.destructiveHint, false, `${t.name} missing destructiveHint`);
      assert.equal(t.annotations?.idempotentHint, true, `${t.name} missing idempotentHint`);
      assert.equal(t.annotations?.openWorldHint, false, `${t.name} missing openWorldHint`);
    }

    const call = async (name, args, error = false) => {
      const { result } = await rpc("tools/call", { name, arguments: args });
      const body = result.content[0].text;
      assert.equal(!!result.isError, error, body.slice(0, 180));
      return JSON.parse(body);
    };
    const detail = "compact";
    const first = await call("list_components", { detail });
    assert.equal(first.items.length, 12);
    assert.equal(first.nextCursor, 12);
    const second = await call("list_components", { cursor: first.nextCursor });
    assert.equal(second.items[0].slug, data.components[12].slug);
    const forms = await call("list_components", { category: "forms", surface: "vr" });
    assert.ok(forms.items.length && forms.items.every(c => c.slug.startsWith("spatial-")));
    const legacy = (await rpc("tools/call", { name: "list_components", arguments: {} })).result.content[0].text;
    assert.ok(legacy.includes(data.components.at(-1).slug));
    for (const name of ["SpatialProvider", "SpatialA11yMirror", "SpatialText", "SpatialArPlacementRig", "GoozzSoundProvider", "GoozzFrame"]) {
      const info = await call("get_component", { name, detail });
      assert.equal(info.symbol, name);
      assert.ok(info.import.includes(name));
      if (name.startsWith("Spatial")) {
        assert.match(info.uri, /guides\/spatial/);
        assert.match(info.layout, /SpatialProvider wraps Canvas.*sibling SpatialA11yMirror/);
      }
    }
    const button = await call("get_component", { name: "Button", detail, prop: "variant" });
    assert.equal(button.prop.name, "variant");
    assert.ok(!button.source && !button.usage);
    const usage = await call("get_component", { name: "Button", detail: "usage" });
    assert.match(usage.usage, /@goozz-ui\/ui/);
    assert.ok((await call("get_component", { name: "Button", fields: ["source"] })).source.includes("Button"));
    assert.ok((await call("get_component", { name: "no-such", detail }, true)).alternatives.length <= 3);
    const install = await call("get_install_command", { components: ["DialogTrigger", "DialogTrigger", "SpatialButton"], method: "npm", detail });
    assert.equal(install.imports.filter(s => s.includes("DialogTrigger")).length, 1);
    assert.ok(!install.imports.join("").includes("DialogTitle"));
    assert.ok(install.imports.join("").includes("SpatialProvider"));
    assert.equal((await call("search_docs", { query: "SpatialText", detail })).items[0].id, "guides/spatial");
    const briefs = JSON.parse(readFileSync(join(root, "tests/fixtures/creative/prompts.json"), "utf8"));
    for (const locale of ["en", "vi"]) {
      let hits = 0;
      for (const brief of briefs) {
        const { items } = await call("search_docs", { query: brief[locale], locale, limit: 3 });
        if (items.some(x => x.surface === brief.target)) hits++;
      }
      assert.ok(hits >= 27, locale + " top three: " + hits);
    }
    for (const surface of ["app", "game", "artwork", "video", "spatial", "ar", "vr"]) {
      const recipe = await call("get_recipe", { surface, budget: "usage" });
      assert.equal(recipe.scene.surface, surface);
      assert.ok(recipe.example.includes(recipe.entry));
      assert.equal((await call("validate_scene", { scene: recipe.scene })).valid, true);
    }
    const scene = JSON.parse(readFileSync(join(root, "tests/fixtures/creative/repair.json"), "utf8"));
    const invalid = await call("validate_scene", { scene });
    assert.equal(invalid.valid, false);
    assert.ok(!invalid.document);
    const fixed = await call("validate_scene", { scene, repair: true });
    assert.ok(fixed.valid && fixed.changes.length);
    assert.ok((await call("validate_scene", { scene: fixed.document })).valid);
    const broken = await call("validate_scene", { scene: { version: 999 }, repair: true });
    assert.ok(!broken.valid && !broken.document);
    await call("validate_scene", { scene: { payload: "a".repeat(131073) } }, true);

    const resources = (await rpc("resources/list")).result.resources;
    assert.equal(resources.length, 4 + data.guides.length + data.components.length);
    const tokensRes = await rpc("resources/read", { uri: "goozz-ui://tokens.json" });
    assert.ok(JSON.parse(tokensRes.result.contents[0].text).palettes.village);
    const missingRes = await rpc("resources/read", { uri: "goozz-ui://components/nope.md" });
    assert.equal(missingRes.error?.code, -32602);

    // Component lookup: slug, title, file, PascalCase, underscore, exported symbols
    for (const [input, heading] of [
      ["button", "# Button"],
      ["Data Table", "# Data Table"],
      ["DataTable", "# Data Table"],
      ["data_table", "# Data Table"],
      ["sonner", "# Toast"],
      ["Toaster", "# Toast"],
      ["toast", "# Toast"],
      ["MiniMap", "# Game Map"],
      ["QuestTracker", "# Quest Log"],
      ["CardHand", "# Item Card"],
      ["DialogTrigger", "# Dialog"],
      ["@goozz/plot-grid", "# Plot Grid"],
      ["goozz-ui/goozz-ui/plot-grid", "# Plot Grid"],
      ["goozz-ui/goozz-ui/plot-grid#v0.7.2", "# Plot Grid"],
      ["0xtrou/goozz-ui/plot-grid", "# Plot Grid"],
      ["goozz-ui://components/plot-grid.md", "# Plot Grid"],
      ["SpatialButton", "# Spatial Button"],
      ["spatial-gauge", "# Spatial Gauge"],
      ["goozz-ui/goozz-ui/spatial-panel", "# Spatial Panel"],
    ]) {
      const r = await rpc("tools/call", { name: "get_component", arguments: { name: input } });
      assert.notEqual(r.result.isError, true, `get_component(${input}) errored`);
      assert.ok(r.result.content[0].text.startsWith(heading), `get_component(${input}) expected ${heading}`);
    }
    const badComp = await rpc("tools/call", { name: "get_component", arguments: { name: "does-not-exist" } });
    assert.equal(badComp.result.isError, true);

    // Guide lookup: slug, title, PascalCase, aliases, error
    for (const [input, heading] of [
      ["game-ui", "# Goozz Game Kit"],
      ["GameUi", "# Goozz Game Kit"],
      ["game_ui", "# Goozz Game Kit"],
      ["Game Kit", "# Goozz Game Kit"],
      ["install", "# Installation"],
      ["intro", "# Introduction"],
      ["liquid-glass", "# Materials"],
      ["goozz-ui://guides/materials.md", "# Materials"],
    ]) {
      const r = await rpc("tools/call", { name: "get_guide", arguments: { name: input } });
      assert.notEqual(r.result.isError, true, `get_guide(${input}) errored`);
      assert.ok(r.result.content[0].text.startsWith(heading), `get_guide(${input}) expected ${heading}`);
    }
    const badGuide = await rpc("tools/call", { name: "get_guide", arguments: { name: "does-not-exist" } });
    assert.equal(badGuide.result.isError, true);

    // Search: no duplicate install/palettes hits
    for (const query of ["--gz-accent", "gz-button", "dark palette", "farming game plots"]) {
      const r = await rpc("tools/call", { name: "search_docs", arguments: { query, limit: 5 } });
      const text = r.result.content[0].text;
      const uris = [...text.matchAll(/^goozz-ui:\/\/\S+/gm)].map((m) => m[0]);
      assert.ok(uris.length > 0, `no search hits for ${query}`);
      assert.equal(new Set(uris).size, uris.length, `duplicate URIs in search(${query}): ${uris.join(", ")}`);
      assert.ok(!uris.includes("goozz-ui://palettes.md"), `duplicate palettes.md in search(${query})`);
      assert.ok(!uris.includes("goozz-ui://install.md"), `duplicate install.md in search(${query})`);
    }

    // Install command: complete exports, valid identifiers, fonts.css, dedupe, error
    const shopNpm = (await rpc("tools/call", { name: "get_install_command", arguments: { components: ["shop", "dialog", "toast"], method: "npm" } })).result.content[0].text;
    assert.ok(shopNpm.includes('import "@goozz-ui/ui/fonts.css";'));
    assert.ok(shopNpm.includes('import "@goozz-ui/ui/styles.css";'));
    assert.ok(shopNpm.includes("DEFAULT_SHOP_LABELS"));
    assert.ok(!shopNpm.includes("DEFAULT_LABELS as"));
    assert.ok(shopNpm.includes("DialogTrigger"));
    assert.ok(shopNpm.includes("DialogTitle"));
    assert.ok(shopNpm.includes("Toaster"));
    assert.ok(shopNpm.includes("toast"));

    const dedupeNpm = (await rpc("tools/call", { name: "get_install_command", arguments: { components: ["Button", "button", "MiniMap", "game-map"], method: "npm" } })).result.content[0].text;
    const importList = dedupeNpm.match(/import \{ ([^}]+) \}/)[1].split(",").map((s) => s.trim());
    assert.equal(new Set(importList).size, importList.length, `duplicate npm imports: ${importList.join(", ")}`);

    const dedupeShadcn = (await rpc("tools/call", { name: "get_install_command", arguments: { components: ["Button", "button", "Toaster", "sonner"], method: "shadcn" } })).result.content[0].text;
    assert.equal(dedupeShadcn.match(/goozz-ui\/goozz-ui\/button/g).length, 1);
    assert.equal(dedupeShadcn.match(/goozz-ui\/goozz-ui\/sonner/g).length, 1);
    assert.ok(dedupeShadcn.includes("goozz-ui/goozz-ui/goozz-theme"), "shadcn install starts from goozz-theme");
    assert.ok(!dedupeShadcn.includes('"registries"'), "shadcn install needs no components.json registries entry");

    const spatialNpm = (await rpc("tools/call", { name: "get_install_command", arguments: { components: ["SpatialButton", "button"], method: "npm" } })).result.content[0].text;
    assert.ok(spatialNpm.includes("three @react-three/fiber @react-three/xr"), "spatial npm install includes 3D/XR peers");
    assert.ok(spatialNpm.includes('import { Button } from "@goozz-ui/ui";'));
    assert.ok(spatialNpm.includes('import { SpatialButton } from "@goozz-ui/ui/spatial";'));

    const badInstall = await rpc("tools/call", { name: "get_install_command", arguments: { components: ["nope"] } });
    assert.equal(badInstall.result.isError, true);
  } finally {
    child.stdin.end();
    const code = await new Promise((res) => child.on("close", res));
    assert.equal(code, 0, `server exited with ${code}`);
    assert.equal(stderr, "", `unexpected stderr: ${stderr}`);
  }
});
