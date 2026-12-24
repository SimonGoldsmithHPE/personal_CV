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

# What must not be readable, in pixels of the original photos. Outlines are blurred, and boxes are
# painted over.
ROADSHOW_SCREEN = [(680, 231), (1108, 225), (1110, 470), (680, 469)]  # the slide
CLOSE_UP_WRISTBANDS = [
    (901, 3041), (924, 3083), (956, 3083), (1111, 3004), (1140, 2937),
    (1135, 2909), (1097, 2944), (1065, 2972), (994, 3025), (924, 3045),
]  # fmt: skip
CLOSE_UP_PASS_CODE = (1950, 3492, 2063, 3603)
ON_STAGE_PASS_CODE = (1055, 1337, 1093, 1370)
ON_STAGE_EXIT_SIGN = (0, 1344, 250, 1590)  # only because its light draws the eye

# The two portraits from TechJam share a shape, so they stand side by side as a pair. The second
# leaves out the slide on the screen beside the stage.
CLOSE_UP_CROP = (349, 301, 3935, 5680)
ON_STAGE_CROP = (0, 212, 1866, 3011)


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


def paint_over(photo: Image.Image, box: tuple[int, int, int, int], rows: int) -> None:
    """Cover a small area by joining up the rows of pixels above and below it. On wood, that also
    carries on the grain."""
    left, top, right, bottom = box
    width, height = right - left, bottom - top
    above = photo.crop((left, top - rows, right, top)).resize((width, 1), Image.Resampling.BOX)
    below = photo.crop((left, bottom, right, bottom + rows)).resize((width, 1), Image.Resampling.BOX)
    down = Image.linear_gradient("L").resize((width, height), Image.Resampling.BILINEAR)
    cover = Image.composite(below.resize((width, height)), above.resize((width, height)), down)

    # Soft edges, except where the area reaches the edge of the photo.
    soft = max(2, rows // 2)
    mask = Image.new("L", (width, height), 0)
    ImageDraw.Draw(mask).rectangle([left and soft, soft, width - soft, height - soft], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(soft / 2))
    photo.paste(cover, (left, top), mask)


def cool(photo: Image.Image) -> Image.Image:
    """Take the orange out of warm stage lighting, so that the grey jumper is grey. White stays white."""
    strengths = [1, 1.32, 1.5]  # red, green, blue
    return photo.point([round(255 * (1 - (1 - value / 255) ** strength)) for strength in strengths for value in range(256)])


def photos() -> list[Path]:
    """Prepare the photos of events, and the portrait beside the contact form."""
    roadshow = open_photo("AIRoadshow.jpeg")
    portrait = open_photo("SimonGoldsmith-v2.png")

    close_up = hide(open_photo("discover02.jpeg"), CLOSE_UP_WRISTBANDS, 24)
    paint_over(close_up, CLOSE_UP_PASS_CODE, 6)
    on_stage = open_photo("techjam01.jpeg")
    paint_over(on_stage, ON_STAGE_PASS_CODE, 3)
    paint_over(on_stage, ON_STAGE_EXIT_SIGN, 20)

    finished = {
        "photo-roadshow": (hide(roadshow, ROADSHOW_SCREEN, 32), [1280, 800]),
        "photo-techjam-close-up": (close_up.crop(CLOSE_UP_CROP), [960, 720, 480]),
        "photo-techjam-on-stage": (cool(on_stage.crop(ON_STAGE_CROP)), [960, 720, 480]),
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
