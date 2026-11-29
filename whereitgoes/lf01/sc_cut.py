from lfkit import *
from sc_open import yard, sawblade, ruler

# ---------- part 2: the cut and the ride ----------

def ladder(c, x, y0, y1, w=60):
    c.set_line_cap(cairo.LINE_CAP_ROUND)
    for dx in (-w / 2, w / 2):
        c.move_to(x + dx, y0); c.line_to(x + dx * 0.8, y1); rgb(c, INK); c.set_line_width(12); c.stroke()
        c.move_to(x + dx, y0); c.line_to(x + dx * 0.8, y1); rgb(c, WOOD); c.set_line_width(6); c.stroke()
    n = int(abs(y0 - y1) / 46)
    for i in range(1, n):
        yy = lerp(y0, y1, i / n); c.move_to(x - w / 2, yy); c.line_to(x + w / 2, yy); rgb(c, INK); c.set_line_width(7); c.stroke()


def c1(c, t, f, g):
    yard(c, g, f, face='flat', eyes='dot', look=(-0.6, 0.2), hs=0.5, tx=1050, ts=0.74, hx_=330)
    t2 = L('c1', 1); q = LE('c1', 1) - t2
    ladder(c, 820, 766, 300)
    cl = lerp(700, 380, ease(seg(t, 0.3, t2 + q * 0.4)))
    person(c, 820, cl, 0.5, 'c1a', f, lh=(-40, -150), rh=(60, -160), shirt=ORANGE, hat='hard', look=(0.6, -0.3))
    person(c, 1330, 768, 0.62, 'c1b', f, lh=(-60, -150), rh=(40, -40), shirt=TEAL, hat='hard', look=(-0.7, -0.6))
    for i in range(4):
        kk = pop(t, t2 + q * 0.5 + i * 0.3)
        if kk > 0.01:
            yy = 640 - i * 110
            c.rectangle(1050 - 26 * kk, yy, 52 * kk, 14); fs(c, GOLD, 5)
    # tape
    c.move_to(880, cl - 150); c.line_to(880, 766); rgb(c, GOLD); c.set_line_width(7); c.set_dash([14, 8]); c.stroke(); c.set_dash([])
    lower(c, t, L('c1') + 0.3, "DAYS OF PREPARATION", t1=t2)
    lower(c, t, t2 + 0.3, [("CLIMBED, MEASURED, ", CREAM), ("MARKED FOR THE CABLES", GOLD)])


def c2(c, t, f, g):
    d = D('c2'); kt = ease(seg(t, 0.3, d - 0.6))
    yard(c, g, f, face='o' if kt > 0.3 else 'flat', eyes='big' if kt > 0.3 else 'dot', hs=0.5, tx=1050, ts=0.74, hx_=330, tied=kt)
    person(c, 820, 768, 0.62, 'c2a', f, lh=(-40, -50), rh=(110, -150 + 20 * math.sin(g * 9)), shirt=ORANGE, hat='hard', look=(0.7, -0.4))
    person(c, 1290, 768, 0.62, 'c2b', f, lh=(-110, -150 + 20 * math.cos(g * 9)), rh=(40, -50), shirt=TEAL, hat='hard', look=(-0.7, -0.4))
    day = 1 + int(5.99 * seg(t, 0.3, d - 0.8))
    calendar(c, 1620, 320, 1.3, "DAY", str(day), 1.0, CORAL, "of about 6")
    lower(c, t, L('c2') + 0.4, [("TYING THE BRANCHES: ", CREAM), ("ABOUT SIX DAYS", GOLD)])


def mats(c, x0, y, n, k):
    for i in range(n):
        kk = clamp(k * n - i)
        if kk > 0.01: c.save(); c.translate(x0 + i * 92, y - (1 - eout(kk)) * 200); rrect(c, 0, 0, 84, 22, 6); fs(c, WOODD, 6); c.restore()


def c2b(c, t, f, g):
    d = D('c2b')
    yard(c, g, f, face='flat', eyes='dot', look=(0.7, 0), hs=0.5, tx=900, ts=0.74, hx_=300, tied=1.0)
    mats(c, 1180, 768, 7, seg(t, 0.4, 2.4))
    cx = lerp(2300, 1500, eout(seg(t, 1.6, 4.2)))
    crane(c, cx, 770, cx - 520, 250, 1.0, GOLD, 600)
    for i in range(3):
        kk = pop(t, 4.2 + i * 0.45)
        if kk > 0.01: c.save(); c.translate(cx + 96, 690 - i * 44); c.scale(kk, kk); rrect(c, -58, -20, 116, 40, 6); fs(c, IRON, 7); c.restore()
    lower(c, t, L('c2b') + 0.4, [("CRANE MATS DOWN, ", CREAM), ("COUNTERWEIGHTS SET", GOLD)])


def chainsaw(c, x, y, s, g, on=True):
    c.save(); c.translate(x, y); c.scale(s, s)
    jit = 3 * math.sin(g * 60) if on else 0
    rrect(c, 20 + jit, -34, 150, 68, 14); fs(c, ORANGE, 7)
    rrect(c, -150 + jit, -14, 180, 28, 12); fs(c, STEEL, 6)
    c.new_path(); c.arc(140 + jit, -44, 30, math.pi, 2 * math.pi); rgb(c, INK); c.set_line_width(9); c.stroke(); c.restore()


def c3(c, t, f, g):
    t2 = L('c3', 1); q = LE('c3', 1) - t2; tc = t2 + q * 0.42
    cut = seg(t, tc, tc + 0.5); hang = ease(seg(t, tc + 0.2, tc + 1.2))
    yard(c, g, f, treek=0.0, hs=0.5, hx_=300)
    mats(c, 1180, 768, 7, 1.0)
    tx = 900; lift = 46 * hang; sway = 0.035 * math.sin((t - tc) * 3.2) * hang
    crane(c, 1500, 770, tx + 6, 300 - lift, 1.0, GOLD, 640)
    # stump stays, tree lifts
    c.rectangle(tx - 22, 742, 44, 26); fs(c, BARK, 8)
    spruce(c, tx, 742 - lift, 0.74, 'c3', f, face='o', eyes='big', look=(0, 0.6), tied=1.0, rot=sway)
    if t < tc + 0.5:
        chainsaw(c, tx + 150 - 60 * seg(t, tc - 1.6, tc), 748, 0.9, g, True)
        for i in range(8):
            r_ = jr(('c3d', i), f, 2)
            if t > tc - 1.6: c.new_path(); c.arc(tx + r_.uniform(-90, 60), 740 + r_.uniform(-40, 20), r_.uniform(3, 8), 0, 2 * math.pi); rgb(c, LUM); c.fill()
    lower(c, t, L('c3') + 0.3, [("THE CRANE IS HOOKED ON ", CREAM), ("BEFORE THE CUT", GOLD)], t1=tc)
    title(c, t, tc + 0.3, "IT NEVER FALLS. IT HANGS.", 150, 88, GOLD)


def lying(c, x, y, s, key, f, g, face='smile', eyes='dot', look=(0, 0), tied=1.0, lights=0.0, **kw):
    """the hero lying on a trailer, trunk end at x (right), top to the left"""
    spruce(c, x, y, s, key, f, face=face, eyes=eyes, look=look, rot=-math.pi / 2, tied=tied, lights=lights, g=g, **kw)


def c4(c, t, f, g):
    d = D('c4'); k = ease(seg(t, 0.2, d * 0.62))
    yard(c, g, f, treek=0.0, hs=0.45, hx_=240)
    flatbed(c, 900, 948, 0.9, 0, f, 1000, CORAL, light=False)
    rot = lerp(0, -math.pi / 2, k); fx = lerp(980, 1330, k); fy = lerp(640, 838, k)
    hkx = fx + 400 * 0.8 * math.sin(rot); hky = fy - 400 * 0.8 * math.cos(rot)
    crane(c, 1640, 770, hkx, hky - 40, 1.0, GOLD, 660)
    spruce(c, fx, fy, 0.8, 'c4', f, face='o' if k < 0.9 else 'smile', eyes='big' if k < 0.9 else 'dot', look=(0.2, 0.6), rot=rot, tied=1.0)
    calendar(c, 250, 300, 1.2, "NOVEMBER", "5", pop(t, L('c4') + 0.2), CORAL, "2026")
    panel(c, 960, 1010, 760, 120, "A 100-FOOT TRAILER", 70, pop(t, L('c4') + (LE('c4') - L('c4')) * 0.62), GOLD)


def highway(c, g, night=True, speed=260, y=780):
    if night: sky(c, NIGHT, NIGHT2); stars(c, g, 40, 8, 460)
    else: sky(c, hx('FFB98A'), hx('FFE9C8'))
    hill = hx('1B2450') if night else hx('C7A07A')
    for i, (per, hh, col) in enumerate(((1400, 200, hill), (900, 130, hx('141B3E') if night else hx('A9845F')))):
        off = (g * speed * (0.12 + 0.1 * i)) % per
        for kx in range(-1, 4):
            c.save(); c.translate(kx * per - off + per / 2, y); c.scale(1, hh / (per / 2)); c.new_path(); c.arc(0, 0, per / 2, math.pi, 2 * math.pi); c.restore(); rgb(c, col); c.fill()
    for i in range(9):
        px = (i * 260 - g * speed * 0.6) % 2340 - 200
        minitree(c, px, y + 4, 1.2, hx('1F4D3A') if night else SPR, 5)
    c.rectangle(0, y, W, H - y); rgb(c, ASPH); c.fill(); c.move_to(0, y); c.line_to(W, y); rgb(c, INK); c.set_line_width(8); c.stroke()
    for i in range(10):
        px = (i * 240 - g * speed) % 2400 - 200
        c.rectangle(px, y + 150, 120, 12); rgb(c, CREAM, 0.8); c.fill()


def c5(c, t, f, g):
    highway(c, g, True)
    a = L('c5'); q = LE('c5') - a
    car(c, 1700 + 10 * math.sin(g * 2), 915, 1.15, g, hx('2E3A6B'), police=True)
    flatbed(c, 760, 925, 0.82, g, f, 1000, CORAL)
    lying(c, 1150, 818, 0.72, 'c5', f, g, face='smile', eyes='dot', look=(0.6, -0.2))
    car(c, 150 + 8 * math.sin(g * 2.4), 915, 1.15, g, hx('2E3A6B'), police=True)
    panel(c, 420, 250, 560, 210, "200 MILES", 120, pop(t, a + q * 0.2), GOLD, "to Midtown Manhattan")
    lower(c, t, a + q * 0.55, [("POLICE ESCORT, ", GOLD), ("CLOSED STREETS", CREAM)])


def roadsign(c, x, y, text, k, col=hx('2F8F5B'), size=44):
    if k <= 0.01: return
    c.save(); c.translate(x, y); c.scale(k, k)
    w = tw(c, text, size) + 56
    rrect(c, -w / 2, -40, w, 80, 12); fs(c, col, 7); rrect(c, -w / 2 + 8, -32, w - 16, 64, 8); rgb(c, WHITE); c.set_line_width(3); c.stroke()
    txt(c, text, 0, 16, size, WHITE); c.restore()


def c5b(c, t, f, g):
    m = Map(41.25, -73.6, 620)
    m.draw(c)
    a = L('c5b'); q = LE('c5b') - a
    nx, ny = m.p('nyc')
    routes = [((-340, -520), "GEORGE WASHINGTON BRIDGE", 0.42), ((-80, -620), "TAPPAN ZEE", 0.58), ((560, -330), "I-95 FROM CONNECTICUT", 0.74)]
    for i, ((dx, dy), name, u0) in enumerate(routes):
        u = ease(seg(t, a + q * u0 - 0.3, a + q * u0 + 1.0))
        if u > 0:
            c.move_to(nx + dx, ny + dy); c.line_to(nx + dx * (1 - u), ny + dy * (1 - u)); rgb(c, (CORAL, TEAL, GOLDD)[i]); c.set_line_width(14); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_dash([6, 26]); c.stroke(); c.set_dash([])
            roadsign(c, nx + dx * 0.72 + (120 if i == 2 else -40), ny + dy * 0.72 - 50, name, pop(t, a + q * u0))
    m.dot(c, 'nyc', 1.0, GOLD, 22, "ROCKEFELLER CENTER", dx=34, size=42, anchor='r')
    t2 = L('c5b', 1)
    roadsign(c, 1380, 900, "LAST TURN: 49th STREET", pop(t, t2 + 0.4), hx('2F8F5B'), 64)
    txt(c, "schematic map", 150, 1050, 26, INK, HAND, a=0.6)


def bar(c, x, y, w, h, col, k, label, val):
    rrect(c, x, y, max(20, w * k), h, 16); fs(c, col, 8)
    txt(c, label, x, y - 22, 46, INK, CAP, 'l')
    if k > 0.9 and val: txt(c, val, x + w + 190, y + h * 0.68, 64, INK, CAP, 'l')


def c6(c, t, f, g):
    sky(c, hx('FFF3D6'), hx('FFE0B0'))
    a = L('c6'); q = LE('c6') - a
    k1 = ease(seg(t, a + q * 0.38, a + q * 0.55)); k2 = ease(seg(t, a + q * 0.62, a + q * 0.98))
    title(c, t, 0.2, "THE SAME 190-MILE DRIVE, 2023", 130, 70, CREAM)
    bar(c, 330, 360, 100, 110, TEAL, k1, "A NORMAL DRIVE", "ABOUT 3 HOURS")
    car(c, 330 + 100 * k1 + 20, 475, 0.7, g if k1 < 1 else 0, TEAL)
    bar(c, 330, 680, 1200, 110, CORAL, k2, "HAULING THE TREE", "")
    kx = 330 + 1200 * k2
    c.save(); c.translate(kx - 250, 0)
    flatbed(c, 0, 800, 0.36, g if k2 < 1 else 0, f, 900, GOLD, light=False); lying(c, 150, 754, 0.3, 'c6', f, g, face='flat', facer=120, fy=-420)
    c.restore()
    panel(c, 1420, 920, 820, 150, "A DAY AND A HALF", 86, pop(t, a + q * 0.9), GOLD)


def clock(c, x, y, r, hh, mm, k=1.0):
    if k <= 0.01: return
    c.save(); c.translate(x, y); c.scale(k, k)
    c.new_path(); c.arc(0, 0, r, 0, 2 * math.pi); fs(c, CREAM, 10)
    for i in range(12):
        a = i * math.pi / 6; c.move_to(math.sin(a) * r * 0.82, -math.cos(a) * r * 0.82); c.line_to(math.sin(a) * r * 0.92, -math.cos(a) * r * 0.92); rgb(c, INK); c.set_line_width(6); c.stroke()
    ah = (hh % 12 + mm / 60) * math.pi / 6; am = mm * math.pi / 30
    c.set_line_cap(cairo.LINE_CAP_ROUND)
    c.move_to(0, 0); c.line_to(math.sin(ah) * r * 0.5, -math.cos(ah) * r * 0.5); rgb(c, INK); c.set_line_width(12); c.stroke()
    c.move_to(0, 0); c.line_to(math.sin(am) * r * 0.75, -math.cos(am) * r * 0.75); rgb(c, CORAL); c.set_line_width(8); c.stroke()
    c.restore()


def dawnplaza(c, g, floor=760):
    sky(c, hx('FFB98A'), hx('FFE9C8'))
    c.new_path(); c.arc(1500, floor - 40, 150, 0, 2 * math.pi); rgb(c, GOLD, 0.8); c.fill()
    skyline(c, floor, 5, hx('B98A8F'), hx('FFE9B8'), 1.0, 280, 600, 0.25)
    c.rectangle(W / 2 - 150, floor - 700, 300, 700); rgb(c, hx('A9788A')); c.fill(); c.rectangle(W / 2 - 95, floor - 760, 190, 60); c.fill()
    skyline(c, floor + 14, 9, hx('8A5F78'), hx('FFE9B8'), 1.0, 140, 360, 0.3)
    ground(c, floor, hx('6A5A72'))
    for yy in (floor + 60, floor + 150, floor + 270):
        c.move_to(0, yy); c.line_to(W, yy); rgb(c, INK, 0.2); c.set_line_width(4); c.stroke()


def c7(c, t, f, g):
    d = D('c7'); k = eout(seg(t, 0.2, d * 0.7))
    dawnplaza(c, g)
    x = lerp(-900, 820, k)
    flatbed(c, x, 930, 0.86, g if k < 0.98 else 0, f, 1000, CORAL)
    lying(c, x + 400, 818, 0.74, 'c7', f, g, face='grin' if k > 0.9 else 'smile', eyes='dot', look=(0.7, -0.3))
    a = L('c7'); q = LE('c7') - a
    clock(c, 1620, 300, 150, 7, 30, pop(t, a + q * 0.42))
    sign(c, 1620, 500, "ABOUT 7:30 A.M.", INK, GOLD, 46, k=pop(t, a + q * 0.48))
    calendar(c, 1290, 300, 1.1, "SAT NOV", "7", pop(t, a + q * 0.7), CORAL, "2026")
    lower(c, t, a + 0.4, [("ARRIVAL AT ", CREAM), ("ROCKEFELLER PLAZA", GOLD)])


def owl(c, x, y, s, key, f, blink=False, wing=0.0, look=(0, 0)):
    if s <= 0.002: return
    c.save(); c.translate(x, y); c.scale(s, s)
    for sg in (-1, 1):
        c.save(); c.translate(sg * 78, 10); c.rotate(sg * (0.3 + wing)); c.scale(0.5 + 0.9 * abs(wing), 1); c.new_path(); c.arc(0, 30, 62, 0, 2 * math.pi); c.restore(); fs(c, hx('8A5A3A'), 7)
    wcirc(c, 0, 20, 100, key, f, ry=118); fs(c, hx('A8744A'), 8)
    c.save(); c.translate(0, 60); c.scale(1, 1.15); c.new_path(); c.arc(0, 0, 62, 0, 2 * math.pi); c.restore(); rgb(c, CREAM); c.fill()
    for i in range(5):
        c.move_to(-36 + i * 18, 30); c.line_to(-36 + i * 18, 60 + (i % 2) * 16); rgb(c, hx('A8744A')); c.set_line_width(6); c.stroke()
    for sg in (-1, 1):
        c.new_path(); c.arc(sg * 40, -34, 40, 0, 2 * math.pi); fs(c, CREAM, 6)
        if blink:
            c.move_to(sg * 40 - 22, -34); c.line_to(sg * 40 + 22, -34); rgb(c, INK); c.set_line_width(7); c.stroke()
        else:
            c.new_path(); c.arc(sg * 40, -34, 26, 0, 2 * math.pi); rgb(c, GOLD); c.fill()
            c.new_path(); c.arc(sg * 40 + look[0] * 8, -34 + look[1] * 8, 13, 0, 2 * math.pi); rgb(c, INK); c.fill()
    c.new_path(); c.move_to(-12, -8); c.line_to(12, -8); c.line_to(0, 16); c.close_path(); fs(c, GOLDD, 5)
    c.restore()


def c8(c, t, f, g):
    t2 = L('c8', 1); q = LE('c8', 1) - t2
    # inside the wrapped branches
    sky(c, hx('14402E'), hx('0C2A1F'))
    r = random.Random(4)
    for i in range(34):
        x0 = r.uniform(-100, W); y0 = r.uniform(0, H); ln = r.uniform(300, 700); a = r.uniform(-0.5, 0.5) + (math.pi if i % 2 else 0)
        c.move_to(x0, y0); c.line_to(x0 + math.cos(a) * ln, y0 + math.sin(a) * ln * 0.4 + 60)
        rgb(c, (SPR, SPRD, SPRL)[i % 3], 0.9); c.set_line_width(r.uniform(26, 60)); c.set_line_cap(cairo.LINE_CAP_ROUND); c.stroke()
    for i in range(5):
        yy = 150 + i * 200; c.move_to(0, yy); c.curve_to(600, yy + 60, 1300, yy - 60, W, yy + 20); rgb(c, CREAM, 0.55); c.set_line_width(10); c.stroke()
    ke = seg(t, t2 - 1.0, t2 - 0.6); kp = pop(t, t2 + q * 0.45, 0.4)
    if ke > 0 and kp < 0.5:
        bl = (t * 1.3) % 1 < 0.12
        for sg in (-1, 1):
            c.new_path(); c.arc(960 + sg * 62, 560, 46 * ke, 0, 2 * math.pi); rgb(c, GOLD); c.fill()
            if not bl: c.new_path(); c.arc(960 + sg * 62, 560, 22 * ke, 0, 2 * math.pi); rgb(c, INK); c.fill()
            else: c.rectangle(960 + sg * 62 - 50, 540, 100, 40); rgb(c, hx('14402E')); c.fill()
    if kp > 0.01: owl(c, 960, 590, 1.5 * kp, 'c8', f, blink=(t * 1.1) % 1 < 0.1, look=(0.3, 0.2))
    lower(c, t, L('c8') + 0.3, "SOMETIMES THE TREE BRINGS A PASSENGER", t1=t2)
    lower(c, t, t2 + 0.3, [("2020: ", GOLD), ("A TINY OWL INSIDE THE TREE", CREAM)])


def c9(c, t, f, g):
    d = D('c9')
    fullphoto(c, t, d, 'owl', 1.0, 1.1, 0.42, 0.42)
    real_tag(c, 230, 110, pop(t, 0.5))
    from sc_raise import peek
    peek(c, f, g, face='o', eyes='big', look=(-0.8, -0.6), x=1660, s=0.46, k=eout(seg(t, 0.8, 1.5)))
    credit(c, "A northern saw-whet owl, not the one from the tree. Photo: Andy Witchger, CC BY 2.0", seg(t, 0.6, 1.0), x=60)
    lower(c, t, L('c9') + 1.4, [("ONE OF THE ", CREAM), ("SMALLEST OWLS", GOLD), (" IN NORTH AMERICA", CREAM)], t1=L('c9', 1), y=940)
    lower(c, t, L('c9', 1) + 0.2, [("ABOUT 3 DAYS ", GOLD), ("WITHOUT FOOD OR WATER", CREAM)], y=940)


def c10(c, t, f, g):
    t2 = L('c10', 1); d = D('c10')
    sky(c, hx('5B4B8A'), hx('F7A072'))
    c.new_path(); c.arc(1500, 250, 90, 0, 2 * math.pi); rgb(c, CREAM, 0.95); c.fill()
    for i in range(14):
        minitree(c, 80 + i * 140, 1000 - (i % 3) * 30, 2.0 + (i % 4) * 0.35, hx('24523F') if i % 2 else hx('1B4232'), 6)
    c.rectangle(0, 990, W, 100); rgb(c, hx('173528')); c.fill()
    u = ease(seg(t, L('c10') + 2.2, t2 + 1.4))
    ox = lerp(520, 1380, u); oy = lerp(720, 300, u) - 30 * math.sin(u * math.pi)
    owl(c, ox, oy, lerp(1.0, 0.55, u), 'c10', f, wing=0.5 * abs(math.sin(g * 9)) if 0 < u < 1 else 0.0, look=(0.6, -0.4))
    lower(c, t, L('c10') + 0.4, [("FED, RESTED, ", CREAM), ("RELEASED AT DUSK", GOLD)], t1=t2)
    title(c, t, t2 + 0.2, "THEY NAMED IT ROCKEFELLER", 150, 84, GOLD, t1=t2 + (LE('c10', 1) - t2) * 0.6)
    title(c, t, t2 + (LE('c10', 1) - t2) * 0.6, "ROCKY, FOR SHORT", 150, 96, CREAM)


FN = dict(c1=c1, c2=c2, c2b=c2b, c3=c3, c4=c4, c5=c5, c5b=c5b, c6=c6, c7=c7, c8=c8, c9=c9, c10=c10)
