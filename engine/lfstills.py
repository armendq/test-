"""usage: STUDIO_W=1920 STUDIO_H=1080 STUDIO_FPS=24 python3 stills.py <out.jpg> <cols> id1,id2,... [fracs]"""
import sys
import cairocffi as cairo
from lib import W, H, FPS
import scenes
from PIL import Image
out, cols, ids = sys.argv[1], int(sys.argv[2]), sys.argv[3].split(',')
fr = [float(x) for x in sys.argv[4].split(',')] if len(sys.argv) > 4 else [0.0, 0.5, 0.94]
ts = []
for sid in ids:
    s = scenes.SH[sid]
    for u in fr: ts.append(s['a'] + (s['b'] - s['a']) * u + (0.35 if u == 0 and s['a'] > 0 else 0))
surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); ctx = cairo.Context(surf)
tw_, th_ = 480, 270
rows = (len(ts) + cols - 1) // cols
sheet = Image.new('RGB', (cols * tw_, rows * th_), 'black')
for k, t in enumerate(ts):
    ctx.save(); ctx.set_source_rgb(0, 0, 0); ctx.paint(); ctx.restore()
    scenes.draw(ctx, t, int(round(t * FPS)))
    im = Image.frombuffer('RGBA', (W, H), bytes(surf.get_data()), 'raw', 'BGRA', 0, 1).convert('RGB')
    sheet.paste(im.resize((tw_, th_), Image.LANCZOS), ((k % cols) * tw_, (k // cols) * th_))
sheet.save(out, quality=85); print('ok', len(ts))
