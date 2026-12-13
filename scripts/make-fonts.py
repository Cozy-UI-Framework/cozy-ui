"""Copies the Cozy Paper WOFF2 files (SIL OFL 1.1) and OFL.txt from the font build into src/fonts, and verifies them.
Cozy Paper is built in the Solo Engineer HQ repo (packages/cozy-fonts); this repo only vendors the output.
Run: python3 scripts/make-fonts.py <path to packages/cozy-fonts/dist>   (or set COZY_FONTS_DIST).
Needs fonttools for the verify step. The OFL.txt is read from the parent of the dist folder."""
import os
import shutil
import sys
from pathlib import Path
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[1]
WEIGHTS = {"Thin": 100, "ExtraLight": 200, "Light": 300, "Regular": 400, "Medium": 500, "SemiBold": 600, "Bold": 700, "ExtraBold": 800, "Black": 900}
TTF_FOR_SCRIPTS = ("Regular", "ExtraBold", "ExtraLight")  # logo and OG card scripts read these from scripts/fonts

arg = sys.argv[1] if len(sys.argv) > 1 else os.environ.get("COZY_FONTS_DIST")
if not arg:
    sys.exit("usage: python3 scripts/make-fonts.py <packages/cozy-fonts/dist>  (or set COZY_FONTS_DIST)")
dist = Path(arg).resolve()
for name, weight in WEIGHTS.items():
    src = dist / f"CozyPaper-{name}.woff2"
    font = TTFont(str(dist / f"CozyPaper-{name}.ttf"))  # the TTF carries the same tables; reading WOFF2 would need brotli
    got = font["OS/2"].usWeightClass
    family = font["name"].getDebugName(1)
    if got != weight or not family.startswith("Cozy Paper"):
        sys.exit(f"{src.name}: expected Cozy Paper weight {weight}, got {family!r} {got}")
    shutil.copyfile(src, ROOT / "src/fonts" / src.name)
    print(src.name, weight, src.stat().st_size // 1024, "KB")
for name in TTF_FOR_SCRIPTS:
    shutil.copyfile(dist / f"CozyPaper-{name}.ttf", ROOT / "scripts/fonts" / f"CozyPaper-{name}.ttf")
for d in ("src/fonts", "scripts/fonts"):
    shutil.copyfile(dist.parent / "OFL.txt", ROOT / d / "OFL.txt")
print("done")
