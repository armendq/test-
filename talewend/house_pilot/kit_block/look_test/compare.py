"""compare.py <out.png> -> the comparison image of the block look test (CONCEPT.md F14): the same three shots, the current cast on the
left and the block cast on the right, one row per shot. Run from look_test/ after:
   KIT=current python3 render.py frames cmp_current 2.9 5.0 10.7      and      python3 render.py frames cmp_block 2.9 5.0 10.7
Env SRC=<folder> reads the frames from another folder. The frames are the film's own pictures at the same times: nothing is retouched."""
import sys, os, subprocess
from PIL import Image, ImageDraw, ImageFont
SRC = os.environ.get('SRC', '.'); out = sys.argv[1] if len(sys.argv) > 1 else 'block_vs_current.png'
T = [(2.9, 'SHOT 1  the hall, the key slides under his door'), (5.0, 'SHOT 2  on his bed in his bike helmet'), (10.7, 'SHOT 3  she plugs in the night-light')]
def font(size, bold=True):
    p = subprocess.run(['fc-match', '-f', '%{file}', 'Inter:bold' if bold else 'Inter'], capture_output=True, text=True).stdout.strip()
    return ImageFont.truetype(p, size) if p else ImageFont.load_default()
cw, ch, gap, pad, head, rowh = 522, 928, 12, 12, 112, 44
Wd = pad * 2 + cw * 2 + gap; Ht = head + len(T) * (rowh + ch) + pad
im = Image.new('RGB', (Wd, Ht), (11, 16, 40)); d = ImageDraw.Draw(im)
d.text((pad, 12), 'THE HOUSE THAT KEEPS THINGS · LOOK TEST · NOT POSTED', font=font(22), fill=(244, 235, 221))
for i, (name, col) in enumerate((('CURRENT CAST  kit/', (190, 200, 230)), ('BLOCK CAST  kit_block/', (255, 185, 94)))):
    x = pad + i * (cw + gap); d.rounded_rectangle([x, 50, x + cw, 50 + 48], 10, fill=(24, 32, 70)); d.text((x + cw / 2, 74), name, font=font(26), fill=col, anchor='mm')
for r, (t, label) in enumerate(T):
    y = head + r * (rowh + ch); d.text((pad, y + rowh / 2), label, font=font(21), fill=(244, 235, 221), anchor='lm')
    for i, k in enumerate(('current', 'block')):
        f = Image.open(f'{SRC}/cmp_{k}_{t:06.2f}.jpg').convert('RGB').resize((cw, ch), Image.LANCZOS); im.paste(f, (pad + i * (cw + gap), y + rowh))
im.save(out, optimize=True); print(out, im.size, os.path.getsize(out), 'bytes')
