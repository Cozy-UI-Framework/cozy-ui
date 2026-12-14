// The one place that knows where the store lives and where the docs live. Dependency-free (the docs nav, the prerender
// script and the tests read it). To move the store to play.goozz.io, see ./README.md: set PLAY_BASE to "" and
// DOCS_ORIGIN stays as it is.

/** Path prefix of the store on the current host: "/play" on www.goozz.io, "" once it has its own host. */
export const PLAY_BASE: string = "/play";

/** Where the docs live. Absolute, so the links keep working from any host. */
export const DOCS_ORIGIN = "https://www.goozz.io";

/** The origin the store is canonical on today (the same host as the docs). */
export const PLAY_ORIGIN = "https://www.goozz.io";

/** Public URL of a store path ("/", "/collection", "/tiny-farm"): the canonical, trailing-slash form. */
export const playUrl = (path = "/") => `${PLAY_ORIGIN}${PLAY_BASE}${path === "/" ? "/" : `${path.replace(/\/$/, "")}/`}`;

/** Absolute URL of a file the store serves (catalog.json, catalog.md). */
export const playFileUrl = (name: string) => `${PLAY_ORIGIN}${PLAY_BASE}/${name}`;

/** Site-relative href of a store path, for links inside the store. */
export const playHref = (path = "/") => `${PLAY_BASE}${path === "/" ? "/" : `${path.replace(/\/$/, "")}/`}` ;

/** Absolute URL of a docs path ("/docs/installation#npm", "/playground", "/demos/tiny-farm"). */
export const docsUrl = (path = "/") => {
  const [p, hash] = path.split("#");
  return `${DOCS_ORIGIN}${p === "/" ? "/" : `${p.replace(/\/$/, "")}/`}${hash ? `#${hash}` : ""}`;
};

/** True for a site path that belongs to the store ("/play", "/play/collection"). */
export const isPlayPath = (path: string) => PLAY_BASE !== "" && (path === PLAY_BASE || path.startsWith(`${PLAY_BASE}/`));

/** A site path with the store prefix removed: "/play/collection" -> "/collection", "/play" -> "/". */
export const stripPlayBase = (path: string) => {
  const p = isPlayPath(path) ? path.slice(PLAY_BASE.length) : path;
  return p.replace(/\/+$/, "") || "/";
};

export const REPO = "https://github.com/goozz-ui/goozz-ui";

/** The kit's own illustrations (public/art/<material>/<file>.webp) used by the capsules' fallback covers. */
export const playArtKit = (material: string, file: string) => `/art/${material}/${file}.webp`;
