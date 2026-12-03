from k2 import *
from sc_m import gridpos

# ---------- part 3: the stranger ----------
EVE = hx('234A5C'); EVE2 = hx('3D7284')


def room(c, g, ty=760):
    sky(c, EVE, EVE2); glow(c, 960, 500, 800, LAMP, 0.25)
    rrect(c, 200, 140, 300, 220, 12); fs(c, NIGHT, 9); stars(c, g, 0)
    c.rectangle(0, ty, W, H - ty); c.set_source(grad(0, ty, 0, H, [(0, hx('8A5A3C')), (1, hx('6B4229'))])); c.fill(); c.move_to(0, ty); c.line_to(W, ty); rgb(c, INK); c.set_line_width(8); c.stroke()


def s1(c, t, f, g):
    a = L('s1'); q = LE('s1') - a
    room(c, g)
    person(c, 520, 1010, 1.2, 's1p', f, lh=(-50, -40), rh=(130, -80), shirt=TEAL, look=(0.9, -0.1), face='smile' if t < a + q * 0.6 else 'o')
    c.rectangle(0, 760, W, H - 760); c.set_source(grad(0, 760, 0, H, [(0, hx('8A5A3C')), (1, hx('6B4229'))])); c.fill(); c.move_to(0, 760); c.line_to(W, 760); rgb(c, INK); c.set_line_width(8); c.stroke()
    x0, y0, w, h = laptop(c, 1180, 500, 1.35)
    k = pop(t, a + q * 0.2, 0.4)
    c.save(); c.rectangle(x0, y0, w, h); c.clip(); rgb(c, WEBBAR); c.rectangle(x0, y0, w, 50); c.fill()
    page(c, x0 + w * 0.36, y0 + h * 0.6 + (1 - k) * 400, 0.72, 's1pg', f, bars={'name': 1, 'addr': 1, 'school': 1})
    env(c, x0 + w * 0.78, y0 + h * 0.55, 0.5 * k, 's1e', f, face='grin', eyes='big', look=(-0.8, 0), addr=US, retbar=1)
    c.restore()
    title(c, t, a + q * 0.5, "THE NEXT READER: A STRANGER", y=110, size=80, x=1100)


def s2(c, t, f, g):
    a = L('s2'); q = LE('s2') - a
    room(c, g)
    calendar(c, 560, 470, 1.8, "NOVEMBER", "2", pop(t, a + q * 0.42), TEAL, "2026")
    calendar(c, 1360, 470, 1.8, "NOVEMBER", "16", pop(t, a + q * 0.78), CORAL, "2026")
    sign(c, 560, 800, "REGISTER + ID CHECK", INK, CREAM, size=52, k=pop(t, a + q * 0.48))
    sign(c, 1360, 800, "START CHOOSING LETTERS", GOLD, INK, size=52, k=pop(t, a + q * 0.84))
    arrow(c, 800, 470, 1110, 470, seg(t, a + q * 0.6, a + q * 0.78), GOLD, 14)
    guide(c, f, g, 'smile', (-0.5, -0.6), x=960, y=940, s=0.5, eyes='big')
    title(c, t, a + 0.1, "2026: THE ADOPTERS' DATES", y=120, size=76)


def idcard(c, x, y, s, k=1.0):
    c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -210, -130, 420, 260, 22); fs(c, hx('E8F0FF'), 9)
    rrect(c, -180, -96, 130, 160, 10); rgb(c, hx('B9C6DF')); c.fill(); c.new_path(); c.arc(-115, -40, 36, 0, 2 * math.pi); rgb(c, hx('8794B0')); c.fill(); rrect(c, -165, 6, 100, 58, 26); rgb(c, hx('8794B0')); c.fill()
    for i in range(4): rrect(c, -20, -90 + i * 44, (200, 150, 180, 110)[i], 22, 8); rgb(c, hx('8794B0')); c.fill()
    rrect(c, -210, 86, 420, 44, 0); rgb(c, WEBBAR); c.fill(); fit(c, "PHOTO ID", 0, 120, 30, 300, CREAM); c.restore()


def s3(c, t, f, g):
    a = L('s3'); q = LE('s3') - a
    room(c, g)
    u = ease(seg(t, a + q * 0.08, a + q * 0.3)); ksc = seg(t, a + q * 0.28, a + q * 0.42)
    idcard(c, lerp(-300, 760, u), 520, 1.4)
    if 0 < ksc < 1:
        xx = lerp(470, 1050, ksc); c.rectangle(xx - 8, 320, 16, 400); rgb(c, hx('7CF2C0'), 0.9); c.fill(); glow(c, xx, 520, 240, hx('7CF2C0'), 0.3)
    panel(c, 1440, 380, 560, 190, "VERIFIED", 86, pop(t, a + q * 0.42), hx('7CF2C0'), sub="every adopter, before any letter")
    ky = pop(t, a + q * 0.62)
    if ky > 0.01:
        c.save(); c.translate(1440, 720); c.scale(ky, ky); c.rotate(-g * 1.5)
        c.new_path(); c.arc(0, 0, 90, 0.4, 2 * math.pi - 0.5); rgb(c, GOLD); c.set_line_width(20); c.set_line_cap(cairo.LINE_CAP_ROUND); c.stroke()
        c.new_path(); c.move_to(90, -60); c.line_to(124, 2); c.line_to(56, 6); c.close_path(); rgb(c, GOLD); c.fill(); c.restore()
        sign(c, 1440, 900, "AGAIN, EVERY YEAR", GOLD, INK, size=54, k=ky)
    guide(c, f, g, 'smile', (0.3, -0.7), x=300, y=900, s=0.5, eyes='big')


def s4(c, t, f, g):
    a = L('s4'); q = LE('s4') - a
    room(c, g)
    n = int(numup(t, a + q * 0.1, q * 0.75, 20))
    for i in range(n):
        thumb(c, 360 + (i % 10) * 130, 430 + (i // 10) * 280, 0.95, ('s4', i), f)
    kb = seg(t, a + q * 0.85, a + q * 1.25)
    if 0 < kb < 1: thumb(c, lerp(1700, 1560, min(1, kb * 2)) + max(0, kb - 0.5) * 600, 700 - 200 * math.sin(math.pi * kb), 0.95, 's4x', f, a=1 - seg(kb, 0.6, 1))
    panel(c, 960, 150, 900, 170, f"{n} OF 20", 100, 1.0, GOLD)
    lower(c, t, a + q * 0.5, [("ONE PERSON: ", CREAM), ("NO MORE THAN 20 LETTERS", GOLD)])


def s5(c, t, f, g):
    a = L('s5'); q = LE('s5') - a; t2 = L('s5', 1); q2 = LE('s5', 1) - t2
    room(c, g)
    kt = ease(seg(t, a + q * 0.1, a + q * 0.3)); k2_ = ease(seg(t, t2 - 0.2, t2 + 0.5))
    cx = lerp(960, 960, k2_); cy = lerp(560, 470, k2_)
    for i in range(3):
        thumb(c, cx + (i - 1) * lerp(330, 170, kt), cy + (10 if i == 1 else 0), 1.5, ('s5', i), f, col=(PAPERW, hx('FFF3F3'), hx('F1FBF2'))[i])
    if kt > 0.6:
        rrect(c, cx - 300, cy + 30, 600, 34, 10); fs(c, CORAL, 6); c.new_path(); c.arc(cx, cy + 47, 30, 0, 2 * math.pi); fs(c, CORAL, 6)
        sign(c, cx, cy - 250, "ONE HOUSEHOLD = ONE FAMILY POST", GOLD, INK, size=48, k=pop(t, a + q * 0.3))
    kq = pop(t, a + q * 0.5) * (1 - k2_)
    panel(c, 960, 900, 1500, 170, '"WE DON\'T WANT ANYONE TO THINK SANTA FORGOT ABOUT THEM"', 50, kq, CREAM, sub="USPS Operation Santa, frequently asked questions")
    if k2_ > 0.01:
        for i, (px, col) in enumerate(((330, CORAL), (560, TEAL), (1360, GOLD), (1590, GREEN))):
            kk = pop(t, t2 + q2 * (0.1 + i * 0.14))
            if kk > 0.01: person(c, px, 1020 + (1 - kk) * 300, 0.95, ('s5t', i), f, lh=(-50, -70), rh=(60 if px < 900 else 40, -150 - 12 * math.sin(g * 5 + i)), shirt=col, look=(0.8 if px < 900 else -0.8, -0.4), face='grin')
        lower(c, t, t2 + 0.3, [("COMPANIES AND GROUPS: ", CREAM), ("ADOPT A FAMILY AS A TEAM", GOLD)])


def s6(c, t, f, g):
    a = L('s6'); q = LE('s6') - a
    sky(c, hx('2B3150'), hx('454C74'))
    browser(c, 110, 90, 1200, 900)
    slot = (500, 560)
    for n, (dx, dy) in enumerate(((-250, -150), (0, -150), (250, -150), (-250, 210), (250, 210))): thumb(c, slot[0] + 100 + dx, slot[1] + dy, 1.15, ('s6', n), f, idn="ID ####")
    u = ease(seg(t, a + q * 0.42, a + q * 0.8))
    x1, y1 = 1560, 520
    xx = lerp(x1, slot[0] + 100, u); yy = lerp(y1, slot[1] + 210, u) - 160 * math.sin(math.pi * u)
    rrect(c, slot[0] + 100 - 90, slot[1] + 210 - 118, 180, 276, 10); rgb(c, INK, 0.5); c.set_line_width(6); c.set_dash([14, 12]); c.stroke(); c.set_dash([])
    person(c, 1620, 1010, 1.1, 's6p', f, lh=(-60 - 60 * u, -50 - 60 * u), rh=(60 + 60 * u, -50 - 60 * u), shirt=TEAL, look=(-0.8 + 1.6 * u, 0), face='flat')
    thumb(c, xx, yy, 1.15, 'ours', f, idn="LETTER ID ####", hl=0.5 * u)
    facef(c, xx + 50, yy - 70, 34, 'o' if u < 0.9 else 'smile', (-0.6, 0.5), 'big')
    sign(c, 1560, 250, "CHANGED THEIR MIND", INK, CREAM, size=46, k=pop(t, a + q * 0.2))
    lower(c, t, a + q * 0.55, [("CANCELLED? ", CREAM), ("BACK ON THE SITE FOR SOMEONE ELSE", GOLD)])


def timeline(c, t, marks, y=930):
    """sepia timeline bar; marks: (x, label, k)"""
    c.rectangle(120, y - 6, 1680, 12); rgb(c, SEPD); c.fill()
    for x, lab, k in marks:
        if k <= 0.01: continue
        c.new_path(); c.arc(x, y, 20 * k, 0, 2 * math.pi); fs(c, GOLD, 7, ink=SEPD); sign(c, x, y + 70, lab, SEPD, SEP1, size=44, k=k)


def s7(c, t, f, g):
    a = L('s7'); q = LE('s7') - a; t2 = L('s7', 1); q2 = LE('s7', 1) - t2
    sepia(c, g, 800)
    office(c, 520, 800, 1.0, "POST OFFICE", SEP1, SEP3, 's7o', f); office(c, 1420, 800, 1.0, "CHARITIES", hx('EAD4AE'), SEPD, 's7c', f)
    u = seg(t, t2 + q2 * 0.55, t2 + q2 * 1.2)
    for i in range(5):
        k = clamp(u * 3 - i * 0.45)
        if 0 < k < 1: paperlet(c, lerp(640, 1300, k), 640 - 200 * math.sin(math.pi * k), 0.5, ('s7l', i), rot=k * 4)
    sign(c, 960, 330, "DEC. 13, 1907: MAY BE GIVEN TO CHARITIES", SEPD, SEP1, size=46, k=pop(t, t2 + q2 * 0.25))
    timeline(c, t, ((300, "1907", pop(t, t2 + 0.1)), (1620, "TODAY", pop(t, a + 0.3))))
    title(c, t, a + 0.1, "MORE THAN A CENTURY TO GET HERE", y=120, size=74, t1=t2 - 0.1)
    guide(c, f, g, 'smile', (-0.4, -0.5), x=960, y=640, s=0.36)


def s8(c, t, f, g):
    a = L('s8'); q = LE('s8') - a; t2 = L('s8', 1); q2 = LE('s8', 1) - t2
    sepia(c, g, 820)
    c.rectangle(200, 760, 1000, 60); fs(c, SEPD, 8)
    pile(c, 400, 750, 6, 's8a', cols=6, dx=34, s=0.2)
    pile(c, 900, 750, 78, 's8b', cols=13, dx=34, dy=22, s=0.2, shown=seg(t, a + q * 0.35, a + q * 0.95))
    sign(c, 400, 880, "BEFORE", SEPD, SEP1, size=40); sign(c, 900, 880, "NEW YORK POST OFFICE, AFTER", SEPD, SEP1, size=40, k=pop(t, a + q * 0.4))
    panel(c, 1540, 300, 520, 230, "13x", 150, pop(t, a + q * 0.7), GOLD, sub="more than thirteen-fold")
    k2_ = pop(t, t2 + q2 * 0.1)
    if k2_ > 0.01:
        person(c, 1540, 1000, 0.95 * k2_, 's8p', f, lh=(-90, -160 + 10 * math.sin(g * 8)), rh=(90, -160 - 10 * math.sin(g * 8)), shirt=hx('8A6A44'), face='o', eyes='big', look=(-0.8, 0))
        sign(c, 1540, 560, "NO TIME TO CHECK THEM", SEPD, SEP1, size=40, k=k2_)
    rubber(c, 820, 440, "1908: NOT RENEWED", seg(t, t2 + q2 * 0.62, t2 + q2 * 0.8), col=hx('9A2A20'), size=80)
    guide(c, f, g, 'o', (-0.7, -0.2), x=1760, y=930, s=0.36, eyes='big')


def s9(c, t, f, g):
    a = L('s9'); q = LE('s9') - a; t2 = L('s9', 1); q2 = LE('s9', 1) - t2; t3 = L('s9', 2); q3 = LE('s9', 2) - t3
    sepia(c, g, 800)
    k1 = pop(t, a + q * 0.3); k2_ = pop(t, t2 + q2 * 0.22); k3 = pop(t, t3 + q3 * 0.2)
    panel(c, 380, 380, 560, 230, "1911", 130, k1, GOLD, sub="permission returns")
    panel(c, 960, 380, 560, 230, "1912", 130, k2_, GOLD, sub="order no. 6690: to responsible institutions, for charity")
    panel(c, 1540, 380, 560, 230, "1940s", 120, k3, GOLD, sub="opened to the public")
    for i in range(6):
        kk = pop(t, t3 + q3 * (0.3 + i * 0.1))
        if kk > 0.01: person(c, 1240 + i * 110, 800, 0.55 * kk, ('s9p', i), f, lh=(-50, -60), rh=(50, -130 - 14 * math.sin(g * 5 + i)), shirt=(hx('8A6A44'), hx('5C6B8A'), hx('9A5A48'))[i % 3], face='grin')
    timeline(c, t, ((300, "1907", 1), (560, "1911", k1), (700, "1912", k2_), (1060, "1940s", k3), (1620, "TODAY", 1)))
    env(c, 700, 640 + bob(g, 2, 6), 0.46, 's9e', f, face='smile', eyes='big', look=(0.5, -0.8), addr=US)
    credit(c, "The Postal Service dates its program to 1912", seg(t, t2 + q2 * 0.05, t2 + q2 * 0.15), y=70)


def s10(c, t, f, g):
    a = L('s10'); q = LE('s10') - a; t2 = L('s10', 1); q2 = LE('s10', 1) - t2
    room(c, g)
    kb = seg(t, a + q * 0.2, a + q * 0.42); kn = pop(t, a + q * 0.48)
    page(c, 640, 520, 1.0, 's10p', f, rot=-0.03, bars={'name': kb, 'addr': kb})
    sign(c, 640, 200, "LETTER No. ####", GOLD, INK, size=54, k=kn, rot=0.02)
    person(c, 1400, 1010, 1.15, 's10a', f, lh=(-60, -60), rh=(60, -60), shirt=TEAL, look=(-0.9, -0.2), face='smile')
    hxp, hyp = 1400, 1010 - 190 * 1.15 - 205 * 1.15
    kv = pop(t, a + q * 0.72)
    if kv > 0.01: rrect(c, hxp - 70 * kv, hyp - 24, 140 * kv, 34, 8); rgb(c, hx('111111')); c.fill()
    yeartag(c, "2009", pop(t, a + 0.1), x=1640, y=140, col=INK, tcol=GOLD)
    lower(c, t, a + q * 0.55, [("THE ADOPTER NEVER SEES ", CREAM), ("WHERE THE CHILD LIVES", GOLD)], t1=t2)
    panel(c, 1400, 420, 620, 180, "ONLINE ONLY", 84, pop(t, t2 + q2 * 0.3), GOLD, sub="today")
    guide(c, f, g, 'smile', (0, -0.8), x=240, y=920, s=0.42, eyes='big')


def s11(c, t, f, g):
    a = L('s11'); q = LE('s11') - a
    room(c, g)
    kin = ease(seg(t, a + q * 0.1, a + q * 0.55))
    for i in range(22):
        row = i // 11; xx = lerp(-1500, 150, kin) + (i % 11) * 118 + row * 50; yy = 360 + row * 250
        if i == 14:
            thumb(c, xx, yy, 0.85, 'ours', f, hl=0.6); facef(c, xx + 36, yy - 50, 28, 'smile', (0.9, 0.3), 'big')
        else: thumb(c, xx, yy, 0.85, ('s11', i), f)
    for i in range(3):
        kk = pop(t, a + q * (0.5 + i * 0.1))
        if kk > 0.01: person(c, 1560 + i * 110, 1000, 0.9 * kk, ('s11p', i), f, lh=(-60, -60), rh=(50, -60), shirt=(TEAL, CORAL, GOLD)[i], look=(-0.9, -0.2))
    panel(c, 760, 900, 1100, 170, "MORE LETTERS THAN ADOPTERS", 62, pop(t, a + q * 0.72), GOLD, sub="often, says the Postal Service")


FN = {k: v for k, v in list(globals().items()) if callable(v) and k in ('s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9', 's10', 's11')}
