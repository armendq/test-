from k2 import *

# ---------- part 2: the mailroom ----------

def m1(c, t, f, g):
    a = L('m1'); q = LE('m1') - a
    sky(c, MGREY2, MGREY)
    names = ("ALBANY", "BOISE", "DENVER", "MIAMI", "OMAHA", "TULSA", "AUSTIN", "FARGO", "RENO", "SALEM", "TAMPA", "YUMA")
    for i, nm in enumerate(names):
        x = 150 + (i % 6) * 280; y = 170 + (i // 6) * 250
        rrect(c, x, y, 240, 200, 10); fs(c, hx('4A5068'), 7); rrect(c, x + 20, y + 150, 200, 40, 6); rgb(c, CREAM); c.fill(); fit(c, nm, x + 120, y + 181, 30, 180, INK)
        c.rectangle(x + 40, y + 60 + (i % 3) * 10, 150, 80 - (i % 3) * 10); rgb(c, hx('C9CEDC'), 0.6); c.fill()
    u = seg(t, a + q * 0.1, a + q * 0.8); col_ = min(5, int(u * 6)); row = int(u * 2) % 2
    hx_ = 270 + (u * 6 % 6) * 280 * 0.92; hy_ = 800 + bob(g, 5, 10)
    c.rectangle(0, 700, W, H - 700); c.set_source(grad(0, 700, 0, H, [(0, TABLE), (1, TABLED)])); c.fill(); c.move_to(0, 700); c.line_to(W, 700); rgb(c, INK); c.set_line_width(8); c.stroke()
    env(c, clamp(hx_, 300, 1500), hy_, 0.9, 'm1', f, face='o', eyes='big', look=(0, -0.9), addr=US, rot=0.05 * math.sin(g * 4))
    title(c, t, a + 0.15, "THE LEGAL PROBLEM", y=96, size=80, t1=a + q * 0.5, x=1200)
    panel(c, 1480, 850, 760, 220, "NO SLOT FOR IT", 80, pop(t, a + q * 0.55), CORAL, sub="undeliverable as addressed")


def m2(c, t, f, g):
    a = L('m2'); q = LE('m2') - a; t2 = L('m2', 1); q2 = LE('m2', 1) - t2; t3 = L('m2', 2); q3 = LE('m2', 2) - t3
    sepia(c, g, 760)
    c.rectangle(120, 700, 900, 60); fs(c, SEPD, 8)
    u2 = seg(t, t2 + q2 * 0.3, t2 + q2 * 1.0); u3 = seg(t, t3 + q3 * 0.4, t3 + q3 * 1.0)
    for i in range(4):
        k = clamp(u2 * 4 - i)
        x0 = 260 + i * 200; y0 = 640
        xx = lerp(x0, 1400 + (i % 2) * 90, ease(k)); yy = lerp(y0, 700 - i * 14, ease(k)) - 240 * math.sin(math.pi * k)
        fade = 1 - (clamp(u3 * 3 - (i % 3)) if i != 1 else 0)
        env(c, xx, yy, 0.34, ('m2e', i), f, face=None, addr=["SANTA"], ret=False, col=SEP1, rot=0.2 * (i - 1.5) + k * 2, a=max(0.0, fade))
    rubber(c, 520, 420, "UNMAILABLE", seg(t, a + q * 0.55, a + q * 0.75), col=hx('9A2A20'), size=96)
    kc = pop(t, t2 + q2 * 0.25)
    if kc > 0.01:
        c.save(); c.translate(1440, 860); c.scale(kc, kc); wrect(c, -260, -200, 520, 240, 'm2crate', f, 1.5); fs(c, SEP3, 9)
        fit(c, "DEAD LETTER OFFICE", 0, -100, 44, 470, SEP1); fit(c, "WASHINGTON, D.C.", 0, -40, 36, 470, SEP1); c.restore()
    sign(c, 520, 880, "RETURN TO SENDER? NOT POSSIBLE", SEPD, SEP1, size=40, k=pop(t, t2 + 0.2) * (1 - seg(t, t3, t3 + 0.3)))
    panel(c, 560, 420, 760, 220, "DESTROYED", 96, pop(t, t3 + q3 * 0.5), CORAL, sub="opened; returned only if a sender could be found")
    guide(c, f, g, 'o', (-0.6, -0.5), x=1740, y=320, eyes='big')
    lower(c, t, a + 0.3, [("MADE-UP ADDRESS = ", CREAM), ("UNMAILABLE", GOLD)], t1=t2)


def m3(c, t, f, g):
    a = L('m3'); q = LE('m3') - a; t2 = L('m3', 1); q2 = LE('m3', 1) - t2
    mailroom(c, g, 760)
    ko = ease(seg(t, a + q * 0.3, a + q * 0.9))
    c.save(); c.translate(700, 560)
    rrect(c, -330, -300, 660, 600, 16); fs(c, hx('2F5D8A'), 10)
    if ko < 0.99:
        c.save(); c.scale(1 - ko * 0.98, 1); rrect(c, -330, -300, 660, 600, 16); fs(c, hx('3A6FA3'), 10); fit(c, "POSTAL", 0, -60, 86, 520, CREAM); fit(c, "MANUAL", 0, 40, 86, 520, CREAM); fit(c, "(ASM)", 0, 130, 50, 300, GOLD); c.restore()
    else:
        rrect(c, -300, -270, 600, 540, 8); rgb(c, PAPERW); c.fill()
        fit(c, "2005 REVISION", 0, -190, 58, 520, REDS)
        rows = ("THE POSTAL SERVICE", "OR AN AUTHORIZED PARTY", "MAY OPEN, READ", "AND RESPOND TO", "MAIL ADDRESSED TO", "SANTA CLAUS", "OR THE NORTH POLE")
        for i, r in enumerate(rows):
            k = seg(t, t2 + q2 * (0.1 + i * 0.11), t2 + q2 * (0.16 + i * 0.11))
            if k > 0: fit(c, r, 0, -110 + i * 54, 40 if i not in (2, 5, 6) else 46, 540, INK if i not in (2, 3, 5, 6) else hx('1F5C3F'), a=k)
    c.restore()
    env(c, 1420, 620 + bob(g, 2, 7), 0.95, 'm3', f, face='o' if t < t2 + q2 * 0.5 else 'grin', eyes='big', look=(-0.9, -0.2), addr=US, rot=0.04)
    lower(c, t, a + 0.3, [("THE EXCEPTION ", GOLD), ("IS IN THE POSTAL SERVICE'S OWN MANUAL", CREAM)], t1=t2)
    lower(c, t, t2 + 0.3, [("MAY OPEN, READ AND ANSWER ", GOLD), ("SANTA'S MAIL", CREAM)])


def m4(c, t, f, g):
    a = L('m4'); q = LE('m4') - a
    mailroom(c, g, 760)
    c.save(); c.translate(0, 0)
    k1 = pop(t, a + q * 0.72, 0.4); k2_ = pop(t, a + q * 0.86, 0.4)
    env(c, 460, 560 + bob(g, 2, 6), 0.9, 'm4', f, face='o' if k1 > 0.5 else 'smile', eyes='big', look=(0.9, 0), addr=US, rot=-0.05)
    env(c, 980, 590 - 40 * k1, 0.9 * k1, 'm4b', f, face=None, addr=["EASTER RABBIT"], ret=True, col=hx('F9E3EF'), rot=0.03)
    env(c, 1490, 590 - 40 * k2_, 0.9 * k2_, 'm4c', f, face=None, addr=["MOTHER NATURE"], ret=True, col=hx('DDF2DC'), rot=-0.02)
    c.restore()
    c.rectangle(140, 700, 1640, 90); fs(c, hx('6E7690'), 9); c.rectangle(140, 760, 1640, 30); rgb(c, INK, 0.25); c.fill()
    yeartag(c, "1979", pop(t, a + q * 0.12), x=960, y=170, col=INK, tcol=GOLD)
    credit(c, "Source: USPS Historian, Postal Bulletin 21206", seg(t, a + q * 0.3, a + q * 0.4), y=70)
    lower(c, t, a + q * 0.55, [("NOT ONLY SANTA: ", CREAM), ("THE EASTER RABBIT, MOTHER NATURE", GOLD)])


def m5(c, t, f, g):
    a = L('m5'); q = LE('m5') - a
    mailroom(c, g, 720)
    ks = ease(seg(t, a + q * 0.05, a + q * 0.5)); ko = seg(t, a + q * 0.62, a + q * 0.8); kr = ease(seg(t, a + q * 0.82, a + q * 1.0))
    for i in range(5):
        if i == 2: continue
        env(c, lerp(-300, 300 + i * 330, ks), 520 + (i % 2) * 40, 0.42, ('m5o', i), f, face=None, addr=["SANTA"], rot=0.1 * (i - 2))
    page(c, 960, lerp(640, 380, kr), 0.62 * kr, 'm5p', f, rot=-0.03)
    env(c, lerp(-300, 960, ks), 700, 1.05, 'm5', f, face='o' if ko > 0 else 'smile', eyes='big', look=(0, -0.9), addr=US, slit=ko)
    if 0 < ko < 1: knife(c, 960 - 273 + 546 * ko + 150, 700 - 178 - 96, 1.2, math.pi - 0.55)
    for i, (lab, kk) in enumerate((("SORTED", pop(t, a + q * 0.5)), ("OPENED", pop(t, a + q * 0.7)), ("READ", pop(t, a + q * 0.9)))):
        sign(c, 1440 + (i - 1) * 0, 300 + i * 120, lab, GOLD if i == 2 else INK, INK if i == 2 else CREAM, size=64, k=kk, rot=0.02 * (i - 1))
    if kr > 0.3:
        c.new_path(); c.arc(1060, 400, 90, 0, 2 * math.pi); rgb(c, WHITE, 0.25); c.fill_preserve(); rgb(c, INK); c.set_line_width(12); c.stroke()
        wline(c, [(1125, 465), (1210, 550)], 'm5mg', f, lw=22)


def m6(c, t, f, g):
    a = L('m6'); q = LE('m6') - a
    mailroom(c, g, 760, dim=0.2)
    bars = {'name': seg(t, a + q * 0.36, a + q * 0.46), 'addr': seg(t, a + q * 0.5, a + q * 0.62), 'school': seg(t, a + q * 0.72, a + q * 0.8), 'town': seg(t, a + q * 0.88, a + q * 0.96)}
    c.save(); cam(c, 1.45, 960, 600)
    page(c, 960, 560, 1.0, 'm6p', f, bars=bars)
    c.restore()
    for lab, (x, y), k in (("LAST NAME", (1420, 700), bars['name']), ("ADDRESS", (1420, 840), bars['addr']), ("SCHOOL", (500, 300), bars['school']), ("TOWN", (500, 440), bars['town'])):
        sign(c, x, y, lab, INK, GOLD, size=58, k=eback(clamp(k * 3)))
    env(c, 300, 860 + bob(g, 2, 6), 0.6, 'm6', f, face='o', eyes='big', look=(0.9, -0.6), addr=US, rot=-0.06)
    title(c, t, a + 0.15, "PERSONAL DETAILS: BLACKED OUT", y=96, size=76)


GRID = [(i, j) for j in range(2) for i in range(5)]


def gridpos(n, x0=330, y0=400, dx=315, dy=360): i, j = GRID[n]; return x0 + i * dx, y0 + j * dy


def m7(c, t, f, g):
    a = L('m7'); q = LE('m7') - a; t2 = L('m7', 1); q2 = LE('m7', 1) - t2
    sky(c, hx('2B3150'), hx('454C74'))
    browser(c, 110, 90, 1700, 900)
    ours = 6; u = ease(seg(t, a + q * 0.3, a + q * 0.75))
    sh = seg(t, t2 + q2 * 0.38, t2 + q2 * 0.7)                    # shuffle: every card swaps to a new slot
    perm = [3, 7, 0, 9, 5, 1, 8, 2, 6, 4]
    for n in range(10):
        x0, y0 = gridpos(n); x1, y1 = gridpos(perm[n]); k = ease(clamp(sh * 1.6 - n * 0.06))
        xx = lerp(x0, x1, k); yy = lerp(y0, y1, k) - 90 * math.sin(math.pi * k)
        if n == ours:
            xx = lerp(960, xx, u); yy = lerp(1300, yy, u)
            thumb(c, xx, yy, 1.4, 'ours', f, idn="LETTER ID ####", hl=0.6 * pop(t, a + q * 0.8) * (1 - sh))
            facef(c, xx + 60, yy - 84, 40, 'smile', (0, 0), 'big')
        else:
            thumb(c, xx, yy, 1.3, ('m7', n), f, idn="ID ####")
    kc = seg(t, t2 + q2 * 0.74, t2 + q2 * 1.0)
    if kc > 0: cursor(c, lerp(1500, 700, ease(kc)), lerp(900, 520, ease(kc)) + 30 * math.sin(kc * 9), 1.3)
    lower(c, t, a + 0.3, [("ACCEPTED LETTERS GO ONLINE ", CREAM), ("UNDER AN ID NUMBER", GOLD)], t1=t2)
    panel(c, 1420, 190, 800, 170, "POSTED AT RANDOM", 70, pop(t, t2 + q2 * 0.4), GOLD, sub="not by need. the public chooses.")


def m8(c, t, f, g):
    a = L('m8'); q = LE('m8') - a; t2 = L('m8', 1); q2 = LE('m8', 1) - t2
    sky(c, hx('2B3150'), hx('454C74'))
    browser(c, 110, 90, 1700, 900)
    perm = [3, 7, 0, 9, 5, 1, 8, 2, 6, 4]; ours = 6
    kc = seg(t, t2 + q2 * 0.05, t2 + q2 * 0.95); pick = 4
    cx = lerp(1500, gridpos(pick)[0] + 30, ease(seg(kc, 0.0, 0.7))); cy = lerp(940, gridpos(pick)[1], ease(seg(kc, 0.0, 0.7)))
    for n in range(10):
        if n == 2: continue                                         # one slot stays empty: a letter that was never posted
        xx, yy = gridpos(perm[n])
        lift = 30 * ease(seg(kc, 0.7, 0.9)) if perm[n] == pick else 0
        if n == ours:
            thumb(c, xx, yy, 1.4, 'ours', f, idn="LETTER ID ####", hl=0.5 + 0.2 * math.sin(g * 4))
            facef(c, xx + 60, yy - 84, 40, 'o' if kc > 0.5 else 'smile', (0.8 if cx > xx else -0.8, 0), 'big')
        else:
            thumb(c, xx, yy - lift, 1.3, ('m7', n), f, idn="ID ####", hl=0.7 if lift > 5 else 0)
    ex_, ey_ = gridpos(perm[2])
    rrect(c, ex_ - 101, ey_ - 133, 202, 312, 10); rgb(c, INK, 0.5); c.set_line_width(6); c.set_dash([14, 12]); c.stroke(); c.set_dash([])
    kb = seg(t, a + q * 0.45, a + q * 0.95)                         # a letter that does not make it onto the site
    if 0 < kb < 1:
        bx = lerp(-200, ex_ - 200, ease(min(1, kb * 1.6))) - (max(0, kb - 0.62) * 900); by = ey_ - 200 * math.sin(math.pi * min(1, kb * 1.6))
        thumb(c, bx, by, 0.9, 'm8x', f, red=False, a=1 - seg(kb, 0.7, 1))
    if kc > 0: cursor(c, cx, cy, 1.3)
    panel(c, 1420, 190, 800, 170, "NO GUARANTEE", 76, pop(t, a + q * 0.3) * (1 - seg(t, t2 - 0.2, t2 + 0.1)), CORAL, sub="not every letter is posted")
    panel(c, 1420, 190, 800, 170, "STILL HAS TO BE CHOSEN", 60, pop(t, t2 + q2 * 0.35), GOLD, sub="posted is not adopted")


FN = {k: v for k, v in list(globals().items()) if callable(v) and k in ('m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8')}
