import { BrandCta } from "../site/BrandCta";
import tokens from "@/tokens/tokens.json";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { CodeBlock } from "../site/CodeBlock";

type Pal = { label: string; description: string; scheme: string; colors: Record<string, string> };
const palettes = tokens.palettes as Record<string, Pal>;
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
