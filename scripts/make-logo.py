"""Builds the Cozy UI logo files in public/ (mark, wordmark, favicon).
The wordmark's letters are converted to SVG paths from Cozy Paper (SIL OFL 1.1),
so the files render the same everywhere (GitHub README, social cards)."""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public"
FONT_BOLD = ROOT / "scripts/fonts/CozyPaper-ExtraBold.ttf"
FONT_REG = ROOT / "scripts/fonts/CozyPaper-Regular.ttf"

INK, PRIMARY, WALL, FACE_HI, CREAM = "#3B2618", "#C65A3A", "#8C3920", "#E07F5C", "#FFF3DC"


def mark(x=0, y=0, s=1.0):
    """The keycap mark on a 64x64 grid."""
    return f'''<g transform="translate({x} {y}) scale({s})">
  <rect x="5" y="13" width="54" height="46" rx="15" fill="{WALL}" stroke="{INK}" stroke-width="3.5"/>
  <rect x="5" y="5" width="54" height="46" rx="15" fill="{PRIMARY}" stroke="{INK}" stroke-width="3.5"/>
  <path d="M11.5 19.5c1.5-5.5 6.5-8.8 12-8.8h16" fill="none" stroke="{FACE_HI}" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M40.2 21.5a11.2 11.2 0 1 0 0 15" fill="none" stroke="{INK}" stroke-width="11" stroke-linecap="round"/>
  <path d="M40.2 21.5a11.2 11.2 0 1 0 0 15" fill="none" stroke="{CREAM}" stroke-width="6" stroke-linecap="round"/>
</g>'''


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
    (OUT / "logo.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Cozy UI">\n{mark()}\n</svg>\n')
    (OUT / "favicon.svg").write_text((OUT / "logo.svg").read_text())
    # wordmark: mark + "cozy" (bold ink) + "ui" (regular primary)
    cozy, end = text_path(FONT_BOLD, "cozy", 46, 78, 48, -0.6)
    ui, end2 = text_path(FONT_REG, "ui", 46, end + 10, 48, -0.4)
    width = round(end2 + 4)
    for name, ink in (("logo-wordmark.svg", INK), ("logo-wordmark-dark.svg", "#F3E7C9")):
        (OUT / name).write_text(
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} 64" role="img" aria-label="Cozy UI">\n{mark()}\n'
            f'<path d="{cozy}" fill="{ink}"/>\n<path d="{ui}" fill="{PRIMARY if ink == INK else "#F2A07B"}"/>\n</svg>\n'
        )
    print("wrote logo.svg, favicon.svg, logo-wordmark.svg, logo-wordmark-dark.svg, width", width)


if __name__ == "__main__":
    main()
