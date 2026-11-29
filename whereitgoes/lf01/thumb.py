import os
os.environ['STUDIO_W'] = '1280'; os.environ['STUDIO_H'] = '720'
from lfkit import *
from sc_open import sawblade, sawhorse
from PIL import Image
surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(surf)
sky(c, NIGHT, NIGHT2); stars(c, 0, 30, 4, 300)
skyline(c, 520, 5, hx('232A52'), hx('FFD27A'), 1.0, 200, 430, 0.4)
skyline(c, 534, 9, hx('171D3F'), hx('FFD27A'), 1.0, 100, 250, 0.45)
ground(c, 520, hx('2B2F45'))
for sx in (330, 900): sawhorse(c, sx, 560, 1.3)
c.new_path(); c.arc(1010, 470, 330, 0, 2 * math.pi); rgb(c, GOLD, 0.10); c.fill()
sawblade(c, 1075, 500, 205, 0.35, 1.0)
for i in range(16):
    r_ = random.Random(i * 3); a = r_.uniform(-3.0, -1.7); rr = r_.uniform(200, 380)
    c.new_path(); c.arc(1075 + math.cos(a) * rr, 500 + math.sin(a) * rr * 0.8, r_.uniform(6, 15), 0, 2 * math.pi); rgb(c, LUM); c.fill()
spruce(c, 1010, 480, 0.98, 'th', 0, face='o', eyes='big', look=(0.9, 0.2), rot=-math.pi / 2, lights=1.0, g=0.3, star=0.0, facer=104, fy=-470)
# headline, three words
c.save(); c.translate(430, 140); c.rotate(-0.035)
size = 118; c.select_font_face(CAP); c.set_font_size(size); w = c.text_extents("THEN WHAT?")[4]
rrect(c, -w / 2 - 44 + 12, -size * 0.72 + 14, w + 88, size * 1.44, 30); rgb(c, CORAL); c.fill()
rrect(c, -w / 2 - 44, -size * 0.72, w + 88, size * 1.44, 30); rgb(c, INK); c.fill()
txt(c, "THEN WHAT?", 0, size * 0.36, size, GOLD); c.restore()
im = Image.frombuffer('RGBA', (W, H), bytes(surf.get_data()), 'raw', 'BGRA', 0, 1).convert('RGB')
im.save('thumb.jpg', quality=92); print(im.size, os.path.getsize('thumb.jpg'))
