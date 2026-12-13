var e=`// The document the browser rasterises an icon from (icon.tsx): the one <svg> an icon renders, made a document of
// its own, sized to its box and drawn in the ink of the surface. Dependency-free: the PR workflow runs the tests
// without node_modules.

/** The one <svg> in what an icon rendered, from its opening tag to its close, wherever the element that holds it put it. Null where there is none. */
export function svgIn(markup: string): string | null {
  const open = markup.indexOf("<svg");
  if (open < 0) return null;
  const close = markup.indexOf("</svg>", open);
  return close < 0 ? null : markup.slice(open, close + "</svg>".length);
}

/**
 * The document the browser rasterises for an icon: its <svg> \`px\` wide and \`tall\` high (square unless given), its currentColor drawn in \`color\`.
 * The root keeps what the icon draws with (its viewBox, the fill and stroke it hands its shapes) and loses what a
 * stylesheet or a page gave it (its class, its style, what assistive technology reads).
 */
export function iconSvg(svg: string, px: number, color: string | null, tall: number = px): string {
  const root = svg.slice(0, svg.indexOf(">") + 1);
  const attribute = (name: string) => root.match(new RegExp(\`\\\\s\${name}="([^"]*)"\`))?.[1];
  const side = (name: string) => Number(attribute(name)?.replace(/px$/, ""));
  // A 2D <svg> is drawn in the box its viewBox gives it; one without a viewBox is drawn in its own width and height.
  const [width, height] = [side("width"), side("height")];
  const viewBox = attribute("viewBox") ?? (width > 0 && height > 0 ? \`0 0 \${width} \${height}\` : "0 0 24 24");
  const kept = root
    .slice(0, -1)
    .replace(/\\s(?:class|style|aria-[\\w-]+|data-[\\w-]+|width|height|viewBox)="[^"]*"/g, "")
    // The namespace is written once below, whole: the icon may carry it already, as React writes it.
    .replace(/\\sxmlns="[^"]*"/, "");
  return \`\${kept} xmlns="http://www.w3.org/2000/svg" width="\${px}" height="\${tall}" viewBox="\${viewBox}"\${color ? \` color="\${color}"\` : ""}>\${svg.slice(root.length)}\`;
}

/**
 * The same document with every \`var(--name)\` of it written out: the kit's own art draws with the palette's roles
 * (\`stroke="var(--gz-outline)"\`), which a browser reads in a page but not in an image made from a document of its own,
 * where a stroke it cannot read is no stroke. \`resolve\` answers for a property name; \`var(--name, fallback)\` keeps its
 * fallback where \`resolve\` has none, and a property neither can give is left as written.
 */
export function resolveSvgVars(svg: string, resolve: (name: string) => string | null | undefined): string {
  return svg.replace(/var\\(\\s*(--[\\w-]+)\\s*(?:,\\s*([^()]*?)\\s*)?\\)/g, (whole, name: string, fallback?: string) => resolve(name) ?? fallback ?? whole);
}

/**
 * The classes of a stylesheet written into the document, which has no stylesheet of its own to read them from: an
 * element that carries one of \`classes\` gets its declarations as its style, ahead of the style it has (so what it
 * sets itself still wins, as the cascade has it). \`classes\` maps a class to its declarations, as the rule writes
 * them ("fill: var(--portrait-skin); stroke: var(--gz-outline)"); run it before resolveSvgVars, which writes the vars.
 */
export function inlineClassPaint(svg: string, classes: Record<string, string>): string {
  return svg.replace(/<([A-Za-z][\\w:-]*)(\\s[^<>]*?)?(\\/?)>/g, (tag, name: string, attrs: string = "", selfClose: string) => {
    const names = attrs.match(/\\sclass="([^"]*)"/)?.[1]?.split(/\\s+/) ?? [];
    const declared = names.filter((n) => Object.prototype.hasOwnProperty.call(classes, n)).map((n) => classes[n]);
    if (declared.length === 0) return tag;
    const own = attrs.match(/\\sstyle="([^"]*)"/)?.[1];
    const rest = own === undefined ? attrs : attrs.replace(/\\sstyle="[^"]*"/, "");
    return \`<\${name}\${rest} style="\${[...declared, own ?? ""].filter(Boolean).join("; ")}"\${selfClose}>\`;
  });
}
`;export{e as default};