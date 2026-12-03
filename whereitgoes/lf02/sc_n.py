from k2 import *
from sc_s import room

# ---------- part 5: other North Poles ----------
LABELS = [US, ["NORTH POLE POSTMARK", "POSTMASTER", "ANCHORAGE, ALASKA"], ["SANTA CLAUS", "INDIANA"], ["SANTA CLAUS", "NORTH POLE", "H0H 0H0", "CANADA"], ["SANTA CLAUS", "MAIN POST OFFICE", "96930 ARCTIC CIRCLE", "FINLAND"]]
TINT = [None, hx('FFE9C9'), hx('FDE2D8'), hx('FFE1E1'), hx('DDEEFF')]


def n1(c, t, f, g):
    a = L('n1'); q = LE('n1') - a; t2 = L('n1', 1); q2 = LE('n1', 1) - t2
    sky(c, hx('1D2A52'), hx('3B5B9A')); stars(c, g, 60, 2, 1000)
    u = seg(t, t2 + q2 * 0.1, t2 + q2 * 1.05) * 4; idx = min(4, int(u)); fr = u - idx
    flip = abs(math.cos(min(1.0, fr * 2.2) * math.pi)) if 0 < u < 4 else 1.0
    lab = LABELS[idx if fr * 2.2 > 0.5 or idx == 0 else idx] if u > 0 else US
    if 0 < u < 4 and fr * 2.2 < 0.5: lab = LABELS[idx]
    if 0 < u < 4 and fr * 2.2 >= 0.5: lab = LABELS[min(4, idx + 1)]
    ti = LABELS.index(lab)
    c.save(); c.translate(960, 560 + bob(g, 2, 8)); c.scale(1, max(0.06, flip)); c.translate(-960, -560)
    env(c, 960, 560, 1.7, 'n1', f, face='o' if 0 < u < 4 else 'smile', eyes='big', look=(0, -0.9), addr=lab, col=TINT[ti], rot=-0.02)
    c.restore()
    for i, nm in enumerate(("U.S.", "ALASKA", "INDIANA", "CANADA", "FINLAND")):
        on = (ti == i); sign(c, 330 + i * 315, 960, nm, GOLD if on else INK, INK if on else CREAM, size=46 if on else 38, k=pop(t, a + q * 0.55 + i * 0.08))
    title(c, t, a + 0.15, "THE ADDRESS DECIDES WHO OPENS IT", y=186, size=76)


def n2(c, t, f, g):
    a = L('n2'); q = LE('n2') - a; t2 = L('n2', 1); q2 = LE('n2', 1) - t2; t3 = L('n2', 2); q3 = LE('n2', 2) - t3
    kitchen(c, g, 760, night=True); shade(c, 0.12)
    wr = seg(t, t2 + q2 * 0.05, t2 + q2 * 0.45)
    person(c, 430, 990, 1.25, 'n2p', f, lh=(-60, -40), rh=(170 + 30 * math.sin(g * 9) * (1 if 0 < wr < 1 else 0), -110), shirt=CORAL, look=(0.7, 0.6), face='smile')
    c.rectangle(0, 760, W, H - 760); c.set_source(grad(0, 760, 0, H, [(0, KTABLE), (1, KTABLED)])); c.fill(); c.move_to(0, 760); c.line_to(W, 760); rgb(c, INK); c.set_line_width(8); c.stroke()
    u3 = ease(seg(t, t3 + q3 * 0.1, t3 + q3 * 0.5))
    kse = pop(t, t2 + q2 * 0.5, 0.4)
    # the big outer envelope, then the reply slides in
    kbig = pop(t, t3 - 0.1, 0.4)
    env(c, 1340, 640, 1.2 * kbig, 'n2big', f, face=None, addr=LABELS[1], ret=True, col=hx('FFE9C9'))
    c.save()
    if u3 >= 0.6: c.rectangle(0, 0, W, 640 - 204 + 4); c.clip()
    page(c, 760, 820, 0.5 * (1 - kse), 'n2r', f, rot=-0.1, lines=int(1 + 6 * wr), title=None) if kse < 0.98 else None
    sx = lerp(820, 1340, u3); sy = lerp(800, 560, u3) - 260 * math.sin(math.pi * u3) + 170 * seg(u3, 0.6, 1.0)
    env(c, sx, sy, 0.78 * kse, 'n2s', f, face='smile', eyes='big', look=(0.6, 0.2), addr=["TO THE CHILD"], ret=False, col=PAPERW, rot=-0.04)
    if kse > 0.5 and u3 < 0.5:
        fit(c, "SANTA", sx - 148, sy - 104, 22, 100, REDS); fit(c, "NORTH POLE", sx - 148, sy - 80, 20, 110, REDS)
    c.restore()
    lower(c, t, a + 0.3, [("NORTH POLE POSTMARK PROGRAM: ", CREAM), ("THE READER IS THE PARENT", GOLD)], t1=t2)
    lower(c, t, t2 + 0.3, [("REPLY ADDRESSED TO THE CHILD. ", CREAM), ("RETURN ADDRESS: SANTA, NORTH POLE", GOLD)], t1=t3)
    lower(c, t, t3 + 0.3, [("INSIDE A BIGGER ENVELOPE ", CREAM), ("TO ANCHORAGE, ALASKA", GOLD)])


def n3(c, t, f, g):
    a = L('n3'); q = LE('n3') - a; t2 = L('n3', 1); q2 = LE('n3', 1) - t2
    north(c, g, 800)
    kst = seg(t, a + q * 0.1, a + q * 0.17)
    env(c, 700, 600, 1.35, 'n3', f, face='grin' if kst >= 1 else 'smile', eyes='big', look=(0.7, -0.7), addr=["TO THE CHILD"], ret=False, col=PAPERW, mark=("NORTH POLE", "ALASKA"), markk=1.0 if kst >= 1 else 0, rot=-0.03)
    if 0 < kst < 1:
        c.save(); c.translate(900, lerp(100, 500, ein(kst))); rrect(c, -70, -200, 140, 160, 20); fs(c, WOODD, 8); c.rectangle(-100, -40, 200, 50); fs(c, IRON, 8); c.restore()
    n = numup(t, a + q * 0.45, q * 0.4, 100)
    panel(c, 1440, 360, 760, 230, "100,000s", 120, pop(t, a + q * 0.42), GOLD, sub="postmark requests a year, from around the world (USPS, 2021)")
    k2_ = ease(seg(t, t2 + q2 * 0.1, t2 + q2 * 0.6))
    if k2_ > 0.01:
        paperlet(c, lerp(700, 1150, k2_), lerp(600, 760, k2_), 1.3 * k2_, 'n3a', rot=-0.1, col=PAPERW); paperlet(c, lerp(700, 1560, k2_), lerp(600, 760, k2_), 1.3 * k2_, 'n3b', rot=0.08, col=hx('FFF3D6'))
        sign(c, 1150, 950, "SANTA'S REPLY", INK, CREAM, size=34, k=pop(t, t2 + q2 * 0.5)); sign(c, 1560, 950, "THE CHILD'S LETTER", GOLD, INK, size=34, k=pop(t, t2 + q2 * 0.6))


def n4(c, t, f, g):
    a = L('n4'); q = LE('n4') - a; t2 = L('n4', 1); q2 = LE('n4', 1) - t2
    k2_ = ease(seg(t, t2 - 0.2, t2 + 0.5))
    if k2_ < 1:
        sky(c, SKY, SKY2); cloud(c, 300, 180, 1.2); cloud(c, 1500, 220, 1.0); ground(c, 820, hx('9BD08A'))
        for i in range(5): minitree(c, 150 + i * 80, 826, 1.3, PINE)
        office(c, 1180, 820, 1.25, "POST OFFICE", hx('FBE9E3'), REDS, 'n4o', f)
        wline(c, [(470, 820), (470, 560)], 'n4s', f, lw=14); sign(c, 470, 500, "SANTA CLAUS, INDIANA", GRN, WHITE, size=52, k=pop(t, a + q * 0.05))
        for i in range(3):
            kk = pop(t, a + q * (0.6 + i * 0.1))
            if kk > 0.01: person(c, 700 + i * 130, 1030, 0.8 * kk, ('n4v', i), f, lh=(-50, -70), rh=(50, -140 - 12 * math.sin(g * 5 + i)), shirt=(CORAL, GOLD, TEAL)[i], face='grin')
        sign(c, 830, 1050, "VOLUNTEERS", GOLD, INK, size=40, k=pop(t, a + q * 0.8))
    if k2_ > 0.01:
        c.push_group(); sepia(c, g, 800)
        c.rectangle(600, 640, 760, 40); fs(c, SEPD, 8); c.rectangle(640, 680, 30, 120); fs(c, SEPD, 6); c.rectangle(1290, 680, 30, 120); fs(c, SEPD, 6)
        person(c, 960, 800, 1.1, 'n4pm', f, lh=(-120, -90), rh=(110 + 20 * math.sin(g * 9), -84), shirt=hx('5C6B8A'), hat='flat', hatcol=hx('3F4A66'), look=(0.3, 0.7))
        c.rectangle(600, 640, 760, 40); fs(c, SEPD, 8)
        pile(c, 760, 632, 12, 'n4pl', cols=6, dx=32, s=0.18); paperlet(c, 1090, 620, 0.5, 'n4wr', rot=-0.2)
        yeartag(c, "1914", pop(t, t2 + q2 * 0.3), x=1560, y=160)
        sign(c, 960, 930, "THE POSTMASTER ANSWERS THEM HIMSELF", SEPD, SEP1, size=44, k=pop(t, t2 + q2 * 0.6))
        c.pop_group_to_source(); c.paint_with_alpha(k2_)
    env(c, 1730, 900 + bob(g, 2.2, 6), 0.42, 'guide2', f, 'smile', 'big', (-0.7, -0.3), addr=LABELS[2], col=TINT[2], rot=0.03 * math.sin(g * 1.3))


def n5(c, t, f, g):
    a = L('n5'); q = LE('n5') - a
    sky(c, hx('FBE9E3'), hx('F6D2C4'))
    c.rectangle(0, 760, W, H - 760); c.set_source(grad(0, 760, 0, H, [(0, KTABLE), (1, KTABLED)])); c.fill()
    for i in range(4):
        person(c, 330 + i * 300, 960, 0.95, ('n5v', i), f, lh=(-60, -60), rh=(70 + 16 * math.sin(g * 8 + i * 2), -70), shirt=(CORAL, GOLD, TEAL, GREEN)[i], look=(0.2, 0.7), face='smile')
    c.rectangle(0, 760, W, H - 760); c.set_source(grad(0, 760, 0, H, [(0, KTABLE), (1, KTABLED)])); c.fill(); c.move_to(0, 760); c.line_to(W, 760); rgb(c, INK); c.set_line_width(8); c.stroke()
    pile(c, 760, 900, 60, 'n5p', cols=20, dx=60, dy=20, s=0.24, shown=seg(t, a, a + q))
    n = numup(t, a + q * 0.45, q * 0.5, 23000)
    panel(c, 1500, 300, 720, 240, num(n) + "+", 130, pop(t, a + q * 0.4), GOLD, sub="letters answered by the volunteers, 2022")
    sign(c, 480, 150, "SANTA CLAUS, INDIANA", GRN, WHITE, size=52)


def n6(c, t, f, g):
    a = L('n6'); q = LE('n6') - a; t2 = L('n6', 1); q2 = LE('n6', 1) - t2
    sky(c, hx('B7221E'), hx('E0453F')); snowf(c, g, 50, 4, 0.7)
    k2_ = ease(seg(t, t2 - 0.1, t2 + 0.5))
    env(c, lerp(760, 420, k2_), lerp(600, 760, k2_) + bob(g, 2, 6), lerp(1.6, 0.8, k2_), 'n6', f, face='grin' if k2_ > 0.5 else 'smile', eyes='big', look=(0.6, -0.6), addr=LABELS[3], col=TINT[3], rot=-0.03, addrk=seg(t, a + q * 0.05, a + q * 0.8))
    yeartag(c, "SINCE 1982", pop(t, a + q * 0.55), x=1500, y=200, col=INK, tcol=GOLD)
    kc = pop(t, a + q * 0.78) * (1 - k2_)
    panel(c, 1480, 560, 660, 240, "H0H 0H0", 130, kc, GOLD, sub="Santa's own postal code")
    if k2_ > 0.01:
        for i, w_ in enumerate(("HO", "HO", "HO")):
            kk = pop(t, t2 + q2 * (0.5 + i * 0.17), 0.25)
            if kk > 0.01:
                c.save(); c.translate(800 + i * 400, 470 + 30 * math.sin(g * 6 + i)); c.scale(kk, kk); c.rotate(0.08 * (i - 1)); txt(c, w_, 6, 76, 210, INK, a=0.4); txt(c, w_, 0, 70, 210, GOLD if i != 1 else WHITE); c.restore()


def n7(c, t, f, g):
    a = L('n7'); q = LE('n7') - a; t2 = L('n7', 1); q2 = LE('n7', 1) - t2
    sky(c, hx('B7221E'), hx('E0453F')); snowf(c, g, 40, 4, 0.6)
    k2_ = ease(seg(t, t2 - 0.1, t2 + 0.5))
    ex = lerp(960, 330, k2_); ey = lerp(600, 800, k2_); s = lerp(1.6, 0.7, k2_)
    env(c, ex, ey + bob(g, 2, 6), s, 'n7', f, face='smile', eyes='big', look=(0.9, -0.8), addr=LABELS[3], col=TINT[3], stamp=False)
    if k2_ < 0.5:
        rrect(c, ex + (260 - 96) * s, ey - (170 - 18) * s, 76 * s, 92 * s, 8); rgb(c, INK, 0.6); c.set_line_width(6); c.set_dash([12, 10]); c.stroke(); c.set_dash([])
        tick(c, ex + (260 - 58) * s, ey - (170 - 60) * s, 1.3, seg(t, a + q * 0.55, a + q * 0.8))
        sign(c, 960, 190, "NO STAMP NEEDED (WITHIN CANADA)", GOLD, INK, size=58, k=pop(t, a + q * 0.45))
    else:
        panel(c, 760, 300, 560, 220, "10,000", 110, pop(t, t2 + q2 * 0.18), GOLD, sub="volunteer elves (2022)")
        panel(c, 1420, 300, 620, 220, "1.4 MILLION", 96, pop(t, t2 + q2 * 0.52), GOLD, sub="letters answered")
        panel(c, 1100, 640, 760, 220, "40+ LANGUAGES", 80, pop(t, t2 + q2 * 0.76), CREAM, sub="and braille")
        kb = pop(t, t2 + q2 * 0.92)
        for i, (bx, by) in enumerate(((0, 0), (0, 1), (1, 0), (2, 0), (2, 1), (2, 2), (3, 1), (4, 0), (4, 2))):
            c.new_path(); c.arc(1560 + bx * 34, 600 + by * 34, 11 * kb, 0, 2 * math.pi); rgb(c, WHITE); c.fill()
        for i in range(5): elf(c, 620 + i * 190, 1060, 0.62, ('n7e', i), f, shirt=(GRN, hx('2F6FB0'), GRN, hx('8A4FB0'), GRN)[i], rh=(50, -130 - 12 * math.sin(g * 6 + i)))


def n8(c, t, f, g):
    a = L('n8'); q = LE('n8') - a
    sky(c, hx('55617E'), hx('8E9AB5')); snowf(c, g, 80, 6, 0.8); ground(c, 820, SNOW)
    mailbox(c, 620, 880, 1.7, REDS)
    rrect(c, 520, 560, 200, 70, 8); fs(c, PAPERW, 6); fit(c, "NO REPLIES", 620, 592, 28, 180, REDS); fit(c, "THIS YEAR", 620, 620, 26, 180, REDS)
    for i in range(3):
        kk = pop(t, a + q * (0.35 + i * 0.08))
        if kk > 0.01:
            px = 1150 + i * 200; person(c, px, 1010, 0.85 * kk, ('n8p', i), f, lh=(-50, -60), rh=(40, -150), shirt=(hx('3F4A66'), hx('5C6B8A'), hx('3F4A66'))[i], face='flat')
            wline(c, [(px + 34, 1010 - 290), (px + 34, 1010 - 470)], ('n8st', i), f, lw=10); rrect(c, px - 46, 1010 - 560, 160, 90, 8); fs(c, PAPERW, 6); fit(c, "STRIKE", px + 34, 1010 - 500, 34, 140, INK)
    env(c, 300, 900 + bob(g, 2, 5), 0.5, 'n8', f, face='flat', eyes='big', look=(0.8, -0.3), addr=LABELS[3], col=TINT[3])
    yeartag(c, "2024", pop(t, a + q * 0.12), x=1600, y=160, col=INK, tcol=GOLD)
    lower(c, t, a + q * 0.55, [("CANADA POST: ", CREAM), ("SANTA HAS NO TIME TO WRITE BACK THIS YEAR", GOLD)])


def cabin(c, x, y, s, f):
    c.save(); c.translate(x, y); c.scale(s, s)
    wrect(c, -330, -260, 660, 260, 'cab', f, 1.5); fs(c, hx('9A5A3C'), 9)
    for i in range(5): c.move_to(-330, -220 + i * 48); c.line_to(330, -220 + i * 48)
    rgb(c, INK, 0.35); c.set_line_width(5); c.stroke()
    wpoly(c, [(-380, -256), (0, -430), (380, -256)], 'cabr', f, 1.5); fs(c, SNOW, 9)
    c.rectangle(-50, -150, 100, 150); fs(c, REDS, 8)
    for wx in (-260, 150): c.rectangle(wx, -190, 110, 100); fs(c, GOLD, 7)
    rrect(c, -300, -330, 600, 60, 10); rgb(c, INK); c.fill(); fit(c, "SANTA CLAUS' MAIN POST OFFICE", 0, -288, 34, 570, GOLD); c.restore()


def n9(c, t, f, g):
    a = L('n9'); q = LE('n9') - a
    north(c, g, 800)
    cabin(c, 900, 800, 1.2, f)
    c.new_path(); c.move_to(0, 900); c.line_to(W, 900); rgb(c, CORAL); c.set_line_width(10); c.set_dash([30, 22]); c.stroke(); c.set_dash([])
    sign(c, 1560, 900, "ARCTIC CIRCLE", CORAL, WHITE, size=44, k=pop(t, a + q * 0.62))
    for i in range(2): elf(c, 330 + i * 150, 1030, 0.72, ('n9e', i), f, rh=(50, -130 - 12 * math.sin(g * 6 + i)), look=(0.8, 0))
    env(c, 1500, 560 + bob(g, 2, 6), 0.7, 'n9', f, face='grin', eyes='big', look=(-0.8, 0.3), addr=LABELS[4], col=TINT[4], rot=0.03)
    lower(c, t, a + q * 0.4, [("FINLAND: ", CREAM), ("THE ELVES, NEAR ROVANIEMI", GOLD)], y=1010)


def n10(c, t, f, g):
    a = L('n10'); q = LE('n10') - a; t2 = L('n10', 1); q2 = LE('n10', 1) - t2
    north(c, g, 840)
    globe(c, 430, 520, 250, g)
    for i in range(16):
        r_ = random.Random(i * 11); ph = (g * 0.25 + r_.random()) % 1.0; an = r_.uniform(-2.6, 0.6)
        x0 = 430 + 240 * math.cos(an); y0 = 520 + 240 * math.sin(an); xx = lerp(x0, 1300, ph); yy = lerp(y0, 700, ph) - 260 * math.sin(math.pi * ph)
        c.save(); c.translate(xx, yy); c.rotate(ph * 4); c.scale(0.14, 0.14); c.rectangle(-130, -85, 260, 170); fs(c, ENVC, 26); c.restore()
    cabin(c, 1420, 840, 0.62, f)
    k2_ = ease(seg(t, t2 - 0.1, t2 + 0.4))
    panel(c, 1340, 240, 800, 230, "NEARLY 25 MILLION", 78, pop(t, a + q * 0.3) * (1 - k2_), GOLD, sub="letters from around 200 countries, over the years (Posti, 2025)")
    n = max(1000, numup(t, t2 + q2 * 0.05, q2 * 0.75, 30000))
    panel(c, 1340, 240, 800, 230, "UP TO " + num(n), 84, k2_, GOLD, sub="letters in a single day, at the busiest time")
    env(c, 240, 940 + bob(g, 2, 5), 0.42, 'n10', f, face='o', eyes='big', look=(0.8, -0.6), addr=LABELS[4], col=TINT[4])


def n11(c, t, f, g):
    a = L('n11'); q = LE('n11') - a; t2 = L('n11', 1); q2 = LE('n11', 1) - t2
    north(c, g, 880, aurora=False)
    pile(c, 620, 860, 250, 'n11a', cols=25, dx=34, dy=20, s=0.2, shown=seg(t, a + 0.1, a + q * 0.6) if t < t2 else 1)
    k2_ = pop(t, t2 + q2 * 0.4)
    pile(c, 1500, 860, 5, 'n11b', cols=5, dx=34, s=0.2, shown=k2_)
    panel(c, 620, 250, 700, 220, "ABOUT 500,000", 86, pop(t, t2 + q2 * 0.72), CREAM, sub="letters a year")
    panel(c, 1500, 560, 640, 220, "10,000+", 110, pop(t, t2 + q2 * 0.45), GOLD, sub="replies (Yle, 2017)")
    title(c, t, a + 0.1, "EVERY LETTER IS OPENED. ONLY THOUSANDS GET A REPLY.", y=90, size=58, t1=t2 + q2 * 0.3)
    env(c, 1760, 960 + bob(g, 2, 5), 0.36, 'n11', f, face='flat', eyes='big', look=(-0.8, -0.4), addr=LABELS[4], col=TINT[4])


def n12(c, t, f, g):
    a = L('n12'); q = LE('n12') - a
    u = ease(seg(t, a + q * 0.25, a + q * 0.95))
    sky(c, lerp3(hx('55617E'), hx('8FD3F4'), u), lerp3(hx('8E9AB5'), hx('E9F8FF'), u))
    c.new_path(); c.arc(1560, lerp(1100, 260, u), 130, 0, 2 * math.pi); rgb(c, GOLD); c.fill(); glow(c, 1560, lerp(1100, 260, u), 420, GOLD, 0.35 * u)
    ground(c, 820, lerp3(SNOW, hx('9BD08A'), u))
    env(c, 860, 640, 1.3, 'n12', f, face='smile' if u < 0.6 else 'grin', eyes='big', look=(0.8, -0.6), addr=["TO A CHILD", "FAR AWAY"], ret=False, col=TINT[4], rot=-0.04, mark=("ARCTIC", "CIRCLE"), markk=1)
    # snow cap melting off the envelope
    c.new_path(); c.move_to(860 - 345, 640 - 215)
    for i in range(9): c.line_to(860 - 345 + i * 86, 640 - 215 - (60 + 26 * math.sin(i * 1.7)) * (1 - u))
    c.line_to(860 + 345, 640 - 215); c.close_path(); rgb(c, WHITE, 0.95 * (1 - u * 0.6)); c.fill()
    for i in range(6):
        ph = (g * 0.9 + i * 0.37) % 1.0
        if u > 0.2 and u < 0.98: c.new_path(); c.arc(560 + i * 120, 640 + 230 + ph * 140, 8, 0, 2 * math.pi); rgb(c, hx('6FB7E8'), 0.8 * (1 - ph)); c.fill()
    for i in range(7):
        kk = clamp(u * 1.6 - 0.5 - i * 0.05)
        if kk > 0:
            fx_ = 240 + i * 250; wline(c, [(fx_, 830), (fx_, 830 - 70 * kk)], ('n12f', i), f, lw=8, col=GRN); c.new_path(); c.arc(fx_, 830 - 70 * kk, 18 * kk, 0, 2 * math.pi); fs(c, (PINK, GOLD, hx('B79CFF'))[i % 3], 5)
    lower(c, t, a + q * 0.4, [("THE REPLIES HAVE GONE OUT ", CREAM), ("IN SPRING", GOLD)])


FN = {k: v for k, v in list(globals().items()) if callable(v) and k in ('n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'n9', 'n10', 'n11', 'n12')}
