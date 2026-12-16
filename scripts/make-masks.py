"""Turn the image-to-ascii exports in assets/ into small grayscale density masks for the fluid ASCII canvases.

Glyph brightness is blurred to about one character cell, so each mask is a silhouette whose grey level is the
local ink density. Watermark and edge artifacts are blanked first. HTML exports are read character by character
(each glyph's green level is its density). Run: python -I scripts/make-masks.py
"""
import html
import re
from pathlib import Path
from PIL import Image, ImageFilter, ImageChops

SRC = Path(__file__).resolve().parents[2] / "assets" / "logo"
OUT = Path(__file__).resolve().parents[1] / "public" / "masks"

# name: (source file, extra (x0, y0, x1, y1) boxes to blank, in source px)
MASKS = {
    "bolt": ("ascii-art-2026-12-16-07-02-09.png", []),
    "hand": ("ascii-art-2026-12-16-07-26-07.png", []),
    "knot": ("ascii-art-2026-12-16-07-37-11.png", []),
    "globe": ("ascii-art-2026-12-16-07-45-29.png", []),
    "foge": ("ascii-art-2026-12-16-08-22-45.png", [(0, 0, 1784, 120), (0, 0, 70, 1071)]),  # stray top line + left 'f' column
}
# name: HTML export (a <pre> of <span style="color:#rrggbb">glyphs</span>), relative to assets/
HTML_MASKS = {"method": "methodology.html"}

def build_html(name, file):
    src = (SRC.parent / file).read_text(encoding="utf8")
    pre = re.search(r"<pre[^>]*>(.*?)</pre>", src, re.S).group(1)
    rows = []
    for line in pre.split("\n"):
        row = []
        for m in re.finditer(r'<span style="color:#([0-9a-f]{6})">(.*?)</span>|([^<]+)', line, re.S):
            if m.group(1):
                green = int(m.group(1)[2:4], 16)
                row += [0 if ch == " " else green for ch in html.unescape(m.group(2))]
            else:
                row += [0] * len(html.unescape(m.group(3)))
        rows.append(row)
    width = max(len(r) for r in rows)
    # One glyph is about twice as tall as wide, so each character becomes a 1x2 block of pixels.
    g = Image.new("L", (width, len(rows) * 2))
    for y, r in enumerate(rows):
        for x, v in enumerate(r):
            g.putpixel((x, y * 2), v); g.putpixel((x, y * 2 + 1), v)
    g = g.crop(g.point(lambda v: 255 if v > 40 else 0).getbbox())
    scale = 260 / max(g.size)
    g = g.resize((round(g.width * scale), round(g.height * scale)), Image.BICUBIC).filter(ImageFilter.GaussianBlur(1.5))
    g.save(OUT / f"{name}.png", optimize=True)
    return g.size

def build(name, file, blanks):
    im = Image.open(SRC / file).convert("RGB")
    w, h = im.size
    g = ImageChops.subtract(im.getchannel("G"), Image.new("L", im.size, 20))  # remove the dark ground
    for box in blanks + [(0, h - 60, w // 2, h)]:  # watermark sits bottom-left on every export
        g.paste(0, box)
    bbox = g.point(lambda v: 255 if v > 40 else 0).getbbox()
    g = g.crop(bbox).filter(ImageFilter.GaussianBlur(9))
    g = g.point(lambda v: min(255, int(v * 3.2)))  # blurred glyphs are dim; lift so solid areas reach ~1.0
    scale = 260 / max(g.size)
    g = g.resize((max(1, round(g.width * scale)), max(1, round(g.height * scale))), Image.LANCZOS)
    g.save(OUT / f"{name}.png", optimize=True)
    return g.size

if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for name, (file, blanks) in MASKS.items():
        size = build(name, file, blanks)
        assert size[0] > 50 and size[1] > 50, f"{name} mask collapsed: {size}"
        print(name, size)
    for name, file in HTML_MASKS.items():
        size = build_html(name, file)
        assert size[0] > 50 and size[1] > 50, f"{name} mask collapsed: {size}"
        print(name, size)
