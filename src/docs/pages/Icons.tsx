import { Fragment, useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";
import { useMaterial } from "../site/palette";
import { resolveMaterial } from "./home/materials-data";
import * as Icons from "@goozz-ui/icons";
import { ICON_DATA, type IconData } from "../../../packages/goozz-ui-icons/src/data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { CodeBlock } from "../site/CodeBlock";
import { copyText, type CopyResult } from "../site/clipboard";
import { announce, importLine, jsxLine, pascal, svgOf } from "./icon-copy";

const { TINT_DEFAULT_SENTENCE } = Icons;

const ALL = Object.values(ICON_DATA as Record<string, IconData>);
const component = (name: string) => (Icons as unknown as Record<string, Icons.GoozzIcon>)[pascal(name)];
/** The groups in gallery order: the order the data lists them in. */
const GROUPS = [...new Set(ALL.map((icon) => icon.category))];
const GROUP_TITLES: Record<string, string> = {
  actions: "Actions", arrows: "Arrows", status: "Status", files: "Files and layout", people: "People and comms",
  commerce: "Commerce and data", media: "Media and devices", world: "World", goozz: "Goozz extras (games)",
};

const roles: [string, string, string][] = [
  ["primary", "--gz-icon-primary", "The main body: the house wall, the envelope, a handle."],
  ["secondary", "--gz-icon-secondary", "The second part: the door, the bell, the sun, the coin."],
  ["accent", "--gz-icon-accent", "Small highlights: hearts and seals."],
  ["soft", "--gz-icon-soft", "Calm backgrounds: the lens, the cloud, water and leaves."],
];

const mix = (hex: string, t: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `#${[n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (255 - v) * t).toString(16).padStart(2, "0")).join("")}`;
};
const BLUE = "#6FA8C9";
/** The colour presets: the palette's own --gz-icon-* (what the kit sets), the icons' natural colours, one colour. */
const PRESETS = {
  palette: { label: "Palette", style: undefined, colors: undefined },
  natural: {
    label: "Natural",
    // `initial` leaves a custom property unset, so each path falls back to its natural colour.
    style: { "--gz-icon-primary": "initial", "--gz-icon-secondary": "initial", "--gz-icon-accent": "initial", "--gz-icon-soft": "initial" } as CSSProperties,
    colors: undefined,
  },
  mono: { label: "One colour", style: undefined, colors: { primary: mix(BLUE, 0.35), secondary: mix(BLUE, 0.6), accent: mix(BLUE, 0.15), soft: mix(BLUE, 0.8) } },
} as const;
type Preset = keyof typeof PRESETS;
const MATERIALS = { plastic: "Plastic", glass: "Liquid Glass", paper: "Paper", business: "Business" } as const;
type Material = keyof typeof MATERIALS;

/** Text with `code` spans, as the sentence is written once for Markdown and JSDoc alike. */
function Ticked({ text }: { text: string }) {
  return <>{text.split("`").map((part, i) => (i % 2 ? <code key={i} className="doc-inline">{part}</code> : <Fragment key={i}>{part}</Fragment>))}</>;
}

const matches = (icon: IconData, query: string) => {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return q.split(/\s+/).every((word) => [icon.name, ...icon.aliases, ...icon.tags, icon.category].some((text) => text.includes(word)));
};

function Gallery() {
  const [query, setQuery] = useState("");
  const [stroke, setStroke] = useState("2");
  const [size, setSize] = useState("32");
  const [tint, setTint] = useState(true);
  const [preset, setPreset] = useState<Preset>("palette");
  const pageMaterial = resolveMaterial(useMaterial()).attr;
  const [material, setMaterial] = useState<Material>(pageMaterial);
  useEffect(() => setMaterial(pageMaterial), [pageMaterial]);
  const [copied, setCopied] = useState("");
  /** The icon whose popover is open, how the automatic copy went, and the cell the popover hangs on. */
  const [active, setActive] = useState<{ name: string; result: CopyResult | "pending" } | null>(null);
  const [svgResult, setSvgResult] = useState<CopyResult | null>(null);
  const anchor = useRef<HTMLElement | null>(null);
  const focusIn = useRef(false);
  const escaped = useRef(false);
  const found = useMemo(() => ALL.filter((icon) => matches(icon, query)), [query]);
  // A search that hides the icon the popover hangs on closes it.
  useEffect(() => {
    if (active && !found.some((icon) => icon.name === active.name)) setActive(null);
  }, [found, active]);
  // When nothing could be written, select the import line so Ctrl/Cmd+C copies it.
  const manual = active?.result === "manual" ? active.name : "";
  useEffect(() => {
    if (!manual) return;
    const code = document.querySelector(".gz-icons-pop .doc-code code");
    if (!code) return;
    const range = document.createRange();
    range.selectNodeContents(code);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
  }, [manual]);
  const choose = async (name: string, cell: HTMLElement, byKeyboard: boolean) => {
    const line = importLine(name);
    anchor.current = cell;
    focusIn.current = byKeyboard;
    setSvgResult(null);
    setActive({ name, result: "pending" });
    const result = await copyText(line);
    setCopied(announce(result, line));
    // A later click may have moved the popover on: only the icon still open takes the result.
    setActive((now) => (now && now.name === name ? { name, result } : now));
  };
  const tile = (icon: IconData) => {
    const Icon = component(icon.name);
    const also = icon.aliases.length ? ` (also ${icon.aliases.join(", ")})` : "";
    return (
      <li key={icon.name}>
        <button
          type="button"
          className="gz-icons-gallery__tile"
          data-icon={icon.name}
          aria-expanded={active?.name === icon.name}
          aria-haspopup="dialog"
          onClick={(e) => choose(icon.name, e.currentTarget, e.detail === 0)}
          title={`${icon.name}${also}: ${icon.tags.join(", ")}`}
          aria-label={`${icon.name}: copy the import of ${pascal(icon.name)}${also}`}
        >
          <Icon size={Number(size)} strokeWidth={Number(stroke)} tint={tint} colors={PRESETS[preset].colors} />
          <span className="gz-icons-gallery__name">{icon.name}</span>
        </button>
      </li>
    );
  };
  const open = active ? ALL.find((icon) => icon.name === active.name) : undefined;
  const OpenIcon = open ? component(open.name) : undefined;
  const titleId = useId();
  return (
    <div className="gz-icons-gallery">
      <div className="gz-icons-gallery__controls">
        <div className="gz-icons-gallery__field gz-icons-gallery__search">
          <Label htmlFor="icons-search">Search {ALL.length} icons by name, alias or tag</Label>
          <Input id="icons-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="house, money, arrow…" autoComplete="off" spellCheck={false} />
        </div>
        <div className="gz-icons-gallery__field">
          <Label id="icons-size-label">Size</Label>
          <ToggleGroup type="single" value={size} onValueChange={(v) => v && setSize(v)} aria-labelledby="icons-size-label">
            {["16", "24", "32"].map((v) => <ToggleGroupItem key={v} value={v}>{v}</ToggleGroupItem>)}
          </ToggleGroup>
        </div>
        <div className="gz-icons-gallery__field">
          <Label id="icons-stroke-label">Stroke</Label>
          <ToggleGroup type="single" value={stroke} onValueChange={(v) => v && setStroke(v)} aria-labelledby="icons-stroke-label">
            {["1.5", "2", "2.5", "3"].map((v) => <ToggleGroupItem key={v} value={v}>{v}</ToggleGroupItem>)}
          </ToggleGroup>
        </div>
        <div className="gz-icons-gallery__field">
          <Label id="icons-material-label">Material</Label>
          <ToggleGroup type="single" value={material} onValueChange={(v) => v && setMaterial(v as Material)} aria-labelledby="icons-material-label">
            {Object.entries(MATERIALS).map(([v, label]) => <ToggleGroupItem key={v} value={v}>{label}</ToggleGroupItem>)}
          </ToggleGroup>
        </div>
        <div className="gz-icons-gallery__field">
          <Label id="icons-colours-label">Tint colours</Label>
          <ToggleGroup type="single" value={preset} onValueChange={(v) => v && setPreset(v as Preset)} aria-labelledby="icons-colours-label" disabled={!tint}>
            {Object.entries(PRESETS).map(([v, p]) => <ToggleGroupItem key={v} value={v}>{p.label}</ToggleGroupItem>)}
          </ToggleGroup>
        </div>
        <div className="gz-icons-gallery__field gz-icons-gallery__switch">
          <Switch id="icons-tint" checked={tint} onCheckedChange={setTint} />
          <Label htmlFor="icons-tint">Tint</Label>
        </div>
      </div>
      <p className="gz-icons-gallery__status" role="status" aria-live="polite">{copied || "Click an icon to copy its import and see its code."}</p>
      <div
        className={material === "glass" ? "gz-icons-gallery__stage gz-glass-backdrop" : "gz-icons-gallery__stage"}
        data-material={material}
        style={PRESETS[preset].style}
      >
        {query.trim() ? (
          found.length ? <ul className="gz-icons-gallery__grid">{found.map(tile)}</ul> : <p className="doc-p">No icon matches “{query}”.</p>
        ) : (
          GROUPS.map((group) => (
            <section key={group} aria-labelledby={`icons-group-${group}`}>
              <h3 id={`icons-group-${group}`} className="gz-icons-gallery__group">{GROUP_TITLES[group] ?? group}</h3>
              <ul className="gz-icons-gallery__grid">{ALL.filter((icon) => icon.category === group).map(tile)}</ul>
            </section>
          ))
        )}
      </div>
      <Popover open={!!open} onOpenChange={(next) => !next && setActive(null)}>
        <PopoverAnchor virtualRef={anchor as React.RefObject<HTMLElement>} />
        {open && OpenIcon && (
          <PopoverContent
            className="gz-icons-pop"
            data-material={material}
            side="bottom"
            align="center"
            sideOffset={10}
            collisionPadding={12}
            aria-labelledby={titleId}
            onOpenAutoFocus={(e) => {
              // A pointer click keeps focus on the cell; the keyboard moves it into the popover.
              if (!focusIn.current) e.preventDefault();
            }}
            onEscapeKeyDown={() => { escaped.current = true; }}
            onCloseAutoFocus={(e) => {
              // There is no trigger to give focus back to, so Escape hands it to the cell by hand.
              e.preventDefault();
              if (escaped.current) anchor.current?.focus();
              escaped.current = false;
            }}
            onInteractOutside={(e) => {
              // Another cell is not "outside": its own click moves the popover there.
              if ((e.target as Element | null)?.closest?.(".gz-icons-gallery__tile")) e.preventDefault();
            }}
          >
            <div className="gz-icons-pop__body">
            <div className="gz-icons-pop__head">
              <span className="gz-icons-pop__icon"><OpenIcon size={56} strokeWidth={Number(stroke)} tint={tint} colors={PRESETS[preset].colors} /></span>
              <div className="min-w-0">
                <h4 id={titleId} className="gz-icons-pop__name">{open.name}</h4>
                <p className="gz-icons-pop__state" data-result={active?.result}>
                  {active?.result === "manual" ? "Could not copy. Press Ctrl/Cmd+C to copy the import line." : active?.result === "copied" ? "Copied" : "Copying…"}
                </p>
              </div>
            </div>
            <CodeBlock title="Import" code={importLine(open.name)} />
            <CodeBlock title="JSX" code={jsxLine(open.name)} />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="gz-icons-pop__svg"
              onClick={async () => setSvgResult(await copyText(svgOf(open.name, { size: Number(size), strokeWidth: Number(stroke), tint, colors: PRESETS[preset].colors })))}
            >
              {svgResult === "copied" ? "SVG copied" : svgResult === "manual" ? "Could not copy the SVG" : "Copy SVG"}
            </Button>
            </div>
          </PopoverContent>
        )}
      </Popover>
    </div>
  );
}

export function IconsPage() {
  return (
    <article>
      <h1 className="doc-h1">Icons</h1>
      <p className="doc-lead">
        Goozz Icons (<code className="doc-inline">@goozz-ui/icons</code>) are {ALL.length} original line icons drawn on Lucide's grid:
        24 × 24, stroke 2, round caps and joins, <code className="doc-inline">currentColor</code>, and the names and props of
        lucide-react, so they swap in for it. Under the line sits a soft tint layer in your palette's colours. Functional icons
        (close, check, chevrons, arrows) are plain lines; the others tell a small story.
      </p>
      <p className="doc-note mt-4"><Ticked text={TINT_DEFAULT_SENTENCE} /></p>

      <h2 className="doc-h2">Gallery</h2>
      <Gallery />

      <h2 className="doc-h2">Usage</h2>
      <p className="doc-p">
        Install <code className="doc-inline">@goozz-ui/icons</code> and import icons by their Lucide names.{" "}
        <code className="doc-inline">XIcon</code>, <code className="doc-inline">CheckIcon</code> and Lucide's aliases (
        <code className="doc-inline">Home</code> for <code className="doc-inline">House</code>) work too, so a shadcn/ui component
        changes only its import line.
      </p>
      <CodeBlock title="Terminal" code="npm install @goozz-ui/icons" />
      <CodeBlock title="app.tsx" code={`import { House, Search, XIcon } from "@goozz-ui/icons";\n\n<House />                                        // tint on, in the palette's colours\n<House colors={{ primary: "#F0B48C" }} />        // one icon\n<House tint={false} />                           // line only, like Lucide\n<Search size={16} strokeWidth={2.5} title="Search" />`} />
      <CodeBlock title="styles.css" code={`/* every icon inside */\n.my-app { --gz-icon-primary: #F0B48C; --gz-icon-soft: #BFE3EE; }\n/* plain line icons in one region */\n.toolbar { --gz-icon-tint: 0; }`} />
      <p className="doc-p">
        Small sizes stay clean: fine details (the coin's star, the sun's face, the mail's seal) carry a{" "}
        <code className="doc-inline">minSize</code> of 20 and are left out when <code className="doc-inline">size</code> is a
        number below 20. An icon sized in CSS (<code className="doc-inline">size="1em"</code>) keeps its details.
      </p>

      <h2 className="doc-h2">Colour roles</h2>
      <p className="doc-p">
        Every tint path belongs to one of four roles. A role's colour comes from the <code className="doc-inline">colors</code> prop
        first, then the role's CSS variable on any ancestor, then the icon's own natural colour. Each of the five palettes sets
        the four variables: warm and light in Village, Meadow, Lotus and River, muted in Lantern so the light line still reads.
      </p>
      <div className="doc-table-wrap">
        <table className="doc-table">
          <thead><tr><th>Role</th><th>CSS variable</th><th>Used for</th></tr></thead>
          <tbody>{roles.map(([r, v, u]) => <tr key={r}><td><code>{r}</code></td><td><code>{v}</code></td><td>{u}</td></tr>)}</tbody>
        </table>
      </div>

      <h2 className="doc-h2">Materials and accessibility</h2>
      <p className="doc-p">
        An icon has one shape and no variant prop: the material of the section around it styles it. Plastic and Liquid Glass draw
        the line clean, and Paper's filter wobbles the icon with its component. An icon is <code className="doc-inline">aria-hidden</code>{" "}
        by default; give it a <code className="doc-inline">title</code> (or an <code className="doc-inline">aria-label</code>) and it
        becomes <code className="doc-inline">role="img"</code> with a <code className="doc-inline">{"<title>"}</code>. It is never focusable.
      </p>
    </article>
  );
}
