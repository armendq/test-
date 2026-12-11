"""render.py <episode folder> frames <name> t1 t2 ...   -> <name>_<t>.jpg full-size frames in the episode folder
   render.py <episode folder> sheet <name> t1 t2 ...    -> <name>.jpg contact sheet of single frames
   render.py <episode folder> full t0 t1 out.mp4        -> a video part (1080x1920, 30 fps, no audio), frames round(t0*30) to round(t1*30) - 1
   render.py <episode folder> probe t1 t2 ...           -> window.probe(t) for each t
The HTTP root is the repo root, so the film imports the shared core kit (read only). The page is kit/film.html; the module is <episode>/film.js
(FILM=<path relative to kit/> renders another module, for example FILM=test_cast.js)."""
import sys, os, time, base64, io, subprocess, threading, functools, http.server
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self): self.send_header('Cache-Control', 'no-store'); super().end_headers()
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=ROOT)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
EPD = os.path.abspath(sys.argv[1]); mode = sys.argv[2]; EP = os.path.basename(EPD)
mod = os.environ.get('FILM', f'../{EP}/film.js')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 1080, 'height': 1920}); logs = []
    pg.on('console', lambda m: logs.append(m.text)); pg.on('pageerror', lambda e: logs.append('PAGEERROR ' + str(e)))
    pg.goto(f'http://127.0.0.1:{port}/crowdstoon/duo/kit/film.html?m=' + mod + os.environ.get('Q', ''))
    try: pg.wait_for_function('window.ready === true || window.err', timeout=180000)
    except Exception as e: print('timeout', e)
    err = pg.evaluate('window.err || ""')
    if err or not pg.evaluate('window.ready === true'): print('ERR', err, '\n'.join(logs[-12:])); sys.exit(1)
    def grab(t, q=0.95):
        r = pg.evaluate(f"(()=>{{try{{window.frame({t});return document.getElementById('out').toDataURL('image/jpeg',{q})}}catch(e){{return 'ERR '+e.stack}}}})()")
        if r.startswith('ERR'): print(f't={t}', r[:900]); sys.exit(1)
        return base64.b64decode(r.split(',', 1)[1])
    if mode == 'frames':
        name = sys.argv[3]
        for t in [float(x) for x in sys.argv[4:]]: open(os.path.join(EPD, f'{name}_{t:06.2f}.jpg'), 'wb').write(grab(t, 0.92))
        print('frames ok')
    elif mode == 'sheet':
        name = sys.argv[3]; ts = [float(x) for x in sys.argv[4:]]; tw, th = 324, 576; cols = min(6, len(ts)); rows = (len(ts) + cols - 1) // cols
        sheet = Image.new('RGB', (cols * (tw + 4), rows * (th + 4)), 'white'); d = ImageDraw.Draw(sheet); t0 = time.time()
        for i, t in enumerate(ts):
            im = Image.open(io.BytesIO(grab(t))).resize((tw, th), Image.LANCZOS); x, y = (i % cols) * (tw + 4), (i // cols) * (th + 4)
            sheet.paste(im, (x, y)); d.rectangle([x, y, x + 54, y + 16], fill='white'); d.text((x + 3, y + 2), f'{t:.2f}', fill=(200, 0, 0))
        sheet.save(os.path.join(EPD, f'{name}.jpg'), quality=88); print('sheet', name, len(ts), 'frames', round((time.time() - t0) / len(ts), 2), 's/frame')
    elif mode == 'probe':
        for t in [float(x) for x in sys.argv[3:]]: print(f'{t:6.2f}', pg.evaluate(f'window.probe({t})'))
    else:
        dur = pg.evaluate('window.DUR'); a, z, out = float(sys.argv[3]), min(float(sys.argv[4]), dur), sys.argv[5]
        n0, n1 = round(a * 30), round(z * 30)
        ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', '-r', '30', os.path.join(EPD, out)], stdin=subprocess.PIPE)
        t0 = time.time()
        for n in range(n0, n1):
            ff.stdin.write(grab(n / 30))
            if (n - n0) % 60 == 0: print('frame', n, round(time.time() - t0), 's', flush=True)
        ff.stdin.close(); ff.wait(); print('video ok', n1 - n0, 'frames', round(time.time() - t0), 's', out)
    if logs: print('console:', ' | '.join(logs[-5:])[:600])
    b.close()
