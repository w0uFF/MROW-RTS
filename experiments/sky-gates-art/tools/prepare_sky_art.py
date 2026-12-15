"""Extract and prepare the Sky Gates subset of Kenney's CC0 art."""
import argparse
from pathlib import Path
from zipfile import ZipFile
from PIL import Image, ImageChops, ImageOps
from io import BytesIO

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("archive", type=Path)
parser.add_argument("--out", type=Path, default=Path("art"))
args = parser.parse_args()
args.out.mkdir(parents=True, exist_ok=True)

tappy = "2D assets/Tappy Plane/PNG/"
sky = "2D assets/Background Elements Remastered/Backgrounds/Elements/"
ui = "UI assets/UI Pack - Sci-fi/PNG/Extra/Double/"
assets = {
    "sky_hills": sky + "hillsLarge.png", "sky_mountains": sky + "mountains.png",
    "sky_clouds": sky + "cloudLayer1.png", "sky_rival": tappy + "Planes/planeBlue1.png",
    "sky_cap": ui + "panel_rectangle_screws.png",
    **{f"sky_plane{i}": tappy + f"Planes/planeYellow{i}.png" for i in range(1, 4)},
}
with ZipFile(args.archive) as source:
    for name, entry in assets.items():
        im = Image.open(BytesIO(source.read(entry))).convert("RGBA")
        im = im.crop(im.getbbox())
        if name == "sky_cap":
            alpha = im.getchannel("A")
            im = ImageOps.colorize(ImageOps.grayscale(im), "#6b461e", "#ffe4a0").convert("RGBA")
            im.putalpha(alpha)
        im.thumbnail((768, 384), Image.Resampling.LANCZOS)
        if name == "sky_clouds":
            w, h = im.size
            fade = Image.new("L", im.size)
            fade.putdata([
                round(255 * min(1, x / (w*.12), (w-1-x)/(w*.12)) *
                      min(1, (h-1-y)/(h*.44)))
                for y in range(h) for x in range(w)
            ])
            im.putalpha(ImageChops.multiply(im.getchannel("A"), fade))
        im.save(args.out / f"{name}.png", optimize=True)
    for folder in (tappy.rsplit("PNG/", 1)[0], sky.split("Backgrounds/")[0], ui.split("PNG/")[0]):
        name = folder.rstrip("/").split("/")[-1]
        entry = next(i for i in source.namelist() if i.rpartition("/")[0] == folder.rstrip("/") and 'license' in i.rsplit('/',1)[-1].lower())
        (args.out / f"LICENSE-{name}.txt").write_bytes(source.read(entry))
with (args.out / "sky_gates_kenney.atlas").open("w") as out:
    for name in sorted(assets):
        out.write(f'images {{\n  image: "/art/{name}.png"\n  sprite_trim_mode: SPRITE_TRIM_MODE_OFF\n}}\n')
    out.write('extrude_borders: 2\n')
