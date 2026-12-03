import os
os.environ['STUDIO_W'] = '1280'; os.environ['STUDIO_H'] = '720'
from k2 import *
from PIL import Image
surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(surf)
# one object: the envelope, eyes wide and looking sideways, a black bar across its return address. Plain warm background.
sky(c, hx('FFD98A'), hx('F7A54A')); glow(c, 820, 400, 720, WHITE, 0.35)
c.save(); c.translate(880, 425); c.rotate(-0.06); c.scale(1.36, 1.36)
w, h = 520, 340
c.rectangle(-w / 2 + 12, -h / 2 + 14, w, h); rgb(c, INK, 0.3); c.fill()
c.rectangle(-w / 2, -h / 2, w, h); fs(c, ENVC, 10)
c.new_path(); c.move_to(-w / 2 + 8, -h / 2 + 8); c.line_to(0, -h / 2 + 90); c.line_to(w / 2 - 8, -h / 2 + 8); rgb(c, ENVD); c.set_line_width(6); c.stroke()
stamp_generic(c, w / 2 - 62, -h / 2 + 66, 1.0)
for i in range(3): bar(c, -w / 2 + 24, -h / 2 + 30 + i * 34, 250 - i * 46, 27, 1)
fit(c, "SANTA", 60, 10, 50, 280, INK); fit(c, "NORTH POLE", 60, 62, 42, 280, INK)
facef(c, -130, 86, 92, 'o', (0.95, -0.25), 'big')
c.restore()
# headline, three words
c.save(); c.translate(330, 100); c.rotate(-0.035)
size = 92; c.select_font_face(CAP); c.set_font_size(size); wd = c.text_extents("WHO READS")[4]
rrect(c, -wd / 2 - 40 + 12, -size * 0.72 + 14, wd + 80, size * 1.44, 30); rgb(c, CORAL); c.fill()
rrect(c, -wd / 2 - 40, -size * 0.72, wd + 80, size * 1.44, 30); rgb(c, INK); c.fill()
txt(c, "WHO READS", 0, size * 0.36, size, GOLD); c.restore()
c.save(); c.translate(215, 248); c.rotate(-0.035)
c.select_font_face(CAP); c.set_font_size(size); wd = c.text_extents("THEM?")[4]
rrect(c, -wd / 2 - 40 + 12, -size * 0.72 + 14, wd + 80, size * 1.44, 30); rgb(c, CORAL); c.fill()
rrect(c, -wd / 2 - 40, -size * 0.72, wd + 80, size * 1.44, 30); rgb(c, INK); c.fill()
txt(c, "THEM?", 0, size * 0.36, size, WHITE); c.restore()
im = Image.frombuffer('RGBA', (W, H), bytes(surf.get_data()), 'raw', 'BGRA', 0, 1).convert('RGB')
im.save('thumb.jpg', quality=92); print(im.size, os.path.getsize('thumb.jpg'))
