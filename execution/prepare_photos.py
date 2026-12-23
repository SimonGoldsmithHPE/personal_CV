#!/usr/bin/env python3
"""Turn the private original photos into the small, web-ready images the site uses.

The originals live in photos/, which is never committed. This script writes only
finished images to public/images/, with all camera metadata removed.

Usage (from the project root):
    python3 -m venv .venv && .venv/bin/pip install -r execution/requirements.txt
    .venv/bin/python execution/prepare_photos.py

Outputs:
    public/images/portrait-map.png   Light and dark map that sets the size of each hole in
                                     the rack door. One grey pixel per sample, so it is tiny.
    public/images/rack-*.avif        Still pictures of the 3D rack, converted from the renders
                                     that render_stills.py leaves in .tmp/stills/. They show
                                     first, before the 3D version loads, and stay for visitors
                                     who turn motion off.
    public/images/rack-*-narrow.webp The same, for browsers from before 2023 without AVIF.
"""

from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent.parent
PHOTOS = ROOT / "photos"
STILLS = ROOT / ".tmp" / "stills"
OUT = ROOT / "public" / "images"

# Shape of the perforated part of the door (width / height). Keep in step with DOOR in
# src/components/stack/scene/dimensions.ts.
DOOR_ASPECT = 2.06 / 4.0
MAP_WIDTH = 192  # about two samples for every hole across the door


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

    path = OUT / "portrait-map.png"
    face.save(path, optimize=True)
    return path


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


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for path in [portrait_map(), *stills()]:
        with Image.open(path) as image:
            size = f"{image.width}x{image.height}"
        print(f"{path.relative_to(ROOT)}  {size}  {path.stat().st_size / 1024:.0f}KB")


if __name__ == "__main__":
    main()
