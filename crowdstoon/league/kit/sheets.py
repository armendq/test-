"""sheets.py <video> <prefix> [fps] -> <prefix>_NN.jpg contact sheets of the film at 2 pictures a second (30 per sheet, each labelled with its second). Copied from the town kit template."""
import sys, subprocess, os, glob, shutil
from PIL import Image, ImageDraw
v, pre = sys.argv[1], sys.argv[2]; fps = float(sys.argv[3]) if len(sys.argv) > 3 else 2.0; d = pre + '_tmp'; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', v, '-vf', f"select='not(mod(n\\,{int(round(30 / fps))}))',scale=324:576", '-vsync', '0', '-q:v', '3', f'{d}/%04d.jpg'], check=True)
fs = sorted(glob.glob(f'{d}/*.jpg')); per = 30
for s in range(0, len(fs), per):
    part = fs[s:s + per]; cols = 6; rows = (len(part) + cols - 1) // cols; sh = Image.new('RGB', (cols * 328, rows * 580), 'white'); dr = ImageDraw.Draw(sh)
    for i, f in enumerate(part):
        x, y = (i % cols) * 328, (i // cols) * 580; sh.paste(Image.open(f), (x, y)); t = (s + i) / fps; dr.rectangle([x, y, x + 50, y + 15], fill='white'); dr.text((x + 3, y + 2), f'{t:.1f}', fill=(200, 0, 0))
    sh.save(f'{pre}_{s // per + 1:02d}.jpg', quality=85)
shutil.rmtree(d); print(len(fs), 'pictures on', (len(fs) + per - 1) // per, 'sheets')
