import { Fragment, lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Chest, Code, Compass, Droplet, Gamepad2, Gem, Globe, Map as MapIcon, Palette, Pencil, Play, QuestScroll, RewardStar, Sparkles, Sprout, Terminal, Trophy,
  Volume2, Wrench, Activity, Camera, FileText, InventoryBag, Monitor, TINT_DEFAULT_SENTENCE, type GoozzIcon,
} from "@goozz-ui/icons";
import { Achievements, achievementToast, type Achievement } from "@/components/ui/achievements";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CardHand, ItemCard, type CardData } from "@/components/ui/item-card";
import { Progress } from "@/components/ui/progress";
import { AGENT_MATERIALS, AGENT_PALETTES, AGENT_PROMPT } from "../agent-prompt";
import { blocks, components, demos, GAME_COMPONENTS, REGISTRY_NAMESPACE, SITE, SPATIAL_COMPONENTS, SPATIAL_DEMOS } from "../content";
import { FONT_FAMILIES } from "../fonts";
import { DEEPER, installPaths, QUEST_STEPS, SAMPLES } from "../made/howto";
import { buildInventory, CATEGORIES, CATEGORY_RARITY, groupsOf, LAUNCH_VIDEO, PAPER_VIDEO, REPO, sourceUrl, type MadeEntry } from "../made/inventory";
import { ACHIEVEMENT_RULES, collect, emptyState, evaluate, isComplete, parseState, points, rankFor, serializeState, STORAGE_KEY, toggleStep, type Context, type MadeState } from "../made/progress";
import { ICON_COUNT } from "./home/icon-count";
import { CodeBlock } from "../site/CodeBlock";
import { useMaterial } from "../site/palette";
import { Link, withBase } from "../site/router";

// Opened only when the visitor finishes the collection: kept out of the first paint.
const RewardReveal = lazy(() => import("@/components/ui/reward-reveal").then((m) => ({ default: m.RewardReveal })));

const ENTRY_ICONS: Record<string, GoozzIcon> = { Activity, Camera, Code, Droplet, FileText, Gamepad2, Globe, InventoryBag, Monitor, Palette, Pencil, Play, QuestScroll, Sparkles, Sprout, Terminal, Volume2, Wrench };
const ACHIEVEMENT_ICONS: Record<string, GoozzIcon> = {
  "first-find": Compass, explorer: MapIcon, collector: InventoryBag, "all-games": Gamepad2, "all-spatial": Globe, "all-style": Palette, "all-agents": Terminal,
  "film-buff": Play, "quest-started": QuestScroll, "quest-complete": Gem, completionist: Trophy,
};
const RARITIES = CATEGORY_RARITY;

/** `code` spans of a sentence drawn as code, as the Icons page does. */
const Ticked = ({ text }: { text: string }) => <>{text.split("`").map((part, i) => (i % 2 ? <code key={i} className="doc-inline">{part}</code> : <Fragment key={i}>{part}</Fragment>))}</>;

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** The saved progress of this visitor (localStorage on this device only). The first render, on the server and on the client, is the empty state, so the page hydrates cleanly. */
function useProgress(ctx: Context, valid: { items: string[]; steps: string[] }) {
  const [state, setState] = useState<MadeState>(emptyState);
  const [ready, setReady] = useState(false);
  const [said, setSaid] = useState("");
  const [chest, setChest] = useState(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    let loaded = emptyState();
    try { loaded = parseState(localStorage.getItem(STORAGE_KEY), valid); } catch { /* private mode: play without saving */ }
    // Achievements the saved state already earns are unlocked quietly (no toast for a returning visitor).
    const quiet = evaluate(loaded, ctx);
    setState(quiet.state);
    setReady(true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const commit = useCallback((next: MadeState, said?: string) => {
    const { state: after, newly } = evaluate(next, ctx);
    setState(after);
    try { localStorage.setItem(STORAGE_KEY, serializeState(after)); } catch { /* not saved */ }
    if (said) setSaid(said);
    for (const id of newly) {
      const rule = ACHIEVEMENT_RULES.find((r) => r.id === id)!;
      const Icon = ACHIEVEMENT_ICONS[id] ?? RewardStar;
      achievementToast({ id, name: rule.name, description: rule.description, points: rule.points, rarity: rule.rarity, icon: <Icon size={28} aria-hidden /> });
    }
    if (isComplete(after, ctx) && !after.chestSeen) {
      setChest(true);
      setState({ ...after, chestSeen: true });
      try { localStorage.setItem(STORAGE_KEY, serializeState({ ...after, chestSeen: true })); } catch { /* not saved */ }
    }
  }, [ctx]);

  return {
    state, ready, said, chest, setChest,
    collect: (id: string, title: string) => { if (!stateRef.current.collected.includes(id)) commit(collect(stateRef.current, id), `Collected ${title}. ${stateRef.current.collected.length + 1} of ${ctx.total}.`); },
    step: (id: string) => commit(toggleStep(stateRef.current, id)),
    video: () => { if (!stateRef.current.video) commit({ ...stateRef.current, video: true }); },
    reset: () => { const empty = emptyState(); setState(empty); setSaid("Progress reset."); try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ } },
  };
}

/** False on the server and on the first client render, then true: the cards are drawn after hydration, so the prerendered HTML (and its Markdown twin) holds each entry once, as text, and not again as card faces. */
function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}

function artNode(e: MadeEntry, material: string) {
  if ("icon" in e.art) { const Icon = ENTRY_ICONS[e.art.icon] ?? Sparkles; return <Icon size={72} aria-hidden />; }
  const src = "art" in e.art ? withBase(`/art/${material}/${e.art.art}.webp`) : withBase(e.art.poster);
  return <img src={src} alt="" width={320} height={240} loading="lazy" decoding="async" draggable={false} />;
}

function EntryCard({ entry, index, collected, material, onCollect }: { entry: MadeEntry; index: number; collected: boolean; material: string; onCollect: () => void }) {
  const card: CardData = {
    id: entry.id, name: entry.title, label: entry.title, rarity: entry.category, art: artNode(entry, material),
    type: RARITIES[entry.category].label, abilities: [{ name: entry.tagline }],
    badge: collected ? "Found" : undefined, foil: collected ? "holo" : "none",
    footer: { number: `#${String(index + 1).padStart(2, "0")}`, set: "Made with Goozz" },
  };
  const mounted = useMounted();
  const [flipped, setFlipped] = useState(false);
  const flip = () => { setFlipped((f) => !f); onCollect(); };
  const back = (
    <div className="made-back">
      <strong>{entry.title}</strong>
      <span>{RARITIES[entry.category].label}</span>
      <code>{entry.source}</code>
    </div>
  );
  return (
    <li className="made-entry" data-collected={collected || undefined}>
      {mounted ? (
        <ItemCard
          card={card} size={220} flipped={flipped} back={back} rarities={RARITIES} renderArt={() => artNode(entry, material)}
          onClick={flip} style={{ cursor: "pointer" }}
          aria-label={`${entry.title}, ${RARITIES[entry.category].label}. ${collected ? "Collected." : "Not collected yet."}`}
        />
      ) : <div className="made-slot" aria-hidden="true" />}
      <div className="made-entry__text">
        <h4 className="made-entry__title">{entry.title}{collected && <Badge variant="success">Collected</Badge>}</h4>
        <p className="made-entry__summary">{entry.summary}</p>
        <p className="made-entry__links">
          {mounted && <button type="button" className="made-flip" aria-pressed={flipped} onClick={flip}>{flipped ? "Flip back" : "Flip card"}<span className="gz-sr-only">: {entry.title}</span></button>}
          {entry.try && <Link to={entry.try.to} onClick={onCollect}>{entry.try.label}</Link>}
          {entry.docs && <Link to={entry.docs.to} onClick={onCollect}>{entry.docs.label}</Link>}
          {entry.external && <a href={entry.external.href} rel="noopener" onClick={onCollect}>{entry.external.label}</a>}
          <a href={sourceUrl(entry.source)} rel="noopener" onClick={onCollect}>Source <code>{entry.source}</code></a>
        </p>
      </div>
    </li>
  );
}

/** The launch video: YouTube is not contacted until the visitor presses the button, and then only youtube-nocookie.com. */
function LaunchVideo({ onLoad }: { onLoad: () => void }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="made-video">
      {loaded ? (
        <iframe
          className="made-video__frame" title={LAUNCH_VIDEO.title} src={`${LAUNCH_VIDEO.embed}?autoplay=1&rel=0`} loading="lazy"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button type="button" className="made-video__poster" onClick={() => { setLoaded(true); onLoad(); }} >
          <img src={withBase("/logo.svg")} alt="" width={72} height={72} />
          <span className="made-video__title">{LAUNCH_VIDEO.title}</span>
          <span className="made-video__play"><Play size={34} tint={false} aria-hidden /> Load video</span>
          <span className="made-video__note">Nothing is requested from YouTube until you press this.</span>
        </button>
      )}
    </div>
  );
}

function QuestStepItem({ step, index, done, onToggle }: { step: (typeof QUEST_STEPS)[number]; index: number; done: boolean; onToggle: () => void }) {
  const id = `quest-${step.id}`;
  return (
    <li className="made-step" data-done={done || undefined}>
      <div className="made-step__head">
        <Checkbox id={id} checked={done} onCheckedChange={onToggle} aria-label={`Done: ${step.title}`} />
        <h4 className="made-step__title"><span className="made-step__num" aria-hidden>{index + 1}</span> {step.title}</h4>
      </div>
      <p className="made-step__text">{step.text} <Link to={step.docs.to}>{step.docs.label}</Link></p>
      {step.samples.map((s) => <CodeBlock key={s.title} title={s.title} code={s.code} />)}
    </li>
  );
}

export function MadeWithGoozz() {
  const material = useMaterial();
  const mounted = useMounted();
  const entries = useMemo(() => buildInventory({
    demos, blocks, spatialDemos: SPATIAL_DEMOS, fonts: FONT_FAMILIES,
    counts: { components: components.length, gameComponents: GAME_COMPONENTS.length, spatialComponents: SPATIAL_COMPONENTS.length, icons: ICON_COUNT, palettes: AGENT_PALETTES.length, materials: AGENT_MATERIALS.length },
  }), []);
  const ctx: Context = useMemo(() => ({ total: entries.length, stepIds: QUEST_STEPS.map((s) => s.id), groups: groupsOf(entries) }), [entries]);
  const valid = useMemo(() => ({ items: entries.map((e) => e.id), steps: QUEST_STEPS.map((s) => s.id) }), [entries]);
  const p = useProgress(ctx, valid);
  const { state } = p;
  const ratio = ctx.total ? state.collected.length / ctx.total : 0;
  const rank = rankFor(ratio);
  const complete = isComplete(state, ctx);
  const questDone = QUEST_STEPS.filter((s) => state.steps.includes(s.id)).length;
  const [selected, setSelected] = useState<string | null>(null);

  const achievements: Achievement[] = ACHIEVEMENT_RULES.map((r) => {
    const Icon = ACHIEVEMENT_ICONS[r.id] ?? RewardStar;
    return { id: r.id, name: r.name, description: r.description, points: r.points, rarity: r.rarity, icon: <Icon size={34} aria-hidden />, unlockedAt: state.unlocked[r.id], progress: r.progress(state, ctx) };
  });
  const featured = ["video-launch", "pump-station", "tiny-farm", "game-kit", "video-paper"].map((id) => entries.find((e) => e.id === `demo-${id}` || e.id === id)).filter((e): e is MadeEntry => !!e);
  const hand: CardData[] = featured.map((e) => ({ id: e.id, name: e.title, rarity: e.category, art: artNode(e, material), type: RARITIES[e.category].label, footer: { set: "Made with Goozz" }, foil: state.collected.includes(e.id) ? "holo" : "none" }));
  const paths = installPaths(REGISTRY_NAMESPACE);
  const maxPoints = ACHIEVEMENT_RULES.reduce((n, r) => n + r.points, 0);

  return (
    <article className="made">
      <header className="made-hero">
        <div className="made-hero__copy">
          <h1 className="doc-h1">Made with Goozz</h1>
          <p className="doc-lead">
            Everything built with the kit, in one place: {plural(entries.length, "find", "finds")} from this repo and this site (games, screens, 3D / VR / AR scenes, fonts, icons, sound, AI tools and our own videos), then a short guide to using Goozz yourself.
            It is a collection: flip the cards, open the links and watch your progress grow. Reading never needs any of it.
          </p>
          <div className="made-hero__meter" role="group" aria-label="Your collection progress">
            <div className="made-hero__row">
              <strong aria-live="polite">{state.collected.length} of {ctx.total} collected</strong>
              <Badge variant="primary">Rank: {rank}</Badge>
              <Badge variant="outline">{points(state)} / {maxPoints} points</Badge>
            </div>
            <Progress value={state.collected.length} max={ctx.total} tone={complete ? "success" : "reward"} aria-label="Cards collected" />
            <p className="made-hero__hint">Saved on this device only, in localStorage. No account, nothing is sent anywhere.</p>
          </div>
          <nav className="made-jump" aria-label="On this page">
            <a href="#video">Videos</a><a href="#collection">Collection</a><a href="#progress">Achievements</a><a href="#how-to">How to use Goozz</a><a href="#submit">Submit yours</a>
          </nav>
        </div>
        <div className="made-hero__hand" aria-hidden="true">
          {mounted && <CardHand cards={hand} size={170} cardProps={{ rarities: RARITIES }} spread={20} overlap={0.5} label="Featured finds" />}
        </div>
      </header>

      <h2 className="doc-h2" id="video">Videos</h2>
      <p className="doc-p">
        {LAUNCH_VIDEO.summary} <a href={LAUNCH_VIDEO.url} rel="noopener">Watch it on YouTube</a>.
      </p>
      <LaunchVideo onLoad={p.video} />
      <h3 className="doc-h3 mt-6">{PAPER_VIDEO.title}</h3>
      <p className="doc-p">{PAPER_VIDEO.summary}</p>
      <video className="made-video__file" src={withBase(PAPER_VIDEO.mp4)} poster={withBase(PAPER_VIDEO.poster)} width={1280} height={720} controls preload="none" playsInline aria-label={`${PAPER_VIDEO.title}: a 40-second tour of the Paper material`} />

      <h2 className="doc-h2" id="collection">The collection</h2>
      <p className="doc-p">
        {plural(entries.length, "find", "finds")}, each a collectible card: <strong>flip a card</strong> (click it, or use its Flip card button) or <strong>open one of its links</strong> to add it to your collection.
        The text under each card is the real entry: what it is, where to try it and where its source lives in the repo. The card type is only the entry&rsquo;s category.
      </p>
      {CATEGORIES.map((c) => {
        const list = entries.filter((e) => e.category === c.id);
        if (!list.length) return null;
        return (
          <section key={c.id} aria-labelledby={`cat-${c.id}`} className="made-cat">
            <h3 className="doc-h3" id={`cat-${c.id}`}>{c.title} <span className="made-cat__count">{state.collected.filter((id) => list.some((e) => e.id === id)).length}/{list.length}</span></h3>
            <p className="doc-p">{c.blurb}</p>
            <ul className="made-grid">
              {list.map((e) => <EntryCard key={e.id} entry={e} index={entries.indexOf(e)} collected={state.collected.includes(e.id)} material={material} onCollect={() => p.collect(e.id, e.title)} />)}
            </ul>
          </section>
        );
      })}

      <h2 className="doc-h2" id="progress">Your progress</h2>
      <p className="doc-p">
        Achievements unlock as you collect, load the launch video and finish the getting-started quest below. Collect every card and a reward chest opens.
        This panel is the kit&rsquo;s own <Link to="/docs/components/achievements">Achievements</Link> component.
      </p>
      <div className="made-ach">
        <Achievements achievements={achievements} selectedId={selected} onSelect={(a) => setSelected(a?.id ?? null)} labels={{ grid: "Made with Goozz achievements" }} />
      </div>
      <div className="made-actions">
        <Button variant="secondary" size="sm" disabled={!complete} onClick={() => p.setChest(true)}><Chest size={18} aria-hidden /> {complete ? "Open the reward chest" : `Chest opens at ${ctx.total} of ${ctx.total}`}</Button>
        <Button variant="outline" size="sm" onClick={p.reset} disabled={!p.ready || (!state.collected.length && !state.steps.length && !state.video)}>Reset progress</Button>
      </div>
      <p className="gz-sr-only" role="status" aria-live="polite">{p.said}</p>
      {p.chest && (
        <Suspense fallback={null}>
          <RewardReveal
            open variant="chest" title="Everything collected!" subtitle="You found every card. Now go build something."
            rewards={[
              { id: "badge", name: "Full set badge", rarity: "legendary", icon: <Trophy size={40} aria-hidden /> },
              { id: "rank", name: "Rank: Goozz Master", rarity: "epic", icon: <RewardStar size={40} aria-hidden /> },
              { id: "points", name: `${points(state)} points`, amount: 1, rarity: "rare", icon: <Gem size={40} aria-hidden /> },
            ]}
            onClaim={() => p.setChest(false)} onOpenChange={(o) => { if (!o) p.setChest(false); }} showCloseButton
          />
        </Suspense>
      )}

      <h2 className="doc-h2" id="how-to">How to use Goozz</h2>
      <p className="doc-p">
        For people and for agents: pick an install path, run the five-minute quest, then theme it. Every command and import below is checked against the package&rsquo;s real exports.
        Agents can read all of it as plain text in <a href={`${SITE.url}/llms.txt`}>llms.txt</a> and <a href={`${SITE.url}/llms-full.txt`}>llms-full.txt</a>, or as Markdown at <a href={`${SITE.url}/made-with-goozz.md`}>/made-with-goozz.md</a>.
      </p>

      <h3 className="doc-h3" id="install">Choose an install path</h3>
      <div className="doc-table-wrap">
        <table className="doc-table">
          <thead><tr><th>You are</th><th>Run or add</th><th>Docs</th></tr></thead>
          <tbody>
            {paths.map((x) => (
              <tr key={x.id}><td>{x.who}</td><td><code>{x.how}</code></td><td><Link to={x.docs.to}>{x.docs.label}</Link></td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="doc-h3" id="quest">Getting started quest <span className="made-cat__count">{questDone}/{QUEST_STEPS.length}</span></h3>
      <p className="doc-p">Seven steps from an empty project to a themed screen. Tick a step when you have done it; your ticks are saved on this device and count towards the Apprentice and Builder achievements.</p>
      <Progress value={questDone} max={QUEST_STEPS.length} tone="success" size="sm" aria-label="Quest steps done" className="made-quest-bar" />
      <ol className="made-steps">
        {QUEST_STEPS.map((s, i) => <QuestStepItem key={s.id} step={s} index={i} done={state.steps.includes(s.id)} onToggle={() => p.step(s.id)} />)}
      </ol>

      <h3 className="doc-h3" id="theming">Theming: materials, palettes and tokens</h3>
      <p className="doc-p">
        Three materials (Plastic, Liquid Glass, Paper) and five palettes (Village, Meadow, Lotus, River, Lantern) work in every combination.
        Set <code className="doc-inline">data-material</code> and <code className="doc-inline">data-palette</code> on the page or on any section, and write your own CSS with the <code className="doc-inline">--gz-*</code> tokens so it follows the theme.
        The header&rsquo;s material and palette buttons change this page too. See <Link to="/docs/materials">Materials</Link>, <Link to="/docs/palettes">Palettes</Link> and <Link to="/docs/tokens">Tokens</Link>.
      </p>
      <CodeBlock title={SAMPLES.section.title} code={SAMPLES.section.code} />
      <CodeBlock title={SAMPLES.tokens.title} code={SAMPLES.tokens.code} />

      <h3 className="doc-h3" id="icons">Icons</h3>
      <p className="doc-p">
        <code className="doc-inline">@goozz-ui/icons</code> has {ICON_COUNT} original line icons with lucide-react&rsquo;s names and props. <Ticked text={TINT_DEFAULT_SENTENCE} /> <Link to="/docs/icons">Browse the gallery</Link>.
      </p>

      <h3 className="doc-h3" id="agents">For AI agents</h3>
      <p className="doc-p">
        Paste this prompt into Claude Code, Cursor or GitHub Copilot. The agent reads <a href={`${SITE.url}/llms.txt`}>llms.txt</a>, which holds the install procedure, every component with its exports, the materials and the palettes.
        For lookups while it works, add the MCP server (step 7 above). Agents should not invent props: use documented components, tokens and APIs, and keep game state outside the kit.
      </p>
      <CodeBlock code={AGENT_PROMPT} title="Install Goozz UI (prompt)" copyLabel="Copy prompt" prose maxHeight={260} />
      <ul className="doc-p mt-4 list-disc pl-5">
        <li><a href={`${SITE.url}/llms.txt`}>/llms.txt</a>: the index, with a Markdown twin (<code className="doc-inline">&lt;page&gt;.md</code>) for every docs page.</li>
        <li><a href={`${SITE.url}/llms-full.txt`}>/llms-full.txt</a>: every component with usage, props, an example and source.</li>
        <li><Link to="/docs/mcp">@goozz-ui/mcp</Link>: <code className="doc-inline">list_components</code>, <code className="doc-inline">get_component</code>, <code className="doc-inline">get_guide</code>, <code className="doc-inline">search_docs</code>, <code className="doc-inline">get_install_command</code>.</li>
        <li><a href={sourceUrl("skills/goozz-ui")} rel="noopener">skills/goozz-ui</a>: a skill file with the rules and the install steps.</li>
      </ul>

      <h3 className="doc-h3" id="deeper">Go deeper</h3>
      <ul className="made-deeper">
        {DEEPER.map((d) => <li key={d.to}><Link to={d.to}>{d.label}</Link> <span>{d.text}</span></li>)}
        <li><Link to="/playground">Playground</Link> <span>Every demo and screen block in the original hub, with live source and fullscreen.</span></li>
      </ul>

      <h2 className="doc-h2" id="submit">Submit yours</h2>
      <p className="doc-p">
        This page lists only what lives in this repo and on this site. Nothing from outside is shown here yet, and no entries are made up.
        Built something with Goozz? Tell us on <a href={`${REPO}/issues/new/choose`} rel="noopener">GitHub issues</a> (use the feature request template and say it is a showcase), or add it to the community list <a href="https://github.com/goozz-ui/awesome-goozz-ui" rel="noopener">awesome-goozz-ui</a>.
      </p>
    </article>
  );
}
