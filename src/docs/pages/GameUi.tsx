import { Badge } from "@/components/ui/badge";
import { CodeBlock } from "../site/CodeBlock";
import { Link } from "../site/router";
import { blocks, components, GAME_SECTIONS, NEW_COMPONENTS, REGISTRY_NAMESPACE } from "../content";

const kit: [slug: string, name: string, what: string, wire: string][] = [
  ["game-shell", "Game Shell", "Desktop and mobile shell with stage, floating HUD, side panels / touch bottom sheets and stacked overlays with LIFO Escape focus return.", "open, onOpenChange, onStageFocus"],
  ["inventory", "Inventory", "Bag, chest or hotbar: drag and drop with mouse, touch and keyboard, stacking and merging, locked slots, tabs, search and sort.", "items, onItemsChange(next, change)"],
  ["item-info", "Item Info", "Item details and tooltips: rarity, stats, compare against what is equipped (+/- in colour), action buttons.", "item, compareTo, actions"],
  ["character-info", "Character Info", "Character sheet: portrait, level and XP, health and energy bars, attributes with bonuses, status chips, equipment slots.", "character, onEquipmentSelect"],
  ["gallery", "Gallery", "Collection book for items, creatures or friends: silhouettes until found, progress, filters, a big view with next and previous.", "entries, onOpenChange"],
  ["item-card", "Item Card", "Collectible cards with rarity frames, elements, abilities, foil, 3D tilt and flip. CardHand fans a hand; CardGrid is a binder.", "card, onSelect, owned"],
  ["currency-bar", "Currency Bar", "HUD wallet: animated amounts, floating +/- deltas, caps like 35 / 60, a get-more button and a \"not enough\" shake.", "wallet, onAdd, highlight"],
  ["shop", "Shop", "In-game store: category tabs, featured deals with countdowns, discounts, stock, owned items and real-money currency packs.", "items, wallet, onBuy"],
  ["purchase-dialog", "Purchase Dialog", "The confirm step: quantity, total, balance before and after, get more, then busy, success or error. Your game charges.", "item, wallet, onConfirm"],
  ["perk-picker", "Perk Picker", "Pick one of a few perks on level-up, with rarity, reroll, skip and confirm.", "perks, onConfirm, onReroll"],
  ["skill-tree", "Skill Tree", "Talent tree: prerequisites, ranks, points, learn and refund, pan and zoom, a details panel.", "nodes, ranks, onRanksChange, points"],
  ["buff-bar", "Buff Bar", "Active buffs and debuffs with countdown rings, stacks and tooltips.", "buffs, onExpire"],
  ["crafting", "Crafting", "Recipe book and workbench: category tabs, search, ingredients with have / need, a quantity stepper and a craft queue.", "recipes, have, onCraft"],
  ["order-board", "Order Board", "Delivery orders pinned like notes: items have / need, rewards, countdowns, a stamp when delivered.", "orders, have, onDeliver"],
  ["leaderboard", "Leaderboard", "Ranking with a podium, rows, rank changes, period tabs and the current player pinned.", "entries, currentPlayerId, onSelect"],
  ["dialogue-box", "Dialogue Box", "NPC conversation: typewriter text, speaker plate and portrait, numbered choices.", "line, onAdvance, onChoose"],
  ["reward-reveal", "Reward Reveal", "Celebration modal: chest or level-up hero, rewards that pop in with a rarity glow, claim and claim x2.", "rewards, onClaim"],
  ["game-menu", "Game Menu", "Pause menu with a settings screen built from data: sliders, switches, selects, segmented.", "items, settings, values, onAction"],
  ["plot-grid", "Plot Grid", "Farm plots: tools, paint by dragging, growth stages with progress rings, drops from the inventory, keyboard.", "tiles, tool, onTileAction"],
  ["growth-timer", "Growth Timer", "Countdown as a ring, bar or chip for crops and crafting, with a done pop and a paid speed-up.", "startedAt, endsAt, onComplete"],
  ["day-clock", "Day Clock", "Time HUD: a sky dial with sun and moon, season and weather, a chip variant and a season calendar.", "minutes, day, season, weather"],
  ["quest-log", "Quest Log", "Quest journal: Active and Completed tabs, objectives with progress, rewards, time left, claim, track and abandon. Plus a HUD QuestTracker.", "quests, onClaim, onTrack"],
  ["achievements", "Achievements", "Badge grid: locked with progress, hidden as ???, unlocked with rarity, points, a filter and an unlock toast.", "achievements, onSelect"],
  ["daily-reward", "Daily Reward", "Login calendar with claimed, today, missed and upcoming days, a streak and a countdown to the next reward. Inline or in a dialog.", "days, claimedDays, onClaim"],
  ["game-map", "Game Map and MiniMap", "World map like a maps app (pins, clusters, place panel, search, filter chips, waypoints, clouds over unexplored land) and a HUD minimap with edge arrows.", "markers, regions, player, onMarkerSelect"],
];

export function GameUi() {
  const bySlug = new Map(components.map((c) => [c.slug, c]));
  return (
    <article>
      <h1 className="doc-h1">Goozz Game Kit</h1>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Badge variant="default">Game Kit</Badge>
        <Badge variant="outline">{kit.length} 2D components · {blocks.length} full screens · 3D / VR / AR Spatial ready</Badge>
      </div>
      <p className="doc-lead">
        Ready-made screens and HUD widgets for 2D web games, simulations, and 3D / VR / AR worlds — separate from the core UI primitives.
        Start with <Link to="/docs/components/game-shell">Game Shell</Link> for desktop and mobile layers, drop in
        inventory, character sheet, cards, world map, shop, quests, farming, crafting, dialogue and more, or mount matching 3D controls directly in WebGL, VR and AR scenes with{" "}
        <Link to="/docs/spatial">Goozz Spatial</Link>.
        Plain data in, events out, so they fit React state, a store, a server or an ECS.
      </p>

      <h2 className="doc-h2" id="showcase">Browse the kit</h2>
      <div className="grid gap-6">
        {GAME_SECTIONS.map(([section, slugs]) => (
          <section key={section} className="grid gap-3">
            <h3 className="m-0 text-base font-semibold text-[var(--gz-text)]">{section}</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {slugs.map((slug) => {
                const doc = bySlug.get(slug);
                if (!doc) return null;
                const isNew = NEW_COMPONENTS.includes(slug);
                return (
                  <Link
                    key={slug}
                    to={`/docs/components/${slug}`}
                    className="gz-card gz-card--interactive"
                    style={{ gap: "var(--gz-space-2)", padding: "var(--gz-space-4)", textDecoration: "none" }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[var(--gz-text)]">{doc.title}</span>
                      {isNew && <Badge variant="default">New</Badge>}
                    </div>
                    <p className="m-0 text-xs leading-relaxed text-[var(--gz-text-muted)]">{doc.description}</p>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}

        <section className="grid gap-3">
          <h3 className="m-0 text-base font-semibold text-[var(--gz-text)]">Full-screen blocks</h3>
          <div className="grid gap-3 sm:grid-cols-3">
            {blocks.map((b) => (
              <Link
                key={b.slug}
                to={`/blocks/${b.slug}`}
                className="gz-card gz-card--interactive"
                style={{ gap: "var(--gz-space-2)", padding: "var(--gz-space-4)", textDecoration: "none" }}
              >
                <span className="font-semibold text-[var(--gz-text)]">{b.title}</span>
                <p className="m-0 text-xs leading-relaxed text-[var(--gz-text-muted)]">{b.description}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>

      <h2 className="doc-h2" id="kit">Quick reference</h2>
      <div className="doc-table-wrap">
        <table className="doc-table">
          <thead><tr><th>Component</th><th>What it does</th><th>Wire it with</th></tr></thead>
          <tbody>
            {kit.map(([slug, name, what, wire]) => (
              <tr key={slug}><td><Link to={`/docs/components/${slug}`}>{name}</Link></td><td>{what}</td><td><span className="flex flex-wrap gap-1">{wire.split(", ").map((w) => <code key={w} className="doc-inline whitespace-nowrap">{w}</code>)}</span></td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="doc-h2" id="install">Install</h2>
      <p className="doc-p">
        With npm, the entire Game Kit, simulation controls and UI sound ship in one package (see the full{" "}
        <Link to="/docs/installation">Installation guide</Link> for 3D / VR / AR Spatial setup, styles and palettes):
      </p>
      <CodeBlock title="Terminal" code={`npm install @0xtrou/goozz-ui`} />
      <CodeBlock title="main.tsx" code={`import "@0xtrou/goozz-ui/fonts.css"\nimport "@0xtrou/goozz-ui/styles.css"\nimport { GameShell, Inventory, ItemCard, GameMap, MiniMap } from "@0xtrou/goozz-ui"`} />
      <p className="doc-p mt-4">Or copy the source directly from the shadcn GitHub Registry and customise anything:</p>
      <CodeBlock title="Terminal" code={`npx shadcn@latest add ${["goozz-theme", "game-shell", "inventory", "item-info", "character-info", "gallery", "item-card", "game-map", "currency-bar", "shop", "purchase-dialog", "perk-picker", "skill-tree", "buff-bar", "crafting", "order-board", "leaderboard", "dialogue-box", "reward-reveal", "game-menu", "plot-grid", "growth-timer", "day-clock", "quest-log", "achievements", "daily-reward"].map((n) => `${REGISTRY_NAMESPACE}/${n}`).join(" ")}`} />

      <h2 className="doc-h2" id="data">Data in, events out</h2>
      <p className="doc-p">
        Every game component takes plain objects and calls you back. Keep the real state where your game keeps it and
        hand the components a view of it. Each item, card, entry and marker has a <code className="doc-inline">data</code> field
        typed by you, so your own object comes back in every event.
      </p>
      <CodeBlock title="Backpack.tsx" code={`import { Inventory, ItemInfo, type GameItem, type InventorySlots } from "@0xtrou/goozz-ui"

// Your game state: a store, a server snapshot or ECS components.
const bag: InventorySlots = useGame((s) => s.bag)
const [selected, setSelected] = useState<number | null>(null)

<Inventory
  items={bag}
  slots={24}
  lockedFrom={18}                         // bag upgrades unlock the rest
  onItemsChange={(next, change) => {
    // change: { type: "move" | "merge" | "sort", from, to }
    game.send({ type: "bag/update", next, change })
  }}
  selected={selected}
  onSelect={(_, index) => setSelected(index)}
  onActivate={(item) => game.send({ type: "use", id: item.id })}   // double-click or Enter
/>
{selected != null && bag[selected] && <ItemInfo item={bag[selected]!} compareTo={equippedHat} />}`} />

      <h2 className="doc-h2" id="cards">Cards from your items</h2>
      <p className="doc-p">A card is one object. Art can be a React node (SVG, sprite, canvas) or an image URL; elements and rarities are your own sets.</p>
      <CodeBlock title="Deck.tsx" code={`import { ItemCard, CardHand, type CardData } from "@0xtrou/goozz-ui"

const toCard = (c: MyCard): CardData<MyCard> => ({
  id: c.id, name: c.name, art: c.imageUrl, rarity: c.rarity, element: c.element,
  stat: { label: "HP", value: c.hp }, type: c.typeLine,
  abilities: c.moves.map((m) => ({ name: m.name, cost: m.cost, value: m.damage, text: m.text })),
  footer: { number: \`\${c.no}/120\`, set: "Village Set" }, data: c,
})

<CardHand cards={hand.map(toCard)} selectedId={picked} onSelect={(card) => play(card.data!)} />
<ItemCard card={toCard(reward)} size="lg" flipOnClick />`} />

      <h2 className="doc-h2" id="map">Map and minimap from one world</h2>
      <p className="doc-p">
        Use your game's own coordinates. Both components take the same object, so the minimap and the full map never disagree.
        Mark a region <code className="doc-inline">discovered: false</code> to keep it under clouds until the player gets there.
      </p>
      <CodeBlock title="WorldMap.tsx" code={`import { GameMap, MiniMap, useRegionChange } from "@0xtrou/goozz-ui"

const world = {
  mapWidth: 1200, mapHeight: 800, background: "/maps/village.png",
  kinds: { shop: { label: "Shops", icon: <CoinIcon />, color: "#7FC4E0" } },
  markers: places.map((p) => ({ id: p.id, x: p.x, y: p.y, label: p.name, kind: p.kind, tracked: p.quest })),
  regions, player: { x: me.x, y: me.y, heading: me.facing }, waypoint,
}

useRegionChange(world.regions, world.player, (r) => r && toast(\`Entering \${r.name}\`))

<MiniMap {...world} onOpen={() => setMapOpen(true)} />
<GameMap {...world} search scale={{ perUnit: 0.5, unit: "m" }}
  onWaypointChange={setWaypoint}
  markerActions={(m) => <Button onClick={() => travel(m.id)}>Travel</Button>} />`} />

      <h2 className="doc-h2" id="shop">Shop and payments</h2>
      <p className="doc-p">
        Goozz UI draws the store; it never charges anyone. In-game prices use your currencies (<code className="doc-inline">{"{ currency: \"coin\", amount: 120 }"}</code>);
        real-money prices are strings your store SDK already formatted (<code className="doc-inline">{"{ real: \"$4.99\" }"}</code>). Call the App Store or
        Google Play in-app purchase API (required for digital goods in mobile apps) or Stripe on the web from <code className="doc-inline">onConfirm</code>, and return its Promise:
        the dialog shows busy, then success or the error with a retry.
      </p>
      <CodeBlock title="Store.tsx" code={`import { CurrencyBar, Shop, PurchaseDialog, spend } from "@0xtrou/goozz-ui"

<Shop items={stock} wallet={wallet} categories={tabs} onBuy={setPicked} onSelect={setPicked}
  headerEnd={<CurrencyBar wallet={wallet} onAdd={() => setTab("gems")} highlight={short} />} />

<PurchaseDialog
  open={!!picked} onOpenChange={(o) => !o && setPicked(null)}
  item={picked} wallet={wallet} maxQuantity={10}
  realMoneyNote="Charged by the App Store"
  onGetMore={(currency) => { setPicked(null); setTab("gems"); setShort(currency) }}
  onConfirm={(item, qty) => item.data.iap
    ? store.purchase(item.data.sku)                    // your IAP / Stripe call, returns a Promise
    : game.buy(item.id, qty)}                          // or spend(wallet, price) for in-game coins
/>`} />

      <h2 className="doc-h2" id="progression">Perks, skills and buffs</h2>
      <p className="doc-p">
        The game keeps the rules: which perks are offered, how many points the player has, when a buff ends. The components show them and report choices.
        Skill points are yours to count; <code className="doc-inline">spentPoints(ranks, nodes)</code> and <code className="doc-inline">canLearn(...)</code> help on the server too.
      </p>
      <CodeBlock title="LevelUp.tsx" code={`import { PerkPicker, SkillTree, BuffBar, spentPoints } from "@0xtrou/goozz-ui"

<PerkPicker perks={offer} rerolls={rerolls} onReroll={reroll} onConfirm={(perk) => game.takePerk(perk.id)} />

<SkillTree nodes={tree} ranks={ranks} onRanksChange={(next, change) => game.learn(change.id, change.to)}
  points={level * 2 - spentPoints(ranks, tree)} level={level} allowRefund />

<BuffBar buffs={effects.map((e) => ({ id: e.id, name: e.name, icon: e.icon, endsAt: e.endsAt }))}
  onExpire={(b) => game.removeEffect(b.id)} />`} />

      <h2 className="doc-h2" id="theming">Rarities, elements and look</h2>
      <ul className="doc-p list-disc pl-5">
        <li>Rarity colours come from the palette (<code className="doc-inline">--gz-rarity-common</code> … <code className="doc-inline">--gz-rarity-legendary</code>). Pass <code className="doc-inline">rarities</code> to use your own names and colours.</li>
        <li>Card elements come from <code className="doc-inline">DEFAULT_ELEMENTS</code>; pass <code className="doc-inline">elements</code> with your own set.</li>
        <li>Every <code className="doc-inline">render*</code> prop (renderCard, renderDetail, renderArt, renderMarker, renderDetails…) swaps one part and keeps the rest.</li>
        <li>All five <Link to="/docs/palettes">palettes</Link> and the <Link to="/docs/materials">glass material</Link> apply to the game components too.</li>
      </ul>

      <h2 className="doc-h2" id="input">Input and accessibility</h2>
      <ul className="doc-p list-disc pl-5">
        <li>Mouse, touch and keyboard everywhere: drag items or press Space to pick up and arrow keys to move; arrow keys and +/− on the map; Enter on cards.</li>
        <li>Changes are announced to screen readers, and every control has a name.</li>
        <li>Tilt, foil, map glide and other motion turn off for people who ask for reduced motion.</li>
      </ul>

      <h2 className="doc-h2" id="engines">2D, 3D, VR, AR &amp; game engines</h2>
      <p className="doc-p">
        For 2D web games (React, Phaser or PixiJS with a React overlay) mount Game Kit components inside{" "}
        <Link to="/docs/components/game-shell">GameShell</Link> over your canvas. For 3D, VR and AR worlds (Three.js,
        React Three Fiber and WebXR), pair your 2D HUD with in-world 3D controls from{" "}
        <Link to="/docs/spatial">Goozz Spatial</Link> (<code className="doc-inline">@0xtrou/goozz-ui/spatial</code>) — see them running together in the{" "}
        <Link to="/demos/pump-station">Pump Station (3D / VR / AR)</Link> playground.
        For Unity, the same tokens and class names map to UI Toolkit: see the <Link to="/docs/unity">Unity guide</Link>.
      </p>
    </article>
  );
}
