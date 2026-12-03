from k2 import *
from sc_s import room, EVE, EVE2

# ---------- part 4: the gift ----------

def bike(c, x, y, s):
    c.save(); c.translate(x, y); c.scale(s, s)
    for wx in (-60, 60): c.new_path(); c.arc(wx, 20, 38, 0, 2 * math.pi); rgb(c, INK); c.set_line_width(9); c.stroke()
    wline(c, [(-60, 20), (-14, -40), (40, -40), (60, 20)], 'bk', 0, lw=9, col=CORAL, amp=0); wline(c, [(-14, -40), (10, 20), (-60, 20)], 'bk2', 0, lw=9, col=CORAL, amp=0)
    wline(c, [(40, -40), (34, -66), (56, -70)], 'bk3', 0, lw=8, amp=0); c.restore()


def g1(c, t, f, g):
    a = L('g1'); q = LE('g1') - a
    room(c, g)
    tk = seg(t, a + q * 0.28, a + q * 0.36) / 3 + 2 * seg(t, a + q * 0.48, a + q * 0.58) / 3
    c.save(); cam(c, 1.25, 860, 620)
    page(c, 760, 560, 1.0, 'g1p', f, rot=-0.02, lines=5, icons=3, ticks=tk, bars={'name': 1, 'addr': 1})
    c.restore()
    kb = pop(t, a + q * 0.7)
    if kb > 0.01:
        c.save(); c.translate(1480, 520); c.scale(kb, kb); rrect(c, -200, -170, 400, 340, 26); fs(c, PAPERW, 9); bike(c, 0, -10, 1.7); c.restore()
        sign(c, 1480, 760, "EXPENSIVE? OPTIONAL", GOLD, INK, size=52, k=pop(t, a + q * 0.8))
    cursor(c, lerp(1500, 620 + 130 * (tk * 3 % 3 > 1), ease(seg(t, a + q * 0.1, a + q * 0.28))), lerp(900, 800, ease(seg(t, a + q * 0.1, a + q * 0.28))), 1.4)
    title(c, t, a + 0.1, "ONE WISH, OR ALL OF THEM", y=110, size=80, x=1240)


def g2(c, t, f, g):
    a = L('g2'); q = LE('g2') - a
    room(c, g)
    items = (("NEW ITEMS", 0.12, True), ("GIFT CARDS", 0.36, True), ("CASH", 0.62, False), ("CHECKS", 0.82, False))
    for i, (lab, d, ok) in enumerate(items):
        x = 330 + i * 420; k = pop(t, a + q * d)
        if k <= 0.01: continue
        c.save(); c.translate(x, 500); c.scale(k, k); rrect(c, -170, -190, 340, 380, 28); fs(c, PAPERW, 9)
        if i == 0:
            rrect(c, -90, -80, 180, 150, 12); fs(c, CORAL, 8); c.rectangle(-14, -80, 28, 150); rgb(c, GOLD); c.fill(); c.rectangle(-90, -20, 180, 28); rgb(c, GOLD); c.fill(); sparkle(c, 96, -96, 30, GOLD)
        elif i == 1:
            rrect(c, -110, -70, 220, 130, 16); fs(c, TEAL, 8); fit(c, "GIFT", 0, -6, 40, 180, WHITE); fit(c, "CARD", 0, 36, 40, 180, WHITE)
        elif i == 2:
            for j in range(3): rrect(c, -110 + j * 10, -60 + j * 14, 200, 100, 8); fs(c, hx('9AD6A0'), 6)
            c.new_path(); c.arc(10, 18, 30, 0, 2 * math.pi); rgb(c, hx('5BA868')); c.fill()
        else:
            rrect(c, -120, -60, 240, 110, 6); fs(c, hx('E8F0FF'), 6); scribble(c, -100, -20, 150, 'chk1', INK, 4); scribble(c, -100, 14, 100, 'chk2', INK, 4); scribble(c, 30, 30, 70, 'chk3', BLUE, 5)
        fit(c, lab, 0, 150, 44, 300, INK); c.restore()
        if ok: tick(c, x + 110, 300, 1.5, seg(t, a + q * d + 0.25, a + q * d + 0.55))
        else: cross(c, x + 110, 320, 1.5, seg(t, a + q * d + 0.25, a + q * d + 0.55))
    guide(c, f, g, 'smile', (0, -0.8), x=960, y=930, s=0.45, eyes='big')


def g3(c, t, f, g):
    a = L('g3'); q = LE('g3') - a
    room(c, g)
    u = ease(seg(t, a + q * 0.25, a + q * 0.45))
    # open box
    bx, by = 1300, 680
    c.new_path(); c.move_to(bx - 230, by - 130); c.line_to(bx - 300, by - 240); c.line_to(bx - 120, by - 200); c.close_path(); fs(c, BOXD, 8)
    c.new_path(); c.move_to(bx + 230, by - 130); c.line_to(bx + 300, by - 240); c.line_to(bx + 120, by - 200); c.close_path(); fs(c, BOXD, 8)
    c.rectangle(bx - 230, by - 130, 460, 60); fs(c, hx('8E6238'), 8)
    nx = lerp(620, bx, u); ny = lerp(520, by - 150, u) - 200 * math.sin(math.pi * u)
    c.save(); c.translate(nx, ny); c.rotate(-0.06 + u * 0.1); c.scale(1 - 0.45 * u, 1 - 0.45 * u)
    c.rectangle(-190, -250, 380, 500); fs(c, PAPERW, 8); fit(c, "A NOTE", 0, -160, 52, 320, REDS); fit(c, "FROM SANTA", 0, -100, 52, 320, REDS)
    for i in range(6): rrect(c, -150, -50 + i * 40, (300, 280, 300, 240, 290, 180)[i], 16, 6); rgb(c, hx('B9C0CF')); c.fill()
    stamp_generic(c, 130, 190, 0.7); c.restore()
    wrect(c, bx - 230, by - 80, 460, 300, 'g3b', f, 1.6); fs(c, BOXC, 9)
    facef(c, bx - 120, by + 80, 56, 'smile', (0, -0.8), 'big')
    panel(c, 560, 860, 900, 170, "FOR THE PARENTS", 70, pop(t, a + q * 0.55), GOLD, sub="it explains the program, and where the gift came from")
    title(c, t, a + 0.1, "A PRINTED NOTE GOES INSIDE", y=110, size=78, x=1240)


def g4(c, t, f, g):
    a = L('g4'); q = LE('g4') - a
    room(c, g)
    c.save(); cam(c, 1.0 + 0.25 * ease(seg(t, a, a + q * 0.5)), 900, 560)
    parcel(c, 960, 560, 2.3, 'g4', f, face='smile', look=(-0.8, -0.8), eyes='big')
    x0, y0 = 960 - 150 * 2.3 + 40, 560 - 115 * 2.3 + 36
    for i in range(3): scribble(c, x0, y0 + i * 30, 200 - i * 40, ('g4r', i), INK, 6)
    cross(c, x0 + 100, y0 + 30, 2.2, seg(t, a + q * 0.55, a + q * 0.8))
    c.restore()
    sign(c, 520, 220, "YOUR RETURN ADDRESS", INK, CREAM, size=48, k=pop(t, a + q * 0.3))
    panel(c, 1400, 860, 640, 170, "FROM: SANTA", 84, pop(t, a + q * 0.8), GOLD, sub="the package is from Santa")


def g5(c, t, f, g):
    a = L('g5'); q = LE('g5') - a
    sky(c, EVE, EVE2); ground(c, 860, hx('6B4229'))
    c.rectangle(940, 0, 40, H); rgb(c, INK, 0.5); c.fill()
    x0, y0, w, h = laptop(c, 470, 470, 1.25)
    k = pop(t, a + q * 0.12)
    for i in range(6):
        xx = x0 + 110 + (i % 3) * 240; yy = y0 + 120 + (i // 3) * 190; kk = pop(t, a + q * (0.12 + i * 0.03))
        if kk > 0.2: rrect(c, xx - 90 * kk, yy - 70 * kk, 180 * kk, 140 * kk, 12); fs(c, (CORAL, TEAL, GOLD, GREEN, PINK, BLUE)[i], 6)
    sign(c, 470, 180, "ONLINE CATALOG", GOLD, INK, size=54, k=k)
    office(c, 1460, 860, 0.95, "POST OFFICE", key='g5o', f=f)
    u = ease(seg(t, a + q * 0.4, a + q * 0.75))
    px = lerp(1020, 1300, u)
    person(c, px, 1040, 0.85, 'g5p', f, lh=(40, -110), rh=(90, -110), shirt=TEAL, look=(0.8, 0))
    parcel(c, px + 110, 1040 - 300, 0.42, 'g5b', f)
    n = int(numup(t, a + q * 0.6, q * 0.3, 19000))
    panel(c, 1460, 250, 760, 210, num(n) + "+", 110, pop(t, a + q * 0.58), GOLD, sub="post offices accept these packages")


def g6(c, t, f, g):
    a = L('g6'); q = LE('g6') - a; t2 = L('g6', 1); q2 = LE('g6', 1) - t2
    counterdesk(c, g, 720)
    kq = pop(t, t2 + q2 * 0.12); ksc = seg(t, t2 + q2 * 0.36, t2 + q2 * 0.55); kl = ease(seg(t, t2 + q2 * 0.6, t2 + q2 * 0.8))
    person(c, 1500, 720, 1.05, 'g6c', f, lh=(-150 - 30 * math.sin(ksc * 6), -90), rh=(60, -60), shirt=hx('5E6FA8'), hat='cap', hatcol=hx('43518A'), look=(-0.8, 0.2))
    c.rectangle(0, 694, W, 30); fs(c, hx('F1E3C6'), 8); c.rectangle(0, 724, W, H - 724); c.set_source(grad(0, 724, 0, H, [(0, hx('5E6FA8')), (1, hx('43518A'))])); c.fill()
    parcel(c, 1000, 580, 1.0, 'g6b', f, face='o' if t < t2 else 'smile', look=(-0.6, -0.4), eyes='big', label=1.0 - kq if t < t2 + q2 * 0.2 else 0, labeltext="TO: ?")
    # privacy screen: the label goes on the far side of the box
    if kl > 0.01:
        c.save(); c.translate(1220, 520); rrect(c, -20, -160 * kl, 250, 300 * kl, 10); fs(c, hx('2E3350'), 8); fit(c, "PRIVACY", 105, -60 * kl, 40 * kl + 0.1, 220, GOLD)
        c.restore(); rrect(c, 1240, 560, 130 * kl, 84 * kl, 6); fs(c, WHITE, 5)
        for i in range(3): bar(c, 1252, 572 + i * 22, 100 - i * 20, 14, kl)
    person(c, 430, 1060, 1.2, 'g6a', f, lh=(-50, -40), rh=(150, -170 if kq > 0.5 else -60), shirt=TEAL, look=(0.9, -0.1), face='flat' if t < t2 else 'smile')
    if kq > 0.01:
        phone(c, 640, 560, 0.62, kq); qr(c, 640, 560, 0.62, kq)
    if 0 < ksc < 1:
        c.new_path(); c.move_to(1330, 600); c.line_to(700, 500 + 120 * ksc); rgb(c, REDS, 0.8); c.set_line_width(8); c.stroke()
    title(c, t, a + 0.1, "NO ADDRESS TO WRITE", y=110, size=80, t1=t2 - 0.1, x=1100)
    lower(c, t, t2 + 0.3, [("QR CODE SCANNED. ", GOLD), ("THE LABEL GOES ON OUT OF SIGHT.", CREAM)])


def g7(c, t, f, g):
    a = L('g7'); q = LE('g7') - a
    counterdesk(c, g, 760)
    for i in range(5):
        k = pop(t, a + q * (0.04 + i * 0.03))
        coin(c, 300 + i * 96, 700 - 40 * abs(math.sin(g * 3 + i)) * (1 if t < a + q * 0.3 else 0), 44 * k, ('g7c', i), f, face=None)
    sign(c, 500, 480, "THE ADOPTER PAYS THE POSTAGE", GOLD, INK, size=46, k=pop(t, a + q * 0.08))
    calendar(c, 1380, 450, 1.9, "DECEMBER", "12", pop(t, a + q * 0.55), CORAL, "2026")
    sign(c, 1380, 800, "LAST DAY TO ADOPT AND SHIP", INK, CREAM, size=50, k=pop(t, a + q * 0.62))
    parcel(c, 700, 880, 0.6, 'g7b', f, face='smile', look=(0.8, -0.6), eyes='big')
    guide(c, f, g, 'smile', (0.6, -0.5), x=240, y=920, s=0.42)


def g8(c, t, f, g):
    a = L('g8'); q = LE('g8') - a
    sky(c, SKY, SKY2); cloud(c, 400, 200, 1.4); cloud(c, 1300, 150, 1.1); ground(c, 800, GRASS)
    office(c, 300, 800, 0.8, "POST OFFICE", key='g8o', f=f); house(c, 1600, 800, 0.9, lit=True, key='g8h', f=f)
    u = ease(seg(t, a + q * 0.2, a + q * 0.9))
    pts = [(480, 700), (800, 560), (1150, 640), (1480, 700)]
    c.new_path(); c.move_to(*pts[0]); c.curve_to(*pts[1], *pts[2], *pts[3]); rgb(c, CORAL); c.set_line_width(12); c.set_dash([6, 26]); c.set_line_cap(cairo.LINE_CAP_ROUND); c.stroke(); c.set_dash([])
    v = u; bx = (1 - v) ** 3 * pts[0][0] + 3 * (1 - v) ** 2 * v * pts[1][0] + 3 * (1 - v) * v * v * pts[2][0] + v ** 3 * pts[3][0]
    by = (1 - v) ** 3 * pts[0][1] + 3 * (1 - v) ** 2 * v * pts[1][1] + 3 * (1 - v) * v * v * pts[2][1] + v ** 3 * pts[3][1]
    parcel(c, bx, by - 70, 0.5, 'g8b', f, face='grin', look=(0.8, 0), eyes='big', rot=0.08 * math.sin(g * 6))
    env(c, 1300, 300 + bob(g, 2, 6), 0.62, 'g8e', f, face='grin', eyes='big', look=(0.5, 0.8), addr=US)
    rrect(c, 1300 - 161 + 2, 300 - 105 + 4, 124, 60, 10); rgb(c, GOLD); c.set_line_width(8 + 3 * math.sin(g * 6)); c.stroke()
    sign(c, 1040, 180, "THE RETURN ADDRESS IS THE DESTINATION", GOLD, INK, size=40, k=pop(t, a + q * 0.55))
    lower(c, t, a + 0.3, [("PRIORITY MAIL ", GOLD), ("OR ", CREAM), ("GROUND ADVANTAGE", GOLD)])


def g9(c, t, f, g):
    a = L('g9'); q = LE('g9') - a
    sky(c, hx('F7A072'), hx('FBD9A0')); ground(c, 860, hx('7D9A6A'))
    house(c, 1100, 860, 1.9, lit=True, key='g9h', f=f)
    c.rectangle(1030, 860, 140, 16); fs(c, hx('8A5A3C'), 5)
    phone(c, 420, 520, 0.8, pop(t, a + q * 0.1))
    if t > a + q * 0.12:
        fit(c, "NO MESSAGE", 420, 500, 40, 190, ARCHD); fit(c, "NO EMAIL", 420, 560, 40, 190, ARCHD); fit(c, "NO CALL", 420, 620, 40, 190, ARCHD)
    kb = eout(seg(t, a + q * 0.78, a + q * 0.95))
    parcel(c, 1100, lerp(-200, 790, kb), 0.55, 'g9b', f, face='grin', look=(0, -0.5), eyes='big')
    if kb >= 1: sparkle(c, 1260, 700, 30 + 8 * math.sin(g * 6), GOLD); sparkle(c, 960, 730, 22 + 6 * math.sin(g * 5), WHITE)
    panel(c, 960, 190, 1500, 170, '"THE ONLY WAY TO KNOW IS IF YOU RECEIVE A GIFT"', 54, pop(t, a + q * 0.5), CREAM, sub="USPS Operation Santa, frequently asked questions")


def g10(c, t, f, g):
    a = L('g10'); q = LE('g10') - a; t2 = L('g10', 1); q2 = LE('g10', 1) - t2
    room(c, g)
    phone(c, 960, 560, 1.55)
    fit(c, "YOUR LETTERS", 960, 250, 40, 360, WEBBAR)
    thumb(c, 840, 420, 0.8, 'ours', f)
    rrect(c, 930, 350, 190, 60, 12); rgb(c, hx('E3E8F2')); c.fill(); fit(c, "TRACKING No.", 1025, 392, 26, 170, ARCHD)
    kx = seg(t, a + q * 0.25, a + q * 0.45); cross(c, 1025, 380, 1.3, kx)
    rrect(c, 790, 560, 340, 200, 14); rgb(c, hx('D5DBE8')); c.fill()
    for i in range(4): c.new_path(); c.move_to(790, 600 + i * 44); c.line_to(1130, 590 + i * 44); rgb(c, WHITE); c.set_line_width(6); c.stroke()
    kh = pop(t, a + q * 0.62); rrect(c, 790, 560, 340, 200, 14); rgb(c, INK, 0.8 * clamp(kh)); c.fill(); fit(c, "ADDRESS HIDDEN", 960, 672, 36, 300, GOLD, a=clamp(kh))
    kd = seg(t, t2 + q2 * 0.62, t2 + q2 * 0.75)
    rrect(c, 790, 810, 340, 90, 40); rgb(c, lerp3(hx('C9CEDC'), hx('3BB273'), kd)); c.fill(); fit(c, "STATUS: ..." if kd < 0.5 else "DELIVERED", 960, 870, 44, 300, WHITE if kd >= 0.5 else INK)
    if kd >= 1: sparkle(c, 1160, 800, 30 + 8 * math.sin(g * 6), GOLD)
    person(c, 380, 1040, 1.15, 'g10p', f, lh=(-50, -50), rh=(110, -120), shirt=TEAL, look=(0.9, -0.3), face='flat' if kd < 1 else 'grin')
    panel(c, 1540, 400, 560, 190, "NO TRACKING", 70, pop(t, a + q * 0.3) * (1 - seg(t, t2 + q2 * 0.5, t2 + q2 * 0.6)), CORAL, sub="it would show where the child lives")
    panel(c, 1540, 400, 560, 190, "DELIVERED", 84, pop(t, t2 + q2 * 0.75), hx('7CF2C0'), sub="one word is all the stranger gets")


FN = {k: v for k, v in list(globals().items()) if callable(v) and k in ('g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8', 'g9', 'g10')}
