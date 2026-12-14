import { BrandCta } from "../site/BrandCta";
import tokens from "@/tokens/tokens.json";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Coin, House, Mail, Sprout } from "@goozz-ui/icons";
import { CodeBlock } from "../site/CodeBlock";
import { Link } from "../site/router";

type Pal = { label: string; description: string; scheme: string; colors: Record<string, string> };
const palettes = tokens.palettes as Record<string, Pal>;
const ICON_ROLES = ["icon-primary", "icon-secondary", "icon-accent", "icon-soft"];
const shown = ["page", "surface", "outline", "text", "primary", "secondary", "success", "reward", "danger", "info", "accent"];

export function Palettes({ onPick }: { onPick: (p: string) => void }) {
  return (
    <article>
      <h1 className="doc-h1">Palettes</h1>
      <p className="doc-lead">
        Five palettes share one set of colour roles, so every component works in all of them. Set one on the page, or on
        any element to theme just that part.
      </p>
      <CodeBlock code={`<html data-palette="meadow">\n\n<!-- or only a section -->\n<section data-palette="lantern">…</section>`} />
      <p className="doc-p mt-4">
        With no <code className="doc-inline">data-palette</code>, the page uses Village, and switches to Lantern when the
        system is in dark mode (or <code className="doc-inline">data-theme="dark"</code> is set).
      </p>

      {Object.entries(palettes).map(([key, p]) => (
        <section key={key} className="mt-10 grid gap-4">
          <header className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="doc-h2 !m-0">{p.label}{p.scheme === "dark" && <span className="text-text-muted text-base"> · dark</span>}</h2>
            <Button size="sm" variant="outline" onClick={() => onPick(key)}>Use on this site</Button>
          </header>
          <p className="m-0 text-text-muted">{p.description}</p>
          <div data-palette={key} className="grid gap-5 rounded-[var(--gz-radius-lg)] border-3 border-outline p-5" style={{ background: "linear-gradient(180deg, var(--gz-page-sky), var(--gz-page) 70%)", color: "var(--gz-text)" }}>
            <div className="flex flex-wrap items-start gap-3">
              <Button>Harvest</Button>
              <Button variant="secondary">Later</Button>
              <Button variant="success">Done</Button>
              <Button variant="reward">Reward</Button>
              <Button variant="destructive">Remove</Button>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Switch defaultChecked aria-label={`${p.label} switch`} />
              <Badge>Reward</Badge><Badge variant="success">Ripe</Badge><Badge variant="info">Rain</Badge><Badge variant="accent">Sunny</Badge>
              <Progress value={62} tone="success" className="max-w-56" aria-label={`${p.label} progress`} />
            </div>
            <div className="doc-swatch-grid">
              {shown.map((role) => (
                <div key={role} className="doc-swatch">
                  <i style={{ background: p.colors[role] }} />
                  <span>{role}<br /><span className="text-text-muted">{p.colors[role]}</span></span>
                </div>
              ))}
            </div>
          </div>
        </section>
      ))}

      <h2 className="doc-h2" id="icons">Icon colours</h2>
      <p className="doc-p">
        Every palette also sets the four colour roles of <Link to="/docs/icons">Goozz Icons</Link>, the soft tint under each icon's
        line: <code className="doc-inline">--gz-icon-primary</code> (the main body), <code className="doc-inline">--gz-icon-secondary</code>{" "}
        (the second part), <code className="doc-inline">--gz-icon-accent</code> (small highlights) and{" "}
        <code className="doc-inline">--gz-icon-soft</code> (calm backgrounds). Set them on any element to recolour the icons inside it, or
        give one icon its own colours with the <code className="doc-inline">colors</code> prop. <code className="doc-inline">--gz-icon-tint: 0</code>{" "}
        turns the tint off for a plain line.
      </p>
      <div className="doc-table-wrap">
        <table className="doc-table">
          <thead><tr><th>Palette</th><th>Icons</th>{ICON_ROLES.map((r) => <th key={r}>{r.replace("icon-", "")}</th>)}</tr></thead>
          <tbody>
            {Object.entries(palettes).map(([key, p]) => (
              <tr key={key}>
                <td>{p.label}</td>
                <td data-palette={key} style={{ background: "var(--gz-surface)", color: "var(--gz-text)" }}><span className="flex gap-2"><House size={24} /><Mail size={24} /><Coin size={24} /><Sprout size={24} /></span></td>
                {ICON_ROLES.map((r) => <td key={r}><span className="doc-swatch"><i style={{ background: p.colors[r] }} /><span>{p.colors[r]}</span></span></td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <CodeBlock className="mt-3" code={`/* recolour the icons of one section */
.shop { --gz-icon-primary: #f6c9a8; --gz-icon-soft: #cfe6f2; }

/* or one icon */
<Coin colors={{ secondary: "#f2c14e" }} />`} />

      <h2 className="doc-h2">Make your own</h2>
      <p className="doc-p">
        Add a block to <code className="doc-inline">tokens.json</code> under <code className="doc-inline">palettes</code> and run{" "}
        <code className="doc-inline">pnpm tokens</code>, or write the variables by hand. Every role must be set; walls are the face
        colour about one step darker. <code className="doc-inline">pnpm contrast</code> checks every text pair against WCAG AA (4.5:1).
      </p>
      <CodeBlock title="my-palette.css" code={`[data-palette="tea"] {\n  color-scheme: light;\n${Object.keys(palettes.village.colors).map((k) => `  --gz-${k}: ${palettes.village.colors[k]};`).join("\n")}\n}`} maxHeight={360} />
      <BrandCta />
    </article>
  );
}
