// The Goozz font kit: one entry per family. The fonts index, each family page, the docs pages list, the sidebar,
// search, the sitemap and the Markdown twins all read this list, so a new family is one entry here plus its files
// in public/fonts/<slug>/ (run `pnpm fonts:pack`). Dependency-free: tests read it directly.

export type FontWeight = { name: string; weight: number; file: string; /** true: the italic of that weight (its own file, drawn, not a slant). */ italic?: true };
/** A block of the character set: inclusive code point ranges, read from the font's cmap. */
export type FontCoverage = { id: string; label: string; ranges: [number, number][]; /** false: counted, not drawn on the page (private use). */ draw?: false };
/** An optical size of a family (Goozz Sans Text, Goozz Sans Display): its own CSS family name and files. */
export type FontOpticalSize = { id: string; name: string; family: string; use: string; weights: FontWeight[] };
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
  /** reservedName null: the licence declares no Reserved Font Name; a name: it declares that Reserved Font Name. */
  license: { name: string; version: string; reservedName: string | null; file: string };
  /** Where the design comes from, shown on the family page (a family made from another font credits it here). */
  credit?: string;
  /** true: every weight also has an italic (`<file>Italic`; Regular's is `<family>-Italic`), listed by `faceItalics`. */
  italic?: true;
  /** The upright weights of the family (of its first optical size when it has several). */
  weights: FontWeight[];
  /** Optical sizes, when the family has more than one; each is its own CSS family with its own files. */
  faces?: FontOpticalSize[];
  coverage: FontCoverage[];
  /** Total characters (code points) in the font; checked against `coverage` by the tests. */
  characters: number;
  /** Sample lines for the specimen. */
  samples: { vietnamese: string; vietnameseLong: string; latin: string; latinLong: string };
  /** Install notes: what the kit already ships. */
  /** subsetOf: the kit's WOFF2 files hold only the characters of that family (its slug); the page loads the full
   *  files for the rest, so the character set and the tester show the whole font. */
  inKit: { package: string; stylesheet: string; note: string; subsetOf?: string };
};

const weights = (family: string, list: [string, number][]): FontWeight[] =>
  list.map(([name, weight]) => ({ name, weight, file: `${family}-${name}` }));

/** The italic of a weight: the same weight, its own file (`GoozzPaper-ThinItalic`, and `GoozzPaper-Italic` for Regular). */
export const italicOf = (w: FontWeight): FontWeight => ({
  name: w.name === "Regular" ? "Italic" : `${w.name} Italic`,
  weight: w.weight,
  file: w.name === "Regular" ? w.file.replace(/-Regular$/, "-Italic") : `${w.file}Italic`,
  italic: true,
});

const NINE: [string, number][] = [["Thin", 100], ["ExtraLight", 200], ["Light", 300], ["Regular", 400], ["Medium", 500], ["SemiBold", 600], ["Bold", 700], ["ExtraBold", 800], ["Black", 900]];
const sansText = weights("GoozzSansText", NINE);

export const FONT_FAMILIES: FontFamily[] = [
  {
    slug: "goozz-sans",
    name: "Goozz Sans",
    kind: "UI sans, Text and Display",
    summary: "A soft, round UI sans. It is the font Goozz UI is set in by default, in the Plastic and Liquid Glass materials.",
    description: "Goozz Sans, the default UI sans of Goozz UI: two optical sizes (Text and Display), 9 weights each from Thin to Black, with a true italic for every weight, Latin, Greek, Cyrillic and full Vietnamese, under the SIL Open Font License 1.1. Made by Goozz from Inter. Free to download as TTF and WOFF2.",
    designer: "Goozz (Solo Engineer)",
    credit: "Made by Goozz from Inter (The Inter Project Authors), SIL OFL 1.1",
    license: { name: "SIL Open Font License", version: "1.1", reservedName: "Goozz Sans", file: "OFL.txt" },
    italic: true,
    weights: sansText,
    faces: [
      { id: "text", name: "Text", family: "Goozz Sans Text", use: "Body copy, labels and controls, up to about 24px.", weights: sansText },
      { id: "display", name: "Display", family: "Goozz Sans Display", use: "Headings of 24px and up.", weights: weights("GoozzSansDisplay", NINE) },
    ],
    coverage: [
      { id: "basic-latin", label: "Basic Latin", ranges: [[0x0, 0x0], [0x20, 0x7e]] },
      { id: "latin-1", label: "Latin-1 Supplement", ranges: [[0xa0, 0xff]] },
      { id: "latin-ext-a", label: "Latin Extended-A", ranges: [[0x100, 0x17f]] },
      { id: "vietnamese", label: "Vietnamese (Ơ ơ Ư ư and Latin Extended Additional)", ranges: [[0x1a0, 0x1a1], [0x1af, 0x1b0], [0x1ea0, 0x1ef9]] },
      { id: "latin-more", label: "More Latin: Extended-B, Extended Additional, IPA and modifier letters", ranges: [[0x180, 0x19f], [0x1a2, 0x1ae], [0x1b1, 0x1c3], [0x1c5, 0x254], [0x256, 0x27b], [0x27e, 0x284], [0x286, 0x290], [0x292, 0x2a4], [0x2a6, 0x2ff], [0x1d00, 0x1d00], [0x1d0d, 0x1d0d], [0x1d1b, 0x1d1b], [0x1d43, 0x1d43], [0x1d47, 0x1d49], [0x1d4d, 0x1d4d], [0x1d4f, 0x1d50], [0x1d52, 0x1d52], [0x1d56, 0x1d58], [0x1d5b, 0x1d5b], [0x1d62, 0x1d65], [0x1d9c, 0x1d9c], [0x1da0, 0x1da0], [0x1dbb, 0x1dbb], [0x1dbf, 0x1df5], [0x1dfc, 0x1e9b], [0x1e9d, 0x1e9f], [0x1efa, 0x1eff], [0x2c7c, 0x2c7c], [0x2c7f, 0x2c7f], [0xa7ff, 0xa7ff]] },
      { id: "marks", label: "Combining marks", ranges: [[0x300, 0x304], [0x306, 0x30c], [0x30f, 0x30f], [0x312, 0x313], [0x315, 0x315], [0x31b, 0x31b], [0x323, 0x323], [0x326, 0x328], [0x32c, 0x32c], [0x337, 0x338], [0x342, 0x343], [0x346, 0x36f]] },
      { id: "greek", label: "Greek", ranges: [[0x374, 0x376], [0x37a, 0x37f], [0x384, 0x38a], [0x38c, 0x38c], [0x38e, 0x3a1], [0x3a3, 0x3d7], [0x3dc, 0x3dd], [0x3f0, 0x3f6], [0x3f9, 0x3fa], [0x3fc, 0x3ff], [0x1f00, 0x1f15], [0x1f18, 0x1f1d], [0x1f20, 0x1f45], [0x1f48, 0x1f4d], [0x1f50, 0x1f57], [0x1f59, 0x1f59], [0x1f5b, 0x1f5b], [0x1f5d, 0x1f5d], [0x1f5f, 0x1f7d], [0x1f80, 0x1fb4], [0x1fb6, 0x1fc4], [0x1fc6, 0x1fd3], [0x1fd6, 0x1fdb], [0x1fdd, 0x1fef], [0x1ff2, 0x1ff4], [0x1ff6, 0x1ffe]] },
      { id: "cyrillic", label: "Cyrillic", ranges: [[0x400, 0x479], [0x480, 0x49d], [0x4a0, 0x4ff], [0x52f, 0x52f]] },
      { id: "punctuation", label: "Punctuation", ranges: [[0x2000, 0x200b], [0x2010, 0x2027], [0x202f, 0x2055], [0x2057, 0x2057], [0x205f, 0x205f], [0x2e18, 0x2e18]] },
      { id: "numbers", label: "Super- and subscripts, currency, letterlike and number forms", ranges: [[0xe3f, 0xe3f], [0x2070, 0x2071], [0x2074, 0x208e], [0x2090, 0x209c], [0x20a0, 0x20af], [0x20b1, 0x20b5], [0x20b8, 0x20ba], [0x20bc, 0x20c0], [0x20db, 0x20de], [0x20e8, 0x20e8], [0x20f0, 0x20f0], [0x2100, 0x2101], [0x2103, 0x2103], [0x2105, 0x2106], [0x2109, 0x2109], [0x2113, 0x2113], [0x2116, 0x2117], [0x211e, 0x2122], [0x2126, 0x2126], [0x212a, 0x212b], [0x212e, 0x212e], [0x2132, 0x2132], [0x213b, 0x213b], [0x214d, 0x214d], [0x2150, 0x217f], [0x2183, 0x2186], [0x2189, 0x2189]] },
      { id: "arrows-math", label: "Arrows and mathematical operators", ranges: [[0x2190, 0x2199], [0x21a9, 0x21aa], [0x21b0, 0x21b1], [0x21b3, 0x21b5], [0x21ba, 0x21bb], [0x21d0, 0x21d0], [0x21d2, 0x21d2], [0x21d4, 0x21d4], [0x21de, 0x21df], [0x21e4, 0x21e5], [0x21e7, 0x21e7], [0x21ea, 0x21ea], [0x2202, 0x2202], [0x2205, 0x2206], [0x220f, 0x220f], [0x2211, 0x2212], [0x221a, 0x221a], [0x221e, 0x221e], [0x222b, 0x222b], [0x2236, 0x2236], [0x2248, 0x2248], [0x2260, 0x2260], [0x2264, 0x2265], [0x2295, 0x2298]] },
      { id: "private-use", label: "Private use: alternate forms, reached through OpenType features", draw: false, ranges: [[0xe000, 0xe000], [0xe002, 0xe05e], [0xe06a, 0xe0bd], [0xe0c8, 0xe0cc], [0xe0dc, 0xe0e6], [0xe0f3, 0xe0f5], [0xe106, 0xe106], [0xe109, 0xe10a], [0xe10c, 0xe10f], [0xe111, 0xe113], [0xe117, 0xe118], [0xe121, 0xe122], [0xe124, 0xe124], [0xe12a, 0xe15e], [0xe163, 0xe163], [0xe1c3, 0xe1c3], [0xe1d2, 0xe1df], [0xe1e1, 0xe2dc], [0xee01, 0xee07], [0xee09, 0xee0a], [0xee0c, 0xee12], [0xee14, 0xee14], [0xee17, 0xee17], [0xee1d, 0xee45], [0xee47, 0xee84], [0xee87, 0xeed6], [0xeed8, 0xeee1], [0xf6c3, 0xf6c3]] },
      { id: "symbols", label: "Other symbols", ranges: [[0x2303, 0x2305], [0x2318, 0x2318], [0x2325, 0x2327], [0x232b, 0x232b], [0x2380, 0x2380], [0x2387, 0x2387], [0x238b, 0x238b], [0x23ce, 0x23cf], [0x2423, 0x2423], [0x2460, 0x2468], [0x24b6, 0x24cf], [0x24ea, 0x24ea], [0x25a0, 0x25a2], [0x25aa, 0x25aa], [0x25b2, 0x25b3], [0x25b6, 0x25b7], [0x25ba, 0x25bd], [0x25c0, 0x25c1], [0x25c4, 0x25c7], [0x25ca, 0x25cb], [0x25cf, 0x25cf], [0x25e6, 0x25e6], [0x25ef, 0x25ef], [0x2600, 0x2600], [0x2605, 0x2606], [0x263c, 0x263c], [0x2661, 0x2661], [0x2665, 0x2665], [0x266a, 0x266b], [0x26a0, 0x26a0], [0x2713, 0x2713], [0x2717, 0x2717], [0x2756, 0x2756], [0x2764, 0x2764], [0x2780, 0x2788], [0x27ef, 0x27ef], [0x27f5, 0x27fa], [0x2913, 0x2913], [0x2a38, 0x2a38], [0x2b06, 0x2b06], [0x2b12, 0x2b13], [0x2b1c, 0x2b1c], [0x2b24, 0x2b24], [0x2dff, 0x2dff], [0xa69f, 0xa69f], [0xa92e, 0xa92e], [0xfeff, 0xfeff], [0x1f12f, 0x1f149], [0x1f16a, 0x1f16b], [0x1f850, 0x1f850], [0x1f852, 0x1f852]] },
    ],
    characters: 2856,
    samples: {
      vietnamese: "Ăn quả nhớ kẻ trồng cây",
      vietnameseLong: "Hôm nay trời đẹp, mình đi dạo quanh Hồ Gươm rồi uống cà phê sữa đá.",
      latin: "Pack my box with five dozen liquor jugs.",
      latinLong: "Sphinx of black quartz, judge my vow. Crème brûlée, façade, Łódź, Ångström.",
    },
    inKit: {
      package: "@goozz-ui/ui",
      stylesheet: "@goozz-ui/ui/fonts.css",
      subsetOf: "goozz-paper",
      note: "The kit ships both optical sizes, upright and italic, as WOFF2, cut to the same 496 characters as Goozz Paper (Latin, Latin Extended-A and full Vietnamese); the downloads below are the full font.",
    },
  },
  {
    slug: "goozz-paper",
    name: "Goozz Paper",
    kind: "Rounded UI sans",
    summary: "An original rounded UI sans drawn by Goozz. It is the font Goozz UI is set in under the Paper material.",
    description: "Goozz Paper, the rounded UI sans of the Goozz UI Paper material: 9 weights from Thin to Black, each with a true italic, Basic Latin, Latin-1, Latin Extended-A and full Vietnamese, under the SIL Open Font License 1.1. Free to download as TTF and WOFF2.",
    designer: "Goozz (Solo Engineer)",
    credit: "Drawn by Goozz; the ampersand (&) is made from Goozz Sans, from Inter (The Inter Project Authors), SIL OFL 1.1",
    license: { name: "SIL Open Font License", version: "1.1", reservedName: "Goozz Paper", file: "OFL.txt" },
    italic: true,
    weights: weights("GoozzPaper", NINE),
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
    inKit: { package: "@goozz-ui/ui", stylesheet: "@goozz-ui/ui/fonts.css", note: "The kit ships every weight, upright and italic, as WOFF2, the same files as the downloads below." },
  },
];

export const FONT_FORMATS = ["ttf", "woff2"] as const;
export type FontFormat = (typeof FONT_FORMATS)[number];

export const fontFamily = (slug: string) => FONT_FAMILIES.find((f) => f.slug === slug);
/** The optical sizes of a family; a family with one size is one face named after the family. */
export const familyFaces = (f: FontFamily): FontOpticalSize[] => f.faces ?? [{ id: "regular", name: "", family: f.name, use: "", weights: f.weights }];
/** The italics of one optical size (none for a family without `italic`). */
export const faceItalics = (f: FontFamily, face: FontOpticalSize): FontWeight[] => (f.italic ? face.weights.map(italicOf) : []);
/** The uprights and then the italics of one optical size. */
export const faceStyles = (f: FontFamily, face: FontOpticalSize): FontWeight[] => [...face.weights, ...faceItalics(f, face)];
/** Every font file of a family (each weight of each optical size, upright and italic), without the extension. */
export const familyFiles = (f: FontFamily): FontWeight[] => familyFaces(f).flatMap((x) => faceStyles(f, x));
/** Path of a file of a family, under the site root (public/): `/fonts/goozz-paper/GoozzPaper-Regular.woff2`. */
export const fontFilePath = (f: FontFamily, file: string) => `/fonts/${f.slug}/${file}`;
export const fontWeightPath = (f: FontFamily, w: FontWeight, format: FontFormat) => fontFilePath(f, `${w.file}.${format}`);
/** The zip of every weight, both formats and the licence. */
export const fontZipPath = (f: FontFamily) => `/fonts/${f.slug}.zip`;
export const fontLicensePath = (f: FontFamily) => fontFilePath(f, f.license.file);

/** The code points of one block, in order. */
export const coverageCodePoints = (c: FontCoverage): number[] => c.ranges.flatMap(([a, z]) => Array.from({ length: z - a + 1 }, (_, i) => a + i));
export const familyCharacterCount = (f: FontFamily) => f.coverage.reduce((n, c) => n + coverageCodePoints(c).length, 0);
/** `@font-face` rules for every weight, from a base URL; `family` is the CSS family name (an optical size's). */
export const fontFaceCss = (f: FontFamily, baseUrl: string, only?: FontWeight[], family = familyFaces(f)[0].family) =>
  (only ?? f.weights).map((w) => `@font-face {\n  font-family: "${family}";\n  src: url("${baseUrl}/${w.file}.woff2") format("woff2");\n  font-weight: ${w.weight};\n  font-style: ${w.italic ? "italic" : "normal"};\n  font-display: swap;\n}`).join("\n\n");

/** The family names a page sets text in: the kit's face first, then (for a family the kit ships cut down) the full
 *  download files under their own name, which the browser loads only for a character the kit's files lack. */
export const fullFamilyName = (face: FontOpticalSize) => `${face.family} Full`;
export const pageStack = (f: FontFamily, face: FontOpticalSize) =>
  f.inKit.subsetOf ? `"${face.family}", "${fullFamilyName(face)}", sans-serif` : `"${face.family}", sans-serif`;
