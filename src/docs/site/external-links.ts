// Links that leave the site open in a new tab (docs and the Goozz Play store). Goozz's own hosts stay in the same tab.
// Runs in the browser after mount: it marks every external <a> with target="_blank" and rel="noopener noreferrer",
// now and whenever React adds new links, so hover, middle-click and screen readers see the same thing a click does.

export const SITE_HOSTS = ["goozz.io", "www.goozz.io", "play.goozz.io"];

/** True for an http(s) link to a host that is not this site's. mailto:, tel:, #hash and relative links are internal. */
export function isExternalHref(href: string, here: string, hosts: readonly string[] = SITE_HOSTS): boolean {
  let url: URL;
  try { url = new URL(href, here); } catch { return false; }
  if (url.protocol !== "http:" && url.protocol !== "https:") return false;
  const host = url.hostname.toLowerCase();
  return host !== new URL(here).hostname.toLowerCase() && !hosts.includes(host);
}

function mark(a: HTMLAnchorElement) {
  const href = a.getAttribute("href");
  if (!href || a.hasAttribute("download") || a.hasAttribute("data-same-tab")) return;
  if (!isExternalHref(href, window.location.href)) return;
  if (a.target !== "_blank") a.target = "_blank";
  const rel = new Set((a.getAttribute("rel") ?? "").split(/\s+/).filter(Boolean));
  rel.add("noopener"); rel.add("noreferrer");
  a.setAttribute("rel", [...rel].join(" "));
}

/** Marks the external links under `root` now and as the page changes. Returns a stop function. */
export function openExternalLinksInNewTab(root: ParentNode & Node = document.body): () => void {
  const scan = (node: ParentNode) => node.querySelectorAll<HTMLAnchorElement>("a[href]").forEach(mark);
  scan(root);
  const observer = new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === "attributes" && r.target instanceof HTMLAnchorElement) mark(r.target);
      r.addedNodes.forEach((n) => {
        if (n instanceof HTMLAnchorElement) mark(n);
        else if (n instanceof Element) scan(n);
      });
    }
  });
  observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] });
  return () => observer.disconnect();
}
