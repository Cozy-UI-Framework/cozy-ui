import * as React from "react";
import { syncThemeUrl } from "./palette";
import { themeOnly } from "./theme-url";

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

export function RouterProvider({ initialPath, children }: { initialPath: string; children: React.ReactNode }) {
  const [path, setPath] = React.useState(initialPath);
  React.useEffect(() => {
    const on = () => { setPath(stripBase(window.location.pathname)); syncThemeUrl(); };
    syncThemeUrl();   // the address shows the look from the first page on, so it can be shared as it is
    window.addEventListener("popstate", on);
    return () => window.removeEventListener("popstate", on);
  }, []);
  const navigate = React.useCallback((to: string) => {
    const [p, hash] = to.split("#");
    const target = p || path;
    if (target !== path) {
      // the look's parameters (?palette= ?material= ?motion=) travel with the visitor from page to page
      window.history.pushState(null, "", withBase(target) + (target === "/" ? "" : "/") + themeOnly(window.location.search) + (hash ? `#${hash}` : ""));
      setPath(target);
      window.scrollTo({ top: 0 });
    } else if (hash) {
      document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", `#${hash}`);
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
        e.preventDefault();
        navigate(to);
      }}
      {...props}
    />
  );
}
