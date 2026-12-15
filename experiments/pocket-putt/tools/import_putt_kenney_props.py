"""Generate Pocket Putt's small atlas sprites from the Kenney Minigolf Kit archive."""
from io import BytesIO
from pathlib import Path
from sys import argv
from zipfile import ZipFile
from PIL import Image, ImageDraw

ART = Path(__file__).resolve().parents[1] / "art"
MINIGOLF = "3D assets/Minigolf Kit/Previews/"
FOREST = "3D assets/Mini Forest/Previews/"
SPRITES = {
    "flag_ruby": MINIGOLF+"flag-red", "flag_navy": MINIGOLF+"flag-blue", "flag_jade": MINIGOLF+"flag-green",
    "landmark_mill": MINIGOLF+"windmill", "landmark_keep": MINIGOLF+"castle", "landmark_arch": MINIGOLF+"tunnel-wide",
    "verge_tree": FOREST+"tree", "verge_rocks": FOREST+"rocks-low", "verge_reeds": FOREST+"plant",
}

with ZipFile(argv[1]) as archive:
    for dest, name in SPRITES.items():
        src = name + ".png"
        with Image.open(BytesIO(archive.read(src))) as image:
            rgba = image.convert("RGBA")
            cropped = rgba.crop(rgba.getchannel("A").getbbox())
            cropped.save(ART / f"golf_{dest}.png", optimize=True)

# A crisp cup sits over the tee texture, without a glow obscuring its center.
face = Image.new("RGBA",(192,192))
draw = ImageDraw.Draw(face)
draw.ellipse((4,4,187,187), fill=(20,42,38,235))
draw.ellipse((10,10,181,181), fill=(229,223,174,255))
draw.ellipse((24,24,167,167), fill=(43,60,55,255))
draw.ellipse((32,36,159,162), fill=(9,23,24,255))
face.resize((64,64),Image.Resampling.LANCZOS).save(ART / "golf_socket.png",optimize=True)
