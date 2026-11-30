"""Thumbnail 1280x720 for the Night Bus rides 1 to 12 film, drawn with the series code.
usage: STUDIO_W=1280 STUDIO_H=720 python3 thumb.py out.png"""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scenes import *   # nkit chain: base, ep2 (fox), ep5 (ghost), nkit (snowp), ep12 (tortp)

OUT = sys.argv[1]
surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(surf)


def sky(top=hx('0B1026'), bot=hx('2A3470'), n=70, seed=7, ymax=None):
    c.set_source(grad(0, 0, 0, H, [(0, top), (1, bot)])); c.rectangle(0, 0, W, H); c.fill()
    r = random.Random(seed); ymax = ymax or H
    for _ in range(n):
        x, y, rad = r.uniform(0, W), r.uniform(0, ymax), r.uniform(1.6, 3.6)
        c.new_path(); c.arc(x, y, rad, 0, 2 * math.pi); rgb(c, WHITE, r.uniform(0.35, 0.85)); c.fill()


def moon(x, y, R):
    gl = cairo.RadialGradient(x, y, R * 0.5, x, y, R * 3.4)
    gl.add_color_stop_rgba(0, 1, 0.95, 0.75, 0.36); gl.add_color_stop_rgba(1, 1, 0.95, 0.75, 0)
    c.set_source(gl); c.rectangle(0, 0, W, H); c.fill()
    wcirc(c, x, y, R, 'moon', 0, amp=1.5); rgb(c, hx('FFF3C4')); c.fill()


def skyline(gy, seed=3):
    r = random.Random(seed); x = -40
    while x < W + 40:
        w = r.uniform(90, 150); h = r.uniform(110, 250)
        c.rectangle(x, gy - h, w, h); rgb(c, hx('232D61')); c.fill()
        for _ in range(6):
            if r.random() < 0.55:
                c.rectangle(x + 10 + r.random() * (w - 36), gy - h + 14 + r.random() * (h - 60), 14, 20)
                rgb(c, hx('FFD98A'), 0.75); c.fill()
        x += w + r.uniform(8, 30)


def road(gy):
    c.rectangle(0, gy, W, H - gy); c.set_source(grad(0, gy, 0, H, [(0, hx('1C2347')), (1, hx('0D1230'))])); c.fill()
    c.rectangle(0, gy, W, 8); rgb(c, hx('3B4680')); c.fill()
    for x in range(-40, W, 170):
        rrect(c, x, gy + 92, 96, 12, 6); rgb(c, hx('FFE7A8'), 0.35); c.fill()


gy = 590
sky(n=80, seed=9, ymax=gy - 40)
moon(150, 95, 46)
skyline(gy, seed=4)
road(gy)
s = float(os.environ.get("BUS_S", 0.72))
bus_ext(c, 0, 0.0, 24, gy - 484 * s - 3, s=s, door=1.0, otto=('open', 'smile'), look=(1, 0.2), passenger=False)
# the queue at the stop: ghost, snowman, fox cub, snail
ghost(c, 812, gy - 4, 0.62, 'tg', 0, 0.0, own=True, look=(-1, 0))
snowp(c, 948, gy - 2, 0.62, 'ts', 0, 0.0, mood='worried', look=(-1, 0))
fox(c, 1078, gy - 2, 0.6, 'tf', 0, face=-1, look=(-1, 0))
snail(c, 712, gy + 78, 0.7, 'tn', 0, face=-1, ticket=True, look=(-1, -0.4))
# three words
c.select_font_face(SERIF, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
for line, y, size, col in (("12 rides", 158, 150, CREAMT), ("home", 310, 170, GOLD)):
    c.set_font_size(size); w = c.text_extents(line)[4]; x = 962 - w / 2
    rgb(c, hx('05081A'), 0.9); c.move_to(x + 5, y + 6); c.show_text(line); c.new_path()
    rgb(c, col); c.move_to(x, y); c.show_text(line); c.new_path()
surf.write_to_png(OUT); print(W, H, OUT)
