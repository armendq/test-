from lfkit import *
from sc_open import sawhorse, sawblade
from sc_cut import chainsaw, highway
from sc_raise import bigstar

# ---------- part 5: the mill ----------

def m1(c, t, f, g):
    a = L('m1'); t2 = L('m1', 1); q2 = LE('m1', 1) - t2
    plaza(c, g, True, 880, snowy=True); snowf(c, g, 40, 2, 0.6)
    koff = ease(seg(t, t2 + 0.2, t2 + 1.6)); ks = ease(seg(t, t2 + q2 * 0.3, t2 + q2 * 0.8))
    spruce(c, 760, 910, 0.84, 'm1', f, face='smile' if koff < 0.5 else 'flat', eyes='dot', look=(0.6, -0.4), lights=1.0 - koff, g=g, star=0.0)
    sx = lerp(760, 1420, ks); sy = lerp(80, 640, ks) - 260 * math.sin(ks * math.pi)
    rrect(c, 1290, 660, 270, 220, 14); fs(c, WOOD, 9); txt(c, "STORAGE", 1425, 800, 44, INK)
    if ks < 0.97: bigstar(c, sx, sy, 78, g, 1.0, 12)
    calendar(c, 1500, 270, 1.15, "ON DISPLAY THROUGH", "JAN 9", pop(t, a + 0.3), CORAL, "2027")
    lower(c, t, t2 + 0.3, [("LIGHTS OFF. ", GOLD), ("THE STAR GOES INTO STORAGE.", CREAM)])


def m2(c, t, f, g):
    a = L('m2'); q = LE('m2') - a
    plaza(c, g, False, 760, snowy=True)
    kc = seg(t, a + q * 0.55, a + q * 0.98)
    for sx in (520, 860, 1200, 1500): sawhorse(c, sx, 700)
    n = 4
    for i in range(n):
        gap = 46 * clamp(kc * (n - 1) - (i - 1)) if i > 0 else 0
        off = sum(46 * clamp(kc * (n - 1) - (j - 1)) for j in range(1, i + 1))
        x0 = 420 + i * 300 + off - 60
        # section i of the lying tree: trunk log with branch tufts
        rrect(c, x0, 640, 290, 64, 18); fs(c, BARK, 8)
        w = 60 + i * 26
        for j in range(3):
            xx = x0 + 40 + j * 90
            wpoly(c, [(xx - 30, 640), (xx + 20, 640 - w - 30), (xx + 70, 640)], ('m2u', i, j), f, 1.5); fs(c, SPR if j % 2 else SPRL, 7)
            wpoly(c, [(xx - 30, 704), (xx + 20, 704 + w), (xx + 70, 704)], ('m2d', i, j), f, 1.5); fs(c, SPRL if j % 2 else SPR, 7)
        if i == 2: facef(c, x0 + 150, 672, 46, 'o' if kc < 0.9 else 'flat', (0.5, 0.6), 'big')
    cut = min(2, int(kc * 3))
    if 0 < kc < 1:
        cx = 420 + (cut + 1) * 300 - 60 + sum(46 * clamp(kc * 3 - (j - 1)) for j in range(1, cut + 2)) - 30
        chainsaw(c, cx + 20, 560, 0.9, g); c.save(); c.translate(cx, 600); c.restore()
        for i in range(8):
            r_ = jr(('m2s', i), f, 2); c.new_path(); c.arc(cx + r_.uniform(-60, 60), 650 + r_.uniform(-30, 110), r_.uniform(4, 9), 0, 2 * math.pi); rgb(c, LUM); c.fill()
    lower(c, t, a + 0.3, [("LAID DOWN IN THE PLAZA, ", CREAM), ("CUT INTO LARGE PIECES", GOLD)])


def logtruck(c, x, y, s, g, f):
    c.save(); c.translate(x, y); c.scale(s, s); bob = 2.5 * math.sin(g * 15)
    c.rectangle(-420, -118 + bob, 700, 34); fs(c, IRON, 8)
    for i, (lx, ly) in enumerate(((-300, -160), (-80, -160), (140, -160), (-190, -232), (30, -232))):
        log(c, lx, ly + bob, 210, 72, ('lt', i), f, face='smile' if i == 4 else None, look=(0.7, 0))
    for px in (-410, 250): c.rectangle(px, -300 + bob, 14, 184); fs(c, IRON, 6)
    rrect(c, 300, -350 + bob, 214, 300, 26); fs(c, TEAL, 9); rrect(c, 392, -320 + bob, 98, 92, 12); fs(c, GLASS, 6)
    for wx in (-340, -250, 180, 420):
        c.new_path(); c.arc(wx, -44, 44, 0, 2 * math.pi); fs(c, IRON, 9); c.new_path(); c.arc(wx, -44, 15, 0, 2 * math.pi); rgb(c, STEEL); c.fill()
    c.restore()


def millhouse(c, x, y, s=1.0, g=0.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    c.rectangle(-300, -330, 600, 330); fs(c, hx('C96A4A'), 9)
    c.new_path(); c.move_to(-330, -326); c.line_to(-150, -430); c.line_to(-150, -326); c.line_to(30, -430); c.line_to(30, -326); c.line_to(210, -430); c.line_to(210, -326); c.line_to(330, -326); c.close_path(); fs(c, IRON, 9)
    c.rectangle(-110, -190, 220, 190); fs(c, hx('3A2A22'), 8)
    sawblade(c, 0, -250, 60, g, 1.0)
    c.restore()


def m3(c, t, f, g):
    a = L('m3'); q = LE('m3') - a; d = D('m3')
    highway(c, g, False, 240, 780)
    mx = lerp(2500, 1500, ease(seg(t, 0.8, d - 0.3)))
    millhouse(c, mx, 782, 1.0, g)
    logtruck(c, 620, 940, 0.9, g, f)
    sign(c, mx, 250, "NEW JERSEY", hx('2F8F5B'), WHITE, 60, k=pop(t, a + q * 0.45))
    lower(c, t, a + 0.3, [("TO A MILL ", CREAM), ("FOR THE FIRST ROUGH SAWING", GOLD)])


def m4(c, t, f, g):
    a = L('m4'); q = LE('m4') - a; th = a + q * 0.5
    sky(c, hx('3A2A22'), hx('5A4030')); ground(c, 880, hx('2A1E18'))
    # kiln on the left
    rrect(c, 140, 280, 720, 600, 30); fs(c, hx('8A93A8'), 10); rrect(c, 190, 330, 620, 520, 20); fs(c, hx('4A2A1A'), 8)
    for r_ in range(4):
        for j in range(5):
            beam(c, 310 + j * 100, 800 - r_ * 60, 92, 40, ('m4k', r_, j), f, grain=False)
    heat = 0.5 + 0.5 * math.sin(g * 3)
    c.rectangle(194, 334, 612, 512); rgb(c, ORANGE, 0.16 + 0.1 * heat); c.fill()
    for i in range(5):
        x0 = 280 + i * 110
        c.move_to(x0, 540); c.curve_to(x0 - 30, 480 - 20 * heat, x0 + 30, 440, x0, 380); rgb(c, GOLD, 0.7); c.set_line_width(7); c.stroke()
    sign(c, 500, 230, "KILN: DRIED", GOLD, INK, 54, k=pop(t, a + q * 0.2))
    # planer on the right
    kp = seg(t, th, a + q)
    rrect(c, 1220, 520, 380, 300, 26); fs(c, TEAL, 10); rrect(c, 1260, 700, 300, 40, 6); fs(c, IRON, 6)
    bx = lerp(1020, 1840, (kp * 1.6) % 1.0)
    beam(c, bx, 720, 360, 50, 'm4p', f, face='smile' if bx > 1500 else 'flat')
    rrect(c, 1220, 520, 380, 180, 26); fs(c, TEAL, 10)
    for i in range(6):
        r_ = jr(('m4c', i), f, 3)
        c.new_path(); c.arc(1240 + r_.uniform(-80, 20), 760 + r_.uniform(0, 110), r_.uniform(10, 18), 0.4, 4.4); rgb(c, LUM); c.set_line_width(6); c.stroke()
    sign(c, 1410, 440, "MILLED AND PLANED", GOLD, INK, 50, k=pop(t, th))


def m5(c, t, f, g):
    a = L('m5'); q = LE('m5') - a
    sky(c, hx('FFE3B8'), hx('FFF6E5')); ground(c, 900, hx('E8C98F'))
    k1 = pop(t, a + q * 0.3); k2 = pop(t, a + q * 0.7)
    beam(c, 620, 520, 760, 150, 'm5a', f, face='smile', k=k1); beam(c, 1240, 760, 900, 220, 'm5b', f, face='grin', k=k2)
    panel(c, 1340, 380, 420, 200, "2 × 4", 130, k1, GOLD); panel(c, 520, 800, 420, 200, "2 × 6", 130, k2, CREAM)


def framehouse(c, x, y, s, k, key, f, roof=True):
    """a house frame going up: studs then rafters, x, y = ground middle"""
    c.save(); c.translate(x, y); c.scale(s, s)
    c.rectangle(-260, -20, 520, 20); fs(c, LUM, 7)
    n = 7
    for i in range(n):
        kk = clamp(k * (n + 3) - i)
        if kk > 0.01: c.rectangle(-250 + i * 80, -20 - 240 * kk, 22, 240 * kk); fs(c, LUM, 6)
    if k * (n + 3) > n: c.rectangle(-260, -280, 520, 22); fs(c, LUM, 7)
    if roof and k * (n + 3) > n + 1:
        kr = clamp(k * (n + 3) - n - 1)
        for sg in (-1, 1):
            c.move_to(sg * 280, -270); c.line_to(sg * 280 * (1 - kr), -270 - 190 * kr); rgb(c, INK); c.set_line_width(30); c.stroke()
            c.move_to(sg * 280, -270); c.line_to(sg * 280 * (1 - kr), -270 - 190 * kr); rgb(c, LUM); c.set_line_width(18); c.stroke()
    c.restore()


def m6(c, t, f, g):
    a = L('m6'); q = LE('m6') - a; t2 = L('m6', 1)
    sky(c, hx('BFE9FF'), hx('FFF3D6')); ground(c, 860, GRASS)
    cloud(c, 500 + (g * 5) % 200, 170, 1.1)
    k = seg(t, a + q * 0.3, t2 + 1.0)
    for i in range(4):
        beam(c, 300, 830 - i * 46, 380, 42, ('m6s', i), f, face='smile' if i == 3 else None)
    kk = pop(t, a + q * 0.25)
    if kk > 0.01:
        c.save(); c.translate(300, 620); c.scale(kk, kk); c.new_path(); c.move_to(0, 30)
        c.curve_to(-70, -10, -40, -60, 0, -30); c.curve_to(40, -60, 70, -10, 0, 30); fs(c, CORAL, 7); c.restore()
    framehouse(c, 1250, 862, 1.5, k, 'm6h', f)
    for i, (px, col) in enumerate(((760, CORAL), (1720, TEAL), (880, GOLD))):
        person(c, px, 864, 0.62 if i < 2 else 0.45, ('m6p', i), f, lh=(-60, -110 + 20 * math.sin(g * 5 + i)), rh=(70, -130 + 20 * math.cos(g * 5 + i)), shirt=col, hat='hard' if i < 2 else None, look=(0.6 if px < 1250 else -0.6, -0.3), face='grin')
    lower(c, t, a + q * 0.2, [("DONATED TO ", CREAM), ("HABITAT FOR HUMANITY", GOLD)], t1=t2)
    lower(c, t, t2 + 0.2, [("EVERY TREE ", CREAM), ("SINCE 2007", GOLD)])
    if t > t2:
        n = int(20 * seg(t, t2, t2 + 1.8))
        for i in range(n): minitree(c, 110 + (i % 10) * 58, 300 + (i // 10) * 110, 0.6, SPR if i % 2 else SPRL, 4)


def icon(c, x, y, k, label, kind, f):
    if k <= 0.01: return
    c.save(); c.translate(x, y); c.scale(k, k)
    rrect(c, -170, -190, 340, 380, 30); fs(c, CREAM, 9)
    if kind == 0:   # blocking between studs
        for sx in (-110, 88): c.rectangle(sx, -150, 22, 230); fs(c, LUM, 6)
        c.rectangle(-88, -60, 176, 30); fs(c, GOLD, 6)
    elif kind == 1:  # flooring
        for i in range(5): c.rectangle(-130, -140 + i * 44, 260, 40); fs(c, LUM if i % 2 else LUMD, 5)
    elif kind == 2:  # a chair
        c.rectangle(-70, -150, 26, 230); fs(c, LUM, 6); c.rectangle(-70, -30, 150, 28); fs(c, LUM, 6); c.rectangle(54, -30, 26, 110); fs(c, LUM, 6); c.rectangle(-70, -150, 150, 26); fs(c, LUM, 6)
    else:           # a cabinet
        c.rectangle(-110, -150, 220, 230); fs(c, LUM, 7); c.move_to(0, -150); c.line_to(0, 80); rgb(c, INK); c.set_line_width(6); c.stroke()
        for sx in (-22, 22): c.new_path(); c.arc(sx, -30, 9, 0, 2 * math.pi); rgb(c, INK); c.fill()
    fit(c, label, 0, 156, 44, 300, INK); c.restore()


def m7(c, t, f, g):
    a = L('m7'); q = LE('m7') - a
    sky(c, hx('2A2550'), hx('40357A'))
    title(c, t, a + 0.2, "NORWAY SPRUCE: “FLEXIBLE AND DURABLE”", 130, 64, CREAM)
    for i, (lab, u) in enumerate((("BLOCKING", 0.52), ("FLOORING", 0.66), ("FURNITURE", 0.8), ("CABINETS", 0.92))):
        icon(c, 330 + i * 420, 560, pop(t, a + q * u), lab, i, f)
    credit(c, "Source: Habitat for Humanity", seg(t, a, a + 0.5))


def m8(c, t, f, g):
    a = L('m8'); t2 = L('m8', 1); q2 = LE('m8', 1) - t2
    sky(c, hx('FFE3B8'), hx('FFF6E5')); ground(c, 860, hx('E8C98F'))
    ks = seg(t, t2 + q2 * 0.05, t2 + q2 * 0.3); press = math.sin(clamp(ks) * math.pi)
    shown = ks >= 0.5
    beam(c, 960, 620, 1500, 260, 'm8', f, stamp="ROCKEFELLER CENTER 2018 TREE LIGHTING" if shown else None, face='o' if not shown else 'grin', look=(0, -0.6))
    sy = lerp(120, 430, press) if ks < 1 else 120 - 400 * seg(t, t2 + q2 * 0.3, t2 + q2 * 0.45)
    rrect(c, 760, sy, 520, 90, 16); fs(c, IRON, 9); c.rectangle(980, sy - 190, 80, 190); fs(c, WOODD, 8); rrect(c, 930, sy - 240, 180, 70, 24); fs(c, WOODD, 8)
    lower(c, t, a + 0.2, [("EVERY BEAM ", CREAM), ("LEAVES WITH A STAMP", GOLD)], t1=t2 + q2 * 0.3)
    credit(c, "Stamp wording as shown in a photo on habitat.org", seg(t, t2 + q2 * 0.3, t2 + q2 * 0.4))


FN = dict(m1=m1, m2=m2, m3=m3, m4=m4, m5=m5, m6=m6, m7=m7, m8=m8)
