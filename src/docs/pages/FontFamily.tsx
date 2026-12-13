import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SITE } from "../content";
import { coverageCodePoints, fontFaceCss, fontLicensePath, fontWeightPath, fontZipPath, fontFamily, familyCharacterCount, type FontFamily as Family } from "../fonts";
import { CodeBlock } from "../site/CodeBlock";
import { Link, withBase } from "../site/router";

const nf = (n: number) => n.toLocaleString("en-US");
const isSpace = (cp: number) => /[\s​]/u.test(String.fromCodePoint(cp));
const hex = (cp: number) => `U+${cp.toString(16).toUpperCase().padStart(4, "0")}`;
const isMark = (cp: number) => cp >= 0x300 && cp <= 0x36f;

function Tester({ family }: { family: Family }) {
  const [text, setText] = useState(family.samples.vietnamese);
  const [size, setSize] = useState(56);
  const [weight, setWeight] = useState("400");
  const w = family.weights.find((x) => String(x.weight) === weight);
  return (
    <div className="fonts-tester">
      <div className="fonts-tester__controls">
        <div className="fonts-tester__field">
          <Label htmlFor="fonts-tester-text">Your text</Label>
          <Textarea id="fonts-tester-text" rows={2} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => setText(family.samples.vietnamese)}>Vietnamese</Button>
            <Button size="sm" variant="outline" onClick={() => setText(family.samples.latin)}>Latin</Button>
            <Button size="sm" variant="outline" onClick={() => setText("0123456789 ₫ € & @ # % ? !")}>Figures</Button>
          </div>
        </div>
        <div className="fonts-tester__field">
          <Label id="fonts-tester-size-label" htmlFor="fonts-tester-size">Size: {size} px</Label>
          <Slider id="fonts-tester-size" value={[size]} onValueChange={(v) => setSize(v[0])} min={12} max={160} step={1} aria-labelledby="fonts-tester-size-label" />
        </div>
        <div className="fonts-tester__field">
          <Label id="fonts-tester-weight-label">Weight: {w?.name} {weight}</Label>
          <ToggleGroup type="single" value={weight} onValueChange={(v) => v && setWeight(v)} aria-labelledby="fonts-tester-weight-label" className="fonts-tester__weights">
            {family.weights.map((x) => (
              <ToggleGroupItem key={x.weight} value={String(x.weight)} aria-label={`${x.name}, ${x.weight}`}>{x.weight}</ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </div>
      <div className="fonts-tester__out" style={{ fontFamily: `"${family.name}", sans-serif`, fontWeight: Number(weight), fontSize: size }} lang="vi" aria-label="Preview">
        {text || " "}
      </div>
    </div>
  );
}

function Glyphs({ family }: { family: Family }) {
  return (
    <>
      {family.coverage.map((c) => {
        const all = coverageCodePoints(c);
        const shown = all.filter((cp) => !isSpace(cp));
        const spaces = all.length - shown.length;
        return (
          <section key={c.id} aria-labelledby={`glyphs-${c.id}`}>
            <h3 className="doc-h3 fonts-h3" id={`glyphs-${c.id}`}>{c.label} <span className="fonts-count">{all.length}</span></h3>
            <ul className="fonts-glyphs" style={{ fontFamily: `"${family.name}", sans-serif` }}>
              {shown.map((cp) => (
                <li key={cp} title={hex(cp)}>{isMark(cp) ? ` ${String.fromCodePoint(cp)}` : String.fromCodePoint(cp)}</li>
              ))}
            </ul>
            {spaces > 0 && <p className="fonts-note">{spaces} space {spaces === 1 ? "character is" : "characters are"} not drawn here.</p>}
          </section>
        );
      })}
    </>
  );
}

export function FontFamilyPage({ slug }: { slug: string }) {
  const family = fontFamily(slug);
  if (!family) return <h1 className="doc-h1">Font not found</h1>;
  const cdn = `${SITE.url}/fonts/${family.slug}`;
  const regular = family.weights.find((w) => w.weight === 400)!;
  const bold = family.weights.find((w) => w.weight === 700)!;
  const css = `${fontFaceCss(family, cdn, [regular, bold])}\n\nbody {\n  font-family: "${family.name}", system-ui, sans-serif;\n}`;
  const stack = `font-family: "${family.name}", system-ui, sans-serif;`;
  const inKit = `npm install ${family.inKit.package}\n\n/* once, in your root entry file */\nimport "${family.inKit.stylesheet}";\n\n/* then */\n${stack}`;
  const first = family.weights[0], last = family.weights[family.weights.length - 1];
  return (
    <article>
      <h1 className="doc-h1">{family.name}</h1>
      <p className="doc-lead">
        {family.summary} {family.weights.length} weights from {first.name} {first.weight} to {last.name} {last.weight}, {nf(familyCharacterCount(family))} characters
        including full Vietnamese, free under the SIL Open Font License 1.1.
      </p>
      <div className="fonts-facts">
        <Badge variant="primary">{family.kind}</Badge>
        <Badge>{family.weights.length} weights</Badge>
        <Badge>{nf(familyCharacterCount(family))} characters</Badge>
        <Badge variant="success">OFL 1.1</Badge>
      </div>
      <div className="fonts-actions">
        <Button asChild variant="reward"><a href={withBase(fontZipPath(family))} download>Download the family (.zip)</a></Button>
        <Button asChild variant="outline"><Link to="/docs/fonts">All fonts</Link></Button>
      </div>
      <p className="fonts-note">The zip has every weight as TTF and WOFF2, and the licence ({family.weights.length * 2 + 1} files).</p>

      <h2 className="doc-h2" id="tester">Try it</h2>
      <Tester family={family} />

      <h2 className="doc-h2" id="weights">Weights</h2>
      <div className="fonts-waterfall" style={{ fontFamily: `"${family.name}", sans-serif` }}>
        {family.weights.map((w) => (
          <div key={w.weight} className="fonts-waterfall__row">
            <span className="fonts-waterfall__label">{w.name} · {w.weight}</span>
            <span className="fonts-waterfall__text" style={{ fontWeight: w.weight }} lang="vi">{family.samples.vietnamese}</span>
          </div>
        ))}
      </div>

      <h2 className="doc-h2" id="samples">Vietnamese and Latin</h2>
      <div className="fonts-samples">
        <div className="fonts-sample" style={{ fontFamily: `"${family.name}", sans-serif` }} lang="vi">
          <span className="fonts-sample__tag">Vietnamese</span>
          <p style={{ fontSize: 40, fontWeight: 700 }}>{family.samples.vietnamese}</p>
          <p style={{ fontSize: 20 }}>{family.samples.vietnameseLong}</p>
        </div>
        <div className="fonts-sample" style={{ fontFamily: `"${family.name}", sans-serif` }} lang="en">
          <span className="fonts-sample__tag">Latin</span>
          <p style={{ fontSize: 40, fontWeight: 700 }}>{family.samples.latin}</p>
          <p style={{ fontSize: 20 }}>{family.samples.latinLong}</p>
        </div>
      </div>

      <h2 className="doc-h2" id="characters">Character set</h2>
      <p className="doc-p">
        {nf(familyCharacterCount(family))} characters: Basic Latin, Latin-1, Latin Extended-A and full Vietnamese, plus the marks, punctuation and symbols below.
        Hover a character for its code point.
      </p>
      <Glyphs family={family} />

      <h2 className="doc-h2" id="use">Use it</h2>
      <h3 className="doc-h3 fonts-h3" id="use-kit">In Goozz UI</h3>
      <p className="doc-p">
        {family.name} is already included when you install <code className="doc-inline">{family.inKit.package}</code>: it is the font the kit is set in. Import the stylesheet once and every weight is available.
      </p>
      <CodeBlock title="main.tsx" code={inKit} />
      <h3 className="doc-h3 fonts-h3" id="use-css">From the site, in any project</h3>
      <p className="doc-p">
        Load the WOFF2 files from this site. Add a rule for each weight you use; the file names are <code className="doc-inline">{family.weights[0].file}.woff2</code> to <code className="doc-inline">{last.file}.woff2</code>.
      </p>
      <CodeBlock title="fonts.css" code={css} />
      <p className="doc-p">
        To serve them yourself, download the zip and copy the WOFF2 files next to your CSS; the same rules work with your own path in place of <code className="doc-inline">{cdn}</code>.
      </p>

      <h2 className="doc-h2" id="downloads">Downloads</h2>
      <div className="doc-table-wrap">
        <table className="doc-table">
          <thead><tr><th>Weight</th><th>Name</th><th>TTF</th><th>WOFF2</th></tr></thead>
          <tbody>
            {family.weights.map((w) => (
              <tr key={w.weight}>
                <td>{w.weight}</td>
                <td style={{ fontWeight: w.weight }}>{w.name}</td>
                <td><a href={withBase(fontWeightPath(family, w, "ttf"))} download>{w.file}.ttf</a></td>
                <td><a href={withBase(fontWeightPath(family, w, "woff2"))} download>{w.file}.woff2</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="doc-p mt-4"><Button asChild variant="reward"><a href={withBase(fontZipPath(family))} download>Download everything (.zip)</a></Button></p>

      <h2 className="doc-h2" id="license">Licence</h2>
      <p className="doc-p">
        {family.name} is designed by {family.designer} and licensed under the {family.license.name}, Version {family.license.version}. The Reserved Font Name is “{family.license.reservedName}”.
      </p>
      <ul className="doc-p list-disc pl-5">
        <li>You may use it in any project, personal or commercial, in print, on the web and in apps.</li>
        <li>You may embed it, copy it and pass it on, with the licence file.</li>
        <li>You may modify it, but a modified version must not use the Reserved Font Name “{family.license.reservedName}”.</li>
        <li>The font may not be sold on its own.</li>
      </ul>
      <p className="doc-p">
        This is a short summary; the licence text is what applies: <a href={withBase(fontLicensePath(family))}>{family.license.file}</a>.
      </p>
    </article>
  );
}
