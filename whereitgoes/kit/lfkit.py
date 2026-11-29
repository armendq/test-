"""16:9 kit for Where It Goes long-form films (1920x1080, 24 fps). Run with STUDIO_W=1920 STUDIO_H=1080 STUDIO_FPS=24.
Shot times come from timing.json (written by lfnarr.py), so the picture follows the voice.
Scene signature: fn(c, t, f, g) with t = seconds since the shot started. L(sid, j) = start of spoken line j in that shot."""
from lib import *
import json, os, random, math
import cairocffi as cairo

HERE = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(os.path.join(HERE, 'timing.json')))
SH = {s['id']: s for s in T['shots']}
DURATION = T['duration']
CHAPN = {name: i for i, (_, name) in enumerate(T['chapters'])}


def L(sid, j=0): s = SH[sid]; return s['lines'][j][0] - s['a']
def LE(sid, j=0): s = SH[sid]; return s['lines'][j][1] - s['a']
def D(sid): s = SH[sid]; return s['b'] - s['a']


PAPER = hx('FFF7E6'); SKY = hx('9FDCF5'); SKY2 = hx('E9F8FF'); GRASS = hx('7CC576'); GRASSD = hx('4E9A52')
IRON = hx('3A3F4F'); STEEL = hx('8A93A8'); SNOW = hx('F6FBFF'); SNOWD = hx('CADCF2'); RED = hx('E23B3F')
GLASS = hx('BFE6FF'); DARK = hx('10172B'); NIGHT = hx('0F1838'); NIGHT2 = hx('3B2F6E'); DUSK = hx('F7A072')
SPR = hx('2F7D57'); SPRD = hx('1F5C3F'); SPRL = hx('3F9A6C'); BARK = hx('7A4A2A'); BARKD = hx('5A3418')
LUM = hx('E8B97E'); LUMD = hx('C98F52'); BRICK = hx('B8563F'); ASPH = hx('2B2F45'); ROAD = hx('4A5070')
SEP1 = hx('E9D3A8'); SEP2 = hx('C9A873'); SEP3 = hx('8A6A44'); SEPD = hx('4A3520'); LILAC = hx('B79CFF')
BULB = (GOLD, CORAL, TEAL, PINK, hx('9BE07A'), hx('7FB2FF'))
_rb = random.Random(13); BULBS = []
for _k in range(7):
    for _j in range(9 - _k):
        BULBS.append((_k, _rb.uniform(0.08, 0.92), _rb.uniform(0.12, 0.8), _rb.randrange(6)))
_order = sorted(range(len(BULBS)), key=lambda i: (BULBS[i][0] + BULBS[i][2]))
RANK = {i: r / len(BULBS) for r, i in enumerate(_order)}


def fit(c, s, x, y, size, maxw, col, font=CAP, a=1.0, anchor='c'):
    w = tw(c, s, size, font)
    if w > maxw: size *= maxw / w
    txt(c, s, x, y, size, col, font, anchor, a)
    return size


def num(v): return f"{int(round(v)):,}"
def pop(t, t0, d=0.3): return eback(seg(t, t0, t0 + d))
def cam(c, z, fx, fy): c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-fx, -fy)


def sky(c, top, bot, y1=None):
    c.set_source(grad(0, 0, 0, y1 or H, [(0, top), (1, bot)])); c.rectangle(0, 0, W, H); c.fill()


def stars(c, g, n=40, seed=3, ymax=520):
    for i in range(n):
        r_ = random.Random(seed * 100 + i)
        c.new_path(); c.arc(r_.uniform(0, W), r_.uniform(0, ymax), r_.uniform(1.5, 3.5), 0, 2 * math.pi)
        rgb(c, WHITE, 0.35 + 0.3 * math.sin(g * 2.5 + i)); c.fill()


def ground(c, y, col, line=True, lw=8):
    c.rectangle(0, y, W, H - y); rgb(c, col); c.fill()
    if line:
        c.move_to(0, y); c.line_to(W, y); rgb(c, INK); c.set_line_width(lw); c.stroke()


def cloud(c, x, y, s, a=1.0, col=WHITE):
    for dx, dy, r in ((-60, 10, 44), (0, -14, 60), (64, 8, 46), (0, 22, 50)):
        c.new_path(); c.arc(x + dx * s, y + dy * s, r * s, 0, 2 * math.pi); rgb(c, col, a); c.fill()


def snowf(c, g, n=60, seed=1, a=0.85):
    for i in range(n):
        r_ = random.Random(seed * 991 + i); sp = r_.uniform(40, 110)
        x = (r_.uniform(0, W) + math.sin(g * 0.8 + i) * 30) % W; y = (r_.uniform(0, H) + g * sp) % H
        c.new_path(); c.arc(x, y, r_.uniform(2.5, 6), 0, 2 * math.pi); rgb(c, WHITE, a); c.fill()


def sign(c, x, y, text, col=GOLD, tcol=INK, size=58, rot=0.0, padx=34, k=1.0, lw=8, font=CAP):
    if k <= 0.01: return
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k)
    w = tw(c, text, size, font) + 2 * padx; h = size * 1.55
    rrect(c, -w / 2, -h / 2, w, h, 18); fs(c, col, lw)
    txt(c, text, 0, size * 0.36, size, tcol, font); c.restore()


def panel(c, x, y, w, h, text, size, k=1.0, col=GOLD, sub=None, subcol=CREAM):
    """big number card: ink box with a coral shadow, optional small line under the number"""
    if k <= 0.01: return
    c.save(); c.translate(x, y); c.scale(k, k)
    rrect(c, -w / 2 + 10, -h / 2 + 12, w, h, 36); rgb(c, CORAL); c.fill()
    rrect(c, -w / 2, -h / 2, w, h, 36); rgb(c, INK); c.fill()
    if sub:
        fit(c, text, 0, -h * 0.06 + size * 0.2, size, w - 60, col)
        fit(c, sub, 0, h * 0.5 - 30, size * 0.34, w - 50, subcol, HAND)
    else:
        fit(c, text, 0, size * 0.36, size, w - 60, col)
    c.restore()


def lower(c, t, t0, segs, t1=None, y=985, size=54, x=70, maxw=None):
    """lower-third fact line. segs: list of (text, colour) or a plain string."""
    if t < t0 or (t1 is not None and t > t1): return
    if isinstance(segs, str): segs = [(segs, CREAM)]
    c.select_font_face(CAP); c.set_font_size(size)
    w = sum(c.text_extents(s)[4] for s, _ in segs)
    mw = (W - x - 70 - 68) if maxw is None else maxw
    if w > mw:
        size *= mw / w; c.set_font_size(size); w = sum(c.text_extents(s)[4] for s, _ in segs)
    k = eout(seg(t, t0, t0 + 0.28))
    if t1 is not None: k *= 1 - ein(seg(t, t1 - 0.15, t1))
    h = size * 1.5
    c.save(); c.translate(x - (1 - k) * 60, y); a = clamp(k)
    rrect(c, 8, -h / 2 + 9, w + 68, h, 20); rgb(c, CORAL, a); c.fill()
    rrect(c, 0, -h / 2, w + 68, h, 20); rgb(c, INK, a); c.fill()
    xx = 34
    for s, col in segs:
        rgb(c, col, a); c.move_to(xx, size * 0.35); c.show_text(s); xx += c.text_extents(s)[4]
    c.new_path(); c.restore()


def title(c, t, t0, text, y=150, size=92, col=GOLD, t1=None, x=None):
    """big centred headline block (ink box), for hooks and kickers"""
    if t < t0 or (t1 is not None and t > t1): return
    k = pop(t, t0, 0.3)
    if t1 is not None: k *= 1 - ein(seg(t, t1 - 0.15, t1))
    if k <= 0.01: return
    c.select_font_face(CAP); c.set_font_size(size); w = c.text_extents(text)[4]
    if w > W - 260: size *= (W - 260) / w; c.set_font_size(size); w = c.text_extents(text)[4]
    h = size * 1.45
    c.save(); c.translate(x or W / 2, y); c.scale(k, k); c.rotate(-0.012)
    rrect(c, -w / 2 - 40 + 10, -h / 2 + 12, w + 80, h, 26); rgb(c, CORAL); c.fill()
    rrect(c, -w / 2 - 40, -h / 2, w + 80, h, 26); rgb(c, INK); c.fill()
    txt(c, text, 0, size * 0.36, size, col); c.restore()


def chapcard(c, t, n, name):
    """chapter pill, top left, first 3.4 s of a chapter"""
    if t > 3.6: return
    k = eout(seg(t, 0.1, 0.45)) * (1 - ein(seg(t, 3.2, 3.6)))
    if k <= 0.01: return
    s1 = f"PART {n}"; s2 = name.upper()
    w1 = tw(c, s1, 40) + 44; w2 = tw(c, s2, 40) + 50
    c.save(); c.translate(60 - (1 - k) * 500, 70)
    rrect(c, 0, -34, w1 + w2, 68, 16); rgb(c, INK, 0.95); c.fill()
    rrect(c, 0, -34, w1, 68, 16); rgb(c, GOLD); c.fill()
    txt(c, s1, w1 / 2, 14, 40, INK); txt(c, s2, w1 + w2 / 2, 14, 40, CREAM); c.restore()


def credit(c, text, k=1.0, x=None, y=1040):
    if k <= 0.01: return
    w = tw(c, text, 30, HAND) + 40; x = x if x is not None else W - 40 - w
    rrect(c, x, y - 28, w, 46, 12); rgb(c, INK, 0.85 * k); c.fill()
    txt(c, text, x + 20, y + 5, 30, CREAM, HAND, 'l', a=k)


def real_tag(c, x, y, k, text="REAL PHOTO"):
    sign(c, x, y, text, GOLD, INK, size=40, rot=-0.04, padx=24, k=k, lw=7)


_PSURF = {}


def psurf(name):
    if name not in _PSURF:
        from PIL import Image
        d = os.path.join(HERE, 'photos')
        fn = next(os.path.join(d, name + e) for e in ('.png', '.jpg', '.jpeg') if os.path.exists(os.path.join(d, name + e)))
        im = Image.open(fn).convert('RGBA'); w, h = im.size
        buf = bytearray(im.tobytes('raw', 'BGRA'))
        _PSURF[name] = (cairo.ImageSurface.create_for_data(buf, cairo.FORMAT_ARGB32, w, h, w * 4), buf)
    return _PSURF[name][0]


def photo(c, name, x, y, w, h, z=1.0, r=40, fx=0.5, fy=0.5, outline=True, a=1.0):
    sf = psurf(name); sw, sh = sf.get_width(), sf.get_height()
    kk = max(w / sw, h / sh) * z
    c.save(); rrect(c, x, y, w, h, r) if r else c.rectangle(x, y, w, h); c.clip()
    c.translate(x + w * fx - sw * kk * fx, y + h * fy - sh * kk * fy); c.scale(kk, kk)
    c.set_source_surface(sf, 0, 0); c.get_source().set_filter(cairo.FILTER_GOOD); c.paint_with_alpha(a)
    c.restore()
    if outline:
        rrect(c, x, y, w, h, r); rgb(c, INK); c.set_line_width(9); c.stroke()


def fullphoto(c, t, d, name, z0=1.0, z1=1.1, fx=0.5, fy=0.5, shade=0.0):
    """full-screen real photo with a slow push-in and soft dark bands top and bottom"""
    photo(c, name, 0, 0, W, H, lerp(z0, z1, t / max(d, 0.1)), r=0, fx=fx, fy=fy, outline=False)
    if shade > 0: c.rectangle(0, 0, W, H); rgb(c, DARK, shade); c.fill()
    g1 = cairo.LinearGradient(0, H - 260, 0, H); g1.add_color_stop_rgba(0, 0.06, 0.09, 0.17, 0); g1.add_color_stop_rgba(1, 0.06, 0.09, 0.17, 0.8)
    c.set_source(g1); c.rectangle(0, H - 260, W, 260); c.fill()
    g2 = cairo.LinearGradient(0, 0, 0, 200); g2.add_color_stop_rgba(0, 0.06, 0.09, 0.17, 0.6); g2.add_color_stop_rgba(1, 0.06, 0.09, 0.17, 0)
    c.set_source(g2); c.rectangle(0, 0, W, 200); c.fill()


def star5(c, x, y, r, col=GOLD, lw=6, n=5, inner=0.45):
    c.new_path()
    for i in range(2 * n):
        rr = r if i % 2 == 0 else r * inner; a = -math.pi / 2 + i * math.pi / n
        (c.move_to if i == 0 else c.line_to)(x + rr * math.cos(a), y + rr * math.sin(a))
    c.close_path(); fs(c, col, lw)


def tier_geo(k): return -60 - k * 118, 230 - k * 30


def spruce(c, x, y, s, key, f, face='smile', eyes='dot', look=(0, 0), rot=0.0, lights=0.0, g=0.0, star=0.0, sq=1.0,
           facer=74, fy=-430, tied=0.0, dark=0.0):
    """hero Norway spruce, x, y = foot of the trunk, about 460 wide and 980 tall at s=1. tied 0..1 pulls the branches in."""
    if s <= 0.002: return
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * (1 - 0.42 * tied), s * sq)
    c.rectangle(-30, -90, 60, 92); fs(c, BARK, 9)
    for k in range(7):
        yb, w = tier_geo(k)
        pts = [(-w, yb), (-w * 0.62, yb - 40), (0, yb - 215), (w * 0.62, yb - 40), (w, yb)]
        for j in range(1, 5):
            u = 1 - j / 5; pts.append((-w + 2 * w * u, yb + (16 if j % 2 else 4)))
        wpoly(c, pts, (key, k), f, 1.6); fs(c, SPR if k % 2 == 0 else SPRL, 8)
        c.new_path(); c.move_to(-w * 0.5, yb - 26); c.line_to(0, yb - 120); c.line_to(w * 0.5, yb - 26)
        rgb(c, SPRD, 0.45); c.set_line_width(7); c.stroke()
    if tied > 0.05:
        for k in range(7):
            yb, w = tier_geo(k); c.new_path(); c.move_to(-w * 0.86, yb - 60); c.line_to(w * 0.86, yb - 90)
            rgb(c, CREAM, tied); c.set_line_width(9); c.stroke()
    if dark > 0.01:
        c.new_path(); c.move_to(-240, -50); c.line_to(0, -1000); c.line_to(240, -50); c.close_path(); rgb(c, DARK, dark * 0.6); c.fill()
    if lights > 0.001:
        for i, (k, u, v, ci) in enumerate(BULBS):
            if RANK[i] > lights: continue
            yb, w = tier_geo(k); hw = w * (1 - v) * 0.88
            bx = (u * 2 - 1) * hw; by = yb - 8 - v * 190
            if face and abs(bx) < facer * 1.15 and abs(by - fy) < facer * 1.15: continue
            tw_ = 0.7 + 0.3 * math.sin(g * 7 + i * 1.7); col = BULB[ci] if lights <= 1.0 else BULB[int(lights) % 6]
            c.new_path(); c.arc(bx, by, 26, 0, 2 * math.pi); rgb(c, col, 0.22 * tw_); c.fill()
            c.new_path(); c.arc(bx, by, 11, 0, 2 * math.pi); rgb(c, col, tw_); c.fill_preserve(); rgb(c, INK, 0.6); c.set_line_width(2.5); c.stroke()
    if star > 0.01:
        c.save(); c.translate(0, -985); c.scale(star, star)
        c.new_path(); c.arc(0, 0, 120, 0, 2 * math.pi); rgb(c, GOLD, 0.18); c.fill()
        star5(c, 0, 0, 74); sparkle(c, 70, -60, 22, WHITE, 0.9); c.restore()
    if face:
        c.save(); c.translate(0, fy); c.rotate(-rot); c.scale(1 / (1 - 0.42 * tied), 1)
        c.new_path(); c.arc(0, 0, facer * 1.08, 0, 2 * math.pi); rgb(c, SPRL); c.fill()
        facef(c, 0, 0, facer, face, look, eyes); c.restore()
    c.restore()


def minitree(c, x, y, s, col=SPR, lw=5, tiers=4, trunk=True):
    """small plain conifer without a face, x, y = foot"""
    if s <= 0.002: return
    c.save(); c.translate(x, y); c.scale(s, s)
    if trunk: c.rectangle(-8, -22, 16, 24); fs(c, BARK, lw / s if s < 1 else lw)
    for k in range(tiers):
        yb = -20 - k * 46; w = 70 - k * 13
        c.new_path(); c.move_to(-w, yb); c.line_to(0, yb - 90); c.line_to(w, yb); c.close_path(); fs(c, col, lw / max(s, 0.5))
    c.restore()


def skyline(c, base, seed, col, win, a=1.0, hmin=260, hmax=620, lit=0.55, x0=-40, x1=None):
    r = random.Random(seed); x = x0; x1 = x1 or W + 40
    while x < x1:
        w = r.uniform(80, 170); h = r.uniform(hmin, hmax)
        c.rectangle(x, base - h, w, h); rgb(c, col, a); c.fill()
        for yy in range(int(base - h + 24), int(base - 20), 36):
            for xx in range(int(x + 14), int(x + w - 18), 28):
                if r.random() < lit:
                    c.rectangle(xx, yy, 11, 15); rgb(c, win, 0.75 * a); c.fill()
        x += w + r.uniform(4, 14)


def plaza(c, g, night=True, floor=760, snowy=False, dim=0.0):
    """Midtown plaza backdrop: two skyline layers, a tall slab tower in the middle, paved floor"""
    if night: sky(c, NIGHT, NIGHT2); stars(c, g, 36, 4, 420)
    else: sky(c, hx('8FD0F2'), hx('E6F6FF'))
    far = hx('232A52') if night else hx('9DB4CF'); near = hx('171D3F') if night else hx('7C93B4')
    win = hx('FFD27A') if night else hx('DDEBFA')
    skyline(c, floor, 5, far, win, 1.0, 280, 600, 0.38 if night else 0.3)
    c.rectangle(W / 2 - 150, floor - 700, 300, 700); rgb(c, hx('2A3160') if night else hx('8CA3C4')); c.fill()
    c.rectangle(W / 2 - 95, floor - 760, 190, 60); c.fill()
    r = random.Random(77)
    for yy in range(int(floor - 730), int(floor - 30), 34):
        for xx in range(int(W / 2 - 130), int(W / 2 + 120), 30):
            if r.random() < (0.5 if night else 0.3): c.rectangle(xx, yy, 10, 16); rgb(c, win, 0.7); c.fill()
    skyline(c, floor + 14, 9, near, win, 1.0, 140, 360, 0.45 if night else 0.3)
    ground(c, floor, hx('2B2F45') if night else hx('C9CED9'))
    for i in range(1, 9):
        c.move_to(W / 2 + (i - 4.5) * 90, floor); c.line_to(W / 2 + (i - 4.5) * 520, H); rgb(c, INK, 0.25); c.set_line_width(4); c.stroke()
    for yy in (floor + 60, floor + 150, floor + 270):
        c.move_to(0, yy); c.line_to(W, yy); rgb(c, INK, 0.2); c.set_line_width(4); c.stroke()
    if snowy: c.rectangle(0, floor, W, 26); rgb(c, SNOW, 0.9); c.fill()
    if dim > 0: c.rectangle(0, 0, W, H); rgb(c, DARK, dim); c.fill()


def house(c, x, y, s, wall=CREAM, roof=CORAL, lit=False, key='hs', f=0, door=WOODD, chimney=True):
    """x, y = ground under the middle; about 420 wide and 380 tall at s=1"""
    if s <= 0.002: return
    c.save(); c.translate(x, y); c.scale(s, s)
    if chimney: c.rectangle(90, -360, 46, 110); fs(c, BRICK, 8)
    wrect(c, -200, -230, 400, 230, (key, 'w'), f, 1.5); fs(c, wall, 9)
    wpoly(c, [(-240, -226), (0, -390), (240, -226)], (key, 'r'), f, 1.5); fs(c, roof, 9)
    c.rectangle(-36, -124, 72, 124); fs(c, door, 8)
    c.new_path(); c.arc(18, -62, 7, 0, 2 * math.pi); rgb(c, GOLD); c.fill()
    for wx in (-150, 80):
        c.rectangle(wx, -180, 74, 74); fs(c, GOLD if lit else GLASS, 7)
        c.move_to(wx + 37, -180); c.line_to(wx + 37, -106); c.move_to(wx, -143); c.line_to(wx + 74, -143); rgb(c, INK); c.set_line_width(5); c.stroke()
    c.restore()


def person(c, x, y, s, key, f, lh=(-60, -60), rh=(60, -60), shirt=CORAL, hat=None, face='smile', eyes='dot', look=(0, 0), bob=0.0, hatcol=None):
    """plain stick figure (lib.stick), x, y = feet. Never a real person."""
    hd = stick(c, x, y - 190 * s, s, key, f, lh, rh, face=face, eyes=eyes, shirt=shirt, look=look, bob=bob, hat=None)
    hxp, hyp, hr = hd
    if hat == 'cap':
        c.new_path(); c.arc(hxp, hyp - hr * 0.25, hr * 1.02, math.pi, 2 * math.pi); c.close_path(); fs(c, hatcol or GREEN, 7 * s)
        wline(c, [(hxp - hr * 0.2, hyp - hr * 0.25), (hxp + hr * 1.5, hyp - hr * 0.25)], (key, 'brim'), f, lw=10 * s)
    elif hat == 'hard':
        c.new_path(); c.arc(hxp, hyp - hr * 0.3, hr * 1.08, math.pi, 2 * math.pi); c.close_path(); fs(c, hatcol or GOLD, 7 * s)
        wline(c, [(hxp - hr * 1.3, hyp - hr * 0.3), (hxp + hr * 1.3, hyp - hr * 0.3)], (key, 'brim'), f, lw=9 * s)
    elif hat == 'flat':
        c.save(); c.translate(hxp, hyp - hr * 0.75); c.scale(1, 0.42); c.new_path(); c.arc(0, 0, hr * 1.15, 0, 2 * math.pi); c.restore(); fs(c, hatcol or SEP3, 7 * s)
    return hd


def crane(c, bx, by, hx_, hy_, s=1.0, col=GOLD, mast=620, reach=None, hook=True):
    """mobile crane: base at (bx, by), boom tip above the hook point (hx_, hy_ = where the hook hangs)"""
    tipx = hx_; tipy = by - mast * s
    c.save()
    rrect(c, bx - 150 * s, by - 96 * s, 300 * s, 80 * s, 14 * s); fs(c, col, 8)
    rrect(c, bx - 60 * s, by - 170 * s, 130 * s, 84 * s, 12 * s); fs(c, CREAM, 7)
    for wx in (-100, 0, 100):
        c.new_path(); c.arc(bx + wx * s, by - 22 * s, 30 * s, 0, 2 * math.pi); fs(c, IRON, 7)
    c.set_line_cap(cairo.LINE_CAP_ROUND)
    c.move_to(bx - 20 * s, by - 150 * s); c.line_to(tipx, tipy); rgb(c, INK); c.set_line_width(40 * s); c.stroke()
    c.move_to(bx - 20 * s, by - 150 * s); c.line_to(tipx, tipy); rgb(c, col); c.set_line_width(26 * s); c.stroke()
    n = 9
    for i in range(n):
        u0 = i / n; u1 = (i + 1) / n
        x0 = lerp(bx - 20 * s, tipx, u0); y0 = lerp(by - 150 * s, tipy, u0); x1 = lerp(bx - 20 * s, tipx, u1); y1 = lerp(by - 150 * s, tipy, u1)
        c.move_to(x0 - 8, y0 - 8); c.line_to(x1 + 8, y1 + 8); rgb(c, INK, 0.5); c.set_line_width(3); c.stroke()
    c.move_to(tipx, tipy); c.line_to(hx_, hy_); rgb(c, INK); c.set_line_width(6); c.stroke()
    if hook:
        c.new_path(); c.arc(hx_, hy_ + 14, 16, -0.4, math.pi + 0.4); rgb(c, INK); c.set_line_width(8); c.stroke()
    c.restore()


def flatbed(c, x, y, s, g, f, length=900, col=CORAL, light=True):
    """long trailer truck, x, y = ground under the trailer middle, drives right"""
    c.save(); c.translate(x, y); c.scale(s, s)
    bob = 2.5 * math.sin(g * 15); hl = length / 2
    c.rectangle(-hl, -118 + bob, length + 60, 34); fs(c, IRON, 8)
    c.rectangle(-hl, -84 + bob, length + 60, 14); rgb(c, col); c.fill()
    rrect(c, hl + 40, -350 + bob, 214, 300, 26); fs(c, col, 9)
    rrect(c, hl + 132, -320 + bob, 98, 92, 12); fs(c, GLASS, 6)
    c.rectangle(hl + 222, -150 + bob, 40, 56); fs(c, CREAM, 6)
    if light:
        on = (g * 3) % 1 < 0.5
        rrect(c, hl + 72, -378 + bob, 150, 28, 10); fs(c, GOLD if on else GOLDD, 6)
    for wx in (-hl + 80, -hl + 170, -hl + 260, hl - 60, hl + 160):
        c.new_path(); c.arc(wx, -44, 44, 0, 2 * math.pi); fs(c, IRON, 9)
        c.new_path(); c.arc(wx, -44, 15, 0, 2 * math.pi); rgb(c, STEEL); c.fill()
    c.restore()


def car(c, x, y, s, g, col=TEAL, police=False):
    c.save(); c.translate(x, y); c.scale(s, s); bob = 2 * math.sin(g * 16)
    rrect(c, -130, -86 + bob, 260, 62, 22); fs(c, col, 8)
    rrect(c, -70, -138 + bob, 150, 60, 22); fs(c, col, 8)
    rrect(c, -52, -128 + bob, 114, 40, 10); fs(c, GLASS, 5)
    for wx in (-78, 82):
        c.new_path(); c.arc(wx, -24, 28, 0, 2 * math.pi); fs(c, IRON, 7)
    if police:
        on = (g * 4) % 1 < 0.5
        rrect(c, -22, -160 + bob, 44, 22, 8); fs(c, RED if on else BLUE, 5)
        c.new_path(); c.arc(0, -150 + bob, 60, 0, 2 * math.pi); rgb(c, RED if on else BLUE, 0.22); c.fill()
    c.restore()


def calendar(c, x, y, s, top, big, k=1.0, col=CORAL, sub=None):
    if k <= 0.01: return
    c.save(); c.translate(x, y); c.scale(s * k, s * k)
    rrect(c, -120, -130, 240, 270, 22); fs(c, CREAM, 9)
    rrect(c, -120, -130, 240, 78, 22); fs(c, col, 9)
    fit(c, top, 0, -76, 46, 210, WHITE)
    fit(c, big, 0, 70 if not sub else 50, 120, 210, INK)
    if sub: fit(c, sub, 0, 112, 38, 210, INK, HAND)
    c.restore()


def log(c, x, y, w, h, key, f, face=None, look=(0, 0), eyes='dot'):
    """a sawn trunk section lying down, centre at x, y"""
    rrect(c, x - w / 2, y - h / 2, w, h, h * 0.3); fs(c, BARK, 8)
    c.save(); c.translate(x + w / 2 - 6, y); c.scale(0.42, 1); c.new_path(); c.arc(0, 0, h / 2, 0, 2 * math.pi); c.restore(); fs(c, LUM, 7)
    for r_ in (0.32, 0.18):
        c.save(); c.translate(x + w / 2 - 6, y); c.scale(0.42, 1); c.new_path(); c.arc(0, 0, h * r_, 0, 2 * math.pi); c.restore(); rgb(c, LUMD); c.set_line_width(4); c.stroke()
    if face: facef(c, x - w * 0.05, y, h * 0.36, face, look, eyes)


def beam(c, x, y, w, h, key=None, f=0, stamp=None, face=None, rot=0.0, k=1.0, grain=True, look=(0, 0)):
    """a planed beam, centre x, y"""
    if k <= 0.01: return
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k)
    rrect(c, -w / 2, -h / 2, w, h, 8); fs(c, LUM, 7)
    if grain:
        r_ = random.Random(hash(key) % 1000 if key else 1)
        for i in range(3):
            yy = -h / 2 + h * (i + 1) / 4 + r_.uniform(-3, 3)
            c.move_to(-w / 2 + 14, yy); c.curve_to(-w / 6, yy - 6, w / 6, yy + 6, w / 2 - 14, yy); rgb(c, LUMD, 0.8); c.set_line_width(3); c.stroke()
    if stamp: fit(c, stamp, -w * 0.05 if face else 0, h * 0.14, h * 0.42, w * (0.72 if face else 0.8), BARKD)
    if face: facef(c, w * 0.43 if stamp else 0, 0, h * 0.36, face, look)
    c.restore()


# ---- schematic map (equirectangular, not to scale, drawn by hand from rough coordinates) ----
COAST = [(47.3, -68.0), (45.0, -67.0), (44.3, -68.8), (43.6, -70.2), (42.7, -70.7), (42.0, -70.6), (41.6, -70.3), (41.5, -71.3), (41.3, -72.9),
         (41.0, -73.6), (40.7, -74.0), (40.2, -74.0), (39.4, -74.4), (38.9, -74.9), (38.3, -75.1), (37.0, -76.0), (35.2, -75.6), (34.6, -77.0),
         (33.8, -78.5), (32.0, -81.0), (30.3, -81.4), (27.0, -80.1), (25.2, -80.4), (26.0, -81.8), (28.0, -82.8), (29.9, -84.0), (30.3, -86.0),
         (30.3, -88.6), (29.2, -89.5), (29.7, -93.8), (28.0, -97.0)]
CITY = {'nyc': (40.76, -73.98), 'edm': (42.78, -75.31), 'newburgh': (41.50, -74.01), 'philly': (39.95, -75.17), 'stamford': (41.05, -73.54),
        'bridgeport': (41.18, -73.19), 'madison': (40.76, -74.42), 'pittsfield': (42.45, -73.25), 'elkton': (39.61, -75.83), 'albany': (42.65, -73.75),
        'jc': (42.12, -75.96), 'pasc': (30.37, -88.56), 'killing': (41.36, -72.56), 'ottawa': (45.42, -75.70), 'corinth': (43.24, -73.83)}


class Map:
    def __init__(self, lat0, lon0, ppd, cx=W / 2, cy=H / 2):
        self.lat0, self.lon0, self.ppd, self.cx, self.cy = lat0, lon0, ppd, cx, cy
    def xy(self, lat, lon):
        return self.cx + (lon - self.lon0) * self.ppd * 0.76, self.cy - (lat - self.lat0) * self.ppd
    def p(self, name): return self.xy(*CITY[name])
    def draw(self, c, sea=hx('8FD3F0'), land=hx('BFE3A8'), edge=True):
        c.rectangle(0, 0, W, H); rgb(c, sea); c.fill()
        pts = [self.xy(*q) for q in COAST]
        c.new_path(); c.move_to(*pts[0])
        for q in pts[1:]: c.line_to(*q)
        c.line_to(-4000, pts[-1][1]); c.line_to(-4000, -4000); c.line_to(pts[0][0], -4000); c.close_path()
        rgb(c, land); c.fill_preserve()
        if edge: rgb(c, INK); c.set_line_width(7); c.set_line_join(cairo.LINE_JOIN_ROUND); c.stroke()
        c.new_path()
    def dot(self, c, name, k=1.0, col=CORAL, r=16, label=None, dx=24, dy=10, size=38, lcol=INK, anchor='l'):
        if k <= 0.01: return
        x, y = self.p(name)
        c.new_path(); c.arc(x, y, r * k * 1.9, 0, 2 * math.pi); rgb(c, col, 0.25); c.fill()
        c.new_path(); c.arc(x, y, r * k, 0, 2 * math.pi); fs(c, col, 6)
        if label and k > 0.6:
            w = tw(c, label, size) + 28; lx = x + dx if anchor == 'l' else x - dx - w
            rrect(c, lx, y + dy - size * 0.95, w, size * 1.4, 10); rgb(c, CREAM, 0.94); c.fill_preserve(); rgb(c, INK); c.set_line_width(4); c.stroke()
            txt(c, label, lx + 14, y + dy, size, lcol, CAP, 'l')
    def route(c_self, c, a, b, u, col=CORAL, lw=10, bend=0.18):
        x0, y0 = c_self.p(a); x1, y1 = c_self.p(b); mx = (x0 + x1) / 2 + (y1 - y0) * bend; my = (y0 + y1) / 2 - (x1 - x0) * bend
        n = 40; m = max(1, int(n * clamp(u))); c.new_path()
        for i in range(m + 1):
            v = i / n; xx = (1 - v) ** 2 * x0 + 2 * (1 - v) * v * mx + v * v * x1; yy = (1 - v) ** 2 * y0 + 2 * (1 - v) * v * my + v * v * y1
            (c.move_to if i == 0 else c.line_to)(xx, yy)
        rgb(c, col); c.set_line_width(lw); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_dash([4, 22]); c.stroke(); c.set_dash([])
        v = clamp(u) * m / max(1, int(n * clamp(u))) if u > 0 else 0
        v = m / n
        return (1 - v) ** 2 * x0 + 2 * (1 - v) * v * mx + v * v * x1, (1 - v) ** 2 * y0 + 2 * (1 - v) * v * my + v * v * y1


def placeholder(sid):
    def fn(c, t, f, g):
        sky(c, hx('26304F'), hx('3B2F6E')); txt(c, sid, W / 2, H / 2, 160, CREAM)
    return fn


def make_draw(FN, XF=0.3):
    """shots from timing.json; crossfade inside a chapter, sideways push into a new chapter; chapter pill on top"""
    shots = T['shots']; sc = []
    for s in shots: sc.append((s['a'], s['b'], FN.get(s['id']) or placeholder(s['id']), s))
    def draw(c, g, f):
        for i, (a, b, fn, s) in enumerate(sc):
            if a <= g < b or (i == len(sc) - 1 and g >= b):
                loc = g - a
                if i >= 1 and loc < XF:
                    o = ease(loc / XF); pa, pb, pfn, ps = sc[i - 1]
                    if s['chapter']:
                        c.save(); c.translate(-W * o, 0); c.rectangle(0, 0, W, H); c.clip(); pfn(c, pb - pa - 0.001, f, pb - 0.001); c.restore()
                        c.save(); c.translate(W * (1 - o), 0); c.rectangle(0, 0, W, H); c.clip(); fn(c, loc, f, g); c.restore()
                    else:
                        c.save(); c.rectangle(0, 0, W, H); c.clip(); pfn(c, pb - pa - 0.001 + loc, f, g); c.restore()
                        c.push_group(); c.save(); c.rectangle(0, 0, W, H); c.clip(); fn(c, loc, f, g); c.restore(); c.pop_group_to_source(); c.paint_with_alpha(o)
                else:
                    c.save(); c.rectangle(0, 0, W, H); c.clip(); fn(c, loc, f, g); c.restore()
                # chapter pill, measured from the chapter's first shot
                j = i
                while j > 0 and not sc[j][3]['chapter']: j -= 1
                ch = sc[j][3]['chapter']
                if ch and CHAPN.get(ch, 0) > 0: chapcard(c, g - sc[j][0], CHAPN[ch], ch)
                return
    return draw
