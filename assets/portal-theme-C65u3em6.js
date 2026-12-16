var e=`import * as React from "react";

type PortalAttributes = { "data-material"?: string; "data-palette"?: string };

/** Radix mounts overlays on body. Read the section at the declaration site before the first paint. */
export function PortalTheme({ children }: { children: (theme: PortalAttributes) => React.ReactNode }) {
  const source = React.useRef<HTMLTemplateElement>(null);
  const [theme, setTheme] = React.useState<PortalAttributes>({});

  React.useLayoutEffect(() => {
    const anchor = source.current;
    if (!anchor) return;
    function sync() {
      const material = anchor?.closest<HTMLElement>("[data-material]")?.dataset.material;
      const palette = anchor?.closest<HTMLElement>("[data-palette]")?.dataset.palette;
      const root = document.documentElement.dataset;
      const local = material === "business" || root.material === "business";
      setTheme({
        "data-material": local && material !== root.material ? material : undefined,
        "data-palette": local && palette !== root.palette ? palette : undefined,
      });
    }
    sync();
    const observer = new MutationObserver(sync);
    for (let el = anchor.parentElement; el; el = el.parentElement) {
      observer.observe(el, { attributes: true, attributeFilter: ["data-material", "data-palette"] });
    }
    return () => observer.disconnect();
  }, []);

  return <><template ref={source} />{children(theme)}</>;
}
`;export{e as default};