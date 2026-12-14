# Duck Siege

Defend Lotus Gate along a winding road. Place seven machines on twelve bends, collect rewards and choose a blessing after each wave.

Every piece of this game is a Goozz UI component plus a few lines of state. Open the Code tab to copy it.

## Source

```tsx
import { configure, finish, hush, ui, claimSound, stagger } from "../duck-siege/audio";
import { buttonAudio } from "../duck-siege/audio";
import { useState, useEffect, useReducer } from "react";
import { useOptionalGoozzSound } from "@/components/ui/sound";
import { setSilent, dispose } from "../duck-siege/audio";
import {
  GameShell,
  GameShellStage,
  GameShellHud,
  GameShellPanel,
  GameShellOverlay,
  GameMenu,
  GoozzSoundProvider,
  Button,
  CurrencyBar,
  StatBar,
  Inventory,
  Shop,
  PerkPicker,
  BuffBar,
  RewardReveal,
  ComboCounter,
  Card,
  Badge,
  PriceTag,
  Progress,
  TooltipProvider,
} from "@/index";
import {
  Chest,
  Trophy,
  Play,
  Pause,
  Heart,
  ShieldCheck,
  Zap,
  Star,
  Coin,
} from "@goozz-ui/icons";
import { Board, machine, asset } from "../duck-siege/Board";
import { Dashboard } from "../duck-siege/Dashboard";
import { fresh, start, tick, tower, machines, type Run } from "../duck-siege/game";
import { music, sound, unlock, quack } from "../duck-siege/audio";

import "../duck-siege/style.css";
const items = [
  {
    name: "Lotus tea",
    icon: <Heart />,
    description: "Restore 25 gate health.",
    rarity: "common",
  },
  {
    name: "Storm bell",
    icon: <Zap />,
    description: "Speed up machines for 10 seconds.",
    rarity: "rare",
  },
  {
    name: "Repair kit",
    icon: <ShieldCheck />,
    description: "Restore all machines to full health.",
    rarity: "uncommon",
  },
  {
    name: "Sun crest",
    icon: <Star />,
    description: "Equip for +20% damage this run. Extra crests give 60 coins.",
    rarity: "epic",
  },
];
const perks = [
  ["Hot acorns", "All machines deal 18% more damage."],
  ["Quick gears", "Machines work 12% faster."],
  ["Bounty", "Earn one more coin per defeat."],
  ["New timber", "Restore 35 gate health."],
  ["Royal gift", "Receive 75 coins."],
];
const prices = [35, 30, 48, 125];
function read<T>(key: string, def: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") ?? def;
  } catch {
    return def;
  }
}
function save(key: string, v: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {}
}
export default function DuckSiege() {
  const muted = useOptionalGoozzSound()?.muted ?? false;
  useEffect(() => {
    setSilent(muted);
  }, [muted]);
  useEffect(() => dispose, []);
  const [g, setG] = useState(fresh),
    [, refresh] = useReducer((n) => n + 1, 0);
  const [page, show] = useState(""),
    [choice, pick] = useState(0),
    [slot, inspect] = useState(0),
    [sel, select] = useState(0);
  const [runs, history] = useState<Run[]>(() => read("lotus.runs", []));
  const [prefs, set] = useState(() => ({
    buttons: 65,
    rewards: 80,
    combat: read("lotus.settings", { fx: true }).fx === false ? 0 : 65,
    ...read("lotus.settings", { music: 60, fx: true, motion: true }),
  }));
  const [offers, offer] = useState<number[]>([]);
  const active = g.phase === "fight",
    lost = g.phase === "lost",
    a = g.towers.find((t) => t.i === slot);
  useEffect(buttonAudio, []);
  useEffect(() => {
    configure(prefs);
  }, [prefs]);
  useEffect(() => {
    if (g.phase === "reward" || g.phase === "lost") {
      finish(g.phase === "reward", items[g.loot].rarity, g.bossKilled);
    }
  }, [g, g.phase]);
  function close() {
    show("");
  }
  function reset() {
    hush();
    setG(fresh());
    pick(0);
    select(0);
    close();
  }
  function choose(i: number) {
    if (page || !["build", "fight"].includes(g.phase)) return;
    if (g.towers.some((t) => t.i === i)) {
      inspect(i);
      show("Workshop");
      return;
    }
    const price = machines[choice][2];
    if (g.gold >= price) {
      g.towers.push(tower(i, choice));
      g.gold -= price;
      ui("build");
      refresh();
    }
  }
  useEffect(() => {
    save("lotus.settings", prefs);
    music(
      !muted && (active || g.phase === "reward") && !page,
      prefs.music,
      g.phase === "reward" && prefs.rewards > 0,
    );
  }, [active, page, prefs, g.phase, muted]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (page || !["build", "fight"].includes(g.phase)) return;
      if (e.defaultPrevented) return;
      if (/^[1-7]$/.test(e.key)) pick(Number(e.key) - 1);
    }
    function hidden() {
      if (document.hidden && active && !page) show("Pause");
    }
    window.addEventListener("keydown", key);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      window.removeEventListener("keydown", key);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, [active, page, g]);
  useEffect(() => {
    if (!active || page) return;
    let id = 0,
      last = performance.now();
    function loop(t: number) {
      const dt = Math.min(0.4, (t - last) / 1000);
      if (dt >= 0.032) {
        last = t;
        for (let rem = dt; rem > 0; rem -= 0.05)
          tick(g, Math.min(0.05, rem), sound);
        refresh();
        if (g.phase === "lost") {
          const all = [
            ...runs,
            {
              score: g.score,
              wave: g.wave,
              kills: g.kills,
              stats: g.stats,
              time: Math.round(g.time),
              date: Date.now(),
            },
          ];
          history(all);
          save("lotus.runs", all);
          return;
        }
        if (g.phase === "reward") return;
      }
      id = requestAnimationFrame(loop);
    }
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [g, active, page, prefs, runs]);
  const dismiss = (v: boolean) => {
    if (!v) close();
  };
  function claim() {
    if (g.phase !== "reward") return;
    claimSound();
    g.phase = "perk";
    offer(
      perks
        .map((_, i) => i)
        .filter((i) => i !== 3 || g.hp < 100)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3),
    );
  }
  function use(sel: number) {
    if (!g.bag[sel] || (sel === 0 && g.hp === 100)) return;
    if (sel === 0) g.hp = Math.min(100, g.hp + 25);
    if (sel === 1) g.boost += 10;
    if (sel === 2) g.towers.forEach((t) => (t.hp = t.level * 120));
    if (sel === 3) {
      if (g.equipped) g.gold += 60;
      g.equipped = true;
    }
    g.bag[sel]--;
    refresh();
  }
  const buffs = g.perks
    .slice(0, 3)
    .flatMap((n, i) =>
      n ? [{ id: "" + i, name: perks[i][0], stacks: n, icon: <Star /> }] : [],
    );
  if (g.equipped)
    buffs.push({
      id: "sun",
      name: "Sun crest",
      icon: <ShieldCheck />,
      stacks: 1,
    });
  if (g.boost > 0)
    buffs.push({
      id: "bell",
      name: "Storm bell",
      icon: <Zap />,
      stacks: Math.ceil(g.boost),
    });
  const best = Math.max(0, ...runs.map((r) => r.score));
  return (
    <GoozzSoundProvider muted>
      <TooltipProvider>
        <GameShell className="duck-siege">
          <GameShellStage label="The winding road to Lotus Gate">
            <Board
              key={g.wave}
              choice={choice}
              selected={page === "Workshop" ? slot : -1}
              g={g}
              choose={choose}
              motion={prefs.motion}
            />
          </GameShellStage>
          <GameShellHud position="top">
            <div className="cluster">
              <Card className="gatebar">
                <StatBar
                  valueText={String(g.hp)}
                  label="Lotus Gate"
                  icon={<Heart />}
                  value={g.hp}
                  max={100}
                  tone="success"
                />
              </Card>
              <CurrencyBar wallet={{ coin: g.gold }} />
            </div>
            <div className="cluster">
              <Button
                aria-label="Inventory"
                title="Inventory"
                variant="outline"
                onClick={() => show("Inventory")}
              >
                <Chest />
                <span>Bag</span>
              </Button>
              <Button
                aria-label="Shop"
                variant="outline"
                onClick={() => show("Shop")}
              >
                <Coin />
                <span>Shop</span>
              </Button>
              <Button
                aria-label="Dashboard"
                title="Dashboard"
                variant="outline"
                onClick={() => show("Dashboard")}
              >
                <Trophy />
              </Button>
              <Button
                aria-label="Pause"
                variant="outline"
                onClick={() => show("Pause")}
              >
                <Pause />
              </Button>
            </div>
          </GameShellHud>
          <div className="banner">
            {!active && g.wave === 1 && !lost ? (
              <>
                <h2>Duck Siege</h2>
                <strong>THE LOTUS KINGDOM</strong>
              </>
            ) : (
              <Card className="wave">
                Wave {g.wave} · {g.score} pts{" "}
                {active && (
                  <Progress
                    value={100 * (1 - (g.left + g.mobs.length) / g.total)}
                  />
                )}
              </Card>
            )}
          </div>
          <div className="effects">
            {buffs.length > 0 && <BuffBar buffs={buffs} />}
            {active && g.streak > 1 && g.time - g.last < 2 && (
              <ComboCounter count={g.streak} live />
            )}
          </div>
          <GameShellHud position="bottom">
            <div className="dock">
              <div className="row hint">
                <Badge variant="reward">
                  {machines[choice][0]} · {machines[choice][1]}
                </Badge>
                <Badge>
                  {g.gold < machines[choice][2]
                    ? "Need more coins"
                    : active
                      ? "Build or tap a machine to upgrade"
                      : "Pick a machine, then tap + to build"}
                </Badge>
              </div>
              <div className="rack">
                {machines.map(([name, desc, price], i) => (
                  <Button
                    key={name}
                    title={desc}
                    aria-label={name + ", " + price + " coins"}
                    aria-pressed={i === choice}
                    className="blueprint"
                    variant={choice === i ? "reward" : "outline"}
                    onClick={() => pick(i)}
                  >
                    <img src={machine(i)} alt="" />
                    <span>{name}</span>
                    <PriceTag
                      size="sm"
                      price={{ amount: price, currency: "coin" }}
                      wallet={{ coin: g.gold }}
                    />
                  </Button>
                ))}
                {active ? (
                  <Card className="launch">
                    <strong>{g.left + g.mobs.length} left</strong>
                    <small>{g.kills} defeated</small>
                  </Card>
                ) : (
                  <Button
                    className="launch"
                    variant="success"
                    onClick={() => {
                      if (g.phase === "build") {
                        unlock();
                        quack();
                        start(g);
                        music(true, prefs.music);
                        refresh();
                      }
                    }}
                  >
                    <Play />
                    Start wave {g.wave}
                  </Button>
                )}
              </div>
            </div>
          </GameShellHud>
          <GameShellPanel
            open={["Inventory", "Workshop", "Shop"].includes(page)}
            title={page}
            onOpenChange={dismiss}
          >
            {page === "Inventory" && (
              <>
                <Inventory
                  items={items.map((v, i) =>
                    g.bag[i]
                      ? { ...v, id: String(i), quantity: g.bag[i] }
                      : null,
                  )}
                  slots={8}
                  columns={4}
                  movable={false}
                  selected={sel}
                  onSelect={(_, i) => select(i)}
                  onActivate={(_, i) => use(i)}
                />
                {items[sel] && (
                  <>
                    <h3>
                      {items[sel].name} × {g.bag[sel]}
                    </h3>
                    <p>{items[sel].description}</p>
                    <Button
                      disabled={!g.bag[sel] || (sel === 0 && g.hp === 100)}
                      onClick={() => use(sel)}
                    >
                      {sel === 3
                        ? g.equipped
                          ? "Exchange"
                          : "Equip"
                        : "Use item"}
                    </Button>
                  </>
                )}
                <p>Equipped · {g.equipped ? "Sun crest" : "None"}</p>
              </>
            )}
            {page === "Shop" && (
              <>
                <CurrencyBar wallet={{ coin: g.gold }} />
                <Shop
                  columns={2}
                  wallet={{ coin: g.gold }}
                  items={items.map((v, i) => ({
                    ...v,
                    id: String(i),
                    price: { currency: "coin", amount: prices[i] },
                  }))}
                  onBuy={(it) => {
                    const i = Number(it.id);
                    if (g.gold >= prices[i]) {
                      g.gold -= prices[i];
                      ui("buy");
                      g.bag[i]++;
                      refresh();
                    }
                  }}
                />
                <Button onClick={() => show("Inventory")}>Open bag</Button>
              </>
            )}
            {page === "Workshop" && a && (
              <>
                <img width="132" src={machine(a.k)} />
                <h3>
                  {machines[a.k][0]} · Lv {a.level}
                </h3>
                <p>{machines[a.k][1]}</p>
                {[0, 3, 4].includes(a.k) && (
                  <>
                    <h3>Target priority</h3>
                    <div className="row">
                      {["First", "Last", "Strongest", "Nearest"].map((n, i) => (
                        <Button
                          key={n}
                          variant={a.aim === i ? "reward" : "outline"}
                          aria-pressed={a.aim === i}
                          onClick={() => {
                            a.aim = i;
                            refresh();
                          }}
                        >
                          {n}
                        </Button>
                      ))}
                    </div>
                  </>
                )}
                <StatBar label="Durability" value={a.hp} max={120 * a.level} />
                <div className="row">
                  <Button
                    disabled={g.gold < 35 * a.level}
                    onClick={() => {
                      g.gold -= 35 * a.level;
                      ui("upgrade");
                      a.level++;
                      a.hp = 120 * a.level;
                      close();
                    }}
                  >
                    Upgrade · {35 * a.level}
                  </Button>
                  <Button
                    disabled={a.hp >= 120 * a.level || g.gold < 15}
                    onClick={() => {
                      g.gold -= 15;
                      a.hp = 120 * a.level;
                      close();
                    }}
                  >
                    Repair · 15
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => {
                      g.gold += Math.floor(machines[a.k][2] / 2);
                      g.towers = g.towers.filter((t) => t !== a);
                      close();
                    }}
                  >
                    Sell +{Math.floor(machines[a.k][2] / 2)}
                  </Button>
                </div>
              </>
            )}
          </GameShellPanel>
          <GameShellOverlay
            open={page === "Dashboard"}
            title="Run dashboard"
            size="lg"
            onOpenChange={dismiss}
          >
            <Dashboard runs={runs} />
          </GameShellOverlay>
          <GameMenu
            escapeToOpen={
              !page && !lost && ["build", "fight"].includes(g.phase)
            }
            open={page === "Pause"}
            title="Duck Siege"
            onOpenChange={(v) => show(v ? "Pause" : "")}
            items={[
              { id: "resume", label: "Resume", primary: true },
              { id: "settings", label: "Settings" },
              {
                id: "reset",
                label: "Restart run",
                confirm: "Discard this run?",
              },
            ]}
            onAction={(s) => (s === "reset" ? reset() : close())}
            settings={[
              {
                id: "buttons",
                section: "Audio",
                label: "UI sounds",
                type: "slider",
                min: 0,
                max: 100,
                step: 5,
              },
              {
                id: "music",
                section: "Audio",
                label: "Music",
                type: "slider",
                min: 0,
                max: 100,
                step: 5,
              },
              {
                id: "rewards",
                section: "Audio",
                label: "Rewards",
                type: "slider",
                min: 0,
                max: 100,
                step: 5,
              },
              {
                id: "combat",
                section: "Audio",
                label: "Combat",
                type: "slider",
                min: 0,
                max: 100,
                step: 5,
              },
              {
                id: "motion",
                section: "Display",
                label: "Camera motion",
                type: "switch",
              },
            ]}
            values={prefs}
            onValueChange={(k, v) => set({ ...prefs, [k]: v })}
          />
          <RewardReveal
            stagger={stagger}
            open={g.phase === "reward"}
            title={"Wave " + g.wave + " cleared"}
            rewards={[
              { id: "cash", name: "Coins", icon: <Coin />, amount: 36 },
              { ...items[g.loot], id: "loot" },
            ]}
            onClaim={claim}
            onOpenChange={(v) => {
              if (!v) claim();
            }}
          />
          <GameShellOverlay
            open={g.phase === "perk"}
            size="lg"
            onOpenChange={() => {}}
            closeOnEscape={false}
            closeOnBackdrop={false}
          >
            <PerkPicker
              title="Choose a blessing"
              perks={offers.map((i) => ({
                id: String(i),
                name: perks[i][0],
                description: perks[i][1],
                icon: [<Star />, <Zap />, <Trophy />, <Heart />, <Coin />][i],
              }))}
              onConfirm={({ id }) => {
                const i = Number(id);
                ui("perk");
                g.perks[i]++;
                if (i === 3) g.hp = Math.min(100, g.hp + 35);
                if (i === 4) g.gold += 75;
                g.wave++;
                g.phase = "build";
                refresh();
              }}
            />
          </GameShellOverlay>
          <GameShellOverlay
            open={lost && !page}
            title="The gate has fallen"
            onOpenChange={() => {}}
            closeOnEscape={false}
            closeOnBackdrop={false}
          >
            <div className="end">
              <img width="110" src={asset("mage.png")} />
              <h2>{g.score} points</h2>
              <p>
                Wave {g.wave} · {g.kills} defeated · Best {best}
              </p>
              <div className="row">
                <Button variant="reward" onClick={reset}>
                  Play again
                </Button>
                <Button onClick={() => show("Dashboard")}>Dashboard</Button>
              </div>
            </div>
          </GameShellOverlay>
        </GameShell>
      </TooltipProvider>
    </GoozzSoundProvider>
  );
}
```

Docs: https://www.goozz.io/demos/duck-siege/
