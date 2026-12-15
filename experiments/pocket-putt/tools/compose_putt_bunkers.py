"""Bake recessed bunkers over Kenney's Retro Textures Fantasy sand grain."""
from io import BytesIO
from pathlib import Path
from sys import argv
from zipfile import ZipFile

import numpy as np
from PIL import Image, ImageOps

ART = Path(__file__).resolve().parents[1] / "art"
SOURCE = "2D assets/Retro Textures Fantasy/PNG/floor_ground_sand.png"
SIZES = {"garden": (133, 78), "dunes": (229, 226), "water": (126, 48)}

with ZipFile(argv[1]) as archive:
    with Image.open(BytesIO(archive.read(SOURCE))) as source:
        tile = ImageOps.autocontrast(source.convert("L"), cutoff=2)
        tile = np.asarray(tile.resize((64, 64), Image.Resampling.BICUBIC), dtype=float) / 255

def bake(width, height):
    w, h = width * 3, height * 3
    yy, xx = np.mgrid[:h, :w]
    u, v = (xx+.5)*2/w-1, (yy+.5)*2/h-1
    r = np.hypot(u, v)
    # The outer alpha contour exactly follows the same ellipse as rolling drag.
    edge_distance = (1-r)*min(w,h)/2
    coverage = np.clip(edge_distance+.5, 0, 1)
    # The bank is cut into the turf: shaded near the upper edge, sunlit opposite.
    lighting = (u*.35 + v*.86)/np.maximum(.001, r)
    bank = np.exp(-((r-.91)/.075)**2) * lighting
    lip = np.exp(-((r-.979)/.019)**2)
    tx = xx % 128
    ty = yy % 128
    grain = tile[np.minimum(ty, 127-ty), np.minimum(tx, 127-tx)]
    # Light rake grooves read as a soft material cue rather than obstacles.
    phase = (yy+.034*(xx-w*.52)**2/w+6*np.sin(xx/w*np.pi))*2*np.pi/32
    grooves = np.cos(phase)**9 * np.clip((.96-r)/.15,0,1)
    shade = (grain-.5)*24 + bank*49 - lip*13 + grooves*7
    base = np.array([224, 199, 144])
    rgb = np.clip(base[None,None,:]+shade[:,:,None],0,255)
    rgba = np.dstack((rgb,coverage*255)).astype("uint8")
    return Image.fromarray(rgba).resize((width*2,height*2), Image.Resampling.LANCZOS)

for theme, size in SIZES.items():
    bake(*size).save(ART / f"golf_bunker_{theme}.png", optimize=True)
