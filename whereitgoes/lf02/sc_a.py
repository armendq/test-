from k2 import *

# ---------- cold open ----------

def o1(c, t, f, g):
    t2 = L('o1', 1); q2 = LE('o1', 1) - t2
    mailroom(c, g, 720)
    ks = seg(t, 0.2, L('o1') + 2.2)                       # the knife keeps cutting from frame 0
    kb = 0.34 + 0.2 * seg(t, 0, t2) + 0.6 * ease(seg(t, t2 + q2 * 0.45, t2 + q2 * 0.95))   # the bar is already sliding
    z = 1.0 + 0.05 * ease(seg(t, 0, D('o1')))
    c.save(); cam(c, z, 900, 560)
    ex, ey = 860, 610
    env(c, ex, ey, 1.5, 'o1', f, face='o', eyes='big', look=(-0.7, -0.9), rot=-0.035, addr=US, slit=0.3 + 0.7 * ks, retbar=kb)
    px_ = ex - 390 + 780 * (0.3 + 0.7 * ks); knife(c, px_ + 150, ey - 255 - 96, 1.35, math.pi - 0.55)
    c.restore()
    silh(c, 1600, 760, 1.25, 0.55 * ease(seg(t, L('o1') + 0.3, L('o1') + 1.3)))
    sign(c, 1600, 330, "A STRANGER?", INK, GOLD, size=50, k=pop(t, 1.9), rot=0.03)
    sign(c, 300, 300, "LAST NAME", GOLD, INK, size=54, k=pop(t, 5.5), rot=-0.04)
    sign(c, 330, 420, "ADDRESS", GOLD, INK, size=54, k=pop(t, 7.4), rot=0.03)
    title(c, t, -1, "WHO READS SANTA'S MAIL?", y=128, size=104)
    lower(c, t, t2 + 0.3, [("OPENED. ", GOLD), ("LAST NAME AND ADDRESS BLACKED OUT.", CREAM)])


def o2(c, t, f, g):
    a = L('o2'); q = LE('o2') - a
    mailroom(c, g, 720, dim=0.35)
    k2_ = ease(seg(t, a + q * 0.5, a + q * 0.72))
    px = lerp(960, 560, k2_); ps = lerp(1.0, 0.72, k2_)
    for i, (sx, d) in enumerate(((330, 0.08), (1590, 0.2), (1300, 0.32))):
        silh(c, lerp(sx, sx + (300 if sx < 900 else 500), k2_), 820, 1.0, 0.6 * pop(t, a + q * d) * (1 - k2_))
    page(c, px, 560 + bob(g, 2, 6), ps, 'o2', f, rot=-0.04, bars={'name': 1, 'addr': 1})
    env(c, px - 250 * ps, 800, 0.5 * ps, 'o2e', f, face='o', eyes='big', look=(0.8, -0.4), addr=US, retbar=1)
    arrow(c, 800, 560, 1380, 560, seg(t, a + q * 0.62, a + q * 0.9), GOLD, 14)
    kq = pop(t, a + q * 0.82)
    if kq > 0.01:
        c.save(); c.translate(1520, 560); c.scale(kq, kq); c.new_path(); c.arc(0, 0, 130, 0, 2 * math.pi); fs(c, INK, 10); txt(c, "?", 0, 62, 180, GOLD); c.restore()
    title(c, t, a + 0.1, "WHO READS IT?", y=120, size=84, t1=a + q * 0.5)
    title(c, t, a + q * 0.56, "AND WHERE DOES THE PAPER GO?", y=120, size=84)


def o3(c, t, f, g):
    a = L('o3'); q = LE('o3') - a
    sky(c, PAPER, hx('FBE9C8'))
    stops = [(250, 640), (640, 520), (1000, 660), (1340, 520), (1680, 640)]
    u = ease(seg(t, a + q * 0.15, a + q * 0.95)) * (len(stops) - 1)
    c.new_path(); c.move_to(*stops[0])
    for i in range(1, len(stops)):
        k = clamp(u - (i - 1))
        if k <= 0: break
        c.line_to(lerp(stops[i - 1][0], stops[i][0], k), lerp(stops[i - 1][1], stops[i][1], k))
    rgb(c, CORAL); c.set_line_width(12); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_dash([6, 26]); c.stroke(); c.set_dash([])
    house(c, 250, 800, 0.62, lit=True, key='o3h', f=f)
    for i, lab in enumerate(("MAILBOX", "MAILROOM", "A STRANGER")):
        k = pop(t, a + q * (0.25 + i * 0.2))
        sign(c, stops[i + 1][0], stops[i + 1][1] + 120, lab, INK, CREAM, size=40, k=k)
        c.new_path(); c.arc(stops[i + 1][0], stops[i + 1][1], 20 * k, 0, 2 * math.pi); fs(c, GOLD, 7)
    kq = pop(t, a + q * 0.85)
    if kq > 0.01:
        c.save(); c.translate(1680, 640); c.scale(kq, kq); c.new_path(); c.arc(0, 0, 96, 0, 2 * math.pi); fs(c, INK, 10); txt(c, "?", 0, 46, 130, GOLD); c.restore()
    i0 = min(len(stops) - 2, int(u)); k = u - i0
    hx_ = lerp(stops[i0][0], stops[i0 + 1][0], k); hy_ = lerp(stops[i0][1], stops[i0 + 1][1], k) - 150 - 40 * abs(math.sin(u * math.pi))
    env(c, hx_, hy_, 0.55, 'o3', f, face='smile', eyes='big', look=(0.8, 0), rot=0.08 * math.sin(g * 5), addr=US)
    title(c, t, a + 0.1, "ONE ENVELOPE, FROM START TO END", y=150, size=80)

# ---------- part 1: the address ----------

def a1(c, t, f, g):
    a = L('a1'); q = LE('a1') - a; t2 = L('a1', 1); q2 = LE('a1', 1) - t2
    hearth(c, g, f)
    u = ease(seg(t, a + q * 0.3, a + q * 1.15))           # a wish rides up the chimney
    if u < 1:
        paperlet(c, 960 + 20 * math.sin(u * 9), lerp(790, 120, u), 0.8 - 0.3 * u, 'a1p', rot=0.5 * math.sin(u * 7))
    else:
        sparkle(c, 960, 90, 26 + 8 * math.sin(g * 6), GOLD)
    u2 = seg(t, t2 + q2 * 0.15, t2 + q2 * 0.6)            # a burned letter: ash and smoke rise
    if 0 < u2 < 1: paperlet(c, 900, 800, 0.8, 'a1b', rot=-0.3, a=1 - u2, col=lerp3(PAPERW, hx('40302A'), u2))
    if u2 > 0.2:
        for i in range(26):
            r_ = random.Random(i * 13); ph = (g * 0.33 + r_.random()) % 1.0
            yy = lerp(760, 60, ph); xx = 960 + 30 * math.sin(ph * 12 + i) * (1 if yy > 150 else 3)
            c.new_path(); c.arc(xx, yy, r_.uniform(4, 10), 0, 2 * math.pi); rgb(c, hx('D9D2CC'), 0.55 * math.sin(math.pi * ph) * clamp((u2 - 0.2) * 3)); c.fill()
    sparkle(c, 1500, 110, 30 + 6 * math.sin(g * 3), WHITE); txt(c, "N", 1500, 190, 44, CREAM, a=0.8)
    guide(c, f, g, 'o', (-0.8, -0.8), x=1700, y=930, eyes='big')
    lower(c, t, a + 0.3, [("BEFORE MAILBOXES: ", GOLD), ("UP THE CHIMNEY", CREAM)], t1=t2)
    lower(c, t, t2 + 0.2, [("SOME BURNED THEM: ", GOLD), ("SMOKE CARRIES THE WISH", CREAM)])


def a2(c, t, f, g):
    a = L('a2'); q = LE('a2') - a
    sepia(c, g, 800)
    for i in range(4): house(c, 220 + i * 470, 800, 0.8, wall=SEP1, roof=SEP3, key=('a2h', i), f=f, door=SEPD)
    u = ease(seg(t, a + q * 0.45, a + q * 0.85))
    person(c, 560, 960, 1.0, 'a2p', f, lh=(-50, -50), rh=(96, -96), shirt=SEP3, look=(0.8, 0))
    person(c, 760, 960, 0.62, 'a2c', f, lh=(-40, -60), rh=(80, -130 - 20 * math.sin(g * 6)), shirt=hx('B8875A'), face='grin', look=(0.8, -0.3))
    person(c, 1240, 960, 1.05, 'a2m', f, lh=(-110, -90), rh=(50, -40), shirt=hx('5C6B8A'), hat='flat', hatcol=hx('3F4A66'), look=(-0.8, 0))
    rrect(c, 1250, 640, 150, 150, 20); fs(c, SEPD, 8); c.new_path(); c.move_to(1250, 660); c.line_to(1400, 660); rgb(c, SEP1); c.set_line_width(6); c.stroke()
    for i in range(3):
        k = clamp(u * 3 - i)
        if k <= 0: continue
        xx = lerp(820, 1320, ease(k)); yy = lerp(700, 650, ease(k)) - 120 * math.sin(math.pi * k)
        if k < 1: paperlet(c, xx, yy, 0.45, ('a2l', i), rot=k * 3)
    yeartag(c, "1890s", pop(t, a + 0.2), x=1640, y=140)
    guide(c, f, g, 'smile', (-0.8, 0), x=1720, y=920)
    lower(c, t, a + 0.3, [("LATE 1800s: ", GOLD), ("HANDED TO THE MAIL CARRIER", CREAM)])


def a3(c, t, f, g):
    a = L('a3'); q = LE('a3') - a
    kitchen(c, g, 760)
    wr = seg(t, a + q * 0.25, a + q * 0.7)
    person(c, 640, 960, 0.9, 'a3k', f, lh=(-40, -40), rh=(120 + 40 * math.sin(g * 9) * (1 if 0 < wr < 1 else 0), -70), shirt=TEAL, face='grin', look=(0.6, 0.6))
    person(c, 400, 990, 1.25, 'a3p', f, lh=(-60, -40), rh=(150, -150), shirt=CORAL, look=(0.7, 0.6))
    c.rectangle(0, 760, W, H - 760); c.set_source(grad(0, 760, 0, H, [(0, KTABLE), (1, KTABLED)])); c.fill(); c.move_to(0, 760); c.line_to(W, 760); rgb(c, INK); c.set_line_width(8); c.stroke()
    ke = pop(t, a + q * 0.72, 0.4)
    page(c, lerp(900, 1080, ke), 820, 0.62 * (1 - 0.4 * ke), 'a3pg', f, rot=-0.1, lines=int(1 + 6 * wr))
    env(c, 1250, 800 - 60 * ke + bob(g, 2.4, 6), 0.95 * ke, 'a3e', f, face='grin' if ke > 0.9 else 'smile', eyes='big', look=(-0.6, 0.2), rot=0.04, addr=None)
    for i, col in enumerate((CORAL, BLUE, GREEN)):
        c.save(); c.translate(700 + i * 46, 900 + i * 8); c.rotate(0.5 + i * 0.3); rrect(c, -60, -9, 120, 18, 8); fs(c, col, 5); c.restore()
    title(c, t, a + q * 0.03, "OUR ENVELOPE", y=130, size=84, t1=a + q * 0.45)
    lower(c, t, a + q * 0.4, [("A KITCHEN TABLE, UNITED STATES. ", CREAM), ("A PARENT HELPS.", GOLD)])


def a4(c, t, f, g):
    a = L('a4'); t2 = L('a4', 1); q2 = LE('a4', 1) - t2; t3 = L('a4', 2); q3 = LE('a4', 2) - t3
    kitchen(c, g, 760, win=False); shade(c, 0.3)
    k2_ = ease(seg(t, t2 - 0.2, t2 + 0.4)) * (1 - ease(seg(t, t3 - 0.3, t3 + 0.3)))
    ex = lerp(960, 640, k2_)
    env(c, ex, 600 + bob(g, 2, 6), lerp(1.75, 1.2, k2_), 'a4', f, face='smile' if t < t3 else 'grin', eyes='big', look=(0.4 * k2_, -0.5), addr=US, addrk=seg(t, t3 + q3 * 0.12, t3 + q3 * 0.98), rot=-0.02)
    title(c, t, a + 0.15, "USPS OPERATION SANTA", y=120, size=88, t1=t3 - 0.1)
    if k2_ > 0.01:
        c.save(); c.translate(0, (1 - k2_) * 60)
        silh(c, 1220, 820, 0.9, 0.75 * k2_, q=False, col=TEALD)
        page(c, 1420, 600, 0.5, 'a4p', f, rot=0.06, bars={'name': 1, 'addr': 1}, a=k2_)
        arrow(c, 1300, 640, 1340, 620, 0, GOLD)
        parcel(c, 1660, 700, 0.62 * pop(t, t2 + q2 * 0.62), 'a4b', f)
        c.restore()
        lower(c, t, t2 + 0.2, [("ADOPT A LETTER: ", GOLD), ("PICK ONE, SEND THE GIFTS", CREAM)], t1=t3 - 0.1)
    lower(c, t, t3 + 0.2, [("SANTA'S ADDRESS: ", CREAM), ("123 ELF ROAD, NORTH POLE 88888", GOLD)])


def a5(c, t, f, g):
    a = L('a5'); q = LE('a5') - a; t2 = L('a5', 1); q2 = LE('a5', 1) - t2
    kitchen(c, g, 760, win=False); shade(c, 0.3)
    k2_ = ease(seg(t, t2 - 0.1, t2 + 0.6))
    ex = lerp(960, 600, k2_); ey = 600; s = lerp(1.7, 1.25, k2_)
    ks = seg(t, a + q * 0.18, a + q * 0.3)                # the stamp flies in
    env(c, ex, ey, s, 'a5', f, face='smile', eyes='big', look=(lerp(0.8, -0.8, seg(t, a + q * 0.4, a + q * 0.5)), -0.8), addr=US, stamp=ks >= 1)
    if 0 < ks < 1: stamp_generic(c, lerp(1700, ex + (260 - 58) * s, eout(ks)), lerp(200, ey + (-170 + 62) * s, eout(ks)), 1.5 * (2 - ks))
    kr = pop(t, a + q * 0.45)
    if kr > 0.01 and k2_ < 0.5:
        rrect(c, ex - 260 * s + 4, ey - 170 * s + 6, 200 * s, 96 * s, 14); rgb(c, GOLD); c.set_line_width(10 * kr); c.stroke()
        sign(c, 560, ey - 400, "RETURN ADDRESS", GOLD, INK, size=50, k=kr, rot=-0.03)
        sign(c, 1290, ey - 400, "+ APARTMENT NUMBER", INK, CREAM, size=44, k=pop(t, a + q * 0.78), rot=0.02)
    sign(c, 1300, ey - 400, "FIRST-CLASS STAMP", GOLD, INK, size=54, k=pop(t, a + q * 0.2) * (1 - seg(t, a + q * 0.42, a + q * 0.5)), rot=0.03)
    if k2_ > 0.01:
        page(c, lerp(700, 1340, k2_), 580, 0.95, 'a5p', f, rot=0.04, a=k2_)
        kk = pop(t, t2 + q2 * 0.45)
        rrect(c, 1340 - 180, 580 + 152, 300, 76, 12); rgb(c, GOLD); c.set_line_width(10 * kk); c.stroke()
        sign(c, 1340, 230, "ON THE LETTER TOO", GOLD, INK, size=50, k=kk)
    lower(c, t, a + 0.3, [("STAMP + CLEAR RETURN ADDRESS", CREAM)], t1=t2)
    lower(c, t, t2 + 0.2, [("RETURN ADDRESS: ", GOLD), ("ALSO ON THE LETTER INSIDE", CREAM)])


def a6(c, t, f, g):
    a = L('a6'); q = LE('a6') - a
    kitchen(c, g, 760, win=False); shade(c, 0.3)
    c.save(); cam(c, 1.0 + 0.5 * ease(seg(t, a + 0.2, a + q * 0.25)), 960, lerp(540, 760, ease(seg(t, a + 0.2, a + q * 0.25))))
    kb = seg(t, a + q * 0.42, a + q * 0.55) * (1 - seg(t, a + q * 0.62, a + q * 0.7))
    page(c, 960, 560, 1.0, 'a6p', f, bars={'name': kb})
    c.restore()
    sign(c, 610, 452, "FIRST NAME", INK, CREAM, size=46, k=pop(t, a + q * 0.08)); sign(c, 1170, 452, "LAST NAME", GOLD, INK, size=52, k=pop(t, a + q * 0.14))
    panel(c, 1500, 640, 520, 190, "NEVER ONLINE", 64, pop(t, a + q * 0.4), GOLD, sub="the last name is hidden on the website")
    panel(c, 420, 640, 520, 190, "BUT REQUIRED", 64, pop(t, a + q * 0.72), CORAL, sub="no full name, no place in the program")
    guide(c, f, g, 'o', (-0.8, -0.3), x=1700, y=900, eyes='big')


def a7(c, t, f, g):
    a = L('a7'); q = LE('a7') - a; t2 = L('a7', 1); q2 = LE('a7', 1) - t2
    kitchen(c, g, 760, win=False); shade(c, 0.3)
    env(c, 520, 560, 1.15, 'a7x', f, face=None, addr=["SANTA", "NORTH POLE"], ret=False, col=hx('EFE6D2'), rot=-0.03)
    rubber(c, 520, 560, "CAN'T BE ADOPTED", seg(t, a + q * 0.62, a + q * 0.8), size=62)
    k2_ = pop(t, t2 + q2 * 0.25, 0.4)
    arrow(c, 860, 560, 1040, 560, seg(t, t2 + 0.1, t2 + q2 * 0.4), GOLD, 14)
    env(c, 1400, 560 + bob(g, 2, 6), 1.15 * k2_, 'a7', f, face='grin', eyes='big', look=(-0.6, 0), addr=US, rot=0.03)
    tick(c, 1650, 320, 1.6, seg(t, t2 + q2 * 0.6, t2 + q2 * 0.8))
    sign(c, 1400, 250, "SEND A NEW ONE: FULL ADDRESS", GOLD, INK, size=46, k=pop(t, t2 + q2 * 0.3))
    lower(c, t, a + 0.3, [('"SANTA, NORTH POLE" ', GOLD), ("ALONE IS NOT ENOUGH", CREAM)])


def a8(c, t, f, g):
    a = L('a8'); q = LE('a8') - a
    sky(c, SKY, SKY2); snowf(c, g, 50, 3); ground(c, 840, SNOW)
    mailbox(c, 1340, 900, 1.5)
    u = ease(seg(t, a + q * 0.3, a + q * 0.95))
    env(c, lerp(700, 1340, u), lerp(700, 560, u) - 160 * math.sin(math.pi * u), 0.7 * (1 - 0.6 * seg(u, 0.8, 1)), 'a8', f, face='grin', eyes='big', look=(0.8, 0), rot=0.6 * u, addr=US)
    calendar(c, 430, 480, 1.7, "DECEMBER", "5", pop(t, a + 0.1), CORAL, "2026")
    title(c, t, a + 0.1, "2026 DEADLINE: POSTMARKED BY DEC. 5", y=120, size=74)


def a9(c, t, f, g):
    a = L('a9'); q = LE('a9') - a; t2 = L('a9', 1); q2 = LE('a9', 1) - t2
    kitchen(c, g, 760)
    kd = seg(t, t2 + q2 * 0.02, t2 + q2 * 0.5)
    ksc = seg(t, t2 + q2 * 0.6, t2 + q2 * 0.95)
    ex, ey = 900, 640
    env(c, ex, ey, 1.5, 'a9', f, face='smile' if kd < 0.2 else ('flat' if ksc < 0.9 else 'o'), eyes='big', look=(0, -0.8 if kd < 1 else 0.4), addr=US, deco=kd, rot=-0.02)
    for i in range(14):                                   # falling glitter and beads
        r_ = random.Random(i * 5); u = (seg(t, t2, t2 + q2 * 0.5) * 1.6 - r_.random() * 0.6)
        if 0 < u < 1: c.new_path(); c.arc(ex + r_.uniform(-360, 360), lerp(-40, ey - 100, u), 9, 0, 2 * math.pi); fs(c, (GOLD, PINK, TEAL, CORAL)[i % 4], 3)
    sign(c, 960, 170, "KEEP IT FLAT", GOLD, INK, size=92, k=pop(t, a + q * 0.62) * (1 - seg(t, t2 + q2 * 0.55, t2 + q2 * 0.62)))
    if ksc > 0:
        yy = lerp(ey - 300, ey + 300, ease(ksc))
        c.rectangle(ex - 440, yy - 8, 880, 16); rgb(c, hx('7CF2C0'), 0.85); c.fill(); glow(c, ex, yy, 420, hx('7CF2C0'), 0.3)
    panel(c, 1520, 330, 560, 200, "CAN'T UPLOAD", 74, pop(t, t2 + q2 * 0.86), CORAL, sub="glued-on objects can prevent the upload")
    lower(c, t, t2 + 0.2, [("GLITTER, MACARONI, BEADS ", GOLD), ("CAN STOP THE UPLOAD", CREAM)])


FN = {k: v for k, v in list(globals().items()) if callable(v) and k in ('o1', 'o2', 'o3', 'a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8', 'a9')}
