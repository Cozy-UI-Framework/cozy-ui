import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SITE } from "../content";
import { coverageCodePoints, faceStyles, familyFaces, italicOf, fullFamilyName, pageStack, familyFiles, fontFaceCss, fontLicensePath, fontWeightPath, fontZipPath, fontFamily, familyCharacterCount, type FontFamily as Family } from "../fonts";
import { CodeBlock } from "../site/CodeBlock";
import { Link, withBase } from "../site/router";

const nf = (n: number) => n.toLocaleString("en-US");
const isControl = (cp: number) => cp < 0x20;
const isSpace = (cp: number) => /[\s​]/u.test(String.fromCodePoint(cp));
const hex = (cp: number) => `U+${cp.toString(16).toUpperCase().padStart(4, "0")}`;
const isMark = (cp: number) => cp >= 0x300 && cp <= 0x36f;

function Tester({ family }: { family: Family }) {
  const [text, setText] = useState(family.samples.vietnamese);
  const [size, setSize] = useState(56);
  const [weight, setWeight] = useState("400");
  const [italic, setItalic] = useState(false);
  const faces = familyFaces(family);
  const [faceId, setFaceId] = useState(faces[0].id);
  const face = faces.find((x) => x.id === faceId) ?? faces[0];
  const w = face.weights.find((x) => String(x.weight) === weight);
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
        {faces.length > 1 && (
          <div className="fonts-tester__field">
            <Label id="fonts-tester-face-label">Optical size: {face.name}</Label>
            <ToggleGroup type="single" value={face.id} onValueChange={(v) => v && setFaceId(v)} aria-labelledby="fonts-tester-face-label" className="fonts-tester__weights">
              {faces.map((x) => <ToggleGroupItem key={x.id} value={x.id} aria-label={x.family}>{x.name}</ToggleGroupItem>)}
            </ToggleGroup>
          </div>
        )}
        {family.italic && (
          <div className="fonts-tester__field">
            <Label id="fonts-tester-style-label">Style: {italic ? "Italic" : "Upright"}</Label>
            <ToggleGroup type="single" value={italic ? "italic" : "upright"} onValueChange={(v) => v && setItalic(v === "italic")} aria-labelledby="fonts-tester-style-label" className="fonts-tester__weights">
              <ToggleGroupItem value="upright" aria-label="Upright">Upright</ToggleGroupItem>
              <ToggleGroupItem value="italic" aria-label="Italic">Italic</ToggleGroupItem>
            </ToggleGroup>
          </div>
        )}
        <div className="fonts-tester__field">
          <Label id="fonts-tester-weight-label">Weight: {italic ? (w?.name === "Regular" ? "Italic" : `${w?.name} Italic`) : w?.name} {weight}</Label>
          <ToggleGroup type="single" value={weight} onValueChange={(v) => v && setWeight(v)} aria-labelledby="fonts-tester-weight-label" className="fonts-tester__weights">
            {face.weights.map((x) => (
              <ToggleGroupItem key={x.weight} value={String(x.weight)} aria-label={`${x.name}, ${x.weight}`}>{x.weight}</ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </div>
      <div className="fonts-tester__out" style={{ fontFamily: pageStack(family, face), fontWeight: Number(weight), fontStyle: italic ? "italic" : "normal", fontSize: size }} lang="vi" aria-label="Preview">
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
        if (c.draw === false) {
          return (
            <section key={c.id} aria-labelledby={`glyphs-${c.id}`}>
              <h3 className="doc-h3 fonts-h3" id={`glyphs-${c.id}`}>{c.label} <span className="fonts-count">{all.length}</span></h3>
              <p className="fonts-note">These {all.length} characters are not drawn here.</p>
            </section>
          );
        }
        const shown = all.filter((cp) => !isSpace(cp) && !isControl(cp));
        const controls = all.filter(isControl).length;
        const spaces = all.length - shown.length - controls;
        return (
          <section key={c.id} aria-labelledby={`glyphs-${c.id}`}>
            <h3 className="doc-h3 fonts-h3" id={`glyphs-${c.id}`}>{c.label} <span className="fonts-count">{all.length}</span></h3>
            <ul className="fonts-glyphs" style={{ fontFamily: pageStack(family, familyFaces(family)[0]) }}>
              {shown.map((cp) => (
                <li key={cp} title={hex(cp)}>{isMark(cp) ? ` ${String.fromCodePoint(cp)}` : String.fromCodePoint(cp)}</li>
              ))}
            </ul>
            {spaces > 0 && <p className="fonts-note">{spaces} space {spaces === 1 ? "character is" : "characters are"} not drawn here.</p>}
            {controls > 0 && <p className="fonts-note">{controls} control {controls === 1 ? "character is" : "characters are"} not drawn here.</p>}
          </section>
        );
      })}
    </>
  );
}

export function FontFamilyPage({ slug }: { slug: string }) {
  const family = fontFamily(slug);
  const [waterfallItalic, setWaterfallItalic] = useState(false);
  if (!family) return <h1 className="doc-h1">Font not found</h1>;
  const faces = familyFaces(family);
  const files = familyFiles(family);
  const many = faces.length > 1;
  const cdn = `${SITE.url}/fonts/${family.slug}`;
  const regular = family.weights.find((w) => w.weight === 400)!;
  const bold = family.weights.find((w) => w.weight === 700)!;
  const display = many ? faces[1] : null;
  const displayBold = display?.weights.find((w) => w.weight === 700);
  const css = `${fontFaceCss(family, cdn, [regular, bold, ...(family.italic ? [italicOf(regular), italicOf(bold)] : [])])}${display && displayBold ? `\n\n${fontFaceCss(family, cdn, [displayBold, ...(family.italic ? [italicOf(displayBold)] : [])], display.family)}` : ""}\n\nbody {\n  font-family: "${faces[0].family}", system-ui, sans-serif;\n}${display ? `\n\nh1, h2 {\n  font-family: "${display.family}", "${faces[0].family}", system-ui, sans-serif;\n}` : ""}`;
  const stack = `font-family: "${faces[0].family}", system-ui, sans-serif;`;
  const inKit = `npm install ${family.inKit.package}\n\n/* once, in your root entry file */\nimport "${family.inKit.stylesheet}";\n\n/* then */\n${stack}`;
  const first = family.weights[0], last = family.weights[family.weights.length - 1];
  const reserved = family.license.reservedName;
  // The site's own stylesheet loads the kit's files (cut down for some families); the full download files are named
  // after them (pageStack) and load only for a character the kit's files lack, so the page shows the whole font.
  const fullFaces = family.inKit.subsetOf
    ? faces.flatMap((face) => faceStyles(family, face).map((w) => `@font-face{font-family:"${fullFamilyName(face)}";src:url("${withBase(fontWeightPath(family, w, "woff2"))}") format("woff2");font-weight:${w.weight};font-style:${w.italic ? "italic" : "normal"};font-display:swap}`)).join("\n")
    : "";
  return (
    <article>
      {fullFaces && <style>{fullFaces}</style>}
      <h1 className="doc-h1">{family.name}</h1>
      <p className="doc-lead">
        {family.summary} {many ? `${faces.length === 2 ? "Two" : faces.length} optical sizes (${faces.map((x) => x.name).join(" and ")}), each in ` : ""}{family.weights.length} weights from {first.name} {first.weight} to {last.name} {last.weight}{family.italic ? ", each with a true italic" : ""}, {nf(familyCharacterCount(family))} characters
        including full Vietnamese, free under the SIL Open Font License 1.1.
      </p>
      {family.credit && <p className="doc-p fonts-credit">{family.credit}.</p>}
      <div className="fonts-facts">
        <Badge variant="primary">{family.kind}</Badge>
        {many && <Badge>{faces.length} optical sizes</Badge>}
        <Badge>{family.weights.length} weights</Badge>
        {family.italic && <Badge>{family.weights.length} italics</Badge>}
        <Badge>{nf(familyCharacterCount(family))} characters</Badge>
        <Badge variant="success">OFL 1.1</Badge>
      </div>
      <div className="fonts-actions">
        <Button asChild variant="reward"><a href={withBase(fontZipPath(family))} download>Download the family (.zip)</a></Button>
        <Button asChild variant="outline"><Link to="/docs/fonts">All fonts</Link></Button>
      </div>
      <p className="fonts-note">The zip has every {many ? "weight of both optical sizes" : "weight"}{family.italic ? ", upright and italic," : ""} as TTF and WOFF2, and the licence ({files.length * 2 + 1} files).</p>

      <h2 className="doc-h2" id="tester">Try it</h2>
      <Tester family={family} />

      <h2 className="doc-h2" id="weights">Weights</h2>
      {family.italic && (
        <div className="fonts-tester__field">
          <Label id="fonts-waterfall-style-label">Style: {waterfallItalic ? "Italic" : "Upright"}</Label>
          <ToggleGroup type="single" value={waterfallItalic ? "italic" : "upright"} onValueChange={(v) => v && setWaterfallItalic(v === "italic")} aria-labelledby="fonts-waterfall-style-label" className="fonts-tester__weights">
            <ToggleGroupItem value="upright" aria-label="Upright weights">Upright</ToggleGroupItem>
            <ToggleGroupItem value="italic" aria-label="Italic weights">Italic</ToggleGroupItem>
          </ToggleGroup>
        </div>
      )}
      {faces.map((face) => (
        <div key={face.id}>
          {many && <h3 className="doc-h3 fonts-h3" id={`weights-${face.id}`}>{face.family} <span className="fonts-count">{face.use}</span></h3>}
          <div className="fonts-waterfall" style={{ fontFamily: pageStack(family, face) }}>
            {face.weights.map((w) => (
              <div key={w.weight} className="fonts-waterfall__row">
                <span className="fonts-waterfall__label">{waterfallItalic ? italicOf(w).name : w.name} · {w.weight}</span>
                <span className="fonts-waterfall__text" style={{ fontWeight: w.weight, fontStyle: waterfallItalic ? "italic" : "normal" }} lang="vi">{family.samples.vietnamese}</span>
              </div>
            ))}
          </div>
        </div>
      ))}

      <h2 className="doc-h2" id="samples">Vietnamese and Latin</h2>
      <div className="fonts-samples">
        <div className="fonts-sample" lang="vi">
          <span className="fonts-sample__tag">Vietnamese</span>
          <p style={{ fontFamily: pageStack(family, display ?? faces[0]), fontSize: 40, fontWeight: 700 }}>{family.samples.vietnamese}</p>
          <p style={{ fontFamily: pageStack(family, faces[0]), fontSize: 20 }}>{family.samples.vietnameseLong}</p>
        </div>
        <div className="fonts-sample" lang="en">
          <span className="fonts-sample__tag">Latin</span>
          <p style={{ fontFamily: pageStack(family, display ?? faces[0]), fontSize: 40, fontWeight: 700 }}>{family.samples.latin}</p>
          <p style={{ fontFamily: pageStack(family, faces[0]), fontSize: 20 }}>{family.samples.latinLong}</p>
        </div>
      </div>

      <h2 className="doc-h2" id="characters">Character set</h2>
      <p className="doc-p">
        {nf(familyCharacterCount(family))} characters in {family.coverage.length} groups, listed below{many ? ", the same in every optical size and weight" : ""}.
        Hover a character for its code point.
      </p>
      <Glyphs family={family} />

      <h2 className="doc-h2" id="use">Use it</h2>
      <h3 className="doc-h3 fonts-h3" id="use-kit">In Goozz UI</h3>
      <p className="doc-p">
        {family.name} is already included when you install <code className="doc-inline">{family.inKit.package}</code>. Import the stylesheet once and every weight is available. {family.inKit.note}
      </p>
      <CodeBlock title="main.tsx" code={inKit} />
      <h3 className="doc-h3 fonts-h3" id="use-css">From the site, in any project</h3>
      <p className="doc-p">
        Load the WOFF2 files from this site. Add a rule for each weight you use; the file names are <code className="doc-inline">{family.weights[0].file}.woff2</code> to <code className="doc-inline">{family.weights[family.weights.length - 1].file}.woff2</code>{family.italic ? <>, and <code className="doc-inline">{italicOf(family.weights[0]).file}.woff2</code> to <code className="doc-inline">{italicOf(family.weights[family.weights.length - 1]).file}.woff2</code> for the italics (set <code className="doc-inline">font-style: italic</code>)</> : null}.
      </p>
      <CodeBlock title="fonts.css" code={css} />
      <p className="doc-p">
        To serve them yourself, download the zip and copy the WOFF2 files next to your CSS; the same rules work with your own path in place of <code className="doc-inline">{cdn}</code>.
      </p>

      <h2 className="doc-h2" id="downloads">Downloads</h2>
      <div className="doc-table-wrap">
        <table className="doc-table">
          <thead><tr>{many && <th>Size</th>}<th>Weight</th><th>Name</th><th>TTF</th><th>WOFF2</th></tr></thead>
          <tbody>
            {faces.flatMap((face) => faceStyles(family, face).map((w) => (
              <tr key={w.file}>
                {many && <td>{face.name}</td>}
                <td>{w.weight}</td>
                <td style={{ fontFamily: pageStack(family, face), fontWeight: w.weight, fontStyle: w.italic ? "italic" : "normal" }}>{w.name}</td>
                <td><a href={withBase(fontWeightPath(family, w, "ttf"))} download>{w.file}.ttf</a></td>
                <td><a href={withBase(fontWeightPath(family, w, "woff2"))} download>{w.file}.woff2</a></td>
              </tr>
            )))}
          </tbody>
        </table>
      </div>
      <p className="doc-p mt-4"><Button asChild variant="reward"><a href={withBase(fontZipPath(family))} download>Download everything (.zip)</a></Button></p>

      <h2 className="doc-h2" id="license">Licence</h2>
      <p className="doc-p">
        {family.name} is designed by {family.designer} and licensed under the {family.license.name}, Version {family.license.version}.{" "}
        {reserved ? <>The Reserved Font Name is “{reserved}”.</> : <>The licence declares no Reserved Font Name.</>}
        {family.credit && <> {family.credit}.</>}
      </p>
      <ul className="doc-p list-disc pl-5">
        <li>You may use it in any project, personal or commercial, in print, on the web and in apps.</li>
        <li>You may embed it, copy it and pass it on, with the licence file.</li>
        <li>{reserved ? <>You may modify it, but a modified version, including a subset someone else makes, must use another name: the Reserved Font Name “{reserved}” is not theirs to use.</> : <>You may modify it; a modified version stays under the same licence and keeps its copyright notices.</>}</li>
        <li>The font may not be sold on its own.</li>
      </ul>
      <p className="doc-p">
        This is a short summary; the licence text is what applies: <a href={withBase(fontLicensePath(family))}>{family.license.file}</a>.
      </p>
    </article>
  );
}
