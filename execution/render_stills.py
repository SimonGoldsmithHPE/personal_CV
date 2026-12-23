#!/usr/bin/env python3
"""Photograph the 3D rack, for the still pictures that show before it loads and for sharing.

Run this again whenever the look of the rack changes, then convert the results:

    npm run build && npm start                                 # in one terminal
    .venv/bin/python execution/render_stills.py                # in another
    .venv/bin/python execution/prepare_photos.py

It uses the Google Chrome that is already installed, so no browser is downloaded.

Outputs, in .tmp/stills/. The pictures of the rack are square, with a transparent background:
    rack-closed-wide.png      the opening, as framed beside the headline
    rack-closed-narrow.png    the opening, as framed above the headline on a phone
    rack-opened-wide.png      all five layers, separated
    rack-opened-narrow.png    the same, as framed on a phone
    share.png                 the opening with larger words, which LinkedIn and others show with a link
"""

import argparse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from playwright.sync_api import Browser, Page, Playwright, sync_playwright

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
    .stage-still, .turn, .captions, .rest, header, footer {{ visibility: hidden !important; }}
"""

# The opening again, with larger words and all of the rack, because many people see it as a thumbnail.
SHARE_WINDOW = (1200, 630)
SHARE = """
    :root { --stage-height: 724px !important; --gutter: 64px !important; }
    nav, footer, .turn, .actions, .rest, nextjs-portal { display: none !important; }
    .stage { position: absolute !important; inset: -47px auto auto 574px !important; width: 724px !important; margin: 0 !important; }
    .captions { width: auto !important; margin: 0 !important; }
    .caption-opening { min-height: 630px !important; padding-block: 0 60px !important; justify-content: flex-end !important; }
    .site-header { padding-top: 54px !important; }
    .site-name { font-size: 35px !important; }
    .headline { font-size: 68px !important; }
    .introduction { max-width: none !important; margin-top: 24px !important; font-size: 25px !important; line-height: 1.35 !important; }
"""

# Swaps the introduction for the job title, one line for each part.
SHARE_WORDS = """
    () => {
      const profile = JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent);
      const introduction = document.querySelector('.introduction');
      introduction.style.whiteSpace = 'pre-line';
      introduction.textContent = profile.mainEntity.jobTitle.replace(', ', ',\\n');
    }
"""

# The moment when the stack has finished separating and no layer has slid out yet. The share is
# DRAWN_BACK divided by OPENING in story.ts.
OPENED_AT = """
    (line) => {
      const caption = document.querySelector('[data-layer]').getBoundingClientRect().top + scrollY;
      window.scrollTo(0, 0.625 * (caption - line * innerHeight));
    }
"""


def open_browser(playwright: Playwright) -> Browser:
    return playwright.chromium.launch(channel="chrome", args=["--enable-gpu", "--ignore-gpu-blocklist"])


def open_page(browser: Browser, url: str, window: tuple[int, int], scale: float, style: str) -> Page:
    """Open the site with extra styles, and wait until the rack has loaded."""
    width, height = window
    page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=scale)
    page.goto(url, wait_until="load")
    page.wait_for_selector('.stage[data-scene="ready"]', timeout=20_000)
    page.add_style_tag(content=style)
    return page


def photograph(page: Page, name: str) -> Path:
    path = OUT / f"{name}.png"
    page.screenshot(path=path, omit_background=True, clip={"x": 0, "y": 0, "width": STAGE, "height": STAGE})
    return path


def render(url: str, framing: str) -> list[Path]:
    settings = FRAMINGS[framing]
    with sync_playwright() as playwright:
        browser = open_browser(playwright)
        page = open_page(browser, url, settings["window"], settings["scale"], ISOLATE)
        page.wait_for_timeout(4_000)  # the light finishes running down the cables
        closed = photograph(page, f"rack-closed-{framing}")
        page.evaluate(OPENED_AT, settings["line"])
        page.wait_for_timeout(5_000)  # the rack moves at its own pace, so let it arrive
        opened = photograph(page, f"rack-opened-{framing}")
        browser.close()
    if closed.read_bytes() == opened.read_bytes():
        raise RuntimeError(f"The {framing} rack never opened. Has the page layout changed?")
    return [closed, opened]


def render_share(url: str) -> list[Path]:
    path = OUT / "share.png"
    with sync_playwright() as playwright:
        browser = open_browser(playwright)
        page = open_page(browser, url, SHARE_WINDOW, 2, SHARE)
        page.evaluate(SHARE_WORDS)
        page.wait_for_timeout(4_000)
        page.screenshot(path=path)
        browser.close()
    return [path]


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--url", default="http://localhost:3000/", help="where the site is running")
    url = parser.parse_args().url

    OUT.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor() as pool:
        jobs = [pool.submit(render, url, framing) for framing in FRAMINGS]
        jobs.append(pool.submit(render_share, url))
        for path in [path for job in jobs for path in job.result()]:
            print(f"{path.name}  {path.stat().st_size / 1024:.0f}KB")


if __name__ == "__main__":
    main()
