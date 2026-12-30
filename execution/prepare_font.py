#!/usr/bin/env python3
"""Cut the typeface down to what the site uses, so that the page appears sooner on slow connections.

The original Archivo holds hundreds of characters in every weight and width, and is 15 times as
large. Run this again when the words use a character for the first time, such as é, or when the
styles need a weight or width outside the ranges below.

Usage (from the project root):
    .venv/bin/python execution/prepare_font.py

Outputs:
    src/app/fonts/archivo.woff2    The reduced typeface
    src/app/fonts/OFL.txt          Its licence, which has to stay with it
"""

from pathlib import Path
from urllib.request import urlopen

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "src" / "content"
# Every file that holds words a visitor reads: the site's own, and each blog post's facts and text.
WORDS = [CONTENT / "site.ts", *sorted(CONTENT.glob("posts/**/*.ts")), *sorted(CONTENT.glob("posts/**/*.mdx"))]
DOWNLOADS = ROOT / ".tmp" / "font"
OUT = ROOT / "src" / "app" / "fonts"

SOURCE = "https://raw.githubusercontent.com/google/fonts/main/ofl/archivo"
FILES = {"archivo.ttf": "Archivo%5Bwdth%2Cwght%5D.ttf", "OFL.txt": "OFL.txt"}

# Keep in step with src/app/layout.tsx.
RANGES = {"wght": (400, 750), "wdth": (72, 125)}
FEATURES = ["kern", "liga", "tnum"]  # spacing between pairs, joined letters, and figures of equal width

KEYBOARD = {chr(code) for code in range(0x20, 0x7F)}  # visitors type in the form, so keep all of these
PUNCTUATION = set("\u00a0\u2011£€©×–—‘’“”…")  # the first two are the space and the hyphen that never break


def download() -> None:
    DOWNLOADS.mkdir(parents=True, exist_ok=True)
    for name, address in FILES.items():
        if not (DOWNLOADS / name).exists():
            with urlopen(f"{SOURCE}/{address}", timeout=60) as response:
                (DOWNLOADS / name).write_bytes(response.read())


def main() -> None:
    download()
    written = "".join(file.read_text("utf-8") for file in WORDS)
    wanted = KEYBOARD | PUNCTUATION | {letter for letter in written if letter.isprintable()}
    font = TTFont(DOWNLOADS / "archivo.ttf")
    if missing := {ord(letter) for letter in wanted} - set(font.getBestCmap()):
        print("Archivo doesn't have:", " ".join(chr(code) for code in sorted(missing)))

    options = subset.Options(layout_features=FEATURES, hinting=False, name_IDs=[0, 1, 2, 5, 13, 14])
    subsetter = subset.Subsetter(options)
    subsetter.populate(text="".join(wanted))
    subsetter.subset(font)
    font = instancer.instantiateVariableFont(font, RANGES)

    OUT.mkdir(parents=True, exist_ok=True)
    font.flavor = "woff2"
    font.save(OUT / "archivo.woff2")
    (OUT / "OFL.txt").write_bytes((DOWNLOADS / "OFL.txt").read_bytes())
    print(f"archivo.woff2  {len(wanted)} characters  {(OUT / 'archivo.woff2').stat().st_size / 1024:.0f}KB")


if __name__ == "__main__":
    main()
