"""Builds the Goozz UI logo files in public/ (mark, wordmark, favicon).
The wordmark's letters are converted to SVG paths from Goozz Paper (SIL OFL 1.1),
so the files render the same everywhere (GitHub README, social cards)."""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public"
FONT_BOLD = ROOT / "scripts/fonts/GoozzPaper-ExtraBold.ttf"
FONT_REG = ROOT / "scripts/fonts/GoozzPaper-Regular.ttf"

INK, PRIMARY, WALL, FACE_HI, CREAM = "#3B2618", "#C65A3A", "#8C3920", "#E07F5C", "#FFF3DC"


GOOSE_INK, GOOSE_BEAK = "#3a2e28", "#f08a5d"
PATHS = ('<path d="M35 80 C36.5 70 38.5 58 37.5 51 C37 48 35 45 35 40 C35 31 41.5 24.5 48.5 24.5 C52 24.5 55 25.5 57.5 27"/>'
         '<path d="M52 80 C51.5 72 50.5 60 52 54 C53 50 54.5 47 57 45"/>'
         '<path d="M58 28 L71 21.5 C74.5 19.8 76.8 24 74 26 L61 36 L72 39.8 C75.5 41 74.8 45.3 71 45 L60 44.3 C55.5 43.5 53.8 39.5 54.2 35.5 C54.6 32 56 29.5 58 28 Z"/>'
         '<path d="M37 50 C36 42 38 30 48.5 27 C55 26 58 30 58 36 L56 46 C53 50 52 54 51.5 60 L50.5 80 L36 80 Z"/>')


def mark(x=0, y=0, s=1.0, ink=GOOSE_INK, halo=None):
    """The honking-goose mark (Goozz brand, DEC-015/016) on a 64x64 grid."""
    # halo: a wide light stroke under the drawing, so the ink goose stays visible on dark headers.
    under = (f'<g fill="{halo}" stroke="{halo}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">{PATHS}</g>'
             if halo else "")
    return f'''<svg x="{x}" y="{y}" width="{64 * s}" height="{64 * s}" viewBox="20 13 73 73">{under}
  <g fill="none" stroke="{ink}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M35 80 C36.5 70 38.5 58 37.5 51 C37 48 35 45 35 40 C35 31 41.5 24.5 48.5 24.5 C52 24.5 55 25.5 57.5 27"/>
    <path d="M52 80 C51.5 72 50.5 60 52 54 C53 50 54.5 47 57 45"/>
    <path d="M58 28 L71 21.5 C74.5 19.8 76.8 24 74 26 L61 36 L72 39.8 C75.5 41 74.8 45.3 71 45 L60 44.3 C55.5 43.5 53.8 39.5 54.2 35.5 C54.6 32 56 29.5 58 28 Z" fill="{GOOSE_BEAK}"/>
    <circle cx="49.2" cy="34" r="2.4" fill="{ink}" stroke="none"/>
  </g>
</svg>'''


def text_path(font_path, text, size, x, y, letter=0.0):
    font = TTFont(font_path)
    gs = font.getGlyphSet()
    cmap = font.getBestCmap()
    upm = font["head"].unitsPerEm
    scale = size / upm
    paths, cx = [], x
    for ch in text:
        name = cmap[ord(ch)]
        g = gs[name]
        pen = SVGPathPen(gs)
        g.draw(TransformPen(pen, (scale, 0, 0, -scale, cx, y)))
        if pen.getCommands():
            paths.append(pen.getCommands())
        cx += g.width * scale + letter
    return " ".join(paths), cx


def main():
    OUT.mkdir(exist_ok=True)
    # mark
    (OUT / "logo.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Goozz UI">\n{mark(halo="#f6ead2")}\n</svg>\n')
    (OUT / "favicon.svg").write_text(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Goozz UI">\n'
        f'<rect width="64" height="64" rx="14" fill="#f6ead2"/>\n{mark(-2, -1, 1.06)}\n</svg>\n'
    )
    # wordmark: mark + "goozz" (bold ink) + "ui" (regular primary)
    goozz, end = text_path(FONT_BOLD, "goozz", 46, 78, 48, -0.6)
    ui, end2 = text_path(FONT_REG, "ui", 46, end + 10, 48, -0.4)
    width = round(end2 + 4)
    for name, ink in (("logo-wordmark.svg", INK), ("logo-wordmark-dark.svg", "#F3E7C9")):
        (OUT / name).write_text(
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} 64" role="img" aria-label="Goozz UI">\n{mark(ink=GOOSE_INK if ink == INK else ink)}\n'
            f'<path d="{goozz}" fill="{ink}"/>\n<path d="{ui}" fill="{PRIMARY if ink == INK else "#F2A07B"}"/>\n</svg>\n'
        )
    bw = round(end2 + 30)
    (OUT / "logo-badge.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {bw} 96" role="img" aria-label="Goozz UI">\n'
        f'  <rect x="4" y="12" width="{bw - 8}" height="80" rx="24" fill="#D9C39A" stroke="{INK}" stroke-width="3.5"/>\n'
        f'  <rect x="4" y="4" width="{bw - 8}" height="80" rx="24" fill="{CREAM}" stroke="{INK}" stroke-width="3.5"/>\n'
        f'  <g transform="translate(22 12)">{mark()}<path d="{goozz}" fill="{INK}"/><path d="{ui}" fill="{PRIMARY}"/></g>\n</svg>\n'
    )
    print("wrote logo-badge.svg;", end=" ")
    print("wrote logo.svg, favicon.svg, logo-wordmark.svg, logo-wordmark-dark.svg, width", width)


if __name__ == "__main__":
    main()
