from lfkit import *
from sc_open import ruler
from sc_raise import bigstar

# ---------- part 4: the first tree, 1931 ----------
FIR = hx('5E8C6A'); FIRD = hx('3F6B4E')


def oldfir(c, x, y, s, key, f, face='smile', eyes='dot', look=(0, 0), lit=0.0, g=0.0, col=None, tiers=5, cols=None):
    """a plain fir from the old days, x, y = foot, about 180 wide and 300 tall at s=1"""
    if s <= 0.002: return
    c.save(); c.translate(x, y); c.scale(s, s)
    c.rectangle(-12, -30, 24, 32); fs(c, BARK, 6)
    for k in range(tiers):
        yb = -26 - k * 50; w = 92 - k * 15
        wpoly(c, [(-w, yb), (0, yb - 96), (w, yb)], (key, k), f, 1.2); fs(c, col or (FIR if k % 2 == 0 else FIRD), 6)
    if lit > 0.01:
        r = random.Random(hash(key) % 997)
        for i in range(26):
            k = r.randrange(tiers); u = r.uniform(-0.8, 0.8); v = r.uniform(0.1, 0.7)
            yb = -26 - k * 50; w = (92 - k * 15) * (1 - v)
            if i / 26 > lit: continue
            cc = (cols or (GOLD,))[i % len(cols or (GOLD,))]
            c.new_path(); c.arc(u * w, yb - v * 96, 7, 0, 2 * math.pi); rgb(c, cc, 0.75 + 0.25 * math.sin(g * 6 + i)); c.fill()
    if face: facef(c, 0, -150, 30, face, look, eyes)
    c.restore()


def site(c, g, f, col=True):
    """1931: steel frames, a derrick, mud"""
    sky(c, hx('E9D3A8'), hx('F7EAD0'))
    for i, (x0, w, h) in enumerate(((120, 380, 620), (640, 300, 470), (1380, 420, 700))):
        for j in range(int(w / 95) + 1):
            c.move_to(x0 + j * 95, 800); c.line_to(x0 + j * 95, 800 - h); rgb(c, SEP3); c.set_line_width(12); c.stroke()
        for j in range(int(h / 100) + 1):
            c.move_to(x0, 800 - j * 100); c.line_to(x0 + int(w / 95) * 95, 800 - j * 100); rgb(c, SEP3); c.set_line_width(10); c.stroke()
    c.move_to(1080, 800); c.line_to(1080, 260); c.line_to(1330, 380); rgb(c, SEPD); c.set_line_width(12); c.stroke()
    c.move_to(1330, 380); c.line_to(1330, 470 + 20 * math.sin(g)); rgb(c, SEPD); c.set_line_width(5); c.stroke()
    ground(c, 800, hx('B89462'))
    for i in range(10):
        r_ = random.Random(i); c.save(); c.translate(r_.uniform(0, W), r_.uniform(850, 1040)); c.scale(1, 0.3); c.new_path(); c.arc(0, 0, r_.uniform(40, 120), 0, 2 * math.pi); c.restore(); rgb(c, hx('A07E4E')); c.fill()


def worker(c, x, y, s, key, f, lh=(-50, -50), rh=(50, -50), look=(0, 0), face='smile', shirt=None):
    return person(c, x, y, s, key, f, lh=lh, rh=rh, shirt=shirt or hx('7C8FA6'), hat='flat', hatcol=SEP3, look=look, face=face)


def h1(c, t, f, g):
    t2 = L('h1', 1); k = ease(seg(t, t2 - 0.5, t2 + 0.3))
    if k < 1:
        plaza(c, g, True, 760); spruce(c, 960, 800, 0.78, 'h1', f, face='grin', eyes='dot', lights=1.0, g=g, star=1.0)
    if k > 0:
        c.save(); c.rectangle(0, 0, W * k, H); c.clip(); site(c, g, f); c.restore()
        c.rectangle(W * k - 8, 0, 16, H); rgb(c, INK); c.fill()
    lower(c, t, L('h1') + 0.2, "THE FIRST TREE LOOKED NOTHING LIKE THIS", t1=t2 - 0.3)
    q = LE('h1', 1) - t2
    title(c, t, t2 + 0.2, "CHRISTMAS EVE, 1931", 150, 96, GOLD)
    lower(c, t, t2 + q * 0.62, [("ROCKEFELLER CENTER: ", CREAM), ("STILL A CONSTRUCTION SITE", GOLD)])


def h2(c, t, f, g):
    a = L('h2'); q = LE('h2') - a
    site(c, g, f)
    kt = pop(t, a + q * 0.55, 0.4)
    if kt > 0.01: oldfir(c, 1150, 806, 1.9 * kt, 'h2', f, face='smile')
    ruler(c, 1420, 806, 806 - 560, seg(t, a + q * 0.6, a + q * 0.95), 4)
    sign(c, 1560, 520, "20 FT", GOLD, INK, 64, k=pop(t, a + q * 0.8))
    # the hat
    c.new_path(); c.arc(560, 790, 70, 0, math.pi); c.close_path(); fs(c, SEP3, 8); c.rectangle(470, 778, 180, 16); fs(c, SEP3, 7)
    for i, px in enumerate((300, 430, 700, 820)):
        worker(c, px, 806, 0.8, ('h2', i), f, lh=(-50, -50), rh=((560 - px) * 0.45, -110 + 20 * math.sin(g * 4 + i)), look=(0.8 if px < 560 else -0.8, 0.4))
    for i in range(6):
        u = (t * 0.9 + i / 6) % 1; sx = (300, 430, 700, 820)[i % 4]
        c.new_path(); c.arc(lerp(sx, 560, u), 700 - 160 * math.sin(u * math.pi) + 60 * u, 13, 0, 2 * math.pi); fs(c, GOLD, 4)
    lower(c, t, a + 0.3, [("THE WORKERS ", CREAM), ("POOLED THEIR MONEY", GOLD)])


def h3(c, t, f, g):
    t2 = L('h3', 1); a = L('h3'); q = LE('h3') - a
    sky(c, hx('E9D3A8'), hx('F7EAD0'))
    # close-up of the fir
    for k in range(4):
        yb = 1150 - k * 300; w = 900 - k * 170
        wpoly(c, [(960 - w, yb), (960, yb - 560), (960 + w, yb)], ('h3', k), f, 2); fs(c, FIR if k % 2 == 0 else FIRD, 10)
    k1 = seg(t, a + 0.2, a + q * 0.45); k2 = seg(t, a + q * 0.55, a + q * 0.95); k3 = seg(t, t2 + 0.6, t2 + 2.2)
    n = 22
    for i in range(int(n * k1)):   # paper chain
        u = i / (n - 1); x = 330 + u * 1260; y = 520 + 110 * math.sin(u * math.pi)
        c.save(); c.translate(x, y); c.rotate(0.5 if i % 2 else -0.5); c.scale(1, 0.6); c.new_path(); c.arc(0, 0, 34, 0, 2 * math.pi); c.restore(); rgb(c, (CORAL, CREAM, TEAL)[i % 3]); c.set_line_width(13); c.stroke()
    m = 30
    for i in range(int(m * k2)):   # cranberries
        u = i / (m - 1); x = 260 + u * 1400; y = 770 + 90 * math.sin(u * math.pi)
        c.new_path(); c.arc(x, y, 17, 0, 2 * math.pi); fs(c, RED, 5)
    for i in range(int(12 * k3)):  # tinfoil
        r_ = random.Random(i * 5); x = r_.uniform(420, 1500); y = r_.uniform(330, 900)
        sparkle(c, x, y, 30 + 10 * math.sin(g * 5 + i), hx('DDE6F2'), 0.95)
    facef(c, 960, 640, 80, 'grin', (0, 0), 'dot')
    lower(c, t, a + 0.3, [("GARLANDS ", GOLD), ("MADE BY THEIR FAMILIES", CREAM)], t1=a + q * 0.5)
    lower(c, t, a + q * 0.52, [("STRINGS OF ", CREAM), ("CRANBERRIES", GOLD)], t1=t2)
    lower(c, t, t2 + 0.3, [("TINFOIL ", GOLD), ("FROM BLASTING CAPS (per Rockefeller Center)", CREAM)])


def h4(c, t, f, g):
    a = L('h4'); q = LE('h4') - a
    site(c, g, f)
    oldfir(c, 1500, 806, 1.9, 'h4', f, face='smile', look=(-0.8, 0.2))
    c.rectangle(1150, 700, 190, 16); fs(c, WOOD, 7); c.rectangle(1168, 716, 14, 90); fs(c, WOOD, 6); c.rectangle(1308, 716, 14, 90); fs(c, WOOD, 6)
    worker(c, 1290, 806, 0.8, 'h4f', f, lh=(-90, -100), rh=(40, -50), look=(-0.8, 0), shirt=hx('5A6B80'))
    step = (t * 0.5) % 1
    for i in range(6):
        px = 1060 - i * 150 + step * 150
        if px > 1070: continue
        worker(c, px, 806, 0.8, ('h4', i), f, lh=(-40, -50), rh=(60, -70 if i else -110), look=(0.8, 0))
    rrect(c, 1180, 660, 70, 44, 6); fs(c, CREAM, 5); txt(c, "PAY", 1215, 692, 26, INK)
    lower(c, t, a + 0.2, "NO LIGHTS ON THE TREE", t1=a + q * 0.42)
    lower(c, t, a + q * 0.44, [("THE MEN LINED UP BESIDE IT ", CREAM), ("FOR THEIR PAY", GOLD)])


def oldplaza(c, g, night=True):
    sky(c, hx('2A2540') if night else hx('E9D3A8'), hx('5A4A6A') if night else hx('F7EAD0'))
    if night: stars(c, g, 30, 9, 380)
    c.rectangle(810, 60, 300, 740); rgb(c, hx('4A4460') if night else SEP2); c.fill()
    c.rectangle(860, 20, 200, 60); c.fill()
    r = random.Random(31)
    for yy in range(90, 780, 34):
        for xx in range(830, 1090, 30):
            if r.random() < 0.45: c.rectangle(xx, yy, 10, 16); rgb(c, hx('FFD27A'), 0.7 if night else 0.3); c.fill()
    skyline(c, 800, 12, hx('3A3555') if night else SEP3, hx('FFD27A'), 1.0, 160, 380, 0.4)
    ground(c, 800, hx('3A3550') if night else hx('B89462'))


def h5(c, t, f, g):
    a = L('h5'); q = LE('h5') - a; t2 = L('h5', 1)
    oldplaza(c, g)
    kl = ease(seg(t, a + q * 0.6, a + q * 0.9))
    oldfir(c, 620, 806, 2.3, 'h5', f, face='grin' if kl > 0.5 else 'smile', lit=kl, g=g, cols=(GOLD, CREAM))
    calendar(c, 1500, 280, 1.15, "FIRST OFFICIAL LIGHTING", "1933", pop(t, a + 0.3), CORAL)
    panel(c, 1500, 610, 560, 200, f"{int(700 * kl)} LIGHTS", 100, pop(t, a + q * 0.6), GOLD, "on a 50-foot tree")
    kk = pop(t, t2 + 0.5)
    if kk > 0.01:
        sign(c, 960, 130, "8 MONTHS OLD", GOLD, INK, 50, k=kk); c.move_to(960, 180); c.line_to(960, 260); rgb(c, GOLD); c.set_line_width(7); c.stroke()


def h6(c, t, f, g):
    a = L('h6')
    oldplaza(c, g)
    rrect(c, 420, 850, 1080, 190, 60); fs(c, hx('CFEFFF'), 9)
    for sx in (430, 1490):
        oldfir(c, sx, 846, 2.1, ('h6', sx), f, face='smile', lit=1.0, g=g, cols=(GOLD, CREAM), look=(0.7 if sx < 900 else -0.7, 0.4))
    for i in range(4):
        u = (t * 0.22 + i / 4) % 1; px = 520 + 880 * (0.5 + 0.5 * math.sin(u * 2 * math.pi)); py = 950 + 50 * math.cos(u * 2 * math.pi + i)
        person(c, px, py, 0.42, ('h6s', i), f, lh=(-70, -90), rh=(70, -110), shirt=(CORAL, TEAL, GOLD, PINK)[i], look=(math.cos(u * 6), 0), face='grin')
    calendar(c, 960, 300, 1.15, "TWO TREES", "1936", pop(t, a + 0.3), CORAL)
    lower(c, t, a + 1.6, [("TO OPEN ", CREAM), ("THE NEW SKATING RINK", GOLD)], y=1035, size=44)


def h7(c, t, f, g):
    a = L('h7'); q = LE('h7') - a; t2 = L('h7', 1)
    kd = ease(seg(t, t2 + 0.2, t2 + 1.4))
    oldplaza(c, g)
    for i, (px, col, nm) in enumerate(((480, RED, "RED"), (960, CREAM, "WHITE"), (1440, BLUE, "BLUE"))):
        kk = pop(t, a + q * (0.42 + 0.2 * i), 0.35)
        if kk > 0.01:
            oldfir(c, px, 806, 1.8 * kk, ('h7', i), f, face='flat' if kd > 0.5 else 'smile', lit=1.0, g=0, cols=(col,))
            sign(c, px, 900, nm, col, INK if i != 2 else WHITE, 44, k=kk * (1 - kd))
    if kd > 0: c.rectangle(0, 0, W, H); rgb(c, hx('0A0D1E'), 0.62 * kd); c.fill()
    calendar(c, 250, 250, 1.0, "THREE TREES", "1942", pop(t, a + 0.3), CORAL)
    title(c, t, t2 + 1.0, "1942 TO 1945: NO LIGHTS (BLACKOUT RULES)", 990, 60, CREAM)


def h7b(c, t, f, g):
    a = L('h7b'); q = LE('h7b') - a; k = ease(seg(t, a + q * 0.45, a + q * 0.8))
    oldplaza(c, g); c.rectangle(0, 0, W, H); rgb(c, hx('0A0D1E'), 0.5); c.fill()
    for i in range(6):
        px = 250 + i * 285; ang = math.atan2(-420, 960 - px)
        if k > 0.01:
            c.new_path(); c.move_to(px, 960); c.line_to(960 - 170, 380); c.line_to(960 + 170, 380); c.close_path(); rgb(c, LILAC, 0.1 * k); c.fill()
        rrect(c, px - 44, 950, 88, 60, 12); fs(c, IRON, 7); c.new_path(); c.arc(px, 950, 26, math.pi, 2 * math.pi); fs(c, LILAC if k > 0.3 else STEEL, 6)
    oldfir(c, 960, 806, 2.3, 'h7b', f, face='grin' if k > 0.6 else 'flat', lit=k, g=g, cols=(hx('C9FF8A'), hx('8AF0FF'), hx('FF9AF0')))
    calendar(c, 250, 250, 1.0, "THE WAR ENDS", "1945", pop(t, a + 0.3), CORAL)
    panel(c, 1560, 300, 560, 200, "6 UV LAMPS", 96, pop(t, a + q * 0.5), LILAC, "ultraviolet projectors")
    panel(c, 1560, 540, 560, 200, "700 GLOBES", 96, pop(t, a + q * 0.78), GOLD, "made to look lit")


def h8(c, t, f, g):
    a = L('h8')
    sky(c, hx('F3C98B'), hx('FFE9C8')); c.rectangle(0, 820, W, 260); rgb(c, hx('B8744A')); c.fill(); c.move_to(0, 820); c.line_to(W, 820); rgb(c, INK); c.set_line_width(8); c.stroke()
    rrect(c, 560, 300, 800, 540, 50); fs(c, hx('8A5A3A'), 10)
    rrect(c, 610, 350, 540, 420, 70); fs(c, hx('1E2A3A'), 9)
    c.save(); rrect(c, 614, 354, 532, 412, 66); c.clip()
    for i in range(12):
        c.rectangle(614, 354 + ((i * 40 + t * 60) % 412), 532, 3); rgb(c, WHITE, 0.08); c.fill()
    oldfir(c, 880, 750, 1.15, 'h8', f, face='grin', lit=1.0, g=g, cols=(CREAM,), col=hx('9FB4C9'))
    c.restore()
    for i in range(3): c.new_path(); c.arc(1250, 430 + i * 110, 34, 0, 2 * math.pi); fs(c, CREAM, 7)
    c.move_to(900, 300); c.line_to(780, 130); c.move_to(1000, 300); c.line_to(1130, 110); rgb(c, INK); c.set_line_width(9); c.stroke()
    for x in (640, 1240): c.rectangle(x, 840, 30, 60); fs(c, hx('5A3418'), 7)
    calendar(c, 270, 300, 1.15, "ON TV", "1951", pop(t, a + 0.2), CORAL)
    lower(c, t, a + 1.2, [("FIRST TIME ", GOLD), ("ON NATIONAL TELEVISION", CREAM)])


def h9(c, t, f, g):
    a = L('h9'); q = LE('h9') - a
    m = Map(43.1, -75.0, 165); m.draw(c)
    u = ease(seg(t, a + q * 0.45, a + q * 0.95))
    m.dot(c, 'nyc', 1.0, GOLD, 18, "NEW YORK", dx=30)
    x, y = m.route(c, 'ottawa', 'nyc', u, CORAL, 12, -0.1)
    m.dot(c, 'ottawa', 1.0, CORAL, 18, "OTTAWA, CANADA", dx=30)
    oldfir(c, x, y - 6, 0.5, 'h9', f, face='smile', col=hx('6FA98A'))
    calendar(c, 1560, 300, 1.15, "FROM CANADA", "1966", pop(t, a + 0.3), CORAL)
    title(c, t, a + q * 0.4, "THE FIRST TREE FROM OUTSIDE THE U.S.", 1000, 60, GOLD, x=1180)
    txt(c, "schematic map", 150, 1050, 26, INK, HAND, a=0.6)


def h10(c, t, f, g):
    a = L('h10'); q = LE('h10') - a
    sky(c, hx('CDEFFF'), hx('FFF6E5')); ground(c, 960, GRASS)
    ft = 8.2
    for i in range(0, 101, 20):
        yy = 960 - i * ft; c.move_to(200, yy); c.line_to(1760, yy); rgb(c, INK, 0.18); c.set_line_width(4); c.stroke(); txt(c, f"{i} ft", 150, yy + 12, 34, INK, HAND, 'r')
    oldfir(c, 480, 962, 20 * ft / 300 * 1.0, 'h10a', f, face=None)
    sign(c, 480, 1010, "1931: 20 FT", CREAM, INK, 38)
    spruce(c, 960, 962, 76 * ft / 980, 'h10b', f, face='smile', eyes='dot', look=(0.8, -0.5))
    sign(c, 960, 1010, "2026: 76 FT", CREAM, INK, 38)
    kk = eout(seg(t, a + q * 0.3, a + q * 0.62))
    spruce(c, 1460, 962, 100 * ft / 980 * max(0.05, kk), 'h10c', f, face='grin' if kk > 0.9 else None, eyes='big')
    sign(c, 1460, 1010, "1999: 100 FT", GOLD, INK, 42, k=pop(t, a + q * 0.6))
    title(c, t, a + q * 0.66, "THE TALLEST ON RECORD", 110, 70, GOLD, x=1380)


def bag(c, x, y, s, k=1.0):
    if k <= 0.01: return
    c.save(); c.translate(x, y); c.scale(s * k, s * k)
    wpoly(c, [(-40, 0), (-48, -90), (-20, -112), (20, -112), (48, -90), (40, 0)], None, 0, 0); fs(c, hx('C9A873'), 6)
    c.move_to(-22, -100); c.line_to(22, -100); rgb(c, INK); c.set_line_width(5); c.stroke(); c.restore()


def h11(c, t, f, g):
    a = L('h11'); q = LE('h11') - a; t2 = L('h11', 1); q2 = LE('h11', 1) - t2
    sky(c, hx('BFE9FF'), hx('FFF3D6')); ground(c, 900, hx('C9B48A'))
    calendar(c, 250, 260, 1.05, "RECYCLED", "1971", pop(t, a + q * 0.35), CORAL)
    # chipper
    rrect(c, 820, 620, 360, 280, 30); fs(c, ORANGE, 9); c.new_path(); c.move_to(820, 640); c.line_to(640, 560); c.line_to(640, 760); c.line_to(820, 800); c.close_path(); fs(c, IRON, 9)
    c.move_to(1180, 660); c.line_to(1330, 560); rgb(c, INK); c.set_line_width(46); c.stroke(); c.move_to(1180, 660); c.line_to(1330, 560); rgb(c, ORANGE); c.set_line_width(30); c.stroke()
    for wx in (900, 1100): c.new_path(); c.arc(wx, 900, 44, 0, 2 * math.pi); fs(c, IRON, 8)
    kin = seg(t, a + q * 0.5, t2 + 0.6)
    if kin < 1:
        c.save(); c.rectangle(0, 0, 742, H); c.clip(); oldfir(c, lerp(380, 900, kin), 760, 1.5, 'h11', f, face='o', eyes='big'); c.restore()
    if 0 < kin:
        for i in range(10):
            r_ = jr(('h11c', i), f, 2); u = r_.random()
            c.new_path(); c.arc(1340 + u * 160, 540 + u * u * 300 + r_.uniform(-20, 20), r_.uniform(4, 9), 0, 2 * math.pi); rgb(c, hx('8A6A44')); c.fill()
    nb = int(30 * seg(t, t2 + 0.2, t2 + q2 * 0.62))
    for i in range(nb):
        bag(c, 1300 + (i % 10) * 56, 900 - (i // 10) * 104, 0.62)
    lower(c, t, a + q * 0.45, [("1971: ", GOLD), ("THE FIRST TREE TO BE RECYCLED", CREAM)], t1=t2)
    panel(c, 1570, 330, 560, 220, f"{nb} BAGS", 120, pop(t, t2 + 0.4), GOLD, "of mulch for nature trails")


def h12(c, t, f, g):
    a = L('h12')
    sky(c, NIGHT, NIGHT2); stars(c, g, 40, 3, 900)
    spruce(c, 620, 1010, 0.82, 'h12', f, face='o', eyes='big', look=(0.8, 0), lights=1.0, g=g, star=1.0)
    calendar(c, 1300, 420, 1.7, "A DIFFERENT ENDING", "2007", pop(t, a + 0.1, 0.4), CORAL)


FN = dict(h1=h1, h2=h2, h3=h3, h4=h4, h5=h5, h6=h6, h7=h7, h7b=h7b, h8=h8, h9=h9, h10=h10, h11=h11, h12=h12)
