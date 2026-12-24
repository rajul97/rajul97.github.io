"""Compresses renders and bakes into public/. Run: python3 blender/scripts/publish_assets.py <folder with depth.png>"""
import os, shutil, sys
import cv2, numpy as np
from PIL import Image, ImageFilter
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")); src = sys.argv[1]
def clean(path):
    im = Image.open(path); a = np.array(im); n, lab, st, _ = cv2.connectedComponentsWithStats((a[..., 3] > 25).astype(np.uint8)); keep = cv2.dilate((lab == 1 + st[1:, 4].argmax()).astype(np.uint8), np.ones((9, 9)))
    a[..., 3] = a[..., 3] * keep; return Image.fromarray(a)
clean("blender/renders/portrait-base.png").save("public/portrait/base.webp", quality=88)
clean("blender/renders/portrait-code.png").save("public/portrait/still.webp", quality=86)
Image.open(os.path.join(src, "depth.png")).convert("L").save("public/portrait/depth.webp", quality=80)
Image.open("blender/renders/world.png").convert("RGB").save("public/models/world.webp", quality=80)
for n in ("room", "props"): Image.open(f"blender/exports/bake-{n}.png").convert("RGB").filter(ImageFilter.MedianFilter(3)).save(f"public/models/{n}.webp", quality=82)
shutil.copy("blender/exports/world.glb", "public/models/world.glb")
bg = Image.open("blender/renders/world.png").convert("RGB").resize((1200, 675)).crop((0, 20, 1200, 650)).point(lambda v: int(v * .45))
f = clean("blender/renders/portrait-code.png"); f = f.resize((540, int(540 * f.height / f.width))); bg.paste(f, (640, 630 - f.height), f); bg.save("public/og.jpg", quality=85)
