import { useEffect, useState } from "react";
import { type ComponentDoc, example, loadUiSource, REGISTRY_NAMESPACE, sourceFilePath } from "../content";
import { CodeBlock } from "../site/CodeBlock";
import { CopyMarkdown } from "../site/CopyMarkdown";
import { Preview, renderInline } from "../site/Preview";
import { PropsTable } from "../site/PropsTable";
import { Link } from "../site/router";

export function ComponentPage({ doc }: { doc: ComponentDoc }) {
  const [first, ...rest] = doc.examples.map((e) => example(e.id, e.title, e.description));
  const [install, setInstall] = useState<"cli" | "manual">("cli");
  const [sources, setSources] = useState<Record<string, string>>({});
  useEffect(() => {
    if (install !== "manual") return;
    for (const f of [doc.file, ...(doc.extraFiles ?? [])]) {
      if (!(f in sources)) loadUiSource(f).then((src) => setSources((s) => ({ ...s, [f]: src })));
    }
  }, [install, doc, sources]);
  const deps = doc.dependencies.length ? `npm install ${doc.dependencies.join(" ")}` : "";
  const isSpatial = doc.slug.startsWith("spatial-");
  const mainTarget = sourceFilePath(doc.file);
  return (
    <article>
      <h1 className="doc-h1">{doc.title}</h1>
      <p className="doc-lead">{doc.description}</p>
      <CopyMarkdown path={`/docs/components/${doc.slug}`} />
      <Preview ex={first} stageClassName={isSpatial ? "doc-stage--flush" : undefined} />

      <h2 className="doc-h2" id="installation">Installation</h2>
      <div className="doc-seg mb-3" role="tablist" aria-label="Install method">
        <button type="button" role="tab" aria-selected={install === "cli"} className="doc-seg__btn" onClick={() => setInstall("cli")}>CLI</button>
        <button type="button" role="tab" aria-selected={install === "manual"} className="doc-seg__btn" onClick={() => setInstall("manual")}>Manual</button>
      </div>
      {install === "cli" ? (
        <>
          <CodeBlock code={`npx shadcn@latest add ${REGISTRY_NAMESPACE}/${doc.file}`} />
          {isSpatial && (
            <p className="doc-p mt-3">
              Or import from the npm subpath <code className="doc-inline">@0xtrou/goozz-ui/spatial</code> alongside{" "}
              <code className="doc-inline">three</code>, <code className="doc-inline">@react-three/fiber</code> and{" "}
              <code className="doc-inline">@react-three/xr</code> — see <Link to="/docs/installation#spatial">Installation</Link>.
            </p>
          )}
        </>
      ) : (
        <ol className="grid gap-3">
          {deps && <li>Install the dependencies:<CodeBlock className="mt-2" code={deps} /></li>}
          <li>Make sure <code className="doc-inline">goozz.css</code> is imported (see <Link to="/docs/installation">Installation</Link>).</li>
          <li>
            Copy this into <code className="doc-inline">{mainTarget}</code>:
            <CodeBlock className="mt-2" code={sources[doc.file] ?? "// Loading…"} title={mainTarget} maxHeight={420} />
          </li>
          {doc.extraFiles?.map((f) => {
            const target = sourceFilePath(f);
            return (
              <li key={f}>
                And <code className="doc-inline">{target}</code>:
                <CodeBlock className="mt-2" code={sources[f] ?? "// Loading…"} title={target} maxHeight={320} />
              </li>
            );
          })}
        </ol>
      )}

      <h2 className="doc-h2" id="usage">Usage</h2>
      <CodeBlock code={doc.usage} />
      {doc.notes?.map((n) => <p key={n} className="doc-note mt-3">{renderInline(n)}</p>)}

      {rest.length > 0 && <h2 className="doc-h2" id="examples">Examples</h2>}
      {rest.map((ex) => <Preview key={ex.id} ex={ex} />)}

      {doc.props && (
        <>
          <h2 className="doc-h2" id="api">API</h2>
          <p className="doc-p">
            {isSpatial
              ? "Colors read live from the active Goozz palette tokens (--gz-*), and motion stops automatically under prefers-reduced-motion."
              : "Everything else is passed through to the underlying element or Radix primitive."}
          </p>
          <PropsTable props={doc.props} />
        </>
      )}
    </article>
  );
}
