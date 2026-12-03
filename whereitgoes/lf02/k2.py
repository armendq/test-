# Where It Goes, long-form 2 (letter to Santa): props and sets for this film only. Never reuse in another film.
from lfkit import *

# palette of this film: desk-lamp warm on cool grey (mailroom), warm kitchen, sepia past, snow north
MGREY = hx('59607A'); MGREY2 = hx('3C4258'); TABLE = hx('8E96AC'); TABLED = hx('6E7690'); LAMP = hx('FFD98A')
KWALL = hx('FBE3B8'); KWALL2 = hx('F6C98A'); KTABLE = hx('C98F52'); KTABLED = hx('A86F45')
SEP1 = hx('F1DFBD'); SEP2 = hx('D9BE8E'); SEP3 = hx('8A6A44'); SEPD = hx('5E452A')
PAPERW = hx('FFFDF6'); ENVC = hx('FFF1D0'); ENVD = hx('E8CF9A'); REDS = hx('D8342F'); GRN = hx('2F8F5B')
ICE = hx('DDF1FF'); ICE2 = hx('B7DCF5'); PINE = hx('2F6F55'); BOXC = hx('D9A566'); BOXD = hx('B9834A')
ARCH = hx('9AA3B5'); ARCHD = hx('6E778C'); SCREENBG = hx('F4F7FC'); WEBBAR = hx('2E3350')


def shade(c, a):
    if a > 0.004: c.rectangle(0, 0, W, H); rgb(c, INK, a); c.fill()


def glow(c, x, y, r, col=LAMP, a=0.5):
    g_ = cairo.RadialGradient(x, y, 0, x, y, r)
    g_.add_color_stop_rgba(0, col[0], col[1], col[2], a); g_.add_color_stop_rgba(1, col[0], col[1], col[2], 0)
    c.set_source(g_); c.rectangle(x - r, y - r, 2 * r, 2 * r); c.fill()


def scribble(c, x, y, w, key, col=INK, lw=5, a=0.75, amp=5):
    """one line of unreadable child handwriting"""
    r_ = random.Random(hash(key)); n = max(4, int(w / 16)); c.new_path()
    for i in range(n + 1):
        xx = x + w * i / n; yy = y + r_.uniform(-amp, amp)
        (c.move_to if i == 0 else c.line_to)(xx, yy)
    rgb(c, col, a); c.set_line_width(lw); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND); c.stroke()


def bar(c, x, y, w, h, k=1.0):
    """black redaction bar, drawn from the left"""
    if k <= 0.01: return
    rrect(c, x, y, max(6, w * clamp(k)), h, 5); rgb(c, hx('111111')); c.fill()


def stamp_generic(c, x, y, s=1.0):
    """a plain postage stamp: perforated edge, a pine tree, no real design"""
    c.save(); c.translate(x, y); c.scale(s, s)
    c.rectangle(-36, -44, 72, 88); fs(c, WHITE, 5)
    c.rectangle(-28, -36, 56, 72); rgb(c, hx('CFE8D8')); c.fill()
    c.new_path(); c.move_to(0, -26); c.line_to(18, 14); c.line_to(-18, 14); c.close_path(); rgb(c, PINE); c.fill()
    c.rectangle(-4, 14, 8, 12); rgb(c, BARK); c.fill(); c.restore()


def env(c, x, y, s, key, f, face='smile', eyes='dot', look=(0, 0), rot=0.0, addr=None, addrk=1.0, stamp=True, ret=True, flap=0.0,
        slit=0.0, retbar=0.0, deco=0.0, col=None, facey=96, mark=None, markk=0.0, a=1.0):
    """the hero: a cream envelope, front side, about 520 x 340 at s=1, centred on x, y.
    addr: list of address lines (block capitals: they are public addresses, never private handwriting).
    ret: draws the return-address scribbles top left; retbar 0..1 slides the black bar over them."""
    if s <= 0.004: return
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    w, h = 520, 340
    if a < 1: c.push_group()
    c.rectangle(-w / 2 + 10, -h / 2 + 12, w, h); rgb(c, INK, 0.25); c.fill()
    wrect(c, -w / 2, -h / 2, w, h, (key, 'e'), f, 1.6); fs(c, col or ENVC, 9)
    # back-flap shadow lines (it is the front: only a faint V)
    c.new_path(); c.move_to(-w / 2 + 8, -h / 2 + 8); c.line_to(0, -h / 2 + 70 + 40 * flap); c.line_to(w / 2 - 8, -h / 2 + 8)
    rgb(c, ENVD, 0.9); c.set_line_width(5); c.stroke()
    if ret:
        for i in range(3): scribble(c, -w / 2 + 26, -h / 2 + 34 + i * 22, 150 - i * 26, (key, 'ret', i), lw=4)
        if retbar > 0:
            for i in range(3): bar(c, -w / 2 + 20, -h / 2 + 24 + i * 22, 162 - i * 26, 19, retbar * 3 - i)
    if stamp: stamp_generic(c, w / 2 - 58, -h / 2 + 62, 0.9)
    if mark and markk > 0.01:
        c.save(); c.translate(w / 2 - 150, -h / 2 + 70); c.rotate(-0.2); c.scale(markk, markk)
        c.new_path(); c.arc(0, 0, 50, 0, 2 * math.pi); rgb(c, INK, 0.75); c.set_line_width(5); c.stroke()
        fit(c, mark[0], 0, -6, 20, 84, INK, a=0.85)
        if len(mark) > 1: fit(c, mark[1], 0, 20, 17, 80, INK, a=0.85)
        for i in range(3):
            c.new_path(); c.move_to(54, -18 + i * 16); c.curve_to(74, -26 + i * 16, 94, -10 + i * 16, 116, -18 + i * 16); rgb(c, INK, 0.7); c.set_line_width(4); c.stroke()
        c.restore()
    if addr:
        n = len(addr)
        for i, ln in enumerate(addr):
            k = clamp(addrk * n - i)
            if k <= 0.01: continue
            sz = 40 if n <= 3 else 34
            fit(c, ln[:max(1, int(len(ln) * k + 0.999))], 20, -78 + i * (sz + 8) - (n - 3) * 14, sz, 270, INK)
    if deco > 0.01:
        r_ = random.Random(7)
        for i in range(26):
            if i / 26 > deco: break
            px = r_.uniform(-w / 2 + 30, w / 2 - 30); py = r_.uniform(-h / 2 + 30, h / 2 - 20); kind = i % 3
            if kind == 0: sparkle(c, px, py, 16, (GOLD, PINK, TEAL)[i % 3])
            elif kind == 1:
                c.save(); c.translate(px, py); c.rotate(r_.uniform(0, 3)); c.new_path(); c.arc(0, 0, 20, 0.4, 2.7); rgb(c, hx('F2C56B')); c.set_line_width(12); c.set_line_cap(cairo.LINE_CAP_ROUND); c.stroke()
                c.new_path(); c.arc(0, 0, 20, 0.4, 2.7); rgb(c, INK, 0.5); c.set_line_width(2); c.stroke(); c.restore()
            else:
                c.new_path(); c.arc(px, py, 11, 0, 2 * math.pi); fs(c, (CORAL, BLUE, GREEN)[i % 3], 3)
    if slit > 0.01:
        c.new_path(); c.move_to(-w / 2 + 6, -h / 2 + 2); c.line_to(-w / 2 + 6 + (w - 12) * clamp(slit), -h / 2 + 2)
        rgb(c, INK); c.set_line_width(10); c.set_dash([18, 10]); c.stroke(); c.set_dash([])
    if face: facef(c, -165, facey, 62, face, look, eyes)
    if a < 1: c.pop_group_to_source(); c.paint_with_alpha(clamp(a))
    c.restore()


def knife(c, x, y, s=1.0, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    c.new_path(); c.move_to(0, -8); c.line_to(210, -3); c.line_to(236, 0); c.line_to(210, 5); c.line_to(0, 8); c.close_path(); fs(c, hx('DDE3EE'), 5)
    rrect(c, -120, -15, 124, 30, 12); fs(c, WOODD, 6); c.restore()


def page(c, x, y, s, key, f, rot=0.0, lines=7, bars=None, title=None, icons=0, ticks=0.0, hdr=True, a=1.0, col=None):
    """the child's letter: a sheet with crayon scribbles (never readable), optional wish icons and redaction bars.
    bars: dict name -> 0..1 for 'name', 'addr', 'school', 'town'."""
    if s <= 0.004: return
    bars = bars or {}
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); w, h = 420, 560
    c.rectangle(-w / 2 + 10, -h / 2 + 12, w, h); rgb(c, INK, 0.22 * a); c.fill()
    wrect(c, -w / 2, -h / 2, w, h, (key, 'p'), f, 1.4); fs(c, col or PAPERW, 8, a=a)
    yy = -h / 2 + 50
    if hdr:
        scribble(c, -w / 2 + 34, yy, 200, (key, 'dear'), CORAL, 7, 0.9 * a, 7); yy += 44
    for i in range(lines):
        ww = (300, 340, 260, 330, 220, 310, 280, 240)[i % 8]
        scribble(c, -w / 2 + 34, yy, ww, (key, 'l', i), (BLUE, INK, GREEN, INK)[i % 4], 5, 0.7 * a); yy += 36
    if icons:
        for i in range(icons):
            ix = -w / 2 + 60 + i * 110; iy = h / 2 - 150
            if i == 0: c.new_path(); c.arc(ix, iy, 26, 0, 2 * math.pi); fs(c, WOOD, 5); c.new_path(); c.arc(ix - 20, iy - 24, 11, 0, 2 * math.pi); fs(c, WOOD, 4); c.new_path(); c.arc(ix + 20, iy - 24, 11, 0, 2 * math.pi); fs(c, WOOD, 4)
            elif i == 1: c.new_path(); c.arc(ix, iy, 28, 0, 2 * math.pi); fs(c, CORAL, 5); c.new_path(); c.arc(ix, iy, 28, 0.6, 2.2); rgb(c, WHITE); c.set_line_width(6); c.stroke()
            else: c.rectangle(ix - 26, iy - 30, 52, 60); fs(c, TEAL, 5); c.move_to(ix - 14, iy - 30); c.line_to(ix - 14, iy + 30); rgb(c, INK); c.set_line_width(4); c.stroke()
            tk = clamp(ticks * icons - i)
            if tk > 0.01:
                c.new_path(); c.move_to(ix - 20, iy + 44); c.line_to(ix - 6, iy + 58); c.line_to(ix - 6 + 30 * tk, iy + 58 - 34 * tk); rgb(c, GRN); c.set_line_width(9); c.stroke()
    # signature block bottom: first name scribble + last name scribble, address lines
    sy = h / 2 - 78
    scribble(c, -w / 2 + 34, sy, 110, (key, 'fn'), CORAL, 7, 0.9 * a, 7); scribble(c, -w / 2 + 160, sy, 150, (key, 'ln'), CORAL, 7, 0.9 * a, 7)
    scribble(c, -w / 2 + 34, sy + 30, 250, (key, 'ad'), INK, 4, 0.7 * a); scribble(c, -w / 2 + 34, sy + 50, 190, (key, 'ad2'), INK, 4, 0.7 * a)
    bar(c, -w / 2 + 152, sy - 15, 166, 30, bars.get('name', 0)); bar(c, -w / 2 + 28, sy + 18, 262, 20, bars.get('addr', 0)); bar(c, -w / 2 + 28, sy + 40, 202, 20, bars.get('addr', 0) * 2 - 1)
    bar(c, -w / 2 + 120, -h / 2 + 50 + 44 + 36 * 2 - 13, 150, 26, bars.get('school', 0)); bar(c, -w / 2 + 60, -h / 2 + 50 + 44 + 36 * 4 - 13, 130, 26, bars.get('town', 0))
    if title: fit(c, title, 0, -h / 2 - 18, 30, w, CREAM)
    c.restore()


def mailroom(c, g, ty=700, lampx=1450, dim=0.0):
    """cool grey mailroom, steel table, one warm work lamp"""
    sky(c, MGREY2, MGREY)
    for i in range(6):  # pigeonhole wall, far
        for j in range(3):
            rrect(c, 120 + i * 200, 110 + j * 150, 170, 120, 8); rgb(c, hx('4A5068')); c.fill()
            if (i * 3 + j) % 4 != 1:
                c.rectangle(140 + i * 200, 190 + j * 150 - ((i + j) % 3) * 8, 110, 30 + ((i + j) % 3) * 8); rgb(c, hx('C9CEDC'), 0.5); c.fill()
    glow(c, lampx - 160, ty - 40, 760, LAMP, 0.42)
    c.rectangle(0, ty, W, H - ty); c.set_source(grad(0, ty, 0, H, [(0, TABLE), (1, TABLED)])); c.fill()
    c.move_to(0, ty); c.line_to(W, ty); rgb(c, INK); c.set_line_width(8); c.stroke()
    # lamp: arm from the right edge
    wline(c, [(W + 10, ty - 420), (lampx + 150, ty - 470), (lampx, ty - 360)], 'lamparm', 0, lw=16, amp=0)
    c.save(); c.translate(lampx, ty - 350); c.rotate(0.55)
    c.new_path(); c.move_to(-46, -50); c.line_to(46, -50); c.line_to(120, 60); c.line_to(-120, 60); c.close_path(); fs(c, GOLDD, 8)
    c.new_path(); c.arc(0, 62, 44, 0, math.pi); c.close_path(); fs(c, hx('FFF3C4'), 6); c.restore()
    shade(c, dim)


def kitchen(c, g, ty=720, win=True, night=False):
    sky(c, KWALL, KWALL2)
    if win:
        rrect(c, 1280, 120, 420, 330, 16); fs(c, NIGHT if night else SKY, 10)
        if night: stars(c, g, 0)
        for i in range(14):
            r_ = random.Random(i * 7); xx = 1300 + r_.uniform(0, 380); yy = 140 + (r_.uniform(0, 290) + g * 40) % 290
            c.new_path(); c.arc(xx, yy, 5, 0, 2 * math.pi); rgb(c, WHITE, 0.9); c.fill()
        c.move_to(1490, 120); c.line_to(1490, 450); c.move_to(1280, 285); c.line_to(1700, 285); rgb(c, INK); c.set_line_width(8); c.stroke()
    # shelf with mugs
    c.rectangle(160, 300, 520, 22); fs(c, KTABLED, 7)
    for i, col in enumerate((CORAL, TEAL, GOLD)):
        rrect(c, 220 + i * 150, 230, 70, 70, 10); fs(c, col, 7)
    c.rectangle(0, ty, W, H - ty); c.set_source(grad(0, ty, 0, H, [(0, KTABLE), (1, KTABLED)])); c.fill()
    c.move_to(0, ty); c.line_to(W, ty); rgb(c, INK); c.set_line_width(8); c.stroke()


def sepia(c, g, floor=780):
    sky(c, SEP1, SEP2); c.rectangle(0, floor, W, H - floor); rgb(c, SEP3); c.fill()
    c.move_to(0, floor); c.line_to(W, floor); rgb(c, SEPD); c.set_line_width(8); c.stroke()
    # film-grain specks
    for i in range(24):
        r_ = jr(('grain', i), int(g * 12), 1); c.new_path(); c.arc(r_.uniform(0, W), r_.uniform(0, H), r_.uniform(1, 3), 0, 2 * math.pi); rgb(c, SEPD, 0.25); c.fill()


def yeartag(c, text, k=1.0, x=1700, y=120, col=SEPD, tcol=SEP1):
    sign(c, x, y, text, col, tcol, size=70, rot=0.03, k=k)


def north(c, g, floor=760, night=True, aurora=True):
    sky(c, NIGHT if night else ICE2, hx('27406E') if night else ICE)
    if night: stars(c, g, 40, 5, 480)
    if aurora and night:
        for i in range(3):
            c.new_path(); c.move_to(-50, 300 + i * 50)
            for j in range(9): c.line_to(j * 260, 240 + i * 46 + 50 * math.sin(g * 0.5 + j * 0.9 + i))
            rgb(c, (hx('7CF2C0'), hx('6FD3FF'), hx('B79CFF'))[i], 0.22); c.set_line_width(46); c.set_line_cap(cairo.LINE_CAP_ROUND); c.stroke()
    for i in range(9): minitree(c, 80 + i * 230 + (i % 2) * 40, floor + 6, 0.9 + (i % 3) * 0.25, PINE)
    ground(c, floor, SNOW if not night else hx('DCE9FA'))


def browser(c, x, y, w, h, url="LETTERS TO SANTA", k=1.0):
    """a plain website window: dark bar, light page. No real site design."""
    if k <= 0.01: return
    c.save(); c.translate(x + w / 2, y + h / 2); c.scale(k, k); c.translate(-w / 2, -h / 2)
    rrect(c, 12, 14, w, h, 26); rgb(c, INK, 0.3); c.fill()
    rrect(c, 0, 0, w, h, 26); fs(c, SCREENBG, 9)
    rrect(c, 0, 0, w, 70, 26); rgb(c, WEBBAR); c.fill(); c.rectangle(0, 40, w, 30); rgb(c, WEBBAR); c.fill()
    for i, col in enumerate((CORAL, GOLD, GREEN)): c.new_path(); c.arc(40 + i * 36, 35, 11, 0, 2 * math.pi); rgb(c, col); c.fill()
    rrect(c, 170, 14, w - 220, 42, 20); rgb(c, hx('4A5074')); c.fill(); txt(c, url, 196, 46, 28, CREAM, CAP, 'l')
    c.restore()


def thumb(c, x, y, s, key, f, idn=None, red=True, a=1.0, hl=0.0, col=None):
    """a small posted letter card for the website grid"""
    c.save(); c.translate(x, y); c.scale(s, s)
    if hl > 0.01: rrect(c, -88, -112, 176, 244, 14); rgb(c, GOLD, hl); c.fill()
    rrect(c, -78, -102, 156, 204, 10); fs(c, col or PAPERW, 5, a=a)
    for i in range(5): scribble(c, -60, -74 + i * 24, (100, 118, 86, 110, 70)[i], (key, 't', i), (BLUE, INK, GREEN, INK, CORAL)[i], 4, 0.7 * a, 3)
    if red: bar(c, -60, 50, 96, 16, 1); bar(c, -60, 72, 70, 14, 1)
    if idn: rrect(c, -78, 104, 156, 36, 8); rgb(c, WEBBAR, a); c.fill(); fit(c, idn, 0, 131, 24, 140, GOLD, a=a)
    c.restore()


def phone(c, x, y, s, k=1.0, col=None):
    c.save(); c.translate(x, y); c.scale(s * k, s * k)
    rrect(c, -150 + 10, -290 + 12, 300, 580, 40); rgb(c, INK, 0.3); c.fill()
    rrect(c, -150, -290, 300, 580, 40); fs(c, INK, 8); rrect(c, -132, -262, 264, 524, 24); rgb(c, col or SCREENBG); c.fill()
    c.restore()


def parcel(c, x, y, s, key, f, face=None, look=(0, 0), tape=True, label=0.0, eyes='dot', labeltext=None, rot=0.0):
    """a gift box for shipping, about 300 x 230"""
    if s <= 0.004: return
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    c.rectangle(-150 + 10, -115 + 12, 300, 230); rgb(c, INK, 0.25); c.fill()
    wrect(c, -150, -115, 300, 230, (key, 'b'), f, 1.6); fs(c, BOXC, 9)
    if tape: c.rectangle(-24, -115, 48, 230); rgb(c, hx('F3E3BE'), 0.9); c.fill()
    if label > 0.01:
        c.save(); c.translate(60, 30); c.scale(label, label); rrect(c, -70, -48, 140, 96, 6); fs(c, WHITE, 5)
        if labeltext: fit(c, labeltext, 0, 10, 26, 120, INK)
        else:
            for i in range(3): bar(c, -56, -34 + i * 26, 112 - i * 20, 16, 1)
        c.restore()
    if face: facef(c, -84, 40, 50, face, look, eyes)
    c.restore()


def qr(c, x, y, s, k=1.0, seed=4):
    """a generic QR-like block (random cells: it encodes nothing)"""
    if k <= 0.01: return
    c.save(); c.translate(x, y); c.scale(s * k, s * k); rrect(c, -110, -110, 220, 220, 10); fs(c, WHITE, 6)
    r_ = random.Random(seed); n = 11; cs = 180 / n
    for i in range(n):
        for j in range(n):
            if r_.random() < 0.48: c.rectangle(-90 + i * cs, -90 + j * cs, cs, cs); rgb(c, INK); c.fill()
    for (i, j) in ((0, 0), (n - 3, 0), (0, n - 3)):
        c.rectangle(-90 + i * cs, -90 + j * cs, cs * 3, cs * 3); rgb(c, WHITE); c.fill(); c.rectangle(-90 + i * cs, -90 + j * cs, cs * 3, cs * 3); rgb(c, INK); c.set_line_width(cs * 0.9); c.stroke()
    c.restore()


def rubber(c, x, y, text, k=1.0, col=REDS, size=88, rot=-0.12, sub=None):
    """a rubber-stamp impression"""
    if k <= 0.01: return
    kk = eback(clamp(k)); c.save(); c.translate(x, y); c.rotate(rot); c.scale(2.2 - 1.2 * kk, 2.2 - 1.2 * kk)
    w = tw(c, text, size) + 70; h = size * 1.5 + (size * 0.5 if sub else 0)
    rrect(c, -w / 2, -h / 2, w, h, 16); rgb(c, col, 0.9 * clamp(k * 2)); c.set_line_width(11); c.stroke()
    txt(c, text, 0, -h / 2 + size * 1.1, size, col, a=0.92 * clamp(k * 2))
    if sub: fit(c, sub, 0, h / 2 - 20, size * 0.36, w - 40, col, a=0.92 * clamp(k * 2))
    c.restore()


def counterdesk(c, g, ty=700):
    """post office counter: plain, no logo"""
    sky(c, hx('E9EEF8'), hx('CBD5E8'))
    for i in range(5): rrect(c, 140 + i * 350, 120, 250, 170, 12); fs(c, hx('F7FAFF'), 6); scribble(c, 170 + i * 350, 180, 180, ('pos', i), ARCHD, 6, 0.5); scribble(c, 170 + i * 350, 230, 130, ('pos2', i), ARCHD, 6, 0.5)
    c.rectangle(0, ty, W, H - ty); c.set_source(grad(0, ty, 0, H, [(0, hx('5E6FA8')), (1, hx('43518A'))])); c.fill()
    c.rectangle(0, ty - 26, W, 30); fs(c, hx('F1E3C6'), 8)


def archive(c, g, k=1.0, years=True, y0=250, rows=3, hi=None, hik=0.0, x0=120, dx=142):
    """grey archive shelves with identical boxes, each with a plain year label"""
    sky(c, hx('3A4054'), hx('555C74'))
    yr = 1997
    for r in range(rows):
        yy = y0 + r * 250
        c.rectangle(60, yy + 200, W - 120, 22); fs(c, hx('2E3344'), 7)
        for i in range(12):
            if yr > 2026: break
            x = x0 + i * dx
            is_hi = (hi == yr)
            rrect(c, x, yy + 20, 122, 180, 8); fs(c, ARCH if not is_hi else lerp3(ARCH, GOLD, hik), 6)
            rrect(c, x + 16, yy + 60, 90, 60, 6); rgb(c, PAPERW); c.fill()
            if years: fit(c, str(yr), x + 61, yy + 102, 32, 80, INK)
            c.new_path(); c.arc(x + 61, yy + 160, 12, 0, 2 * math.pi); rgb(c, INK, 0.5); c.set_line_width(5); c.stroke()
            yr += 1


def lerp3(a, b, u): return (lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u))


def tick(c, x, y, s, k=1.0, col=GRN):
    if k <= 0.01: return
    k = clamp(k); c.new_path(); c.move_to(x - 30 * s, y); c.line_to(x - 8 * s, y + 24 * s)
    if k > 0.4: c.line_to(x - 8 * s + 46 * s * (k - 0.4) / 0.6, y + 24 * s - 60 * s * (k - 0.4) / 0.6)
    rgb(c, col); c.set_line_width(16 * s); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND); c.stroke()


def cross(c, x, y, s, k=1.0, col=REDS):
    if k <= 0.01: return
    k = clamp(k); c.set_line_cap(cairo.LINE_CAP_ROUND); rgb(c, col); c.set_line_width(16 * s)
    c.new_path(); c.move_to(x - 30 * s, y - 30 * s); c.line_to(x - 30 * s + 60 * s * min(1, k * 2), y - 30 * s + 60 * s * min(1, k * 2)); c.stroke()
    if k > 0.5: c.new_path(); c.move_to(x + 30 * s, y - 30 * s); c.line_to(x + 30 * s - 60 * s * (k - 0.5) * 2, y - 30 * s + 60 * s * (k - 0.5) * 2); c.stroke()


def bob(g, sp=2.0, amp=8.0, ph=0.0): return math.sin(g * sp + ph) * amp


def pile(c, x, y, n, key, cols=10, dx=30, dy=13, s=0.2, shown=1.0):
    """a heap of tiny envelopes, n of them, filling bottom up"""
    m = int(n * clamp(shown))
    for i in range(m):
        r_ = random.Random(hash((key, i))); row = i // cols; col_ = i % cols
        xx = x + (col_ - cols / 2) * dx + r_.uniform(-8, 8) + (row % 2) * dx / 2; yy = y - row * dy + r_.uniform(-3, 3)
        c.save(); c.translate(xx, yy); c.rotate(r_.uniform(-0.3, 0.3)); c.scale(s, s)
        c.rectangle(-130, -85, 260, 170); fs(c, ENVC, 22); c.new_path(); c.move_to(-130, -85); c.line_to(0, 10); c.line_to(130, -85); rgb(c, INK); c.set_line_width(16); c.stroke(); c.restore()


US = ["SANTA", "123 ELF ROAD", "NORTH POLE 88888"]


def guide(c, f, g, face='smile', look=(0, 0), x=1730, y=880, s=0.42, eyes='dot', rot=0.0, addr=True):
    """the hero as a small witness in shots about the past or about other places"""
    env(c, x, y + bob(g, 2.2, 6), s, 'guide', f, face, eyes, look, rot=rot + 0.03 * math.sin(g * 1.3), addr=US if addr else None)


def silh(c, x, y, s, a=0.6, q=True, col=None):
    """an unknown person: flat silhouette with a question mark, never a face"""
    if a <= 0.01: return
    col = col or INK
    c.new_path(); c.arc(x, y - 250 * s, 62 * s, 0, 2 * math.pi); rgb(c, col, a); c.fill()
    rrect(c, x - 95 * s, y - 180 * s, 190 * s, 190 * s, 70 * s); rgb(c, col, a); c.fill()
    if q: txt(c, "?", x, y - 222 * s, 90 * s, GOLD, a=min(1, a * 1.6))


def arrow(c, x0, y0, x1, y1, k=1.0, col=CORAL, lw=12, dash=True):
    if k <= 0.01: return
    k = clamp(k); xe = lerp(x0, x1, k); ye = lerp(y0, y1, k)
    c.new_path(); c.move_to(x0, y0); c.line_to(xe, ye); rgb(c, col); c.set_line_width(lw); c.set_line_cap(cairo.LINE_CAP_ROUND)
    if dash: c.set_dash([6, 24])
    c.stroke(); c.set_dash([])
    an = math.atan2(y1 - y0, x1 - x0)
    c.new_path(); c.move_to(xe + 26 * math.cos(an), ye + 26 * math.sin(an)); c.line_to(xe + 22 * math.cos(an + 2.5), ye + 22 * math.sin(an + 2.5)); c.line_to(xe + 22 * math.cos(an - 2.5), ye + 22 * math.sin(an - 2.5)); c.close_path(); rgb(c, col); c.fill()


def cursor(c, x, y, s=1.0):
    c.save(); c.translate(x, y); c.scale(s, s); c.new_path(); c.move_to(0, 0); c.line_to(0, 62); c.line_to(16, 48); c.line_to(28, 76); c.line_to(40, 70); c.line_to(28, 44); c.line_to(48, 44); c.close_path(); fs(c, WHITE, 6); c.restore()


def laptop(c, x, y, s, k=1.0):
    """x, y = centre of the screen; returns the screen rect (x0, y0, w, h)"""
    w, h = 560 * s, 360 * s
    rrect(c, x - w / 2 - 14 * s, y - h / 2 - 14 * s, w + 28 * s, h + 28 * s, 18 * s); fs(c, INK, 6)
    c.rectangle(x - w / 2, y - h / 2, w, h); rgb(c, SCREENBG); c.fill()
    c.new_path(); c.move_to(x - w / 2 - 70 * s, y + h / 2 + 46 * s); c.line_to(x + w / 2 + 70 * s, y + h / 2 + 46 * s); c.line_to(x + w / 2 + 14 * s, y + h / 2 + 14 * s); c.line_to(x - w / 2 - 14 * s, y + h / 2 + 14 * s); c.close_path(); fs(c, hx('C9CEDC'), 6)
    return (x - w / 2, y - h / 2, w, h)


def mailbox(c, x, y, s=1.0, col=BLUE):
    """a plain street mailbox, no markings"""
    c.save(); c.translate(x, y); c.scale(s, s)
    c.rectangle(-70, -40, 20, 60); fs(c, IRON, 6); c.rectangle(50, -40, 20, 60); fs(c, IRON, 6)
    c.new_path(); c.move_to(-90, -40); c.line_to(-90, -220); c.curve_to(-90, -310, 90, -310, 90, -220); c.line_to(90, -40); c.close_path(); fs(c, col, 9)
    rrect(c, -62, -236, 124, 26, 8); rgb(c, INK); c.fill(); c.restore()


def office(c, x, y, s, text="POST OFFICE", col=None, roof=None, key='po', f=0, flag=False):
    """a small plain post office building; x, y = ground under the middle"""
    c.save(); c.translate(x, y); c.scale(s, s)
    wrect(c, -260, -250, 520, 250, (key, 'w'), f, 1.5); fs(c, col or CREAM, 9)
    wpoly(c, [(-300, -246), (0, -380), (300, -246)], (key, 'r'), f, 1.5); fs(c, roof or TEALD, 9)
    c.rectangle(-44, -140, 88, 140); fs(c, WOODD, 8)
    for wx in (-210, 110): c.rectangle(wx, -180, 100, 90); fs(c, GLASS, 7)
    rrect(c, -190, -236, 380, 48, 8); rgb(c, INK); c.fill(); fit(c, text, 0, -200, 34, 356, CREAM)
    c.restore()


def hearth(c, g, f, fx=960, fy=860):
    """a dark warm room cut open: fireplace, chimney shaft, roof and night sky above"""
    sky(c, NIGHT, hx('1B2247'), 520); stars(c, g, 50, 8, 420)
    c.rectangle(0, 470, W, H - 470); c.set_source(grad(0, 470, 0, H, [(0, hx('5A2E22')), (1, hx('3A1D18'))])); c.fill()
    c.new_path(); c.move_to(-20, 470); c.line_to(fx - 130, 300); c.line_to(fx + 130, 300); c.line_to(W + 20, 470); c.close_path(); fs(c, hx('6B3F33'), 9)
    c.rectangle(fx - 90, 150, 180, 330); fs(c, BRICK, 9); c.rectangle(fx - 60, 150, 120, 720); rgb(c, hx('241410')); c.fill()
    c.rectangle(fx - 330, 560, 660, 320); fs(c, BRICK, 9); rrect(c, fx - 230, 640, 460, 240, 30); rgb(c, hx('241410')); c.fill()
    c.rectangle(fx - 380, 530, 760, 40); fs(c, WOODD, 8)
    glow(c, fx, fy - 40, 560, ORANGE, 0.45)
    for i in range(7):
        ph = g * 5 + i * 1.7; hgt = 110 + 50 * math.sin(ph) + (30 if i % 2 else 0); xx = fx - 150 + i * 50
        c.new_path(); c.move_to(xx - 36, fy + 14); c.curve_to(xx - 30, fy - hgt * 0.5, xx - 6 + 12 * math.sin(ph * 1.3), fy - hgt, xx, fy - hgt - 20)
        c.curve_to(xx + 8, fy - hgt * 0.6, xx + 34, fy - hgt * 0.4, xx + 36, fy + 14); c.close_path(); rgb(c, (ORANGE, GOLD, CORAL)[i % 3], 0.95); c.fill()
    c.rectangle(fx - 200, fy + 6, 400, 26); fs(c, hx('3A2418'), 6)
    c.rectangle(0, 880, W, H - 880); rgb(c, hx('2A1512')); c.fill()


def paperlet(c, x, y, s, key, rot=0.0, a=1.0, col=None):
    """a small loose letter sheet"""
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.rectangle(-60, -80, 120, 160); fs(c, col or PAPERW, 6, a=a)
    for i in range(4): scribble(c, -42, -50 + i * 30, (84, 70, 80, 50)[i], (key, i), INK, 5, 0.6 * a, 3)
    c.restore()


def numup(t, t0, d, v): return v * eout(seg(t, t0, t0 + d))


def globe(c, x, y, r, g):
    c.new_path(); c.arc(x, y, r, 0, 2 * math.pi); fs(c, hx('6FB7E8'), 9)
    c.save(); c.new_path(); c.arc(x, y, r - 4, 0, 2 * math.pi); c.clip()
    for i, (dx, dy, rr) in enumerate(((-0.5, -0.3, 0.42), (0.35, -0.45, 0.3), (0.2, 0.35, 0.36), (-0.55, 0.5, 0.25), (0.75, 0.1, 0.22))):
        xx = x + ((dx + g * 0.05 + 1.2) % 2.4 - 1.2) * r; c.new_path(); c.arc(xx, y + dy * r, rr * r, 0, 2 * math.pi); rgb(c, hx('7CC576')); c.fill()
    c.restore(); c.new_path(); c.arc(x, y, r, 0, 2 * math.pi); rgb(c, INK); c.set_line_width(9); c.stroke()


def elf(c, x, y, s, key, f, shirt=None, lh=(-50, -70), rh=(50, -70), look=(0, 0), face='smile'):
    """a post office elf: a stick figure with a pointed red hat"""
    hd = person(c, x, y, s, key, f, lh=lh, rh=rh, shirt=shirt or GRN, face=face, look=look)
    hxp, hyp, hr = hd
    c.new_path(); c.move_to(hxp - hr * 0.95, hyp - hr * 0.45); c.line_to(hxp + hr * 0.3, hyp - hr * 2.1); c.line_to(hxp + hr * 0.95, hyp - hr * 0.45); c.close_path(); fs(c, REDS, 7 * s)
    c.new_path(); c.arc(hxp + hr * 0.3, hyp - hr * 2.1, hr * 0.22, 0, 2 * math.pi); fs(c, WHITE, 5 * s)
    return hd
