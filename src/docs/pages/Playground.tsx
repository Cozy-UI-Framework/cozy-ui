import { Badge } from "@/components/ui/badge";
import { blocks, demos, SPATIAL_DEMOS } from "../content";
import { Link } from "../site/router";

const EXTRA_PLAYGROUNDS = [
  {
    to: "/docs/components/game-shell",
    title: "GameShell (LIFO Layers)",
    tag: "Shell",
    description: "Desktop & mobile game viewport with HUD slots, Inventory -> Item Info LIFO Escape stack and touch bottom sheets.",
  },
  {
    to: "/docs/sound",
    title: "UI Sound Studio",
    tag: "Web Audio",
    description: "Interactive zero-asset procedural Web Audio cue tester with mute, volume slider and custom cue overrides.",
  },
  {
    to: "/docs/components/time-series-chart",
    title: "Simulation Telemetry",
    tag: "Controls",
    description: "Streaming SVG time-series chart, rotary Knob, Gauge and StatusIndicator synced by shared selectedId.",
  },
];

export function Playground() {
  const spatialDemos = demos.filter((d) => SPATIAL_DEMOS.has(d.slug));
  const gameDemos = demos.filter((d) => !SPATIAL_DEMOS.has(d.slug));
  const motionDemos = gameDemos.filter((d) => d.slug === "parallax");

  return (
    <article>
      <h1 className="doc-h1">Playground</h1>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Badge variant="default">{demos.length + blocks.length} live previews</Badge>
        <Badge variant="outline">2D Games · 3D / VR / AR Spatial · Fullscreen ready</Badge>
      </div>
      <p className="doc-lead">
        Play and inspect every Goozz UI game demo, 3D / VR / AR spatial scene and interactive screen block in one place.
        Every preview includes live source code, Replay and a Fullscreen toggle.
      </p>

      <h2 className="doc-h2" id="spatial">3D / VR / AR &amp; Simulation</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {spatialDemos.map((d) => (
          <Link
            key={d.slug}
            to={`/demos/${d.slug}`}
            className="gz-card gz-card--interactive no-underline"
            style={{ color: "inherit", textDecoration: "none", gap: "var(--gz-space-2)", padding: "var(--gz-space-4)" }}
          >
            <div className="flex items-center justify-between gap-2">
              <strong className="text-base text-[var(--gz-text)]">{d.title}</strong>
              <Badge variant="default">3D / XR</Badge>
            </div>
            <p className="m-0 text-sm leading-relaxed text-[var(--gz-text-muted)]">{d.description}</p>
            <span className="mt-1 text-sm font-semibold text-[var(--gz-text)]">Launch playground →</span>
          </Link>
        ))}
        <Link
          to="/docs/spatial"
          className="gz-card gz-card--interactive no-underline"
          style={{ color: "inherit", textDecoration: "none", gap: "var(--gz-space-2)", padding: "var(--gz-space-4)" }}
        >
          <div className="flex items-center justify-between gap-2">
            <strong className="text-base text-[var(--gz-text)]">Goozz Spatial Docs</strong>
            <Badge variant="outline">Guide</Badge>
          </div>
          <p className="m-0 text-sm leading-relaxed text-[var(--gz-text-muted)]">
            Overview of SpatialButton, SpatialLabel, SpatialPanel, SpatialGauge and the Spatial choice controls with Desktop 3D, VR ray and AR placement APIs.
          </p>
          <span className="mt-1 text-sm font-semibold text-[var(--gz-text)]">Explore Spatial →</span>
        </Link>
      </div>

      <h2 className="doc-h2" id="motion">Camera &amp; Parallax</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {motionDemos.map((d) => (
          <Link
            key={d.slug}
            to={`/demos/${d.slug}`}
            className="gz-card gz-card--interactive no-underline"
            style={{ color: "inherit", textDecoration: "none", gap: "var(--gz-space-2)", padding: "var(--gz-space-4)" }}
          >
            <div className="flex items-center justify-between gap-2">
              <strong className="text-base text-[var(--gz-text)]">{d.title}</strong>
              <Badge variant="default">Camera</Badge>
            </div>
            <p className="m-0 text-sm leading-relaxed text-[var(--gz-text-muted)]">{d.description}</p>
            <span className="mt-1 text-sm font-semibold text-[var(--gz-text)]">Play →</span>
          </Link>
        ))}
      </div>

      <h2 className="doc-h2" id="games">Playable Games</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {gameDemos.filter((d) => d.slug !== "parallax").map((d) => (
          <Link
            key={d.slug}
            to={`/demos/${d.slug}`}
            className="gz-card gz-card--interactive no-underline"
            style={{ color: "inherit", textDecoration: "none", gap: "var(--gz-space-2)", padding: "var(--gz-space-4)" }}
          >
            <div className="flex items-center justify-between gap-2">
              <strong className="text-base text-[var(--gz-text)]">{d.title}</strong>
              <Badge variant="success">Game</Badge>
            </div>
            <p className="m-0 text-sm leading-relaxed text-[var(--gz-text-muted)]">{d.description}</p>
            <span className="mt-1 text-sm font-semibold text-[var(--gz-text)]">Play →</span>
          </Link>
        ))}
      </div>

      <h2 className="doc-h2" id="screens">Game Screens &amp; Blocks</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {blocks.map((b) => (
          <Link
            key={b.slug}
            to={`/blocks/${b.slug}`}
            className="gz-card gz-card--interactive no-underline"
            style={{ color: "inherit", textDecoration: "none", gap: "var(--gz-space-2)", padding: "var(--gz-space-4)" }}
          >
            <div className="flex items-center justify-between gap-2">
              <strong className="text-base text-[var(--gz-text)]">{b.title}</strong>
              <Badge variant="outline">Screen</Badge>
            </div>
            <p className="m-0 text-sm leading-relaxed text-[var(--gz-text-muted)]">{b.description}</p>
            <span className="mt-1 text-sm font-semibold text-[var(--gz-text)]">Open screen →</span>
          </Link>
        ))}
      </div>

      <h2 className="doc-h2" id="sandboxes">Interactive Sandboxes</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {EXTRA_PLAYGROUNDS.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="gz-card gz-card--interactive no-underline"
            style={{ color: "inherit", textDecoration: "none", gap: "var(--gz-space-2)", padding: "var(--gz-space-4)" }}
          >
            <div className="flex items-center justify-between gap-2">
              <strong className="text-base text-[var(--gz-text)]">{item.title}</strong>
              <Badge variant="outline">{item.tag}</Badge>
            </div>
            <p className="m-0 text-sm leading-relaxed text-[var(--gz-text-muted)]">{item.description}</p>
            <span className="mt-1 text-sm font-semibold text-[var(--gz-text)]">Try it →</span>
          </Link>
        ))}
      </div>
    </article>
  );
}
