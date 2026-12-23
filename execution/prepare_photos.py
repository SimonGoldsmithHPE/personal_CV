#!/usr/bin/env python3
"""Turn the private original photos into the small, web-ready images the site uses.

The originals live in photos/, which is never committed. This script writes only
finished images to public/images/, with all camera metadata removed.

Usage (from the project root):
    python3 -m venv .venv && .venv/bin/pip install -r execution/requirements.txt
    .venv/bin/python execution/prepare_photos.py

Outputs:
    public/images/portrait-map.webp  Light and dark map that sets the size of each hole in
                                     the rack door. One grey pixel per sample, so it is tiny.
    public/images/rack-*.avif        Still pictures of the 3D rack, converted from the renders
                                     that render_stills.py leaves in .tmp/stills/. They show
                                     first, before the 3D version loads, and stay for visitors
                                     who turn motion off.
    public/images/rack-*-narrow.webp The same, for browsers from before 2023 without AVIF.
    public/images/photo-*.avif       The photos on the page, and .webp copies for those browsers.
    public/images/share.jpg          What LinkedIn and others show with a link to the site, also from
                                     a render in .tmp/stills/.
"""

from io import BytesIO
from pathlib import Path

from PIL import Image, ImageChops, ImageCms, ImageDraw, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent.parent
PHOTOS = ROOT / "photos"
STILLS = ROOT / ".tmp" / "stills"
OUT = ROOT / "public" / "images"

# Shape of the perforated part of the door (width / height). Keep in step with DOOR in
# src/components/stack/scene/dimensions.ts.
DOOR_ASPECT = 2.06 / 4.0
MAP_WIDTH = 192  # about two samples for every hole across the door

# The slides on these screens aren't for publication, so they are blurred until nothing can be read.
# Each outline follows the edge of the screen, in pixels of the original photo.
ROADSHOW_SCREEN = [(680, 231), (1108, 225), (1110, 470), (680, 469)]
TECHJAM_SCREEN = [(285, 84), (619, 3), (640, 86), (640, 197), (521, 208), (521, 220), (285, 241)]
DISCOVER_BADGE = [(168, 398), (194, 392), (198, 420), (172, 427)]  # the code on the event pass


def darken_backdrop(face: Image.Image) -> Image.Image:
    """Darken the blurred room behind the head. Dark areas make large holes, so more of the
    coloured cable shows on both sides while the face itself is untouched."""
    width, height = face.size
    keep = Image.new("L", face.size, 0)
    draw = ImageDraw.Draw(keep)
    # Head and neck, then shoulders, as shares of the cropped picture.
    draw.ellipse([0.17 * width, 0.07 * height, 0.85 * width, 0.60 * height], fill=255)
    draw.polygon(
        [(0, 0.68 * height), (0.33 * width, 0.5 * height), (0.7 * width, 0.5 * height), (width, 0.66 * height), (width, height), (0, height)],
        fill=255,
    )
    keep = keep.filter(ImageFilter.GaussianBlur(width * 0.035))
    darker = face.point(lambda value: round(value * 0.3))
    return Image.composite(face, ImageChops.darker(face, darker), keep)


def portrait_map() -> Path:
    """Crop the studio portrait to the door and strengthen the features that make it recognisable."""
    source = Image.open(PHOTOS / "SimonGoldsmith-v2.png").convert("L")
    width, height = source.size

    crop_width = round(height * DOOR_ASPECT)
    centre_x = round(width * 0.518)  # the face sits slightly right of centre
    left = max(0, min(width - crop_width, centre_x - crop_width // 2))
    face = source.crop((left, 0, left + crop_width, height))

    # Local contrast first (wide radius), then edges (narrow radius), so that the glasses,
    # eyes and mouth survive being reduced to a grid of holes.
    face = ImageOps.autocontrast(face, cutoff=(1, 1))
    face = face.filter(ImageFilter.UnsharpMask(radius=60, percent=45, threshold=0))
    face = face.filter(ImageFilter.UnsharpMask(radius=7, percent=130, threshold=0))

    face = darken_backdrop(face)

    size = (MAP_WIDTH, round(MAP_WIDTH / DOOR_ASPECT))
    face = face.resize(size, Image.Resampling.LANCZOS)

    path = OUT / "portrait-map.webp"
    face.convert("RGB").save(path, "WEBP", quality=92, method=6)
    return path


def open_photo(name: str) -> Image.Image:
    """Open an original with its colours converted to the ones every screen can show."""
    photo = Image.open(PHOTOS / name)
    if profile := photo.info.get("icc_profile"):
        standard = ImageCms.createProfile("sRGB")
        photo = ImageCms.profileToProfile(photo, ImageCms.ImageCmsProfile(BytesIO(profile)), standard, outputMode="RGB")
        photo.info.pop("icc_profile", None)
    return photo.convert("RGB")


def hide(photo: Image.Image, outline: list[tuple[int, int]], tile: int) -> Image.Image:
    """Replace everything inside an outline with a soft blur of itself.

    The area is first averaged into large tiles, so the detail is gone and not merely smeared.
    Only pixels inside the outline are averaged. Otherwise the dark frame of a screen would
    bleed into it and look like a smudge.
    """
    mask = Image.new("L", photo.size, 0)
    ImageDraw.Draw(mask).polygon(outline, fill=255)
    grid = (photo.width // tile, photo.height // tile)
    share = mask.resize(grid, Image.Resampling.BOX)
    tiles = Image.composite(photo, Image.new("RGB", photo.size), mask).resize(grid, Image.Resampling.BOX)

    inside = {}
    for y in range(grid[1]):
        for x in range(grid[0]):
            if (covered := share.getpixel((x, y))) > 60:
                inside[x, y] = [min(255, round(value * 255 / covered)) for value in tiles.getpixel((x, y))]
    average = tuple(round(sum(colour[i] for colour in inside.values()) / len(inside)) for i in range(3))
    for y in range(grid[1]):
        for x in range(grid[0]):
            tiles.putpixel((x, y), tuple(inside.get((x, y), average)))

    soft = tiles.resize(photo.size, Image.Resampling.BICUBIC).filter(ImageFilter.GaussianBlur(tile * 0.4))
    return Image.composite(soft, photo, mask.filter(ImageFilter.GaussianBlur(0.8)))


def photos() -> list[Path]:
    """Prepare the photos of events, and the portrait beside the contact form."""
    roadshow = open_photo("AIRoadshow.jpeg")
    techjam = open_photo("IMG_2610.png")
    discover = open_photo("IMG_2609.png")
    portrait = open_photo("SimonGoldsmith-v2.png")

    discover = ImageOps.autocontrast(hide(discover, DISCOVER_BADGE, 6).convert("L"), cutoff=(0.5, 0.5))
    finished = {
        "photo-roadshow": (hide(roadshow, ROADSHOW_SCREEN, 32), [1280, 800]),
        "photo-techjam": (hide(techjam, TECHJAM_SCREEN, 20), [640]),
        "photo-discover": (discover.convert("RGB"), [457]),
        "photo-portrait": (portrait.crop((0, 90, 1034, 1383)), [900]),
    }
    written = []
    for name, (photo, widths) in finished.items():
        for width in widths:
            size = (width, round(photo.height * width / photo.width))
            copy = photo if size == photo.size else photo.resize(size, Image.Resampling.LANCZOS)
            path = OUT / f"{name}-{width}.avif"
            copy.save(path, "AVIF", quality=58, speed=3)
            written.append(path)
        path = OUT / f"{name}.webp"
        copy.save(path, "WEBP", quality=72, method=6)
        written.append(path)
    return written


def stills() -> list[Path]:
    """Compress the transparent renders of the 3D rack."""
    written = []
    for source in sorted(STILLS.glob("rack-*.png")):
        image = Image.open(source).convert("RGBA")
        path = OUT / f"{source.stem}.avif"
        image.save(path, "AVIF", quality=55, speed=3)
        written.append(path)
        if source.stem.endswith("narrow"):
            path = OUT / f"{source.stem}.webp"
            image.save(path, "WEBP", quality=70, alpha_quality=80, method=6)
            written.append(path)
    return written


def share() -> list[Path]:
    """Reduce the share image to the size that sites ask for. It is a JPEG because all of them accept one."""
    source = STILLS / "share.png"
    if not source.exists():
        return []
    path = OUT / "share.jpg"
    image = Image.open(source).convert("RGB").resize((1200, 630), Image.Resampling.LANCZOS)
    image.save(path, "JPEG", quality=86, optimize=True, progressive=True)
    return [path]


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for path in [portrait_map(), *photos(), *stills(), *share()]:
        with Image.open(path) as image:
            size = f"{image.width}x{image.height}"
        print(f"{path.relative_to(ROOT)}  {size}  {path.stat().st_size / 1024:.0f}KB")


if __name__ == "__main__":
    main()
