import tokens from "@/tokens/tokens.json";
import { Link } from "../site/router";

type Entry = { value: string; note?: string };

export function Tokens() {
  return (
    <article>
      <h1 className="doc-h1">Tokens</h1>
      <p className="doc-lead">
        One JSON file, <code className="doc-inline">tokens.json</code>, is the source. A script writes the CSS variables;
        the same file can feed other platforms. Colour roles are listed on <Link to="/docs/palettes">Palettes</Link>.
      </p>
      {Object.entries(tokens.base).map(([group, entries]) => (
        <section key={group}>
          <h2 className="doc-h2" id={`t-${group}`}>{group[0].toUpperCase() + group.slice(1)}</h2>
          <div className="doc-table-wrap">
            <table className="doc-table">
              <thead><tr><th>Variable</th><th>Value</th><th>Note</th></tr></thead>
              <tbody>
                {Object.entries(entries as Record<string, Entry>).map(([k, v]) => (
                  <tr key={k}><td><code>--gz-{group}-{k}</code></td><td><code>{v.value}</code></td><td>{v.note ?? ""}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </article>
  );
}
