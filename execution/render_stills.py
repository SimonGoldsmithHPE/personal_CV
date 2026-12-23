#!/usr/bin/env python3
"""Photograph the 3D rack, to make the still pictures that show before it loads.

Run this again whenever the look of the rack changes, then convert the results:

    npm run build && npm start                                 # in one terminal
    .venv/bin/python execution/render_stills.py                # in another
    .venv/bin/python execution/prepare_photos.py

It uses the Google Chrome that is already installed, so no browser is downloaded.

Outputs, all square with a transparent background, in .tmp/stills/:
    rack-closed-wide.png      the opening, as framed beside the headline
    rack-closed-narrow.png    the opening, as framed above the headline on a phone
    rack-opened-wide.png      all five layers, separated
    rack-opened-narrow.png    the same, as framed on a phone
"""

import argparse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from playwright.sync_api import Page, sync_playwright

OUT = Path(__file__).resolve().parent.parent / ".tmp" / "stills"

STAGE = 900  # side of the square stage, in CSS pixels
FRAMINGS = {
    # The window has to be wide or narrow enough to choose the layout. `line` is where the title of
    # the first caption ends the opening, as in CUES.arrive in src/components/stack/story.ts.
    "wide": {"window": (1300, STAGE), "scale": 1200 / STAGE, "line": 0.36},
    "narrow": {"window": (1000, STAGE), "scale": 900 / STAGE, "line": 0.64},
}

# Leaves nothing to see but the 3D scene, in a square, on a transparent background. Everything
# else is hidden and not removed, so that the page can still be scrolled.
ISOLATE = f"""
    :root {{ --stage-height: {STAGE}px !important; }}
    html, body, .stage {{ background: none !important; }}
    .stage {{ width: {STAGE}px !important; margin-left: 0 !important; }}
    .stage::after, nextjs-portal {{ display: none !important; }}
    .stage-still, .turn, .captions, header, footer, .contact {{ visibility: hidden !important; }}
"""

# The moment when the stack has finished separating and no layer has slid out yet. The share is
# DRAWN_BACK divided by OPENING in story.ts.
OPENED_AT = """
    (line) => {
      const caption = document.querySelector('[data-layer]').getBoundingClientRect().top + scrollY;
      window.scrollTo(0, 0.625 * (caption - line * innerHeight));
    }
"""


def photograph(page: Page, name: str) -> Path:
    path = OUT / f"{name}.png"
    page.screenshot(path=path, omit_background=True, clip={"x": 0, "y": 0, "width": STAGE, "height": STAGE})
    return path


def render(url: str, framing: str) -> tuple[Path, Path]:
    settings = FRAMINGS[framing]
    width, height = settings["window"]
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            channel="chrome", args=["--enable-gpu", "--ignore-gpu-blocklist"]
        )
        page = browser.new_page(
            viewport={"width": width, "height": height}, device_scale_factor=settings["scale"]
        )
        page.goto(url, wait_until="load")
        page.wait_for_selector('.stage[data-scene="ready"]', timeout=20_000)
        page.add_style_tag(content=ISOLATE)
        page.wait_for_timeout(4_000)  # the light finishes running down the cables
        closed = photograph(page, f"rack-closed-{framing}")
        page.evaluate(OPENED_AT, settings["line"])
        page.wait_for_timeout(5_000)  # the rack moves at its own pace, so let it arrive
        opened = photograph(page, f"rack-opened-{framing}")
        browser.close()
    if closed.read_bytes() == opened.read_bytes():
        raise RuntimeError(f"The {framing} rack never opened. Has the page layout changed?")
    return closed, opened


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--url", default="http://localhost:3000/", help="where the site is running")
    url = parser.parse_args().url

    OUT.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor() as pool:
        for paths in pool.map(lambda framing: render(url, framing), FRAMINGS):
            for path in paths:
                print(f"{path.name}  {path.stat().st_size / 1024:.0f}KB")


if __name__ == "__main__":
    main()
