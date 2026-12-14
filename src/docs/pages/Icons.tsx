import { Fragment, type CSSProperties } from "react";
import * as Icons from "../../../packages/goozz-ui-icons/src/react";
import { CodeBlock } from "../site/CodeBlock";

const { TINT_DEFAULT_SENTENCE } = Icons;

/** The twelve sample icons of the preview, in gallery order. */
const SAMPLES: [string, Icons.GoozzIcon][] = [
  ["x", Icons.X], ["check", Icons.Check], ["chevron-down", Icons.ChevronDown], ["search", Icons.Search],
  ["house", Icons.House], ["heart", Icons.Heart], ["bell", Icons.Bell], ["mail", Icons.Mail],
  ["sun", Icons.Sun], ["cloud", Icons.Cloud], ["coin", Icons.Coin], ["chest", Icons.Chest],
];

const roles: [string, string, string][] = [
  ["primary", "--gz-icon-primary", "The main body: the house wall, the envelope, a handle."],
  ["secondary", "--gz-icon-secondary", "The second part: the door, the bell, the sun, the coin."],
  ["accent", "--gz-icon-accent", "Small highlights: hearts and seals."],
  ["soft", "--gz-icon-soft", "Calm backgrounds: the lens, the cloud, water and leaves."],
];

/** Text with `code` spans, as the sentence is written once for Markdown and JSDoc alike. */
function Ticked({ text }: { text: string }) {
  return <>{text.split("`").map((part, i) => (i % 2 ? <code key={i} className="doc-inline">{part}</code> : <Fragment key={i}>{part}</Fragment>))}</>;
}

function Row({ label, style, tint = true }: { label: string; style?: CSSProperties; tint?: boolean }) {
  return (
    <div className="mt-4" style={style}>
      <p className="doc-p" style={{ marginBottom: 8 }}>{label}</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, color: "var(--gz-text)" }}>
        {SAMPLES.map(([name, Icon]) => <Icon key={name} size={32} tint={tint} title={name} />)}
      </div>
    </div>
  );
}

export function IconsPage() {
  return (
    <article>
      <h1 className="doc-h1">Icons (preview)</h1>
      <p className="doc-lead">
        Goozz Icons (<code className="doc-inline">@goozz-ui/icons</code>) are original line icons drawn on Lucide's grid: 24 × 24,
        stroke 2, round caps and joins, <code className="doc-inline">currentColor</code>, and the names and props of lucide-react, so
        they swap in for it. Under the line sits a soft tint layer whose colours you set. This is a preview of twelve
        sample icons: the package is not on npm yet.
      </p>
      <p className="doc-note mt-4"><Ticked text={TINT_DEFAULT_SENTENCE} /></p>

      <h2 className="doc-h2">The samples</h2>
      <Row label="Tint on (the default), natural colours" />
      <Row label="Colour roles set on an ancestor" style={{ "--gz-icon-primary": "#F0B48C", "--gz-icon-secondary": "#E9C77E", "--gz-icon-accent": "#E58F7A", "--gz-icon-soft": "#BFE3EE" } as CSSProperties} />
      <Row label="tint={false}: a plain line icon" tint={false} />

      <h2 className="doc-h2">Install and usage</h2>
      <p className="doc-p">
        Not published yet. Once it is, install <code className="doc-inline">@goozz-ui/icons</code> and import icons by their Lucide
        names. <code className="doc-inline">XIcon</code>, <code className="doc-inline">CheckIcon</code> and Lucide's aliases (
        <code className="doc-inline">Home</code> for <code className="doc-inline">House</code>) work too, so a shadcn/ui component
        changes only its import line.
      </p>
      <CodeBlock title="app.tsx" code={`import { House, Search, XIcon } from "@goozz-ui/icons";\n\n<House />                                        // tint on, natural colours\n<House colors={{ primary: "#F0B48C" }} />        // one icon\n<House tint={false} />                           // line only\n<Search size={16} strokeWidth={2.5} title="Search" />`} />
      <CodeBlock title="styles.css" code={`/* every icon inside */\n.my-app { --gz-icon-primary: #F0B48C; --gz-icon-soft: #BFE3EE; }\n/* plain line icons in one region */\n.toolbar { --gz-icon-tint: 0; }`} />

      <h2 className="doc-h2">Colour roles</h2>
      <p className="doc-p">
        Every tint path belongs to one of four roles. A role's colour comes from the <code className="doc-inline">colors</code> prop
        first, then the role's CSS variable on any ancestor, then the icon's own natural colour.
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
