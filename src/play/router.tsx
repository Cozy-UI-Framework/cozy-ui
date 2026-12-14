// The store's own tiny router. It knows one prefix (PLAY_BASE of ./config) and nothing about the docs, so the store can
// move to its own host by changing that one constant.
import * as React from "react";
import { isPlayPath, playHref, stripPlayBase } from "./config";

type Router = { path: string; navigate: (to: string) => void };
const Ctx = React.createContext<Router>({ path: "/", navigate: () => {} });
export const usePlayRouter = () => React.useContext(Ctx);

const reduced = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** `initialPath` is relative to the store ("/", "/tiny-farm"). */
export function PlayRouter({ initialPath, children }: { initialPath: string; children: React.ReactNode }) {
  const [path, setPath] = React.useState(initialPath);
  const pendingHash = React.useRef<string | null>(null);
  React.useEffect(() => {
    const on = () => { setPath(stripPlayBase(window.location.pathname)); pendingHash.current = window.location.hash.slice(1) || null; };
    window.addEventListener("popstate", on);
    return () => window.removeEventListener("popstate", on);
  }, []);
  React.useEffect(() => {
    // After a page change: to the named heading, else to the top; then move focus to the page's main region.
    const id = pendingHash.current;
    pendingHash.current = null;
    if (id) document.getElementById(id)?.scrollIntoView({ block: "start" });
    else window.scrollTo({ top: 0 });
  }, [path]);
  const navigate = React.useCallback((to: string) => {
    const [p, hash] = to.split("#");
    const next = p || path;
    if (next === path) {
      if (hash) { document.getElementById(hash)?.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" }); window.history.replaceState(null, "", `#${hash}`); }
      return;
    }
    window.history.pushState(null, "", playHref(next) + (hash ? `#${hash}` : ""));
    pendingHash.current = hash ?? null;
    setPath(next);
  }, [path]);
  return <Ctx.Provider value={{ path, navigate }}>{children}</Ctx.Provider>;
}

/** A link inside the store: a real href for crawlers and new tabs, client-side navigation on a plain click. */
export function PlayLink({ to, onClick, ...props }: Omit<React.ComponentProps<"a">, "href"> & { to: string }) {
  const { navigate } = usePlayRouter();
  const [p, hash] = to.split("#");
  const href = (p ? playHref(p) : "") + (hash ? `#${hash}` : "");
  return (
    <a
      href={href}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        navigate(to);
      }}
      {...props}
    />
  );
}

export { isPlayPath, stripPlayBase };
