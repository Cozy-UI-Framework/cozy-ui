import { useState } from "react";
import { Achievements, type Achievement } from "@/components/ui/achievements";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Chest, RewardStar, Trophy } from "@goozz-ui/icons";
import { ACHIEVEMENT_RULES } from "../data/progress";
import { SHELVES } from "../data/inventory";
import { PlayLink } from "../router";
import { ACHIEVEMENT_ICONS, useProgress } from "../progress";
import { useStore } from "../store";
import { Cover } from "../components/Cover";
import { QuestChecklist } from "../components/QuestChecklist";

export function CollectionPage() {
  const { items } = useStore();
  const p = useProgress();
  const { state } = p;
  const [selected, setSelected] = useState<string | null>(null);
  const achievements: Achievement[] = ACHIEVEMENT_RULES.map((r) => {
    const Icon = ACHIEVEMENT_ICONS[r.id] ?? RewardStar;
    return { id: r.id, name: r.name, description: r.description, points: r.points, rarity: r.rarity, icon: <Icon size={34} aria-hidden />, unlockedAt: state.unlocked[r.id], progress: r.progress(state, p.ctx) };
  });
  const unlocked = achievements.filter((a) => a.unlockedAt !== undefined).length;
  return (
    <div className="pl-page">
      <h1 className="pl-h1">Your collection</h1>
      <Card className="pl-profile" role="region" aria-label="Your progress">
        <div className="pl-profile__avatar" aria-hidden><Trophy size={56} /></div>
        <div className="pl-profile__main">
          <p className="pl-eyebrow">Rank</p>
          <p className="pl-profile__rank">{p.rank}</p>
          <div className="pl-profile__stats">
            <Badge variant="primary">{state.collected.length} of {p.total} opened</Badge>
            <Badge variant="outline">{p.points} of {p.maxPoints} points</Badge>
            <Badge variant="outline">{unlocked} of {ACHIEVEMENT_RULES.length} achievements</Badge>
          </div>
          <Progress value={state.collected.length} max={p.total} tone={p.complete ? "success" : "reward"} aria-label="Items collected" />
          <p className="pl-muted">Saved on this device only, in localStorage. No account, nothing is sent anywhere. Opening an item (its page, or its Play button) collects it.</p>
        </div>
        <div className="pl-profile__actions">
          <Button variant="reward" disabled={!p.complete} onClick={p.openChest}><Chest size={20} tint={false} aria-hidden /> {p.complete ? "Open the reward chest" : `Chest opens at ${p.total} of ${p.total}`}</Button>
          <Button variant="outline" size="sm" onClick={p.reset} disabled={!p.ready || (!state.collected.length && !state.steps.length && !state.video && !state.tried.length)}>Reset progress</Button>
        </div>
      </Card>

      <section aria-labelledby="ach-h" className="pl-section">
        <h2 id="ach-h" className="pl-h2">Achievements</h2>
        <p className="pl-muted">They unlock as you open items, try the three materials and five palettes, watch the launch film and finish the quest. This is the kit&rsquo;s own Achievements component.</p>
        <div className="pl-ach">
          <Achievements achievements={achievements} selectedId={selected} onSelect={(a) => setSelected(a?.id ?? null)} labels={{ grid: "Goozz Play achievements" }} />
        </div>
      </section>

      <section aria-labelledby="quest-h" className="pl-section" id="quest">
        <h2 id="quest-h" className="pl-h2">Getting started quest</h2>
        <QuestChecklist />
        <p><PlayLink to="/how-to#quest">Open the quest with its code samples</PlayLink></p>
      </section>

      <section aria-labelledby="items-h" className="pl-section">
        <h2 id="items-h" className="pl-h2">The collection</h2>
        {SHELVES.map((s) => {
          const list = items.filter((i) => i.category === s.id);
          return (
            <div key={s.id} className="pl-coll-shelf">
              <h3 className="pl-h3">{s.title} <span className="pl-count">{list.filter((i) => state.collected.includes(i.id)).length}/{list.length}</span></h3>
              <ul className="pl-mini">
                {list.map((i) => {
                  const has = state.collected.includes(i.id);
                  return (
                    <li key={i.id} data-collected={has || undefined}>
                      <PlayLink to={`/${i.id}`} className="pl-mini__link">
                        <span className="pl-mini__art" aria-hidden><Cover item={i} size="mini" /></span>
                        <span className="pl-mini__name">{i.title}</span>
                        <span className="pl-mini__state">{has ? "Collected" : "Not yet"}</span>
                      </PlayLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </section>
    </div>
  );
}
