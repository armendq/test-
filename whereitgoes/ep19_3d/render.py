"""render.py sheet <name> t1 t2 ...   -> <name>.jpg contact sheet of single frames
   render.py frames <name> t1 t2 ...  -> <name>_<t>.jpg full-size frames
   render.py cams <name> '<json>'    -> <name>.jpg, one trial camera per frame: [[t,[px,py,pz,lx,ly,lz,fov]],...]
   render.py full [t0 t1 out.mp4]    -> video.mp4 (1080x1920, 30 fps, no audio)"""
import sys, os, time, base64, io, subprocess, threading, functools, http.server
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
os.chdir(os.path.dirname(os.path.abspath(__file__)))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory='.')); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
mode = sys.argv[1]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 1080, 'height': 1920}); logs = []
    pg.on('console', lambda m: logs.append(m.text)); pg.on('pageerror', lambda e: logs.append('PAGEERROR ' + str(e)))
    pg.goto(f'http://127.0.0.1:{port}/film.html')
    try: pg.wait_for_function('window.ready === true || window.err', timeout=90000)
    except Exception as e: print('timeout', e)
    err = pg.evaluate('window.err || ""')
    if err or not pg.evaluate('window.ready === true'): print('ERR', err, '\n'.join(logs[-12:])); sys.exit(1)
    def grab(t, q=0.9):
        r = pg.evaluate(f"(()=>{{try{{window.frame({t});return document.getElementById('out').toDataURL('image/jpeg',{q})}}catch(e){{return 'ERR '+e.stack}}}})()")
        if r.startswith('ERR'): print(f't={t}', r[:900]); sys.exit(1)
        return base64.b64decode(r.split(',', 1)[1])
    if mode == 'sheet':
        name = sys.argv[2]; ts = [float(x) for x in sys.argv[3:]]; tw, th = 324, 576; cols = min(6, len(ts)); rows = (len(ts) + cols - 1) // cols
        sheet = Image.new('RGB', (cols * (tw + 4), rows * (th + 4)), 'white'); d = ImageDraw.Draw(sheet); t0 = time.time()
        for i, t in enumerate(ts):
            im = Image.open(io.BytesIO(grab(t))).resize((tw, th), Image.LANCZOS); x, y = (i % cols) * (tw + 4), (i // cols) * (th + 4)
            sheet.paste(im, (x, y)); d.rectangle([x, y, x + 54, y + 16], fill='white'); d.text((x + 3, y + 2), f'{t:.2f}', fill=(200, 0, 0))
        sheet.save(f'{name}.jpg', quality=88); print('sheet', name, len(ts), 'frames', round((time.time() - t0) / len(ts), 2), 's/frame')
    elif mode == 'cams':                 # render.py cams <name> '[[t,[px,py,pz,lx,ly,lz,fov]],...]'  -> one sheet, a trial camera per frame (film.js reads window.CAM)
        import json as _j
        name = sys.argv[2]; items = _j.loads(sys.argv[3]); tw, th = 324, 576; cols = min(6, len(items)); rows = (len(items) + cols - 1) // cols
        sheet = Image.new('RGB', (cols * (tw + 4), rows * (th + 4)), 'white'); d = ImageDraw.Draw(sheet)
        for i, (t, c) in enumerate(items):
            pg.evaluate(f'window.CAM = {_j.dumps(c)}'); im = Image.open(io.BytesIO(grab(t))).resize((tw, th), Image.LANCZOS); x, y = (i % cols) * (tw + 4), (i // cols) * (th + 4)
            sheet.paste(im, (x, y)); d.rectangle([x, y, x + 54, y + 16], fill='white'); d.text((x + 3, y + 2), f'{i}:{t:.2f}', fill=(200, 0, 0))
        sheet.save(f'{name}.jpg', quality=88); print('cams', name, len(items))
    elif mode == 'frames':
        name = sys.argv[2]
        for t in [float(x) for x in sys.argv[3:]]: open(f'{name}_{t:05.2f}.jpg', 'wb').write(grab(t, 0.92))
        print('frames ok')
    else:
        dur = pg.evaluate('window.DUR'); a = float(sys.argv[2]) if len(sys.argv) > 2 else 0.0; z = float(sys.argv[3]) if len(sys.argv) > 3 else dur
        n0, n1 = round(a * 30), round(z * 30); out = sys.argv[4] if len(sys.argv) > 4 else 'video.mp4'
        ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-pix_fmt', 'yuv420p', '-r', '30', out], stdin=subprocess.PIPE)
        t0 = time.time()
        for n in range(n0, n1):
            ff.stdin.write(grab(n / 30, 0.95))
            if (n - n0) % 150 == 0: print('frame', n, round(time.time() - t0), 's', flush=True)
        ff.stdin.close(); ff.wait(); print('video ok', n1 - n0, 'frames', round(time.time() - t0), 's')
    if logs: print('console:', ' | '.join(logs[-5:])[:600])
    b.close()
