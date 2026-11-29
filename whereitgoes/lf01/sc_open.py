from lfkit import *

# ---------- cold open ----------

def sawblade(c, x, y, r, g, k=1.0):
    if k <= 0.01: return
    c.save(); c.translate(x, y); c.scale(k, k); c.rotate(g * 9)
    c.new_path()
    for i in range(24):
        rr = r if i % 2 == 0 else r * 0.84; a = i * math.pi / 12
        (c.move_to if i == 0 else c.line_to)(rr * math.cos(a), rr * math.sin(a))
    c.close_path(); fs(c, STEEL, 7)
    c.new_path(); c.arc(0, 0, r * 0.22, 0, 2 * math.pi); fs(c, IRON, 5); c.restore()


def sawhorse(c, x, y, s=1.0):
    c.set_line_cap(cairo.LINE_CAP_ROUND)
    for dx in (-34, 34):
        c.move_to(x, y); c.line_to(x + dx * s, y + 70 * s); rgb(c, INK); c.set_line_width(16 * s); c.stroke()
        c.move_to(x, y); c.line_to(x + dx * s, y + 70 * s); rgb(c, WOOD); c.set_line_width(8 * s); c.stroke()
    c.rectangle(x - 46 * s, y - 10 * s, 92 * s, 18 * s); fs(c, WOOD, 6)


def o1(c, t, f, g):
    d = D('o1'); k = ease(seg(t, 0.0, 4.2))
    rot = lerp(-0.42, -math.pi / 2, k); fx = lerp(1120, 1400, k); fy = lerp(752, 640, k); s = 0.8
    plaza(c, g, True, 760)
    z = lerp(1.22, 1.0, ease(seg(t, 0.0, 2.6)))
    c.save(); cam(c, z, lerp(980, W / 2, ease(seg(t, 0, 2.6))), lerp(560, H / 2, ease(seg(t, 0, 2.6))))
    hkx = fx + 560 * s * math.sin(rot); hky = fy - 560 * s * math.cos(rot)
    if k > 0.96:
        for sx in (700, 1220): sawhorse(c, sx, 690)
    spruce(c, fx, fy, s, 'o1', f, face='o', eyes='big', look=(-0.4, 0.5), rot=rot, lights=1.0 - ease(seg(t, 2.2, 4.6)), g=g, star=1 - seg(t, 1.2, 1.6))
    tcut = L('o1') + (LE('o1') - L('o1')) * 0.66
    kb = pop(t, tcut, 0.35)
    if kb > 0.01:
        sawblade(c, 1270, 800 - 110 * kb, 110, g, kb)
        for i in range(7):
            r_ = jr(('sp', i), f, 2); a = r_.uniform(-2.9, -1.9)
            c.new_path(); c.arc(1270 + math.cos(a) * r_.uniform(100, 210), 680 + math.sin(a) * r_.uniform(10, 130), r_.uniform(4, 9), 0, 2 * math.pi); rgb(c, LUM); c.fill()
    c.restore()
    title(c, t, -1, "WHAT HAPPENS TO THIS TREE IN JANUARY?", 120, 78, GOLD, t1=tcut - 0.1)
    title(c, t, tcut, "A CREW CUTS IT INTO PIECES", 120, 84, CREAM)
    lower(c, t, 0.9, [("ROCKEFELLER CENTER, ", CREAM), ("NEW YORK", GOLD)], t1=tcut)


def ruler(c, x, y0, y1, k, ticks=8, label=None):
    if k <= 0.01: return
    yt = lerp(y0, y1, k)
    c.move_to(x, y0); c.line_to(x, yt); rgb(c, INK); c.set_line_width(10); c.set_line_cap(cairo.LINE_CAP_ROUND); c.stroke()
    for i in range(ticks + 1):
        yy = lerp(y0, y1, i / ticks)
        if (yy >= yt) if y1 < y0 else (yy <= yt):
            c.move_to(x - 22, yy); c.line_to(x + 22, yy); c.set_line_width(8); c.stroke()


def o2(c, t, f, g):
    sky(c, hx('BFE9FF'), hx('FFF3D6')); cloud(c, 380 + g * 6 % 300, 190, 1.3); cloud(c, 1500 - g * 4 % 200, 260, 1.0, 0.9)
    ground(c, 960, GRASS)
    s = 0.9; kx = eout(seg(t, 0, 0.5))
    house(c, 1050, 960, 0.75, CREAM, CORAL, key='o2h', f=f)
    person(c, 1260, 960, 0.36, 'o2p', f, lh=(-50, -40), rh=(60, -150), shirt=TEAL, look=(-0.6, -0.8))
    spruce(c, 620, 962, s * (0.9 + 0.1 * kx), 'o2', f, face='smile', eyes='dot', look=(0.5, 0.2))
    ruler(c, 300, 960, 960 - 880, eout(seg(t, 0.4, 2.0)))
    t1 = L('o2') + 1.1; t2 = L('o2') + (LE('o2') - L('o2')) * 0.6
    panel(c, 1560, 300, 520, 230, "76 FT", 150, pop(t, t1), GOLD, "this year's tree (2026)")
    panel(c, 1560, 570, 520, 230, "11 TONS", 132, pop(t, t2), CREAM, "about, says Rockefeller Center")
    lower(c, t, L('o2') + 1.6, [("NORWAY SPRUCE ", GOLD), ("FROM UPSTATE NEW YORK", CREAM)])


def room_q(c, x, y, w, h, k, col, key, f):
    rrect(c, x, y, w, h, 14); fs(c, col, 8)
    if k > 0.01:
        c.save(); c.translate(x + w / 2, y + h / 2 + 40); c.scale(k, k); txt(c, "?", 0, 0, 130, INK); c.restore()


def o3(c, t, f, g):
    sky(c, hx('FFE3B8'), hx('FFF6E5')); ground(c, 900, hx('E8C98F'))
    t2 = L('o3', 1) - 0.25; kz = ease(seg(t, t2, t2 + 0.9))
    c.save(); cam(c, lerp(1.0, 1.75, kz), lerp(W / 2, 1380, kz), lerp(H / 2, 640, kz))
    # beams travelling into the house
    for i in range(5):
        u = ((t * 0.32 + i / 5) % 1.0)
        bx = lerp(260, 1220, u); by = 820 - 60 * math.sin(u * math.pi)
        beam(c, bx, by, 190, 46, ('o3b', i), f, rot=-0.08 + 0.1 * math.sin(u * 6), k=min(1, (1 - u) * 6))
    for i in range(4):
        beam(c, 250 + (i % 2) * 30, 860 - i * 40, 330, 44, ('o3s', i), f)
    # house cutaway
    hx0, hy0 = 1100, 380
    wpoly(c, [(hx0 - 40, hy0 + 20), (hx0 + 280, hy0 - 170), (hx0 + 600, hy0 + 20)], 'o3r', f, 2); fs(c, CORAL, 10)
    rooms = [(0, 0, hx('FFD9C7')), (1, 0, hx('CFEFF2')), (0, 1, hx('E3F3C8')), (1, 1, hx('FFE9A8'))]
    for i, (ix, iy, col) in enumerate(rooms):
        room_q(c, hx0 + ix * 280, hy0 + 20 + iy * 250, 280, 250, pop(t, t2 + 0.5 + i * 0.28), col, ('o3q', i), f)
    c.restore()
    th = L('o3') + (LE('o3') - L('o3')) * 0.55
    title(c, t, L('o3') + 0.2, "WHERE DOES ALL THAT WOOD GO?", 130, 80, CREAM, t1=th)
    title(c, t, th, "INTO A FAMILY'S HOME", 130, 96, GOLD, t1=t2 + 0.3)
    title(c, t, t2 + 0.5, "ONE ROOM WILL SURPRISE YOU", 130, 84, GOLD)


def o4(c, t, f, g):
    m = Map(41.75, -74.3, 300)
    m.draw(c)
    u = ease(seg(t, L('o4') + 1.6, L('o4') + 4.4))
    m.dot(c, 'nyc', 1.0, GOLD, 18, "MANHATTAN", dx=30)
    x, y = m.route(c, 'nyc', 'edm', u, CORAL, 12, 0.12)
    m.dot(c, 'edm', pop(t, L('o4') + 3.6), CORAL, 18, "WEST EDMESTON", dx=30, anchor='r')
    ex, ey = m.p('edm')
    kk = pop(t, L('o4') + 3.9)
    if kk > 0.01: spruce(c, ex + 6, ey - 26, 0.24 * kk, 'o4', f, face='smile', facer=110, fy=-420)
    panel(c, 420, 760, 520, 190, "200 MILES", 110, pop(t, L('o4') + 4.3), GOLD, "about, north of Manhattan")
    calendar(c, 1560, 330, 1.25, "EARLIER", "6", pop(t, L('o4') + 0.9), CORAL, "years")
    txt(c, "schematic map", W - 150, 1050, 26, INK, HAND, a=0.6)


# ---------- part 1: the search ----------

def yard(c, g, f, treek=1.0, face='smile', eyes='dot', look=(0, 0), lit=False, key='yd', hs=0.62, tx=1180, ts=0.86, sun=True, tied=0.0, hx_=620, rot=0.0, lights=0.0):
    """a yard upstate: hills, fence, house, the spruce, a road in front. Ground line at y=760, road 850 to 950."""
    sky(c, hx('9FDCF5'), hx('E9F8FF'))
    if sun: c.new_path(); c.arc(260, 190, 80, 0, 2 * math.pi); rgb(c, GOLD, 0.9); c.fill()
    cloud(c, 700 + (g * 5) % 260, 170, 1.1); cloud(c, 1620 - (g * 3) % 200, 120, 0.8, 0.9)
    for i, (hxx, hw, hh) in enumerate(((300, 700, 170), (1100, 900, 220), (1800, 700, 150))):
        c.save(); c.translate(hxx, 760); c.scale(1, hh / hw); c.new_path(); c.arc(0, 0, hw, math.pi, 2 * math.pi); c.restore(); rgb(c, hx('A9DC9A') if i != 1 else hx('97D18C')); c.fill()
    ground(c, 760, GRASS)
    c.rectangle(0, 850, W, 100); rgb(c, ROAD); c.fill()
    for yy in (850, 950): c.move_to(0, yy); c.line_to(W, yy); rgb(c, INK); c.set_line_width(7); c.stroke()
    for i in range(12):
        c.rectangle(i * 180 + 30, 896, 90, 9); rgb(c, CREAM, 0.8); c.fill()
    for i in range(16):
        c.rectangle(60 + i * 46, 704, 14, 58); fs(c, WHITE, 5)
    house(c, hx_, 762, hs, CREAM, CORAL, lit=lit, key=key, f=f)
    if treek > 0.01: spruce(c, tx, 766, ts * treek, key + 't', f, face=face, eyes=eyes, look=look, tied=tied, rot=rot, lights=lights, g=g)


def s1(c, t, f, g):
    d = D('s1')
    yard(c, g, f, face='smile', eyes='closed')
    cx = lerp(-200, 1500, ease(seg(t, 0.4, d * 0.75)))
    car(c, cx, 944, 1.1, g if cx < 1480 else 0, TEAL)
    kq = pop(t, L('s1') + (LE('s1') - L('s1')) * 0.6)
    if kq > 0.01:
        c.save(); c.translate(cx + 10, 790); c.scale(kq, kq); txt(c, "!", 0, 0, 130, CORAL); c.restore()
    lower(c, t, L('s1') + 0.3, [("NOBODY GROWS IT FOR THE JOB. ", CREAM), ("SOMEONE HAS TO FIND IT.", GOLD)])


def wateringcan(c, x, y, s, tilt=0.0):
    c.save(); c.translate(x, y); c.rotate(tilt); c.scale(s, s)
    rrect(c, -50, -40, 100, 80, 14); fs(c, TEAL, 7)
    c.move_to(50, -10); c.line_to(120, -50); rgb(c, INK); c.set_line_width(22); c.stroke()
    c.move_to(50, -10); c.line_to(120, -50); rgb(c, TEAL); c.set_line_width(12); c.stroke()
    c.new_path(); c.arc(-50, -4, 34, math.pi * 0.5, math.pi * 1.5); rgb(c, INK); c.set_line_width(9); c.stroke(); c.restore()


def s2(c, t, f, g):
    sky(c, hx('FFF3D6'), hx('FFE0B0')); ground(c, 900, hx('D9B77E'))
    for i in range(7):
        minitree(c, 150 + i * 120 + (i % 2) * 20, 902, 0.9 + 0.25 * (i % 3), SPR if i % 2 else SPRL)
    bob = 4 * math.sin(g * 3)
    person(c, 980, 905, 1.45, 's2p', f, lh=(-90, -70), rh=(100, -130 + bob), shirt=hx('4E9A52'), hat='cap', hatcol=GREEN, look=(0.3, 0), bob=bob * 0.3)
    wateringcan(c, 1160, 640 + bob, 1.2, -0.25)
    sign(c, 980, 975, "HEAD GARDENER", CREAM, INK, 44, k=pop(t, L('s2') + 0.6))
    panel(c, 1600, 300, 500, 210, "1988", 140, pop(t, L('s2', 1) + 0.9), GOLD, "started as a summer helper")
    panel(c, 1600, 560, 500, 210, "30+ YEARS", 104, pop(t, L('s2', 1) + (LE('s2', 1) - L('s2', 1)) * 0.62), CREAM, "of picking the tree")


def s3(c, t, f, g):
    t2 = L('s3', 1)
    # left: the road
    c.save(); c.rectangle(0, 0, W / 2, H); c.clip()
    sky(c, hx('9FDCF5'), hx('E9F8FF')); ground(c, 760, GRASS)
    c.rectangle(0, 880, W, 200); rgb(c, ROAD); c.fill()
    for i in range(8): c.rectangle((i * 220 - g * 300) % 1100 - 100, 972, 110, 12); rgb(c, CREAM, 0.8); c.fill()
    for i in range(6):
        minitree(c, (i * 260 - g * 140) % 1300 - 120, 764, 1.1, SPR if i % 2 else SPRL)
    spx = (900 - g * 140) % 1300 - 120
    spruce(c, spx, 766, 0.5, 's3t', f, face='smile')
    car(c, 430, 965, 1.5, g, TEAL)
    c.new_path(); c.arc(spx, 560, 150, 0, 2 * math.pi); rgb(c, GOLD, 0.9); c.set_line_width(12); c.set_dash([24, 16]); c.stroke(); c.set_dash([])
    c.restore()
    # right: the upload
    c.save(); c.rectangle(W / 2, 0, W / 2, H); c.clip()
    sky(c, hx('2A2550'), hx('40357A'))
    k = eout(seg(t, t2 - 0.2, t2 + 0.4))
    c.translate(0, (1 - k) * 700)
    rrect(c, 1240, 130, 440, 800, 50); fs(c, INK, 10)
    rrect(c, 1262, 170, 396, 720, 30); rgb(c, CREAM); c.fill()
    rrect(c, 1290, 210, 340, 400, 20); rgb(c, hx('9FDCF5')); c.fill()
    c.rectangle(1290, 520, 340, 90); rgb(c, GRASS); c.fill()
    minitree(c, 1460, 560, 2.3, SPR)
    ku = pop(t, t2 + (LE('s3', 1) - t2) * 0.45)
    rrect(c, 1310, 660, 300, 90, 24); fs(c, CORAL if ku < 0.5 else GREEN, 8)
    txt(c, "UPLOAD" if ku < 0.5 else "SENT", 1460, 722, 54, WHITE)
    tickbadge_(c, 1600, 250, ku, f)
    c.restore()
    c.rectangle(W / 2 - 6, 0, 12, H); rgb(c, INK); c.fill()
    lower(c, t, L('s3') + 0.4, "SPOTTED FROM THE ROAD", t1=t2 + 0.2, x=70)
    lower(c, t, t2 + 0.5, [("OR SENT IN ", CREAM), ("BY THE OWNER", GOLD)], x=1030)


def tickbadge_(c, x, y, k, f, r=54):
    if k <= 0.01: return
    c.save(); c.translate(x, y); c.scale(k, k); c.new_path(); c.arc(0, 0, r, 0, 2 * math.pi); fs(c, GREEN, 8)
    wline(c, [(-r * 0.44, r * 0.04), (-r * 0.13, r * 0.37), (r * 0.48, -r * 0.33)], 'tk', f, lw=r * 0.24, col=WHITE, amp=0.5); c.restore()


def s4(c, t, f, g):
    ts = L('s4') + (LE('s4') - L('s4')) * 0.72; k = ease(seg(t, ts, ts + 1.1))
    sky(c, hx('FFD9B0'), hx('FFEFD8'))
    c.rectangle(0, 800, W, 280); rgb(c, hx('C98F52')); c.fill(); c.move_to(0, 800); c.line_to(W, 800); rgb(c, INK); c.set_line_width(8); c.stroke()
    c.rectangle(1380, 180, 300, 330); fs(c, hx('BFE6FF'), 9); c.move_to(1530, 180); c.line_to(1530, 510); c.move_to(1380, 345); c.line_to(1680, 345); rgb(c, INK); c.set_line_width(7); c.stroke()
    rrect(c, 180, 590, 560, 230, 40); fs(c, TEAL, 9); rrect(c, 150, 660, 620, 170, 36); fs(c, hx('2FA9AE'), 9)
    c.rectangle(0, 0, W, 60); rgb(c, hx('E8B98A')); c.fill(); c.move_to(0, 60); c.line_to(W, 60); rgb(c, INK); c.set_line_width(8); c.stroke()
    s = lerp(0.42, 1.25, k)
    if k > 0.3:
        for i in range(6):
            r_ = jr(('s4', i), f, 3); c.rectangle(980 + r_.uniform(-260, 260), 40 + r_.uniform(0, 60) + k * 90 * (i % 3), 60, 22); c.save(); fs(c, hx('E8B98A'), 5); c.restore()
    spruce(c, 1060, 812, s, 's4', f, face='grin' if k > 0.5 else 'smile', eyes='big' if k > 0.5 else 'dot', lights=1.0, g=g, star=1.0)
    title(c, t, L('s4') + 1.5, "“A TREE YOU WOULD WANT IN YOUR LIVING ROOM...”", 990, 56, CREAM, t1=ts)
    title(c, t, ts + 0.2, "“...BUT ON A GRANDER SCALE”", 990, 72, GOLD)


def checkrow(c, x, y, text, k, f, key):
    if k <= 0.01: return
    c.save(); c.translate(x, y); c.scale(k, k)
    rrect(c, 8, -62, 900, 134, 26); rgb(c, CORAL); c.fill()
    rrect(c, 0, -70, 900, 134, 26); rgb(c, INK); c.fill()
    c.new_path(); c.arc(74, -3, 40, 0, 2 * math.pi); fs(c, GREEN, 6)
    wline(c, [(56, -1), (70, 15), (94, -17)], key, f, lw=10, col=WHITE, amp=0.4)
    fit(c, text, 140, 20, 62, 730, CREAM, anchor='l'); c.restore()


def s5(c, t, f, g):
    sky(c, hx('CDEFFF'), hx('FFF6E5')); ground(c, 980, GRASS)
    spruce(c, 480, 982, 0.92, 's5', f, face='grin', eyes='dot', look=(0.6, 0))
    ruler(c, 170, 980, 980 - 900, eout(seg(t, 0.2, 1.6)), 9)
    a = L('s5'); e = LE('s5'); q = e - a
    checkrow(c, 900, 300, "NORWAY SPRUCE", pop(t, a + q * 0.26), f, 'c1')
    checkrow(c, 900, 480, "75 FEET OR TALLER, USUALLY", pop(t, a + q * 0.5), f, 'c2')
    checkrow(c, 900, 660, "CLASSIC CHRISTMAS TREE SHAPE", pop(t, a + q * 0.76), f, 'c3')


def rings(c, x, y, r, k, n=9):
    if k <= 0.01: return
    c.save(); c.translate(x, y); c.scale(k, k)
    c.new_path(); c.arc(0, 0, r, 0, 2 * math.pi); fs(c, BARK, 10)
    c.new_path(); c.arc(0, 0, r * 0.88, 0, 2 * math.pi); rgb(c, LUM); c.fill()
    for i in range(1, n):
        c.new_path(); c.arc(4 * math.sin(i), 3 * math.cos(i), r * 0.88 * i / n, 0, 2 * math.pi); rgb(c, LUMD); c.set_line_width(4); c.stroke()
    c.restore()


def s6(c, t, f, g):
    kz = ease(seg(t, 0.2, 2.2))
    m = Map(lerp(41.75, 42.6, kz), lerp(-74.3, -75.0, kz), lerp(300, 520, kz))
    m.draw(c)
    m.dot(c, 'nyc', 1.0, GOLD, 16, "MANHATTAN", dx=28)
    m.dot(c, 'albany', 1.0, hx('8A93A8'), 10, "ALBANY", dx=20, size=30)
    m.dot(c, 'edm', 1.0, CORAL, 20, "WEST EDMESTON, NY", dx=30, anchor='r', size=44)
    ex, ey = m.p('edm'); spruce(c, ex + 8, ey - 30, 0.3, 's6', f, face='smile', facer=110, fy=-420)
    ty = L('s6') + (LE('s6') - L('s6')) * 0.62
    rings(c, 1500, 640, 190, pop(t, ty))
    panel(c, 1500, 910, 620, 150, "ABOUT 75 YEARS OLD", 70, pop(t, ty + 0.3), GOLD)
    txt(c, "schematic map", 150, 1050, 26, INK, HAND, a=0.6)


def s7(c, t, f, g):
    t2 = L('s7', 1); kk = ease(seg(t, t2 - 0.3, t2 + 0.5))
    yard(c, g, f, face='smile', eyes='dot', look=(-0.7, 0.3), hs=0.9, tx=1330, ts=0.92)
    yr = 2020 + int(6 * ease(seg(t, L('s7') + 1.4, t2 + 1.0)) + 0.001)
    calendar(c, 250, 300, 1.2, "YEAR", str(yr), 1.0, CORAL)
    # the gardener walks to the door and knocks
    px = lerp(1900, 760, eout(seg(t, t2 - 0.6, t2 + 1.6)))
    kn = seg(t, t2 + 1.7, t2 + 3.2); swing = math.sin(kn * math.pi * 6) * 26 if 0 < kn < 1 else 0
    person(c, px, 768, 0.8, 's7p', f, lh=(-70 + swing * 2, -150 - abs(swing)), rh=(50, -50), shirt=hx('4E9A52'), hat='cap', look=(-0.7, 0))
    if 0 < kn < 1 and int(kn * 6) % 2 == 0:
        for i, (dx, dy) in enumerate(((-70, -210), (-110, -170), (-60, -130))):
            txt(c, "KNOCK" if i == 0 else "", px + dx - 40, 768 + dy - 60, 44, INK)
    lower(c, t, L('s7') + 0.4, [("FIRST SPOTTED ", CREAM), ("SIX YEARS AGO", GOLD)], t1=t2)
    lower(c, t, t2 + 0.3, [("THIS YEAR: ", GOLD), ("A KNOCK ON THE DOOR", CREAM)])


def s7b(c, t, f, g):
    yard(c, g, f, face='grin', eyes='closed', hs=0.5, tx=1180, ts=0.95, hx_=330)
    bob = 5 * math.sin(g * 4)
    person(c, 700, 770, 1.0, 's7bp', f, lh=(-60, -60), rh=(110, -120 + bob), shirt=hx('4E9A52'), hat='cap', look=(0.7, 0))
    wateringcan(c, 860, 600 + bob, 1.3, 0.35)
    for i in range(9):
        u = (g * 1.6 + i / 9) % 1.0
        c.new_path(); c.arc(1020 + u * 90 + (i % 3) * 14, 560 + u * u * 200, 7, 0, 2 * math.pi); rgb(c, hx('5CC8F2')); c.fill()
    lower(c, t, L('s7b') + 0.5, [("WATERED AND FED ", CREAM), ("BEFORE THE CUT", GOLD)])


def pricetag(c, x, y, s, text, k, col=GOLD, rot=-0.12):
    if k <= 0.01: return
    c.save(); c.translate(x, y); c.rotate(rot + 0.06 * math.sin(k * 6)); c.scale(s * k, s * k)
    c.new_path(); c.move_to(-170, 0); c.line_to(-100, -80); c.line_to(190, -80); c.line_to(190, 80); c.line_to(-100, 80); c.close_path(); fs(c, col, 9)
    c.new_path(); c.arc(-112, 0, 16, 0, 2 * math.pi); fs(c, CREAM, 6)
    fit(c, text, 52, 38, 104, 250, INK); c.restore()


def s8(c, t, f, g):
    sky(c, hx('CDEFFF'), hx('FFF6E5')); ground(c, 980, GRASS)
    spruce(c, 640, 982, 0.9, 's8', f, face='o' if t < L('s8') + 2.6 else 'grin', eyes='big', look=(0.7, -0.2))
    a = L('s8'); q = LE('s8') - a
    tb = a + q * 0.36; tdn = a + q * 0.66
    pricetag(c, 1250, 420, 1.5, "$ ?", pop(t, a + 0.5) * (1 - seg(t, tb, tb + 0.2)))
    pricetag(c, 1250, 420, 1.5, "$ 0", pop(t, tb + 0.15), CREAM)
    panel(c, 1300, 760, 760, 170, "DONATED BY THE OWNERS", 66, pop(t, tdn), GOLD)
    c.move_to(790, 500); c.curve_to(900, 430, 980, 420, 1040, 430); rgb(c, INK); c.set_line_width(6); c.stroke()


def s9(c, t, f, g):
    t2 = L('s9', 1)
    yard(c, g, f, treek=0.0, hs=0.7)
    # stump and new planting
    c.rectangle(1150, 730, 70, 36); fs(c, BARK, 8); c.save(); c.translate(1185, 730); c.scale(1, 0.35); c.new_path(); c.arc(0, 0, 35, 0, 2 * math.pi); c.restore(); fs(c, LUM, 6)
    for i, dx in enumerate((-260, -130, 150, 290, 420)):
        kk = pop(t, L('s9') + 0.9 + i * 0.3)
        if kk > 0.01: minitree(c, 1185 + dx, 766, 0.95 * kk, SPRL if i % 2 else SPR)
    lower(c, t, L('s9') + 0.5, "NEW GREENERY GOES IN WHERE IT STOOD", t1=t2)
    kz = pop(t, t2 + (LE('s9', 1) - t2) * 0.72, 0.4)
    if t > t2 - 0.1:
        c.rectangle(0, 0, W, H); rgb(c, DARK, 0.55 * seg(t, t2 - 0.1, t2 + 0.4)); c.fill()
        spruce(c, 560, 1010, 0.82 * eout(seg(t, t2, t2 + 0.5)), 's9t', f, face='grin', eyes='dot', lights=1.0, g=g, star=1.0)
        title(c, t, t2 + 0.3, "PRICE OF THE TREE", 300, 70, CREAM, x=1300)
        pricetag(c, 1300, 600, 2.1, "$ 0", kz, GOLD)


def bubble(c, x, y, w, h, k):
    if k <= 0.01: return
    c.save(); c.translate(x, y); c.scale(k, k)
    rrect(c, -w / 2, -h / 2, w, h, 60); fs(c, WHITE, 9)
    for i, (dx, dy, r) in enumerate(((-w / 2 + 40, h / 2 + 40, 26), (-w / 2 + 0, h / 2 + 90, 16))):
        c.new_path(); c.arc(dx, dy, r, 0, 2 * math.pi); fs(c, WHITE, 7)
    c.restore()


def s5b(c, t, f, g):
    a = L('s5b'); t2 = L('s5b', 1); q = LE('s5b', 1) - t2
    yard(c, g, f, face='smile', eyes='dot', look=(-0.8, 0.2), hs=0.5, tx=1500, ts=0.8, hx_=1130)
    person(c, 360, 770, 1.0, 's5bp', f, lh=(-50, -50), rh=(30, -150), shirt=hx('4E9A52'), hat='cap', look=(0.8, -0.5), face='flat')
    kb = pop(t, a + 0.5, 0.4)
    bubble(c, 860, 330, 820, 400, kb)
    if kb > 0.9:
        # the plan inside the thought: tree, crane, trailer, road out
        minitree(c, 560, 430, 1.25, SPR, 5)
        ku = seg(t, t2, t2 + q * 0.9)
        pts = [(600, 420), (760, 300), (940, 420), (1180, 420)]
        n = int(3 * ku + 0.001); c.set_dash([14, 12])
        c.new_path(); c.move_to(*pts[0])
        for i in range(1, n + 1): c.line_to(*pts[i])
        if n < 3:
            u = 3 * ku - n; c.line_to(lerp(pts[n][0], pts[n + 1][0], u), lerp(pts[n][1], pts[n + 1][1], u))
        rgb(c, CORAL); c.set_line_width(9); c.stroke(); c.set_dash([])
        sign(c, 760, 250, "CRANE", GOLD, INK, 34, k=pop(t, t2 + q * 0.25))
        sign(c, 960, 480, "TRAILER", GOLD, INK, 34, k=pop(t, t2 + q * 0.55))
        sign(c, 1170, 370, "ROAD", GOLD, INK, 34, k=pop(t, t2 + q * 0.85))
    lower(c, t, a + 0.3, "ALREADY PLANNING THE EXIT", t1=t2)
    lower(c, t, t2 + 0.3, [("\u201CHOW I'M GOING TO GET THE TREE ", CREAM), ("OUT OF THERE\u201D", GOLD)])
    credit(c, "The head gardener, quoted by NBC New York", seg(t, t2, t2 + 0.5), y=44)


def s8b(c, t, f, g):
    a = L('s8b'); q = LE('s8b') - a; tw_ = a + q * 0.62
    kw = ease(seg(t, tw_ - 0.3, tw_ + 0.6))
    sway = 0.07 * math.sin((t - tw_) * 4.2) * kw + 0.05 * kw
    yard(c, g, f, face='o' if kw > 0.4 else 'smile', eyes='big' if kw > 0.4 else 'dot', look=(-0.7, 0.2), hs=0.62, tx=1010, ts=0.92, hx_=700, rot=sway, sun=kw < 0.5)
    if kw > 0.01:
        c.rectangle(0, 0, W, 760); rgb(c, hx('5A6B80'), 0.35 * kw); c.fill()
        for i in range(9):
            r_ = random.Random(i * 11); yy = r_.uniform(120, 700); sp = r_.uniform(900, 1500); ln = r_.uniform(160, 340)
            xx = (r_.uniform(0, W) + (t - tw_) * sp) % (W + 600) - 300
            c.move_to(xx, yy); c.curve_to(xx + ln * 0.3, yy - 14, xx + ln * 0.7, yy + 14, xx + ln, yy); rgb(c, WHITE, 0.7 * kw); c.set_line_width(7); c.set_line_cap(cairo.LINE_CAP_ROUND); c.stroke()
        for i in range(7):
            r_ = random.Random(i * 17); xx = (r_.uniform(0, W) + (t - tw_) * r_.uniform(500, 900)) % W; yy = r_.uniform(300, 740) + 30 * math.sin(t * 5 + i)
            c.save(); c.translate(xx, yy); c.rotate(t * 6 + i); c.scale(1, 0.5); c.new_path(); c.arc(0, 0, 13, 0, 2 * math.pi); c.restore(); rgb(c, SPRL); c.fill()
    title(c, t, a + 0.2, "WHY GIVE IT AWAY?", 130, 84, GOLD, t1=a + q * 0.2)
    lower(c, t, a + q * 0.2, [("SOME HAVE ", CREAM), ("OUTGROWN THEIR YARDS", GOLD)], t1=tw_)
    lower(c, t, tw_ + 0.1, [("THAT TALL, ", CREAM), ("A HAZARD IN HIGH WIND", GOLD)])


FN = dict(o1=o1, o2=o2, o3=o3, o4=o4, s1=s1, s2=s2, s3=s3, s4=s4, s5=s5, s6=s6, s7=s7, s7b=s7b, s8=s8, s9=s9, s5b=s5b, s8b=s8b)
