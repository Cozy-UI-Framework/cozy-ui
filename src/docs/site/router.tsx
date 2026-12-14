import * as React from "react";
import { syncThemeUrl } from "./palette";
import { themeOnly } from "./theme-url";
import { isPlayPath } from "../../play/config";

/** Site base, e.g. "/" (or "/goozz-ui/" on a project page). Paths inside the app are written without it ("/docs/components/button"). */
export const BASE = import.meta.env.BASE_URL;
export const withBase = (path: string) => `${BASE.replace(/\/$/, "")}${path === "/" ? "/" : path}`;
export const stripBase = (pathname: string) => {
  const b = BASE.replace(/\/$/, "");
  const p = pathname.startsWith(b) ? pathname.slice(b.length) : pathname;
  return (p.replace(/\/+$/, "") || "/").replace(/\/index\.html$/, "") || "/";
};

type Router = { path: string; navigate: (path: string) => void };
const RouterContext = React.createContext<Router>({ path: "/", navigate: () => {} });
export const useRouter = () => React.useContext(RouterContext);

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Remembers where the page is scrolled in the current history entry, so Back and Forward (and a reload) return there. */
const rememberScroll = () => {
  try { window.history.replaceState({ ...(window.history.state ?? {}), gzScrollY: window.scrollY }, ""); } catch { /* a sandboxed frame */ }
};

/**
 * Scrolls once the new page has rendered: to `hash`'s element, else to `y`. Pages load lazily, so the target may not
 * exist (or the page may be too short) on the first frame: it tries again on the next frames, for about a second.
 */
function scrollWhenReady(target: { hash?: string; y?: number }) {
  let frames = 0, raf = 0;
  const step = () => {
    const el = target.hash ? document.getElementById(target.hash) : null;
    const y = target.y ?? 0;
    const tall = document.documentElement.scrollHeight - window.innerHeight >= y;
    if (el) { el.scrollIntoView({ block: "start" }); return; }
    if (!target.hash && tall) { window.scrollTo({ top: y }); return; }
    if (++frames < 60) raf = requestAnimationFrame(step);
    else if (!target.hash) window.scrollTo({ top: y });
  };
  raf = requestAnimationFrame(step);
  return () => cancelAnimationFrame(raf);
}

export function RouterProvider({ initialPath, children }: { initialPath: string; children: React.ReactNode }) {
  const [path, setPath] = React.useState(initialPath);
  // Where to scroll after the next render: set by navigate (a hash) and by Back/Forward (the remembered position).
  const pending = React.useRef<{ hash?: string; y?: number } | null>(null);
  const current = React.useRef(path);
  current.current = path;
  React.useEffect(() => {
    // The router puts the scroll back itself: the browser's own restoration runs before a lazy page has rendered.
    if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
    const saved = (window.history.state as { gzScrollY?: number } | null)?.gzScrollY;
    if (typeof saved === "number" && saved > 0 && !window.location.hash) scrollWhenReady({ y: saved });
    const on = () => {
      const next = stripBase(window.location.pathname);
      const target = { y: (window.history.state as { gzScrollY?: number } | null)?.gzScrollY ?? 0, hash: window.location.hash.slice(1) || undefined };
      // Same page (only the hash moved): scroll now. Another page: once it has rendered.
      if (next === current.current) scrollWhenReady(target);
      else { pending.current = target; setPath(next); }
      syncThemeUrl();
    };
    syncThemeUrl();   // the address shows the look from the first page on, so it can be shared as it is
    window.addEventListener("popstate", on);
    window.addEventListener("pagehide", rememberScroll);
    return () => { window.removeEventListener("popstate", on); window.removeEventListener("pagehide", rememberScroll); };
  }, []);
  React.useEffect(() => {
    const target = pending.current;
    pending.current = null;
    if (target) return scrollWhenReady(target);
  }, [path]);
  const navigate = React.useCallback((to: string) => {
    const [p, hash] = to.split("#");
    const target = p || path;
    if (target !== path) {
      rememberScroll();
      // the look's parameters (?palette= ?material= ?motion=) travel with the visitor from page to page
      window.history.pushState(null, "", withBase(target) + (target === "/" ? "" : "/") + themeOnly(window.location.search) + (hash ? `#${hash}` : ""));
      // a new page opens at its top, or at the heading the link names
      window.scrollTo({ top: 0 });
      if (hash) pending.current = { hash };
      setPath(target);
    } else if (hash) {
      document.getElementById(hash)?.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" });
      window.history.replaceState(window.history.state, "", `#${hash}`);
    }
  }, [path]);
  return <RouterContext.Provider value={{ path, navigate }}>{children}</RouterContext.Provider>;
}

/** Internal link: real href for crawlers and new tabs, client-side navigation on plain clicks. */
export function Link({ to, onClick, ...props }: Omit<React.ComponentProps<"a">, "href"> & { to: string }) {
  const { navigate } = useRouter();
  const [p, hash] = to.split("#");
  const href = p ? withBase(p) + (p === "/" ? "" : "/") + (hash ? `#${hash}` : "") : `#${hash}`;
  return (
    <a
      href={href}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (isPlayPath(p)) return;   // the store is its own app (src/play): a normal page load
        e.preventDefault();
        navigate(to);
      }}
      {...props}
    />
  );
}
