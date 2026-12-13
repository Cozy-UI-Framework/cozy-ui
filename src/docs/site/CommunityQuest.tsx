import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Achievements, type Achievement } from "@/components/ui/achievements";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ANALYTICS_HOST } from "../analytics";
import { siteStats } from "../site-stats";
import { countryFlag, hasStats, nextMilestone, questBadges, toSiteStats, VISITOR_MILESTONES, type SiteStats } from "./quest";
import { withBase } from "./router";

const SITE_URL = "https://framework.solo.engineer/goozz-ui/";
const BADGE_ICONS: Record<string, string> = {
  "first-steps": "🌱", village: "🏡", town: "🏘️", city: "🏙️", passport: "🛂", "world-tour": "🌍", regulars: "☕", "page-turner": "📖", collector: "🧺",
};

const fmt = (n: number) => n.toLocaleString("en-US");
const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/**
 * Counts up from 0 the first time the element scrolls into view. The server and the first client render show the
 * final number, so hydration matches and reduced-motion users (and crawlers) just see it.
 */
function useCountUp<T extends Element>(target: number, duration = 900) {
  const ref = useRef<T>(null);
  const [value, setValue] = useState(target);
  const shown = useRef(target);
  const latest = useRef(target);
  const seen = useRef(false);
  const frame = useRef(0);
  shown.current = value;
  latest.current = target;

  /** One animation at a time, always ending on the newest target. */
  const roll = (from: number) => {
    cancelAnimationFrame(frame.current);
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const to = latest.current;
      setValue(Math.round(from + (to - from) * (1 - Math.pow(1 - t, 3))));
      if (t < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };
  const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Entrance: count up from 0 the first time the tile scrolls into view.
  useEffect(() => {
    const el = ref.current;
    if (!el || still() || !("IntersectionObserver" in window)) { seen.current = true; return; }
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      seen.current = true;
      if (latest.current > 0) roll(0);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(frame.current); };
  }, []);

  // A new target (the live numbers arriving): before the tile is seen, just take it (the entrance will count to it);
  // after, roll on from the number on screen, or jump under reduced motion.
  useEffect(() => {
    if (shown.current === target) return;
    if (!seen.current || still()) { cancelAnimationFrame(frame.current); setValue(target); return; }
    roll(shown.current);
  }, [target]);

  return [ref, value] as const;
}

function StatTile({ icon, label, value, children }: { icon: string; label: string; value: number; children?: React.ReactNode }) {
  const [ref, shown] = useCountUp<HTMLDivElement>(value);
  return (
    <div ref={ref} className="home-quest__stat">
      <span className="home-quest__stat-icon" aria-hidden="true">{icon}</span>
      <span className="home-quest__stat-value">{fmt(shown)}</span>
      <span className="home-quest__stat-label">{label}</span>
      {children}
    </div>
  );
}

function invite() {
  const done = () => toast.success("Link copied", { description: "Thanks for bringing a friend to the village!" });
  if (navigator.share) {
    navigator.share({ title: "Goozz UI", text: "Chunky, toy-like React components you can press, in 2D, 3D, VR and AR.", url: SITE_URL }).catch(() => {});
    return;
  }
  navigator.clipboard?.writeText(SITE_URL).then(done, () => toast.error("Could not copy the link"));
}

/**
 * On the public docs host, swaps the build-time snapshot for the live numbers from the goozz-ui-stats Worker
 * (same origin, cached at the edge for 10 minutes). Anywhere else, or if the call fails, the snapshot stays.
 */
function useLiveStats(initial: SiteStats) {
  const [stats, setStats] = useState<SiteStats & { live?: boolean }>(initial);
  useEffect(() => {
    if (window.location.hostname !== ANALYTICS_HOST) return;
    const ctrl = new AbortController();
    fetch(withBase("/api/stats"), { signal: ctrl.signal, headers: { Accept: "application/json" } })
      .then((r) => (r.ok ? r.json() : null))
      .then((raw) => {
        const live = toSiteStats(raw);
        if (live && hasStats(live)) setStats(live);
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, []);
  return stats;
}

/** Homepage Community Quest: the docs' real traffic from PostHog as a milestone track. */
export function CommunityQuest({ stats: initial = siteStats }: { stats?: SiteStats }) {
  const stats = useLiveStats(initial);
  if (!hasStats(stats)) return null;
  const goal = nextMilestone(stats.visitors);
  const badges = questBadges(stats);
  const achievements: Achievement[] = badges.map((b) => ({
    id: b.id,
    name: b.name,
    description: b.description,
    icon: <span aria-hidden="true">{BADGE_ICONS[b.id]}</span>,
    rarity: b.rarity,
    points: b.points,
    progress: { current: b.current, target: b.target },
    unlockedAt: b.unlocked ? Date.parse(stats.updatedAt!) : undefined,
  }));
  const track = VISITOR_MILESTONES.filter((m) => m <= Math.max(goal.target, 100)).slice(0, 6);

  return (
    <section className="home-quest" aria-labelledby="quest">
      <div className="home-quest__head">
        <p className="home-kit__eyebrow">Community quest</p>
        <h2 id="quest" className="home-h2">Road to {fmt(goal.target)} explorers.</h2>
        <p className="home-p">
          Goozz UI opened its doors on {fmtDate(stats.since!)}. Every visit moves the village forward and unlocks the next
          badge. These are the docs' real numbers, bots left out.
        </p>
      </div>

      <div className="home-quest__stats">
        <StatTile icon="🧑‍🌾" label="Explorers" value={stats.visitors} />
        <StatTile icon="🚪" label="Visits" value={stats.sessions} />
        <StatTile icon="📖" label="Pages read" value={stats.pageviews} />
        <StatTile icon="🌍" label="Countries" value={stats.countries.length}>
          <span className="home-quest__flags" aria-label={`Countries: ${stats.countries.join(", ")}`}>
            {stats.countries.slice(0, 12).map((c) => <span key={c} title={c}>{countryFlag(c)}</span>)}
          </span>
        </StatTile>
      </div>

      <div className="home-quest__track">
        <div className="home-quest__track-head">
          <span>{fmt(stats.visitors)} / {fmt(goal.target)} explorers</span>
          <span className="home-quest__remaining">{fmt(goal.remaining)} to go</span>
        </div>
        <Progress value={goal.percent} tone="reward" aria-label={`${fmt(stats.visitors)} of ${fmt(goal.target)} explorers`} />
        <ol className="home-quest__milestones" aria-label="Milestones">
          {track.map((m) => (
            <li key={m} data-reached={stats.visitors >= m || undefined}>
              <span aria-hidden="true">{stats.visitors >= m ? "★" : "☆"}</span> {fmt(m)}
            </li>
          ))}
        </ol>
      </div>

      <Achievements achievements={achievements} labels={{ grid: "Community badges", unlockedOn: "Unlocked by the community" }} />

      <div className="home-quest__foot">
        <Button variant="reward" onClick={invite}>Invite a friend</Button>
        <p className="home-quest__note">
          {stats.live
            ? <><span className="home-quest__live" aria-hidden="true" /> Live from PostHog analytics, refreshed every 10 minutes. Counts are totals since launch.</>
            : <>Updated {fmtDate(stats.updatedAt!)} from PostHog analytics. Counts are totals since launch.</>}
        </p>
      </div>
    </section>
  );
}
