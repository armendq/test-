"""export_cuts.py -> cuts.json {cuts, names, dur, ev: {TAP, LAND, STEPS}, c: {shot: time}} read from the film itself (so the sound and the notes use the film's own times)"""
import os, json, threading, functools, http.server
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE); EP = os.path.basename(HERE)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=os.path.dirname(HERE))); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 1080, 'height': 1920}); pg.goto(f'http://127.0.0.1:{port}/{EP}/film.html')
    pg.wait_for_function('window.ready === true || window.err', timeout=120000)
    if pg.evaluate('window.err || ""'): raise SystemExit(pg.evaluate('window.err'))
    d = dict(cuts=pg.evaluate('window.CUTS'), names=pg.evaluate('window.SHOTNAMES'), dur=pg.evaluate('window.DUR'), ev=pg.evaluate('window.EVENTS'), c=pg.evaluate('window.CUTLIST')); b.close()
json.dump(d, open('cuts.json', 'w'), indent=0)
c = d['cuts'] + [d['c']['s60'], d['dur']]; gaps = [round(y - x, 2) for x, y in zip(c, c[1:])]
print(len(d['cuts']), 'shots and the end card | shortest', min(gaps), 's | longest', max(gaps), 's | mean', round(d['c']['s60'] / len(d['cuts']), 2), 's |', len(d['ev']['STEPS']), 'steps')
print('longer than 2.5 s:', [(n, g) for n, g in zip(d['names'], gaps) if g > 2.5])
