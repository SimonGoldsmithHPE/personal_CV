#!/usr/bin/env python3
"""Draw the icons that can't use src/app/icon.svg, the one that most browsers show on a tab.

They all come from that drawing, so change the drawing first and then run this again.

Usage (from the project root):
    python3 -m venv .venv && .venv/bin/pip install -r execution/requirements.txt
    .venv/bin/python execution/make_icons.py

Outputs:
    src/app/apple-icon.png                Home screen of an iPhone or iPad, which rounds the corners itself.
    src/app/favicon.ico                   Browsers that can't show an SVG on a tab.
    public/images/icon-192.png, -512.png  Home screen of an Android phone. See src/app/manifest.ts.
    public/images/icon-maskable-512.png   The same, for phones that cut icons to their own shape.
"""

import xml.etree.ElementTree as ElementTree
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
APP = ROOT / "src" / "app"
IMAGES = ROOT / "public" / "images"

SMOOTH = 8  # drawn this many times larger, then reduced, for smooth edges
MASK_SAFE = 0.8  # phones may cut away everything outside a circle this wide


def read_drawing():
    """The square behind, and the five bars, as (x, y, width, height, corner radius, colour)."""
    svg = ElementTree.parse(APP / "icon.svg").getroot()
    size = float(svg.get("viewBox").split()[2])
    shapes = []
    for rect in svg.iter("{http://www.w3.org/2000/svg}rect"):
        x, y, width, height, radius = (float(rect.get(name, 0)) / size for name in ("x", "y", "width", "height", "rx"))
        shapes.append((x, y, width, height, radius, rect.get("fill")))
    return shapes[0], shapes[1:]


def draw(size, *, rounded, bars_scale=1.0):
    """The icon at any size. `bars_scale` makes the bars smaller, around the middle."""
    square, bars = read_drawing()
    large = size * SMOOTH
    icon = Image.new("RGBA", (large, large))
    pen = ImageDraw.Draw(icon)
    pen.rounded_rectangle((0, 0, large - 1, large - 1), square[4] * large if rounded else 0, square[5])
    for x, y, width, height, radius, colour in bars:
        left, top = (0.5 + (edge - 0.5) * bars_scale for edge in (x, y))
        box = (left, top, left + width * bars_scale, top + height * bars_scale)
        pen.rounded_rectangle([edge * large for edge in box], radius * bars_scale * large, colour)
    return icon.resize((size, size), Image.Resampling.LANCZOS)


def draw_tiny(size):
    """For a browser tab: every edge falls on a whole pixel, so that the bars stay crisp."""
    square, bars = read_drawing()
    icon = Image.new("RGBA", (size, size))
    pen = ImageDraw.Draw(icon)
    pen.rounded_rectangle((0, 0, size - 1, size - 1), round(size * 0.16), square[5])
    thickness, gap = round(size * 0.125), max(1, round(size * 0.05))
    side = round(size * 0.17)
    top = (size - len(bars) * thickness - (len(bars) - 1) * gap) // 2
    for index, bar in enumerate(bars):
        y = top + index * (thickness + gap)
        pen.rectangle((side, y, size - side - 1, y + thickness - 1), bar[5])
    return icon


def main():
    # iPhones show transparent parts in black, so this one has none.
    draw(180, rounded=False).convert("RGB").save(APP / "apple-icon.png", optimize=True)

    tabs = [draw_tiny(size) for size in (16, 32, 48)]
    tabs[-1].save(APP / "favicon.ico", sizes=[icon.size for icon in tabs], append_images=tabs[:-1])

    for size in (192, 512):
        draw(size, rounded=True).save(IMAGES / f"icon-{size}.png", optimize=True)

    # The corner of the outer bars that is furthest from the middle has to stay inside the circle.
    _, bars = read_drawing()
    furthest = max(((x - 0.5) ** 2 + (y - 0.5) ** 2) ** 0.5 for x, y, *_ in bars)
    maskable = draw(512, rounded=False, bars_scale=min(1, MASK_SAFE / 2 / furthest))
    maskable.convert("RGB").save(IMAGES / "icon-maskable-512.png", optimize=True)


if __name__ == "__main__":
    main()
