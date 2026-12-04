"""render.py shots                    -> the shot list with start and end times
   render.py sheet <name> t1 t2 ...   -> <name>.jpg contact sheet (4 across, 480x270 each)
   render.py frames <name> t1 t2 ...  -> <name>_<t>.jpg full-size frames
   render.py full t0 t1 out.mp4       -> a part of the film (1920x1080, 24 fps, no audio, crf 14 intermediate)"""
import sys, os, time, base64, io, subprocess, threading, functools, http.server
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
os.chdir(os.path.dirname(os.path.abspath(__file__)))
FPS = 24
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory='.')); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
mode = sys.argv[1]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 1920, 'height': 1080}); logs = []
    pg.on('console', lambda m: logs.append(m.text)); pg.on('pageerror', lambda e: logs.append('PAGEERROR ' + str(e)))
    pg.goto(f'http://127.0.0.1:{port}/film.html')
    try: pg.wait_for_function('window.ready === true || window.err', timeout=150000)
    except Exception as e: print('timeout', e)
    err = pg.evaluate('window.err || ""')
    if err or not pg.evaluate('window.ready === true'): print('ERR', err, '\n'.join(logs[-12:])); sys.exit(1)
    def grab(t, q=0.9):
        r = pg.evaluate(f"(()=>{{try{{window.frame({t});return document.getElementById('out').toDataURL('image/jpeg',{q})}}catch(e){{return 'ERR '+e.stack}}}})()")
        if r.startswith('ERR'): print(f't={t}', r[:900]); sys.exit(1)
        return base64.b64decode(r.split(',', 1)[1])
    if mode == 'shots':
        for s in pg.evaluate('window.SHOTS'): print(s)
        print('dur', pg.evaluate('window.DUR'))
    elif mode == 'sheet':
        name = sys.argv[2]; ts = [float(x) for x in sys.argv[3:]]; tw, th = 480, 270; cols = min(4, len(ts)); rows = (len(ts) + cols - 1) // cols
        sheet = Image.new('RGB', (cols * (tw + 4), rows * (th + 4)), 'white'); d = ImageDraw.Draw(sheet); t0 = time.time()
        for i, t in enumerate(ts):
            im = Image.open(io.BytesIO(grab(t))).resize((tw, th), Image.LANCZOS); x, y = (i % cols) * (tw + 4), (i // cols) * (th + 4)
            sheet.paste(im, (x, y)); d.rectangle([x, y, x + 50, y + 14], fill='white'); d.text((x + 3, y + 1), f'{t:.1f}', fill=(200, 0, 0))
        sheet.save(f'{name}.jpg', quality=88); print('sheet', name, len(ts), 'frames', round((time.time() - t0) / len(ts), 2), 's/frame')
    elif mode == 'patch':            # patch out.mp4 n0 n1 [n0 n1 ...]: frame ranges, one clip per range: <out>_<n0>.mp4
        out = sys.argv[2]; rs = [int(x) for x in sys.argv[3:]]
        for n0, n1 in zip(rs[0::2], rs[1::2]):
            ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-pix_fmt', 'yuv420p', '-r', str(FPS), f'{out}_{n0:05d}.mp4'], stdin=subprocess.PIPE)
            for n in range(n0, n1): ff.stdin.write(grab(n / FPS, 0.95))
            ff.stdin.close(); ff.wait(); print('patch ok', n0, n1, flush=True)
    elif mode == 'thumb':
        r = pg.evaluate("(()=>{try{window.thumb();return document.getElementById('out').toDataURL('image/jpeg',0.95)}catch(e){return 'ERR '+e.stack}})()")
        if r.startswith('ERR'): print(r[:900]); sys.exit(1)
        Image.open(io.BytesIO(base64.b64decode(r.split(',', 1)[1]))).resize((1280, 720), Image.LANCZOS).save(sys.argv[2], quality=92, optimize=True); print('thumb ok')
    elif mode == 'frames':
        name = sys.argv[2]
        for t in [float(x) for x in sys.argv[3:]]: open(f'{name}_{t:06.2f}.jpg', 'wb').write(grab(t, 0.92))
        print('frames ok')
    else:
        dur = pg.evaluate('window.DUR'); a = float(sys.argv[2]); z = min(float(sys.argv[3]), dur); out = sys.argv[4]
        n0, n1 = round(a * FPS), round(z * FPS)
        ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-pix_fmt', 'yuv420p', '-r', str(FPS), out], stdin=subprocess.PIPE)
        t0 = time.time()
        for n in range(n0, n1):
            ff.stdin.write(grab(n / FPS, 0.95))
            if (n - n0) % 240 == 0: print('frame', n, round(time.time() - t0), 's', flush=True)
        ff.stdin.close(); ff.wait(); print('video ok', out, n1 - n0, 'frames', round(time.time() - t0), 's')
    if logs: print('console:', ' | '.join(logs[-5:])[:900])
    b.close()
