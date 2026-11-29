from kit import *

# Where It Goes, episode 13: the Rockefeller Center Christmas tree becomes lumber for a Habitat for Humanity home.
# Loop ending (odd date): the last spoken line runs back into the first.
DURATION = 26.0
SPR = hx('2F7D57'); SPRD = hx('1F5C3F'); SPRL = hx('3F9A6C'); BARK = hx('7A4A2A')
LUM = hx('E8B97E'); LUMD = hx('C98F52'); BURN = hx('5A3418')
BULB = (GOLD, CORAL, TEAL, PINK, hx('9BE07A'), hx('7FB2FF'))
_rb = random.Random(13)
BULBS = []
for _k in range(7):
    for _j in range(9 - _k):
        BULBS.append((_k, _rb.uniform(0.08, 0.92), _rb.uniform(0.12, 0.8), _rb.randrange(6)))
_order = sorted(range(len(BULBS)), key=lambda i: (BULBS[i][0] + BULBS[i][2]))
RANK = {i: r / len(BULBS) for r, i in enumerate(_order)}


def tier_geo(k):
    yb = -60 - k * 118; w = 230 - k * 30
    return yb, w


def star5(c, x, y, r, col=GOLD, lw=6):
    c.new_path()
    for i in range(10):
        rr = r if i % 2 == 0 else r * 0.45; a = -math.pi / 2 + i * math.pi / 5
        (c.move_to if i == 0 else c.line_to)(x + rr * math.cos(a), y + rr * math.sin(a))
    c.close_path(); fs(c, col, lw)


def spruce(c, x, y, s, key, f, face='smile', eyes='dot', look=(0, 0), rot=0.0, lights=0.0, g=0.0, star=0.0, sq=1.0, facer=74, fy=-430):
    """hero Norway spruce, x, y = foot of the trunk, about 460 wide and 980 tall at s=1"""
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s * sq)
    c.rectangle(-30, -90, 60, 92); fs(c, BARK, 9)
    for k in range(7):
        yb, w = tier_geo(k)
        pts = [(-w, yb), (-w * 0.62, yb - 40), (0, yb - 215), (w * 0.62, yb - 40), (w, yb)]
        n = 5
        for j in range(1, n):
            u = 1 - j / n
            pts.append((-w + 2 * w * u, yb + (16 if j % 2 else 4)))
        wpoly(c, pts, (key, k), f, 1.6); fs(c, SPR if k % 2 == 0 else SPRL, 8)
        c.new_path(); c.move_to(-w * 0.5, yb - 26); c.line_to(0, yb - 120); c.line_to(w * 0.5, yb - 26)
        rgb(c, SPRD, 0.45); c.set_line_width(7); c.stroke()
    if lights > 0.001:
        for i, (k, u, v, ci) in enumerate(BULBS):
            if RANK[i] > lights: continue
            yb, w = tier_geo(k)
            hw = w * (1 - v) * 0.88
            bx = (u * 2 - 1) * hw; by = yb - 8 - v * 190
            if abs(bx) < facer * 1.15 and abs(by - fy) < facer * 1.15: continue
            tw_ = 0.7 + 0.3 * math.sin(g * 7 + i * 1.7)
            col = BULB[ci]
            c.new_path(); c.arc(bx, by, 26, 0, 2 * math.pi); rgb(c, col, 0.22 * tw_); c.fill()
            c.new_path(); c.arc(bx, by, 11, 0, 2 * math.pi); rgb(c, col, tw_); c.fill_preserve(); rgb(c, INK, 0.6); c.set_line_width(2.5); c.stroke()
    if star > 0.01:
        c.save(); c.translate(0, -985); c.scale(star, star)
        c.new_path(); c.arc(0, 0, 120, 0, 2 * math.pi); rgb(c, GOLD, 0.18); c.fill()
        star5(c, 0, 0, 74); sparkle(c, 70, -60, 22, WHITE, 0.9)
        c.restore()
    if face:
        c.save(); c.translate(0, fy); c.rotate(-rot)
        c.new_path(); c.arc(0, 0, facer * 1.08, 0, 2 * math.pi); rgb(c, SPRL); c.fill()
        facef(c, 0, 0, facer, face, look, eyes)
        c.restore()
    c.restore()


def skyline(c, base, seed, col, win, a=1.0, n=12, hmin=260, hmax=620, lit=0.55):
    r = random.Random(seed); x = -40
    while x < W + 40:
        w = r.uniform(70, 150); h = r.uniform(hmin, hmax)
        c.rectangle(x, base - h, w, h); rgb(c, col, a); c.fill()
        for yy in range(int(base - h + 24), int(base - 20), 34):
            for xx in range(int(x + 14), int(x + w - 18), 26):
                if r.random() < lit:
                    c.rectangle(xx, yy, 10, 14); rgb(c, win, 0.75 * a); c.fill()
        x += w + r.uniform(4, 14)


def rig(c, x, y, s, g, f):
    """flatbed truck, x, y = ground under the trailer middle, drives right"""
    c.save(); c.translate(x, y); c.scale(s, s)
    bob = 2.5 * math.sin(g * 15)
    c.rectangle(-470, -118 + bob, 790, 34); fs(c, hx('3A3F4F'), 8)
    c.rectangle(-470, -84 + bob, 790, 14); rgb(c, CORAL); c.fill()
    rrect(c, 318, -350 + bob, 214, 300, 26); fs(c, CORAL, 9)
    rrect(c, 410, -320 + bob, 98, 92, 12); fs(c, GLASS, 6)
    c.rectangle(500, -150 + bob, 40, 56); fs(c, CREAM, 6)
    on = (g * 3) % 1 < 0.5
    rrect(c, 350, -378 + bob, 150, 28, 10); fs(c, GOLD if on else GOLDD, 6)
    if on:
        c.new_path(); c.arc(425, -364 + bob, 70, 0, 2 * math.pi); rgb(c, GOLD, 0.18); c.fill()
    for wx in (-390, -300, 180, 440):
        c.new_path(); c.arc(wx, -44, 44, 0, 2 * math.pi); fs(c, IRON, 9)
        c.new_path(); c.arc(wx, -44, 15, 0, 2 * math.pi); rgb(c, STEEL); c.fill()
    c.restore()


def scene1(c, t, f, g):
    k = ease(seg(t, 0.35, 1.5)); z = lerp(1.55, 1.0, k)
    rx = lerp(470, 560, ease(seg(t, 0.0, 3.4)))
    bg(c, hx('0F1838'), hx('3B2F6E'))
    c.save(); cam(c, z, lerp(rx - 10, 540, k), lerp(1150, 960, k)); c.translate(0, 120)
    for i in range(30):
        r_ = random.Random(i * 7)
        sx, sy = r_.uniform(0, W), r_.uniform(0, 700)
        c.new_path(); c.arc(sx, sy, r_.uniform(2, 4), 0, 2 * math.pi); rgb(c, WHITE, 0.4 + 0.3 * math.sin(g * 3 + i)); c.fill()
    skyline(c, 1250, 5, hx('232A52'), hx('FFD27A'), 1.0, hmin=300, hmax=700, lit=0.35)
    skyline(c, 1270, 9, hx('171D3F'), hx('FFE6A8'), 1.0, hmin=160, hmax=420, lit=0.45)
    c.rectangle(0, 1290, W, 70); fs(c, hx('2B2F45'), 8)
    for i in range(14):
        px = ((i * 90 - g * 260) % (W + 90)) - 45
        c.rectangle(px, 1210, 10, 80); rgb(c, hx('4A5070')); c.fill()
    c.move_to(0, 1214); c.line_to(W, 1214); rgb(c, hx('4A5070')); c.set_line_width(8); c.stroke()
    c.rectangle(0, 1360, W, 700); rgb(c, hx('101634')); c.fill()
    for i in range(9):
        yy = 1400 + i * 52; xx = ((i * 137 + g * 60) % W)
        c.rectangle(xx, yy, 120 + 30 * (i % 3), 6); rgb(c, hx('FFD27A'), 0.25); c.fill()
    rig(c, rx, 1290, 0.92, g, f)
    surprise = t < 1.6
    spruce(c, rx + 0.92 * 300, 1290 - 0.92 * 300, 0.82, 'hero', f, face='o' if surprise else 'grin',
           eyes='big', look=(-0.6, -0.4) if surprise else (0, 0), rot=-math.pi / 2, g=g, facer=78)
    c.restore()
    caption(c, t, -1, [[("WHERE DOES THIS TREE", CREAM)], [("GO IN JANUARY?", GOLD)]], y=300, size=84, pop=False)
    strip(c, 1690, ["76-ft Norway spruce, about 75 years old, 11 tons."], seg(t, 0.9, 1.3), size=34)


def bez(p0, p1, p2, p3, u):
    a = (1 - u) ** 3; b = 3 * u * (1 - u) ** 2; d = 3 * u * u * (1 - u); e = u ** 3
    return (a * p0[0] + b * p1[0] + d * p2[0] + e * p3[0], a * p0[1] + b * p1[1] + d * p2[1] + e * p3[1])


ROUTE = ((250, 640), (760, 700), (240, 1060), (790, 1210))


def mini_truck(c, x, y, s, g):
    c.save(); c.translate(x, y); c.scale(s, s)
    c.rectangle(-70, -18, 110, 10); fs(c, IRON, 4)
    rrect(c, 40, -46, 40, 40, 8); fs(c, CORAL, 4)
    for wx in (-50, 50):
        c.new_path(); c.arc(wx, -4, 9, 0, 2 * math.pi); fs(c, IRON, 3)
    c.new_path(); c.move_to(-90, -34); c.line_to(36, -52); c.line_to(36, -16); c.close_path(); fs(c, SPR, 4)
    c.restore()


def scene2(c, t, f, g):
    bg(c, hx('F4EBD6'), hx('EADBB8'))
    for (cx, cy, rx_, ry_, col) in ((200, 700, 260, 170, hx('CFE3B5')), (860, 520, 300, 190, hx('D8E9C2')), (300, 1180, 280, 150, hx('CFE3B5')), (900, 980, 220, 160, hx('DCEBC8'))):
        c.save(); c.translate(cx, cy); c.scale(1, ry_ / rx_); c.new_path(); c.arc(0, 0, rx_, 0, 2 * math.pi); c.restore(); rgb(c, col); c.fill()
    c.new_path(); c.move_to(980, 560); c.curve_to(860, 760, 1040, 980, 940, 1500); rgb(c, hx('9FD0EA')); c.set_line_width(40); c.stroke()
    for i in range(5):
        spruce(c, 140 + i * 48 + (i % 2) * 16, 610 - (i % 2) * 30, 0.1, ('grove', i), f, face=None)
    u = eout(seg(t, 0.3, 2.6))
    N = 60
    for i in range(N):
        a0, a1 = i / N, (i + 0.55) / N
        if a0 > u: break
        p = bez(*ROUTE, a0); q = bez(*ROUTE, min(a1, u))
        c.new_path(); c.move_to(*p); c.line_to(*q); rgb(c, CORAL); c.set_line_width(12); c.set_line_cap(cairo.LINE_CAP_ROUND); c.stroke()
    for (px, py) in ((250, 640), (790, 1210)):
        c.new_path(); c.arc(px, py, 22, 0, 2 * math.pi); fs(c, CORAL, 6)
    sign(c, 330, 520, "WEST EDMESTON, NY", CREAM, INK, 34, -0.03, k=eback(seg(t, 0.1, 0.4)))
    nk = eback(seg(t, 2.2, 2.55))
    if nk > 0.01:
        c.save(); c.translate(790, 1210); c.scale(nk, nk)
        for j, (bx, bh) in enumerate(((-70, 120), (-40, 170), (-8, 210), (26, 150), (58, 110))):
            c.rectangle(bx, -bh - 30, 30, bh); fs(c, hx('5A6690'), 4)
        c.restore()
        sign(c, 760, 1330, "NEW YORK CITY", CREAM, INK, 38, 0.03, k=nk)
    p = bez(*ROUTE, u); q = bez(*ROUTE, min(1, u + 0.01))
    ang = math.atan2(q[1] - p[1], q[0] - p[0])
    c.save(); c.translate(*p); c.rotate(ang if abs(ang) < 1.4 else 0); mini_truck(c, 0, 0, 1.1, g); c.restore()
    v = int(round(200 * u))
    panel(c, 300, 1400, 440, 150, "~{} MILES".format(v), 74, eback(seg(t, 0.2, 0.5)))
    caption(c, t, 0.15, [[("NEARLY 200 MILES", CREAM)], [("FROM UPSTATE NEW YORK", GOLD)]], y=300, size=80)
    strip(c, 1690, ["Cut Nov 5, in Manhattan Nov 7.", "Source: NBC New York."], seg(t, 1.0, 1.4), size=32)


def tower(c, x, w, top, base, col, win):
    for k in range(4):
        ww = w - k * w * 0.18; hh = top + k * 60
        c.rectangle(x - ww / 2, hh, ww, base - hh); rgb(c, col); c.fill()
    for yy in range(int(top + 40), int(base - 20), 46):
        for xx in range(int(x - w / 2 + 30), int(x + w / 2 - 30), 30):
            c.rectangle(xx, yy, 8, 22); rgb(c, win, 0.35); c.fill()


def scene3(c, t, f, g):
    z = lerp(1.0, 1.06, seg(t, 0, 3.7))
    c.save(); cam(c, z, 540, 1000)
    bg(c, hx('0C1230'), hx('22305E'))
    tower(c, 540, 520, 120, 1460, hx('1A2448'), hx('FFD27A'))
    skyline(c, 1460, 21, hx('141B3A'), hx('FFE6A8'), 1.0, hmin=200, hmax=520, lit=0.3)
    lk = ease(seg(t, 0.6, 1.7))
    if lk > 0:
        gr = cairo.RadialGradient(540, 1000, 50, 540, 1000, 620)
        gr.add_color_stop_rgba(0, 1, 0.8, 0.4, 0.35 * lk); gr.add_color_stop_rgba(1, 1, 0.8, 0.4, 0)
        c.set_source(gr); c.rectangle(0, 0, W, H); c.fill()
    c.rectangle(0, 1450, W, 470); fs(c, hx('3A4466'), 8)
    c.save(); c.translate(540, 1610); c.scale(1, 0.22); c.new_path(); c.arc(0, 0, 470, 0, 2 * math.pi); c.restore(); fs(c, hx('BFE6FF'), 7)
    sk = eback(seg(t, 1.55, 1.95))
    spruce(c, 540, 1450, 0.9, 'hero', f, face='grin' if lk > 0.5 else 'o', eyes='big' if lk < 0.5 else 'dot', look=(0, -0.5),
           lights=lk, g=g, star=sk, facer=78)
    ck = eback(seg(t, 0.3, 0.65))
    if ck > 0.01:
        c.save(); c.translate(180, 1240); c.scale(ck, ck); c.rotate(-0.06)
        rrect(c, -95, -95, 190, 190, 22); fs(c, CREAM, 7)
        c.rectangle(-95, -95, 190, 54); rgb(c, CORAL); c.fill()
        rrect(c, -95, -95, 190, 190, 22); rgb(c, INK); c.set_line_width(7); c.stroke()
        txt(c, "DEC", 0, -56, 40, CREAM); txt(c, "2", 0, 60, 110, INK)
        c.restore()
    c.restore()
    caption(c, t, 0.15, [[("DECEMBER 2:", CREAM)], [("THE LIGHTS SWITCH ON", GOLD)]], y=300, size=84)
    strip(c, 1700, ["Lit until January 9.  Source: NBC New York."], seg(t, 1.0, 1.4), size=32)


def snow2(c, g, n=40, seed=8, a=0.9):
    r = random.Random(seed)
    for i in range(n):
        bx = r.uniform(0, W); sp = r.uniform(90, 200); ph = r.uniform(0, H); sz = r.uniform(5, 10)
        y = (ph + g * sp) % H; x = bx + 20 * math.sin(g * 1.5 + i)
        c.new_path(); c.arc(x, y, sz, 0, 2 * math.pi); rgb(c, WHITE, a); c.fill()


def sawblade(c, x, y, r, g, k=1.0):
    if k <= 0.01: return
    c.save(); c.translate(x, y); c.scale(k, k); c.rotate(g * 18)
    c.new_path()
    for i in range(24):
        a = i * 2 * math.pi / 24
        c.line_to(r * math.cos(a), r * math.sin(a)); c.line_to((r - 16) * math.cos(a + 0.13), (r - 16) * math.sin(a + 0.13))
    c.close_path(); fs(c, hx('D3DCE6'), 6)
    c.new_path(); c.arc(0, 0, r * 0.25, 0, 2 * math.pi); fs(c, CORAL, 5)
    c.restore()


CUTS = (0.28, 0.5, 0.72)


def scene4(c, t, f, g):
    bg(c, hx('B9C8DD'), hx('E9EEF6'))
    skyline(c, 1340, 31, hx('9AA8C2'), hx('E9EEF6'), 1.0, hmin=360, hmax=820, lit=0.2)
    c.rectangle(0, 1340, W, 580); fs(c, hx('D6DCE6'), 8)
    for i in range(6):
        c.move_to(0, 1410 + i * 90); c.line_to(W, 1410 + i * 90 + 40); rgb(c, hx('C2CAD6')); c.set_line_width(4); c.stroke()
    L = 0.8 * 985; x0 = 540 + L / 2; y0 = 1240
    times = [(0.35, 1.05), (1.15, 1.85), (1.95, 2.65)]
    gaps = [ease(seg(t, b, b + 0.35)) for a, b in times]
    bounds = [0.0] + list(CUTS) + [1.0]
    for i in range(4):
        u0, u1 = bounds[i], bounds[i + 1]
        shift = sum(gaps[:i]) * 46
        left = x0 - u1 * L - (300 if i == 3 else 0)
        right = x0 - u0 * L + (300 if i == 0 else 0)
        c.save()
        c.rectangle(left - shift, 700, right - left, 800); c.clip()
        c.translate(-shift, 0)
        spruce(c, x0, y0, 0.8, 'hero', f, face='flat' if t < 2.7 else 'smile', eyes='closed', rot=-math.pi / 2, g=g, facer=70)
        c.restore()
    for j, (a, b) in enumerate(times):
        if a - 0.15 <= t <= b + 0.1:
            sx = x0 - CUTS[j] * L - sum(gaps[:j + 1]) * 46
            sy = lerp(960, 1240, ease(seg(t, a, b)))
            sawblade(c, sx, sy, 112, g, eback(seg(t, a - 0.15, a + 0.1)))
            for p in range(10):
                ph = (g * 3 + p / 10) % 1
                c.new_path(); c.arc(sx + (p - 5) * 18 * ph * 3, sy + 40 + 160 * ph, 7, 0, 2 * math.pi); rgb(c, LUM, 1 - ph); c.fill()
    snow2(c, g, 36, 8, 0.85)
    caption(c, t, 0.15, [[("JANUARY: CUT UP", CREAM)], [("RIGHT IN THE PLAZA", GOLD)]], y=300, size=84)
    strip(c, 1700, ["Laid in Rockefeller Plaza and cut up.  Source: NBC New York."], seg(t, 0.9, 1.3), size=30)


def log_side(c, x, y, L, R, f, key, face=True):
    """log lying horizontally, x = left end centre, y = axis, length L, radius R"""
    c.rectangle(x, y - R, L, 2 * R); fs(c, BARK, 8)
    for i in range(5):
        yy = y - R + (i + 0.5) * 2 * R / 5
        wline(c, [(x + 30, yy), (x + L * 0.5, yy + 6), (x + L - 20, yy - 4)], (key, i), f, lw=5, col=hx('5E3820'), amp=1.0)
    c.save(); c.translate(x, y); c.scale(0.45, 1); c.new_path(); c.arc(0, 0, R, 0, 2 * math.pi); c.restore(); fs(c, LUM, 8)
    for rr in (0.35, 0.65):
        c.save(); c.translate(x, y); c.scale(0.45, 1); c.new_path(); c.arc(0, 0, R * rr, 0, 2 * math.pi); c.restore(); rgb(c, LUMD); c.set_line_width(4); c.stroke()
    if face:
        c.save(); c.translate(x, y); facef(c, 0, 0, R * 0.55, 'o', (-0.5, 0), 'big'); c.restore()


def plank(c, x, y, w, h, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(rot)
    rrect(c, -w / 2, -h / 2, w, h, 6); fs(c, LUM, 6)
    for i in range(3):
        c.move_to(-w / 2 + 20, -h / 2 + (i + 1) * h / 4); c.line_to(w / 2 - 20, -h / 2 + (i + 1) * h / 4 + 3); rgb(c, LUMD, 0.7); c.set_line_width(3); c.stroke()
    c.restore()


def scene5(c, t, f, g):
    bg(c, hx('F6E7C8'), hx('E9CF9F'))
    for i in range(6):
        c.rectangle(i * 190 - 20, 560, 14, 860); rgb(c, hx('D9BE8C')); c.fill()
    c.rectangle(0, 1400, W, 520); fs(c, hx('B98A57'), 9)
    c.rectangle(-20, 1230, 1120, 40); fs(c, IRON, 7)
    for i in range(12):
        c.rectangle(((i * 100 + g * 300) % 1120) - 20, 1238, 50, 24); rgb(c, hx('5A6070')); c.fill()
    BX = 560
    c.rectangle(BX - 120, 560, 240, 90); fs(c, STEEL, 8)
    c.rectangle(BX - 40, 640, 80, 300); fs(c, STEELD, 8)
    c.new_path(); c.arc(BX, 600, 70, 0, 2 * math.pi); fs(c, hx('D3DCE6'), 7)
    c.save(); c.translate(BX, 600); c.rotate(g * 9); c.move_to(-60, 0); c.line_to(60, 0); rgb(c, INK); c.set_line_width(6); c.stroke(); c.restore()
    c.move_to(BX, 940); c.line_to(BX, 1235); rgb(c, hx('E8EEF5')); c.set_line_width(10); c.stroke()
    for i in range(8):
        yy = 940 + ((i * 37 + g * 900) % 295)
        c.move_to(BX - 6, yy); c.line_to(BX + 6, yy + 10); rgb(c, INK, 0.5); c.set_line_width(3); c.stroke()
    L = 480; R = 110
    lx = lerp(90, BX + 40, ease(seg(t, 0.15, 3.0)))
    c.save(); c.rectangle(0, 0, BX, H); c.clip()
    log_side(c, lx, 1125, L, R, f, 'log')
    c.restore()
    cut_end = lx + L
    if cut_end > BX:
        c.save(); c.rectangle(BX, 0, W - BX, H); c.clip()
        sp = ease(seg(t, 0.8, 2.4))
        for j in range(4):
            yy = 1125 - R + (j + 0.5) * 2 * R / 4 - (1.5 - j) * 18 * sp
            c.rectangle(BX, yy - 22, cut_end - BX, 44); fs(c, LUM, 5)
        c.restore()
    if BX - 10 < cut_end and lx < BX:
        for p in range(14):
            ph = (g * 2.5 + p / 14) % 1
            c.new_path(); c.arc(BX - 20 - 220 * ph, 1060 - 120 * math.sin(ph * 3 + p) * ph, 7, 0, 2 * math.pi); rgb(c, LUM, 1 - ph); c.fill()
    for j in range(6):
        jk = ease(seg(t, 2.3 + j * 0.14, 2.8 + j * 0.14))
        if jk > 0.01:
            hh = 44 if j % 2 == 0 else 64
            px = lerp(BX + 200, 820, jk); py = lerp(1125, 1380 - j * 54, jk)
            plank(c, px, py, 330, hh)
    sign(c, 300, 760, "2 x 4", GOLD, INK, 72, -0.06, k=eback(seg(t, 2.4, 2.75)))
    sign(c, 300, 920, "2 x 6", CORAL, INK, 72, 0.05, k=eback(seg(t, 2.8, 3.15)))
    caption(c, t, 0.15, [[("MILLED INTO", CREAM)], [("2x4s AND 2x6s", GOLD)]], y=300, size=96)
    strip(c, 1690, ["At a yard in New Jersey.", "Source: NBC New York."], seg(t, 0.9, 1.3), size=32)


def mark(c, x, y, s, a=1.0):
    if a <= 0.01: return
    c.save(); c.translate(x, y); c.scale(s, s)
    c.new_path(); c.arc(0, 0, 100, 0, 2 * math.pi); rgb(c, BURN, a); c.set_line_width(12); c.stroke()
    c.new_path(); c.arc(0, 0, 80, 0, 2 * math.pi); rgb(c, BURN, a * 0.6); c.set_line_width(4); c.stroke()
    c.new_path(); c.move_to(0, -64); c.line_to(-38, 0); c.line_to(-18, 0); c.line_to(-46, 36); c.line_to(46, 36); c.line_to(18, 0); c.line_to(38, 0); c.close_path(); rgb(c, BURN, a); c.fill()
    c.rectangle(-8, 36, 16, 16); c.fill()
    c.restore()


def beam(c, x0, x1, y, h, f, key):
    c.rectangle(x0, y - h / 2, x1 - x0, h); fs(c, LUM, 9)
    for i in range(6):
        yy = y - h / 2 + (i + 0.5) * h / 6
        wline(c, [(x0 + 10, yy), (x0 + (x1 - x0) * 0.4, yy + 8), (x0 + (x1 - x0) * 0.7, yy - 6), (x1 - 10, yy + 4)], (key, i), f, lw=4, col=LUMD, amp=1.2)


def scene6(c, t, f, g):
    bg(c, hx('FFE8BE'), hx('F7C783'))
    for i in range(5):
        c.rectangle(0, 1380 + i * 110, W, 100); rgb(c, hx('E7B571') if i % 2 else hx('DDA862')); c.fill()
    push = ease(seg(t, 0.15, 0.45)); lift = ease(seg(t, 0.95, 1.5))
    yy = lerp(700, 905, push) - 330 * lift
    shake = 6 * math.sin(g * 60) * (1 - seg(t, 0.45, 0.7)) * (t > 0.45)
    c.save(); c.translate(0, shake)
    beam(c, -40, 1120, 1110, 230, f, 'bm')
    c.save(); c.translate(240, 1110); facef(c, 0, 0, 62, 'grin' if t > 0.9 else 'o', (0.6, -0.3), 'big' if t < 0.9 else 'dot'); c.restore()
    mark(c, 640, 1110, 0.9, ease(seg(t, 0.45, 0.6)))
    c.restore()
    if t > 0.45:
        for p in range(6):
            ph = seg(t, 0.5 + p * 0.07, 1.6 + p * 0.07)
            if 0 < ph < 1:
                c.new_path(); c.arc(560 + p * 32 + 30 * math.sin(p + ph * 4), 980 - 380 * ph, 26 + 22 * ph, 0, 2 * math.pi); rgb(c, WHITE, 0.55 * (1 - ph)); c.fill()
    c.save(); c.translate(640, yy)
    c.rectangle(-28, -260, 56, 220); fs(c, WOODD, 8)
    rrect(c, -90, -300, 180, 60, 26); fs(c, CORAL, 8)
    rrect(c, -140, -50, 280, 150, 18); fs(c, IRON, 8)
    c.rectangle(-130, 96, 260, 18); rgb(c, hx('FF8A3D')); c.fill()
    c.restore()
    caption(c, t, 0.15, [[("EVERY BEAM", CREAM)], [("GETS A STAMP", GOLD)]], y=300, size=100)
    strip(c, 1700, ["A Rockefeller Center stamp.  Source: NBC New York."], seg(t, 0.9, 1.3), size=30)


STUDS = [230 + i * 104 for i in range(7)]


def scene7(c, t, f, g):
    bg(c, hx('8ED3FF'), hx('FFF0C8'))
    cloud(c, 210, 640, 0.9); cloud(c, 860, 560, 0.75)
    c.new_path(); c.arc(900, 700, 70, 0, 2 * math.pi); rgb(c, GOLD); c.fill()
    c.rectangle(0, 1400, W, 520); fs(c, hx('86C96E'), 9)
    c.rectangle(0, 1400, W, 40); rgb(c, hx('6FB45A')); c.fill()
    base = 1400; top = 960
    bk = ease(seg(t, 0.1, 0.5))
    c.rectangle(lerp(-800, 180, bk), base - 30, 720, 30); fs(c, LUM, 6)
    for i, sx in enumerate(STUDS):
        k = ease(seg(t, 0.25 + i * 0.13, 0.65 + i * 0.13))
        if k <= 0.001: continue
        yy = lerp(-400, 0, k)
        c.save(); c.translate(sx, yy)
        c.rectangle(-18, top, 36, base - 30 - top); fs(c, LUM, 6)
        mark(c, 0, (top + base) / 2 + 90, 0.14)
        c.restore()
    tk = ease(seg(t, 1.2, 1.6))
    c.rectangle(lerp(1200, 180, tk), top - 30, 720, 30); fs(c, LUM, 6)
    rk = ease(seg(t, 1.5, 2.0))
    if rk > 0.01:
        c.save(); c.translate(0, lerp(-500, 0, rk))
        c.new_path(); c.move_to(150, top - 30); c.line_to(540, 640); c.line_to(930, top - 30); rgb(c, INK); c.set_line_width(48); c.set_line_join(cairo.LINE_JOIN_ROUND); c.stroke()
        c.new_path(); c.move_to(150, top - 30); c.line_to(540, 640); c.line_to(930, top - 30); rgb(c, LUM); c.set_line_width(32); c.stroke()
        for xx in (345, 540, 735):
            yt = 640 + abs(xx - 540) * (top - 30 - 640) / 390
            c.move_to(xx, top - 30); c.line_to(xx, yt); rgb(c, INK); c.set_line_width(30); c.stroke()
            c.move_to(xx, top - 30); c.line_to(xx, yt); rgb(c, LUM); c.set_line_width(18); c.stroke()
        c.restore()
    wk = ease(seg(t, 2.0, 2.6))
    if wk > 0.01:
        c.rectangle(180, lerp(base, top - 30, wk), 300, base - lerp(base, top - 30, wk)); fs(c, hx('F2A65A'), 7)
    dk = eback(seg(t, 2.4, 2.8))
    if dk > 0.01:
        c.save(); c.translate(330, base - 30); c.scale(dk, dk)
        rrect(c, -60, -230, 120, 230, 14); fs(c, hx('3F6FD1'), 7)
        c.new_path(); c.arc(36, -110, 9, 0, 2 * math.pi); rgb(c, GOLD); c.fill()
        c.restore()
        c.save(); c.translate(330, 1060); c.scale(dk, dk)
        rrect(c, -50, -40, 100, 80, 10); fs(c, hx('FFE08A'), 6)
        c.restore()
    ck = ease(seg(t, 1.9, 2.3))
    if ck > 0.01:
        hop = abs(math.sin(g * 5)) * 8
        c.save(); c.translate(0, lerp(-600, 0, ck) - hop * (t > 2.4))
        rrect(c, 360, 790, 360, 84, 10); fs(c, LUM, 7)
        for i in range(3):
            c.move_to(380, 810 + i * 22); c.line_to(700, 812 + i * 22); rgb(c, LUMD, 0.7); c.set_line_width(3); c.stroke()
        facef(c, 540, 832, 56, 'grin' if t > 2.4 else 'o', (0, 0.2), 'dot')
        mark(c, 420, 832, 0.22); mark(c, 660, 832, 0.22)
        c.restore()
    for i in range(4):
        hk = seg(t, 2.8 + i * 0.35, 4.2 + i * 0.35)
        if 0 < hk < 1:
            heart(c, 650 + i * 70 + 20 * math.sin(hk * 6), 900 - 260 * hk, 0.7, CORAL, 1 - hk)
    caption(c, t, 0.15, [[("PART OF A FAMILY'S", CREAM)], [("NEW HOME", GOLD)]], y=300, size=88)
    strip(c, 1690, ["Habitat for Humanity homes, every year since 2007.", "Source: Habitat for Humanity."], seg(t, 0.9, 1.3), size=30)


SCENES = [(0.0, 3.45, scene1), (3.45, 6.45, scene2), (6.45, 10.1, scene3), (10.1, 13.8, scene4),
          (13.8, 18.2, scene5), (18.2, 20.8, scene6), (20.8, 26.0, scene7)]
draw = make_draw(SCENES)
