from lfkit import *
from sc_open import room_q, ruler
from sc_mill import framehouse

# ---------- part 6: the homes ----------

def f1(c, t, f, g):
    a = L('f1'); q = LE('f1') - a; t2 = L('f1', 1)
    m = Map(35.3, -80.6, 72); m.draw(c)
    u = ease(seg(t, a + q * 0.45, a + q * 0.95))
    m.dot(c, 'nyc', 1.0, GOLD, 16, "NEW YORK", dx=26)
    x, y = m.route(c, 'nyc', 'pasc', u, CORAL, 12, -0.12)
    beam(c, x, y - 20, 150, 40, 'f1b', f, face='smile', rot=-0.2)
    m.dot(c, 'pasc', pop(t, a + q * 0.9), CORAL, 18, "PASCAGOULA, MISSISSIPPI", dx=30, dy=-40, size=40)
    calendar(c, 330, 300, 1.15, "LUMBER FROM THE", "2007", pop(t, a + 0.3), CORAL, "tree")
    kh = eout(seg(t, t2 + 0.2, t2 + 1.2))
    if kh > 0.01:
        px, py = m.p('pasc'); house(c, px - 230, py + 20, 0.6 * kh, CREAM, CORAL, lit=True, key='f1h', f=f)
    lower(c, t, t2 + 0.3, [("A HOME WITH A FAMILY ", CREAM), ("DISPLACED BY HURRICANE KATRINA", GOLD)])
    txt(c, "schematic map", W - 150, 1050, 26, INK, HAND, a=0.6)


def f2(c, t, f, g):
    a = L('f2'); q = LE('f2') - a
    m = Map(41.35, -74.2, 330); m.draw(c)
    seq = [('nyc', "NEW YORK CITY", 0.42, 'l'), ('stamford', "CONNECTICUT", 0.56, 'l'), ('philly', "PHILADELPHIA", 0.68, 'r'), ('madison', "NEW JERSEY", 0.8, 'r'), ('pittsfield', "MASSACHUSETTS", 0.93, 'l')]
    for name, lab, u, an in seq:
        m.dot(c, name, pop(t, a + q * u), (GOLD, CORAL, TEAL, PINK, ORANGE)[seq.index((name, lab, u, an))], 18, lab, dx=28, size=40, anchor=an)
    m.dot(c, 'bridgeport', pop(t, a + q * 0.58), CORAL, 12)
    title(c, t, a + 0.2, "WHERE THE LUMBER WENT", 985, 66, CREAM, x=560)
    txt(c, "schematic map", 150, 1050, 26, INK, HAND, a=0.6)


def f2b(c, t, f, g):
    a = L('f2b'); q = LE('f2b') - a
    m = Map(41.75, -74.0, 430); m.draw(c)
    m.dot(c, 'nyc', 1.0, GOLD, 16, "NEW YORK CITY", dx=26, size=36)
    u = ease(seg(t, a + q * 0.35, a + q * 0.9))
    x, y = m.route(c, 'nyc', 'albany', u, CORAL, 12, 0.1)
    beam(c, x, y - 20, 150, 40, 'f2bb', f, face='smile', rot=-0.3)
    m.dot(c, 'albany', pop(t, a + q * 0.75), CORAL, 20, "ALBANY, NEW YORK", dx=30, size=44)
    calendar(c, 380, 320, 1.15, "LUMBER FROM THE", "2025", pop(t, a + 0.3), CORAL, "tree")
    txt(c, "schematic map", 150, 1050, 26, INK, HAND, a=0.6)


def f3(c, t, f, g):
    a = L('f3'); q = LE('f3') - a
    m = Map(41.45, -74.3, 520); m.draw(c)
    m.dot(c, 'nyc', 1.0, GOLD, 14, "NEW YORK CITY", dx=24, size=34)
    m.dot(c, 'newburgh', 1.0, CORAL, 24 + 4 * math.sin(g * 4), "NEWBURGH, NEW YORK", dx=36, size=50)
    nx, ny = m.p('newburgh')
    yrs = (2010, 2015, 2016, 2017, 2018, 2019, 2020)
    for i, yv in enumerate(yrs):
        kk = pop(t, a + q * (0.1 + 0.11 * i))
        ang = math.pi * (0.95 + 0.9 * i / 6); r = 330
        sign(c, nx + math.cos(ang) * r * 1.5 - 60, ny + math.sin(ang) * r - 20, str(yv), CREAM, INK, 46, k=kk)
    panel(c, 460, 830, 560, 200, "7 TREES", 130, pop(t, a + q * 0.2), GOLD, "sent lumber to one small city")
    txt(c, "schematic map", 150, 1050, 26, INK, HAND, a=0.6)


def f4(c, t, f, g):
    a = L('f4'); q = LE('f4') - a
    sky(c, hx('BFE9FF'), hx('FFF3D6')); ground(c, 880, hx('C9CED9'))
    for i in range(7):
        c.rectangle(80 + i * 270, 560 - (i % 3) * 60, 230, 320 + (i % 3) * 60); rgb(c, (hx('D9A28A'), hx('C98A70'), hx('E0B49C'))[i % 3]); c.fill()
        for wy in range(3):
            for wx in range(3): c.rectangle(110 + i * 270 + wx * 64, 600 - (i % 3) * 60 + wy * 80, 36, 50); rgb(c, hx('8FB4D9')); c.fill()
    k = seg(t, a + q * 0.3, a + q * 0.98)
    framehouse(c, 960, 882, 1.7, k, 'f4', f)
    facef(c, 960 - 250 * 1.7 + 19, 882 - 200, 16, 'smile', (0.8, 0))
    calendar(c, 270, 280, 1.0, "TREES OF", "2011", pop(t, a + q * 0.42), CORAL, "and 2014")
    lower(c, t, a + q * 0.7, [("PHILADELPHIA: ", GOLD), ("INTO THE FRAMES OF HOMES", CREAM)])
    credit(c, "Source: Rockefeller Center", seg(t, a, a + 0.5), y=60)


def f5(c, t, f, g):
    a = L('f5'); q = LE('f5') - a
    sky(c, hx('9FDCF5'), hx('E9F8FF')); cloud(c, 400, 200, 1.2); cloud(c, 1500, 160, 0.9)
    # a roof seen from inside the attic
    c.set_line_cap(cairo.LINE_CAP_ROUND)
    for i in range(7):
        x0 = 200 + i * 255
        for sg in (-1, 1):
            c.move_to(x0, 180); c.line_to(x0 + sg * 127, 900); rgb(c, INK); c.set_line_width(40); c.stroke()
            c.move_to(x0, 180); c.line_to(x0 + sg * 127, 900); rgb(c, LUM); c.set_line_width(26); c.stroke()
    c.rectangle(0, 880, W, 200); fs(c, LUMD, 9)
    kb = eout(seg(t, a + q * 0.45, a + q * 0.75))
    beam(c, 960, lerp(1100, 560, kb), 1300, 86, 'f5b', f, face='smile', look=(0.6, -0.4))
    if kb > 0.95:
        dx = 1500 + 6 * math.sin(g * 60)
        rrect(c, dx, 420, 200, 110, 22); fs(c, TEAL, 8); c.rectangle(dx + 110, 520, 60, 130); fs(c, TEAL, 8); c.rectangle(dx - 80, 466, 80, 18); fs(c, STEEL, 6)
    lower(c, t, a + q * 0.2, [("NEWBURGH: ", GOLD), ("DRILLED INTO THE RAFTERS OF A HOUSE", CREAM)])
    credit(c, "Source: CBS News, 2018", seg(t, a, a + 0.5), y=60)


def f6(c, t, f, g):
    a = L('f6'); q = LE('f6') - a; t2 = L('f6', 1); q2 = LE('f6', 1) - t2
    m = Map(40.3, -74.9, 520); m.draw(c)
    m.dot(c, 'nyc', 1.0, GOLD, 18, "ROCKEFELLER CENTER", dx=28, size=38)
    m.dot(c, 'elkton', 1.0, CORAL, 20, "ELKTON, MARYLAND", dx=30, dy=64, size=44)
    u1 = ease(seg(t, a + q * 0.4, a + q * 1.0)); u2 = ease(seg(t, t2 + 0.2, t2 + q2 * 0.45))
    x, y = m.route(c, 'elkton', 'nyc', u1, GREEN, 12, 0.14)
    if u1 < 1 or u2 <= 0: minitree(c, x, y, 0.8, SPR, 4)
    if u2 > 0:
        x2, y2 = m.route(c, 'nyc', 'elkton', u2, CORAL, 12, 0.14)
        beam(c, x2, y2 - 16, 140, 38, 'f6b', f, face='smile', rot=0.3)
    calendar(c, 420, 330, 1.1, "THE TREE OF", "2021", pop(t, a + 0.2), CORAL)
    title(c, t, t2 + q2 * 0.45, "THE FIRST TREE TO GO BACK HOME", 120, 66, GOLD)
    txt(c, "schematic map", 150, 1050, 26, INK, HAND, a=0.6)


def f7(c, t, f, g):
    a = L('f7'); q = LE('f7') - a
    m = Map(42.0, -74.6, 330); m.draw(c)
    m.dot(c, 'edm', 1.0, CORAL, 18, "WEST EDMESTON", dx=28, size=40, anchor='r')
    ex, ey = m.p('edm'); spruce(c, ex + 6, ey - 26, 0.26, 'f7', f, face='smile', facer=110, fy=-420)
    for i, (dx, dy) in enumerate(((360, 120), (520, -160), (200, 330), (640, 260), (-260, 260))):
        kk = pop(t, a + q * (0.5 + 0.08 * i))
        if kk > 0.01:
            c.save(); c.translate(ex + dx, ey + dy); c.scale(kk, kk); c.new_path(); c.arc(0, 0, 44, 0, 2 * math.pi); fs(c, CREAM, 7); txt(c, "?", 0, 24, 64, INK); c.restore()
    calendar(c, 1560, 300, 1.2, "TO BE NAMED IN", "2027", pop(t, a + q * 0.7), CORAL)
    lower(c, t, a + 0.3, [("THIS YEAR'S TREE: ", GOLD), ("HOMES NOT YET ANNOUNCED", CREAM)])
    txt(c, "schematic map", 150, 1050, 26, INK, HAND, a=0.6)


def f8(c, t, f, g):
    a = L('f8'); t1 = L('f8', 1); t2 = L('f8', 2); q2 = LE('f8', 2) - t2
    if t < t1 - 0.3:
        sky(c, hx('FFE3B8'), hx('FFF6E5')); ground(c, 900, hx('E8C98F'))
        hx0, hy0 = 680, 300
        wpoly(c, [(hx0 - 40, hy0 + 20), (hx0 + 280, hy0 - 170), (hx0 + 600, hy0 + 20)], 'f8r', f, 2); fs(c, CORAL, 10)
        for i, (ix, iy, col) in enumerate(((0, 0, hx('FFD9C7')), (1, 0, hx('CFEFF2')), (0, 1, hx('E3F3C8')), (1, 1, hx('FFE9A8')))):
            room_q(c, hx0 + ix * 280, hy0 + 20 + iy * 280, 280, 280, 1.0 + 0.06 * math.sin(g * 5 + i), col, ('f8q', i), f)
        title(c, t, a + 0.1, "SO WHICH ROOM?", 110, 84, GOLD)
    elif t < t2 - 0.3:
        plaza(c, g, True, 880)
        spruce(c, 760, 910, 0.86, 'f8', f, face='grin', eyes='dot', lights=1.0, g=g, star=1.0)
        ruler(c, 420, 910, 910 - 840, eout(seg(t, t1, t1 + 1.2)), 8)
        panel(c, 1420, 380, 600, 220, "ABOUT 80 FT", 104, pop(t, t1 + 0.9), GOLD, "the 2023 tree, from Vestal, New York")
    else:
        sky(c, hx('2A2550'), hx('40357A'))
        kb = ease(seg(t, t2 + q2 * 0.25, t2 + q2 * 0.6)); sag = 110 * kb
        for sx in (420, 1500): c.rectangle(sx - 40, 620, 80, 300); fs(c, IRON, 9)
        c.new_path(); c.move_to(380, 560); c.curve_to(760, 560 + sag * 1.3, 1160, 560 + sag * 1.3, 1540, 560); c.line_to(1540, 620); c.curve_to(1160, 620 + sag * 1.3, 760, 620 + sag * 1.3, 380, 620); c.close_path(); fs(c, LUM, 9)
        facef(c, 620, 590 + sag * 0.6, 26, 'o' if kb > 0.3 else 'smile', (0.6, -0.4), 'big')
        wy = lerp(140, 470 + sag, ein(seg(t, t2 + q2 * 0.1, t2 + q2 * 0.3))) if kb < 0.01 else 470 + sag
        rrect(c, 800, wy, 320, 110, 18); fs(c, IRON, 9); txt(c, "HOUSE", 960, wy + 76, 64, CREAM)
        title(c, t, t2 + 0.2, "SOFT SPRUCE", 150, 90, CREAM, t1=t2 + q2 * 0.45)
        title(c, t, t2 + q2 * 0.47, "NOT FRAMING GRADE", 150, 90, GOLD)
        credit(c, "Source: Binghamton University, Nov. 2024", seg(t, t2, t2 + 0.5))


def jar(c, x, y, s, col, lid=IRON, lab=None):
    c.save(); c.translate(x, y); c.scale(s, s)
    rrect(c, -44, -130, 88, 130, 18); fs(c, col, 7); rrect(c, -48, -150, 96, 30, 8); fs(c, lid, 6)
    if lab: rrect(c, -34, -96, 68, 50, 6); fs(c, CREAM, 4)
    c.restore()


def box(c, x, y, w, h, col):
    c.rectangle(x - w / 2, y - h, w, h); fs(c, col, 7); c.rectangle(x - w / 2 + 10, y - h + 14, w - 20, h * 0.34); rgb(c, CREAM, 0.9); c.fill()


def f9(c, t, f, g):
    a = L('f9'); q = LE('f9') - a; d = D('f9'); tk = a + q * 0.8
    z = lerp(1.0, 1.1, ease(seg(t, 0, d)))
    c.save(); cam(c, z, W / 2, H / 2 + 20)
    sky(c, hx('FFE9C8'), hx('FFDDB0'))
    c.rectangle(260, 40, 1400, 880); fs(c, hx('FFF3DC'), 12)
    kshow = ease(seg(t, 0.2, 1.4))
    shelves = (290, 540, 790)
    for i, sy in enumerate(shelves):
        beam(c, 960, sy + 36, 1380, 78, ('f9s', i), f, stamp="ROCKEFELLER CENTER TREE" if i == 1 else None, face='grin' if i == 1 and t > tk else ('smile' if i == 1 else None), look=(0.3, -0.5))
    items = [(0, 420, 'j', CORAL), (0, 540, 'j', GOLD), (0, 700, 'b', TEAL, 110, 200), (0, 840, 'b', ORANGE, 130, 170), (0, 1000, 'j', hx('9BE07A')), (0, 1130, 'j', PINK), (0, 1320, 'b', BLUE, 120, 210), (0, 1460, 'j', GOLD),
             (1, 400, 'b', CORAL, 140, 190), (1, 1250, 'j', TEAL), (1, 1380, 'j', CORAL), (1, 1510, 'b', GOLD, 110, 180),
             (2, 420, 'b', hx('9BE07A'), 150, 200), (2, 600, 'j', ORANGE), (2, 730, 'j', BLUE), (2, 900, 'b', PINK, 120, 180), (2, 1060, 'j', GOLD), (2, 1220, 'b', TEAL, 150, 160), (2, 1400, 'j', CORAL), (2, 1520, 'j', hx('9BE07A'))]
    for n, it in enumerate(items):
        kk = pop(t, 0.3 + n * 0.06 * kshow, 0.3)
        if kk <= 0.01: continue
        sy = shelves[it[0]] - 3
        if it[2] == 'j': jar(c, it[1], sy, 0.95 * kk, it[3], lab=(n % 2 == 0))
        else: box(c, it[1], sy, it[4] * kk, it[5] * kk, it[3])
    c.restore()
    lower(c, t, a + 0.3, [("JOHNSON CITY, NEW YORK. ", CREAM), ("WOOD FROM THE 2023 TREE.", GOLD)], t1=tk)
    title(c, t, tk, "THE PANTRY SHELVES", 975, 104, GOLD)
    credit(c, "Source: Binghamton University, Nov. 2024", seg(t, a, a + 0.5), y=44)


FN = dict(f1=f1, f2=f2, f2b=f2b, f3=f3, f4=f4, f5=f5, f6=f6, f7=f7, f8=f8, f9=f9)
