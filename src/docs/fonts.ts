// The Goozz font kit: one entry per family. The fonts index, each family page, the docs pages list, the sidebar,
// search, the sitemap and the Markdown twins all read this list, so a new family is one entry here plus its files
// in public/fonts/<slug>/ (run `pnpm fonts:pack`). Dependency-free: tests read it directly.

export type FontWeight = { name: string; weight: number; file: string };
/** A block of the character set: inclusive code point ranges, read from the font's cmap. */
export type FontCoverage = { id: string; label: string; ranges: [number, number][] };
export type FontFamily = {
  slug: string;
  name: string;
  /** Short kind, shown on the index card. */
  kind: string;
  /** One sentence: what the family is. */
  summary: string;
  /** Meta description of the family page. */
  description: string;
  designer: string;
  license: { name: string; version: string; reservedName: string; file: string };
  weights: FontWeight[];
  coverage: FontCoverage[];
  /** Total characters (code points) in the font; checked against `coverage` by the tests. */
  characters: number;
  /** Sample lines for the specimen. */
  samples: { vietnamese: string; vietnameseLong: string; latin: string; latinLong: string };
  /** Install notes: what the kit already ships. */
  inKit: { package: string; stylesheet: string };
};

const weights = (family: string, list: [string, number][]): FontWeight[] =>
  list.map(([name, weight]) => ({ name, weight, file: `${family}-${name}` }));

export const FONT_FAMILIES: FontFamily[] = [
  {
    slug: "goozz-paper",
    name: "Goozz Paper",
    kind: "Rounded UI sans",
    summary: "An original rounded UI sans drawn by Goozz. It is the font Goozz UI itself is set in.",
    description: "Goozz Paper, the rounded UI sans of Goozz UI: 9 weights from Thin to Black, Basic Latin, Latin-1, Latin Extended-A and full Vietnamese, under the SIL Open Font License 1.1. Free to download as TTF and WOFF2.",
    designer: "Goozz (Solo Engineer)",
    license: { name: "SIL Open Font License", version: "1.1", reservedName: "Goozz Paper", file: "OFL.txt" },
    weights: weights("GoozzPaper", [["Thin", 100], ["ExtraLight", 200], ["Light", 300], ["Regular", 400], ["Medium", 500], ["SemiBold", 600], ["Bold", 700], ["ExtraBold", 800], ["Black", 900]]),
    coverage: [
      { id: "basic-latin", label: "Basic Latin", ranges: [[0x20, 0x7e]] },
      { id: "latin-1", label: "Latin-1 Supplement", ranges: [[0xa0, 0xff]] },
      { id: "latin-ext-a", label: "Latin Extended-A", ranges: [[0x100, 0x17f]] },
      { id: "vietnamese", label: "Vietnamese (Ơ ơ Ư ư and Latin Extended Additional)", ranges: [[0x1a0, 0x1a1], [0x1af, 0x1b0], [0x1ea0, 0x1ef9]] },
      {
        id: "other", label: "Marks, punctuation and symbols",
        ranges: [[0x218, 0x21b], [0x237, 0x237], [0x2c6, 0x2c7], [0x2d8, 0x2dd], [0x300, 0x304], [0x306, 0x30c], [0x312, 0x312], [0x323, 0x323], [0x326, 0x328], [0x2002, 0x200b], [0x2010, 0x2015], [0x2018, 0x201a], [0x201c, 0x201e], [0x2020, 0x2022], [0x2026, 0x2026], [0x202f, 0x2030], [0x2032, 0x2033], [0x2039, 0x203a], [0x2044, 0x2044], [0x205f, 0x205f], [0x20ab, 0x20ac], [0x2122, 0x2122], [0x2190, 0x2193], [0x2212, 0x2212], [0x221e, 0x221e], [0x2248, 0x2248], [0x2260, 0x2260], [0x2264, 0x2265], [0x2318, 0x2318], [0x25b2, 0x25b2], [0x25bc, 0x25bc], [0x2605, 0x2606], [0x2713, 0x2713]],
      },
    ],
    characters: 496,
    samples: {
      vietnamese: "Ăn quả nhớ kẻ trồng cây",
      vietnameseLong: "Hôm nay trời đẹp, mình đi dạo quanh Hồ Gươm rồi uống cà phê sữa đá.",
      latin: "Pack my box with five dozen liquor jugs.",
      latinLong: "Sphinx of black quartz, judge my vow. Crème brûlée, façade, Łódź, Ångström.",
    },
    inKit: { package: "@goozz-ui/ui", stylesheet: "@goozz-ui/ui/fonts.css" },
  },
];

export const FONT_FORMATS = ["ttf", "woff2"] as const;
export type FontFormat = (typeof FONT_FORMATS)[number];

export const fontFamily = (slug: string) => FONT_FAMILIES.find((f) => f.slug === slug);
/** Path of a file of a family, under the site root (public/): `/fonts/goozz-paper/GoozzPaper-Regular.woff2`. */
export const fontFilePath = (f: FontFamily, file: string) => `/fonts/${f.slug}/${file}`;
export const fontWeightPath = (f: FontFamily, w: FontWeight, format: FontFormat) => fontFilePath(f, `${w.file}.${format}`);
/** The zip of every weight, both formats and the licence. */
export const fontZipPath = (f: FontFamily) => `/fonts/${f.slug}.zip`;
export const fontLicensePath = (f: FontFamily) => fontFilePath(f, f.license.file);

/** The code points of one block, in order. */
export const coverageCodePoints = (c: FontCoverage): number[] => c.ranges.flatMap(([a, z]) => Array.from({ length: z - a + 1 }, (_, i) => a + i));
export const familyCharacterCount = (f: FontFamily) => f.coverage.reduce((n, c) => n + coverageCodePoints(c).length, 0);
/** `@font-face` rules for every weight, from a base URL. */
export const fontFaceCss = (f: FontFamily, baseUrl: string, only?: FontWeight[]) =>
  (only ?? f.weights).map((w) => `@font-face {\n  font-family: "${f.name}";\n  src: url("${baseUrl}/${w.file}.woff2") format("woff2");\n  font-weight: ${w.weight};\n  font-style: normal;\n  font-display: swap;\n}`).join("\n\n");
