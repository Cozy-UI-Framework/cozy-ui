"""Copies the Goozz Paper WOFF2 files (SIL OFL 1.1) and OFL.txt from the font build into src/fonts, and verifies them.
Goozz Paper is built in the Solo Engineer HQ repo (packages/goozz-fonts); this repo only vendors the output.
Run: python3 scripts/make-fonts.py <path to packages/goozz-fonts/dist>   (or set GOOZZ_FONTS_DIST).
Needs fonttools for the verify step. The OFL.txt is read from the parent of the dist folder."""
import os
import shutil
import sys
from pathlib import Path
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[1]
WEIGHTS = {"Thin": 100, "ExtraLight": 200, "Light": 300, "Regular": 400, "Medium": 500, "SemiBold": 600, "Bold": 700, "ExtraBold": 800, "Black": 900}
TTF_FOR_SCRIPTS = ("Regular", "ExtraBold", "ExtraLight")  # logo and OG card scripts read these from scripts/fonts

arg = sys.argv[1] if len(sys.argv) > 1 else os.environ.get("GOOZZ_FONTS_DIST")
if not arg:
    sys.exit("usage: python3 scripts/make-fonts.py <packages/goozz-fonts/dist>  (or set GOOZZ_FONTS_DIST)")
dist = Path(arg).resolve()
for name, weight in WEIGHTS.items():
    src = dist / f"GoozzPaper-{name}.woff2"
    font = TTFont(str(dist / f"GoozzPaper-{name}.ttf"))  # the TTF carries the same tables; reading WOFF2 would need brotli
    got = font["OS/2"].usWeightClass
    family = font["name"].getDebugName(1)
    if got != weight or not family.startswith("Goozz Paper"):
        sys.exit(f"{src.name}: expected Goozz Paper weight {weight}, got {family!r} {got}")
    shutil.copyfile(src, ROOT / "src/fonts" / src.name)
    print(src.name, weight, src.stat().st_size // 1024, "KB")
for name in TTF_FOR_SCRIPTS:
    shutil.copyfile(dist / f"GoozzPaper-{name}.ttf", ROOT / "scripts/fonts" / f"GoozzPaper-{name}.ttf")
for d in ("src/fonts", "scripts/fonts"):
    shutil.copyfile(dist.parent / "OFL.txt", ROOT / d / "OFL.txt")
print("done")
