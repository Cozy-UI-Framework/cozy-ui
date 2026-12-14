import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FONT_FAMILIES, familyCharacterCount, familyFaces, fontZipPath } from "../fonts";
import { Link, withBase } from "../site/router";

export function Fonts() {
  return (
    <article>
      <h1 className="doc-h1">Fonts</h1>
      <p className="doc-lead">
        The Goozz font kit: typefaces drawn for Goozz UI, free to download and use. Each family has its own page with a type tester, every weight,
        the character set, copy-paste CSS and the licence.
      </p>
      <h2 className="doc-h2" id="families">Families</h2>
      <div className="fonts-index">
        {FONT_FAMILIES.map((f) => {
          const faces = familyFaces(f);
          const text = `"${faces[0].family}", sans-serif`, display = `"${faces[faces.length - 1].family}", sans-serif`;
          return (
          <section key={f.slug} className="fonts-card" aria-labelledby={`font-${f.slug}`}>
            <div className="fonts-card__specimen" style={{ fontFamily: display }} aria-hidden lang="vi">
              <span style={{ fontWeight: 300 }}>Aa</span><span style={{ fontWeight: 500 }}>Aa</span><span style={{ fontWeight: 700 }}>Aa</span><span style={{ fontWeight: 900 }}>Aa</span>
            </div>
            <h3 className="fonts-card__name" id={`font-${f.slug}`} style={{ fontFamily: display }}>{f.name}</h3>
            <p className="fonts-card__line" style={{ fontFamily: text }} lang="vi">{f.samples.vietnamese}</p>
            <p className="fonts-card__summary">{f.summary}</p>
            <div className="fonts-facts">
              <Badge variant="primary">{f.kind}</Badge>
              {faces.length > 1 && <Badge>{faces.length} optical sizes</Badge>}
              <Badge>{f.weights.length} weights</Badge>
              {f.italic && <Badge>with italics</Badge>}
              <Badge>{familyCharacterCount(f)} characters</Badge>
              <Badge variant="success">OFL 1.1</Badge>
            </div>
            <div className="fonts-actions">
              <Button asChild><Link to={`/docs/fonts/${f.slug}`}>Open {f.name}</Link></Button>
              <Button asChild variant="outline"><a href={withBase(fontZipPath(f))} download>Download .zip</a></Button>
            </div>
          </section>
          );
        })}
      </div>
      <h2 className="doc-h2" id="licence">Licence</h2>
      <p className="doc-p">
        Every family in the kit is released under the SIL Open Font License 1.1 unless its page says otherwise. The licence file is in each download and on each family page.
        Goozz Sans and Goozz Paper each declare a Reserved Font Name: a modified version, including a subset someone else makes, must use another name.
        Families are listed here as they are added.
      </p>
    </article>
  );
}
