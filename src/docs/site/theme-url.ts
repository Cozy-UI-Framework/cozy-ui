// The look of the site in its URL, so a link carries it: ?palette=lantern&material=paper&motion=pencil&font=sans.
// Dependency-free (the tests load it without node_modules). The store that applies it is palette.ts; the <head> boot
// script in index.html reads the same names before the first paint.
// Defaults are left out (palette auto, material plastic, motion off, font auto), so a plain link stays plain.

export const THEME_PARAMS = { palette: "palette", material: "material", motion: "motion", font: "font" } as const;
export type ThemeState = { palette: string; material: string; motion: string; font: string };
export const THEME_DEFAULTS: ThemeState = { palette: "auto", material: "plastic", motion: "off", font: "auto" };

/** What the query asks for, each value only when `valid` accepts it. Missing or unknown values are left out. */
export function readThemeQuery(search: string, valid: { [K in keyof ThemeState]: (v: string) => boolean }): Partial<ThemeState> {
  const q = new URLSearchParams(search), out: Partial<ThemeState> = {};
  for (const k of Object.keys(THEME_PARAMS) as (keyof ThemeState)[]) {
    const v = q.get(THEME_PARAMS[k])?.trim().toLowerCase();
    if (v && valid[k](v)) out[k] = v;
  }
  return out;
}

/** The query string for this look, keeping every other parameter of `search`. Motion is written only with Paper. */
export function themeSearch(search: string, s: ThemeState): string {
  const q = new URLSearchParams(search);
  for (const k of Object.keys(THEME_PARAMS) as (keyof ThemeState)[]) q.delete(THEME_PARAMS[k]);
  if (s.palette !== THEME_DEFAULTS.palette) q.set(THEME_PARAMS.palette, s.palette);
  if (s.material !== THEME_DEFAULTS.material) q.set(THEME_PARAMS.material, s.material);
  if (s.material === "paper" && s.motion !== THEME_DEFAULTS.motion) q.set(THEME_PARAMS.motion, s.motion);
  if (s.font !== THEME_DEFAULTS.font) q.set(THEME_PARAMS.font, s.font);
  const out = q.toString();
  return out ? `?${out}` : "";
}

/** The <head> script: applies ?palette= / ?material= / ?font= (else the saved choice) before the first paint.
 *  palettes, materials and fonts are the allowed values, so a crafted link cannot set an arbitrary attribute. */
export function themeBootScript(palettes: string[], materials: string[], fonts: string[]): string {
  return `try{var q=new URLSearchParams(location.search),P=${JSON.stringify(palettes)},M=${JSON.stringify(materials)},F=${JSON.stringify(fonts)},`
    + `p=(q.get("palette")||"").toLowerCase(),m=(q.get("material")||"").toLowerCase(),f=(q.get("font")||"").toLowerCase();`
    + `if(P.indexOf(p)<0&&p!=="auto")p=localStorage.getItem("gz-palette");`
    + `if(M.indexOf(m)<0&&m!=="plastic")m=localStorage.getItem("gz-material");`
    + `if(F.indexOf(f)<0&&f!=="auto")f=localStorage.getItem("gz-font");`
    + `if(p&&p!=="auto"&&P.indexOf(p)>=0)document.documentElement.setAttribute("data-palette",p);`
    + `if(m&&M.indexOf(m)>=0)document.documentElement.setAttribute("data-material",m);`
    + `if(f&&F.indexOf(f)>=0)document.documentElement.setAttribute("data-font",f)}catch(e){}`;
}

/** Only the look's parameters of `search` ("" when none): what an in-site link carries to the next page. */
export function themeOnly(search: string): string {
  const q = new URLSearchParams(search), out = new URLSearchParams();
  for (const name of Object.values(THEME_PARAMS)) { const v = q.get(name); if (v) out.set(name, v); }
  const s = out.toString();
  return s ? `?${s}` : "";
}
