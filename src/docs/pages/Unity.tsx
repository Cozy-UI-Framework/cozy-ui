import { CodeBlock } from "../site/CodeBlock";

const rows = [
  ["CSS variables (--gz-*)", "USS variables, same names. Generate a tokens.uss from tokens.json."],
  [".gz-button, .gz-button--primary", "Same USS class names on VisualElements."],
  [":hover :active :focus :disabled", "USS pseudo-classes of the same name; :checked for Toggle."],
  ["[data-state] from Radix", "Add or remove a class from C# (e.g. .is-checked)."],
  ["box-shadow, gradients", "Not in USS. Use 9-slice sprites (-unity-slice-*) of each block, or draw with Painter2D."],
  ["::before glint", "A child VisualElement."],
  ["color-mix(), filter", "Pre-compute the colours as extra tokens."],
  ["transition", "Supported. Use ease-out-back for --gz-motion-ease-bounce."],
  ["@keyframes", "Not in USS. Drive with experimental.animation or a small tween in C#."],
  ["@font-face", "Create a Font Asset from the same TTF files."],
];

export function Unity() {
  return (
    <article>
      <h1 className="doc-h1">Unity UI Toolkit</h1>
      <p className="doc-lead">
        The structure is built to port to Unity UI Toolkit (USS): the same tokens, the same class names. Here
        is what carries over and what needs another route.
      </p>
      <div className="doc-table-wrap mt-6">
        <table className="doc-table">
          <thead><tr><th>Web</th><th>Unity (USS)</th></tr></thead>
          <tbody>{rows.map(([a, b]) => <tr key={a}><td><code>{a}</code></td><td>{b}</td></tr>)}</tbody>
        </table>
      </div>
      <h2 className="doc-h2">Example</h2>
      <CodeBlock title="Button.uss" code={`:root {\n  --gz-primary: #B04A2C;\n  --gz-outline: #5A3A28;\n  --gz-radius-md: 12px;\n}\n\n.gz-button {\n  border-width: 3px;\n  border-color: var(--gz-outline);\n  border-radius: var(--gz-radius-md);\n  min-height: 48px;\n  /* face, rim, wall and contact shadow come from a 9-slice sprite */\n  background-image: url("project://database/Assets/UI/button-primary.png");\n  -unity-slice-left: 16; -unity-slice-right: 16;\n  -unity-slice-top: 12; -unity-slice-bottom: 18;\n  transition: translate 140ms ease-out-back;\n}\n\n.gz-button:hover { translate: 0 -2px; }\n.gz-button:active { translate: 0 6px; }`} />
      <p className="doc-p mt-4">Tip: the 9-slice sprites can be captured from this site with a headless browser, one per variant and state, so the game and the web stay identical.</p>
    </article>
  );
}
