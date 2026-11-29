from lfkit import *
from sc_cut import lying, clock

# ---------- part 3: raising it and lighting it ----------

def r1(c, t, f, g):
    d = D('r1')
    plaza(c, g, False, 760)
    bobv = 10 * math.sin(g * 1.6)
    fx = 1330; fy = lerp(770, 560, ease(seg(t, 0.4, 3.0))) + bobv
    tx = lerp(700, -900, ein(seg(t, 2.2, d)))
    flatbed(c, tx, 930, 0.86, g if t > 2.2 else 0, f, 1000, CORAL, light=False)
    crane(c, 1650, 760, fx - 400, fy - 60, 1.0, GOLD, 700)
    lying(c, fx, fy, 0.78, 'r1', f, g, face='o', eyes='big', look=(0.3, 0.7))
    kk = pop(t, L('r1') + (LE('r1') - L('r1')) * 0.7)
    if kk > 0.01:
        c.move_to(1420, fy + 30); c.line_to(1420, 756); rgb(c, INK); c.set_line_width(6); c.set_dash([10, 8]); c.stroke(); c.set_dash([])
        sign(c, 1560, (fy + 790) / 2, "A FEW FEET UP", GOLD, INK, 40, k=kk)
    lower(c, t, L('r1') + 0.4, [("LIFTED OFF THE TRUCK, ", CREAM), ("HELD SIDEWAYS", GOLD)])


def trunkend(c, x, y, r, hole=0.0, spike=0.0):
    """big close-up of the bottom of the trunk, seen from the side: bark from the left, cut face on the right"""
    c.rectangle(-20, y - r, x + 20, 2 * r); fs(c, BARK, 12)
    for i in range(7):
        yy = y - r + (i + 0.5) * 2 * r / 7; c.move_to(0, yy); c.curve_to(x * 0.3, yy - 14, x * 0.6, yy + 14, x - 30, yy); rgb(c, BARKD); c.set_line_width(7); c.stroke()
    c.save(); c.translate(x, y); c.scale(0.34, 1); c.new_path(); c.arc(0, 0, r, 0, 2 * math.pi); c.restore(); fs(c, LUM, 12)
    for q in (0.75, 0.52, 0.3):
        c.save(); c.translate(x, y); c.scale(0.34, 1); c.new_path(); c.arc(0, 0, r * q, 0, 2 * math.pi); c.restore(); rgb(c, LUMD); c.set_line_width(6); c.stroke()
    if hole > 0.01:
        c.save(); c.translate(x, y); c.scale(0.34, 1); c.new_path(); c.arc(0, 0, r * 0.2 * hole, 0, 2 * math.pi); c.restore(); rgb(c, BARKD); c.fill()
    if spike > 0.01:
        sx = x + lerp(520, 150, spike)
        c.new_path(); c.move_to(x - 10, y); c.line_to(sx - 80, y - 26); c.line_to(sx, y - 26); c.line_to(sx, y + 26); c.line_to(sx - 80, y + 26); c.close_path(); fs(c, STEEL, 9)
        c.rectangle(sx, y - 44, 26, 88); fs(c, IRON, 8)
        return sx + 26
    return None


def r2(c, t, f, g):
    a = L('r2'); q = LE('r2') - a
    sky(c, hx('8FD0F2'), hx('E6F6FF')); ground(c, 860, hx('C9CED9'))
    kd = seg(t, a + q * 0.1, a + q * 0.5); ks = eout(seg(t, a + q * 0.62, a + q * 0.95))
    trunkend(c, 900, 520, 230, hole=kd, spike=ks)
    facef(c, 380, 520, 120, 'o', (0.9, 0), 'big')
    if kd < 1 and t > a:
        dx = 1500 - 380 * ease(seg(t, a, a + q * 0.2)); j = 4 * math.sin(g * 70)
        rrect(c, dx + j, 440, 330, 160, 30); fs(c, TEAL, 9); c.rectangle(dx + 180 + j, 590, 90, 190); fs(c, TEAL, 9)
        c.rectangle(dx - 200 + j, 508, 200, 24); fs(c, STEEL, 7)
        for i in range(6):
            r_ = jr(('r2', i), f, 2); c.new_path(); c.arc(930 + r_.uniform(0, 120), 520 + r_.uniform(-90, 90), r_.uniform(4, 9), 0, 2 * math.pi); rgb(c, LUM); c.fill()
    lower(c, t, a + 0.3, [("A HOLE IN THE TRUNK, ", CREAM), ("THEN A LONG SPIKE", GOLD)])


def hammer(c, x, y, ang, s=1.0):
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s)
    c.rectangle(-10, -260, 20, 260); fs(c, WOOD, 7); rrect(c, -70, -320, 140, 76, 12); fs(c, IRON, 8); c.restore()


def r3(c, t, f, g):
    a = L('r3'); q = LE('r3') - a
    sky(c, hx('8FD0F2'), hx('E6F6FF')); ground(c, 860, hx('C9CED9'))
    ph = (t - a - 0.4) * 1.5; hit = ph % 1.0; n = max(0, min(4, int(ph))) if t > a + 0.4 else 0
    sw = -1.9 + 1.9 * ein(seg(hit, 0.35, 0.8)) if t > a + 0.4 else -1.2
    end = trunkend(c, 620, 520, 230, hole=1.0, spike=0.55 + 0.1 * n)
    facef(c, 250, 520, 110, 'o' if hit > 0.8 else 'flat', (0.9, 0), 'big')
    px = end + 250
    person(c, px, 862, 1.25, 'r3a', f, lh=(-120, -170), rh=(-90, -200), shirt=CORAL, look=(-0.8, 0))
    person(c, px + 260, 862, 0.85, 'r3b', f, lh=(-60, -150), rh=(70, -170), shirt=GOLD, look=(-0.8, -0.2), face='grin')
    hammer(c, px - 110, 520 + 20, sw - 0.1, 1.1)
    if hit > 0.8 and t > a + 0.4:
        for i in range(6):
            aa = i * math.pi / 3; c.move_to(end + 30 + math.cos(aa) * 40, 520 + math.sin(aa) * 40); c.line_to(end + 30 + math.cos(aa) * 90, 520 + math.sin(aa) * 90); rgb(c, GOLD); c.set_line_width(9); c.stroke()
    lower(c, t, a + 0.4, [("THE DONOR FAMILY ", CREAM), ("HELPS SWING THE SLEDGEHAMMER", GOLD)], t1=a + q * 0.66)
    title(c, t, a + q * 0.68, "A YEARLY TRADITION", 150, 86, GOLD)


def anchors(c, tx, ty, k, floor=760):
    if k <= 0.01: return
    for sg in (-1, 1):
        ax = tx + sg * 620; x1 = lerp(tx, ax, k); y1 = lerp(ty, floor + 60, k)
        c.move_to(tx, ty); c.line_to(x1, y1); rgb(c, INK); c.set_line_width(5); c.stroke()
        if k > 0.95: rrect(c, ax - 34, floor + 44, 68, 34, 8); fs(c, IRON, 7)


def r4(c, t, f, g):
    t2 = L('r4', 1); k = ease(seg(t, L('r4') + 0.2, t2 - 0.4))
    plaza(c, g, False, 760)
    rot = lerp(-math.pi / 2, 0, k); fx = lerp(1330, 960, k); fy = lerp(560, 790, k); s = 0.74
    hkx = fx + 520 * s * math.sin(rot); hky = fy - 520 * s * math.cos(rot)
    crane(c, 1680, 760, hkx, hky - 40 * (1 - k), 1.0, GOLD, 720)
    c.rectangle(960 - 70, 770, 140, 40); fs(c, IRON, 8)
    ka = ease(seg(t, t2, t2 + 1.2))
    anchors(c, 960, 790 - 400 * s, ka)
    spruce(c, fx, fy, s, 'r4', f, face='smile' if k > 0.95 else 'o', eyes='dot' if k > 0.95 else 'big', look=(0, -0.3), rot=rot, tied=1.0 - 0.999 * ease(seg(t, t2 + 1.0, t2 + 2.2)))
    lower(c, t, L('r4') + 0.3, [("STOOD UP ", GOLD), ("AND SET IN ITS STAND", CREAM)], t1=t2)
    lower(c, t, t2 + 0.3, [("CABLES ", GOLD), ("HOLD IT STEADY", CREAM)])


def r4b(c, t, f, g):
    a = L('r4b'); q = LE('r4b') - a
    plaza(c, g, False, 880)
    anchors(c, 760, 910 - 340, 1.0, 880)
    spruce(c, 760, 910, 0.86, 'r4b', f, face='grin', eyes='closed')
    kw = seg(t, a + q * 0.45, a + q * 0.95)
    rrect(c, 1250, 610, 330, 290, 30); fs(c, hx('5CC8F2'), 9); c.rectangle(1258, 618 + 274 * kw, 314, max(0, 274 * (1 - kw))); rgb(c, hx('2E9BD6')); c.fill()
    c.move_to(1250, 850); c.curve_to(1100, 920, 950, 920, 800, 900); rgb(c, INK); c.set_line_width(18); c.stroke()
    c.move_to(1250, 850); c.curve_to(1100, 920, 950, 920, 800, 900); rgb(c, TEAL); c.set_line_width(9); c.stroke()
    panel(c, 1415, 380, 560, 220, f"{int(90 * kw)} GAL", 130, pop(t, a + q * 0.4), GOLD, "of water when first set up")
    lower(c, t, a + 0.3, "A FRESH-CUT TREE IS THIRSTY")


def scaff(c, x, y, w, levels, k, lh=120):
    for i in range(levels):
        kk = clamp(k * levels - i)
        if kk <= 0.01: continue
        yy = y - i * lh; ww = w - i * 70
        for sg in (-1, 1):
            c.move_to(x + sg * ww / 2, yy); c.line_to(x + sg * ww / 2, yy - lh * kk); rgb(c, STEEL); c.set_line_width(9); c.stroke()
            c.move_to(x + sg * ww / 2, yy); c.line_to(x + sg * (ww / 2 - 70), yy - lh * kk); rgb(c, STEEL, 0.6); c.set_line_width(5); c.stroke()
        if kk > 0.9: c.rectangle(x - ww / 2 - 12, yy - lh - 8, ww + 24, 16); fs(c, WOOD, 6)


def r5(c, t, f, g):
    d = D('r5'); k = seg(t, 0.3, d - 1.0)
    plaza(c, g, False, 880)
    scaff(c, 960, 910, 860, 6, k, 128)
    spruce(c, 960, 910, 0.86, 'r5', f, face='smile', eyes='dot', look=(0.5 * math.sin(g * 1.5), -0.3))
    for i, (lv, sg) in enumerate(((1, -1), (2, 1), (4, -1))):
        if k * 6 > lv + 0.4:
            ww = 860 - lv * 70
            person(c, 960 + sg * (ww / 2 - 30), 910 - lv * 128 - 8, 0.46, ('r5', i), f, lh=(-60 * sg, -120), rh=(50, -60), shirt=(ORANGE, TEAL, CORAL)[i], hat='hard', look=(-sg * 0.8, 0))
    lower(c, t, L('r5') + 0.3, [("SCAFFOLDING, ", GOLD), ("LEVEL AFTER LEVEL", CREAM)])


def spool(c, x, y, r, g, k=1.0):
    if k <= 0.01: return
    c.save(); c.translate(x, y); c.scale(k, k)
    c.new_path(); c.arc(0, 0, r, 0, 2 * math.pi); fs(c, WOOD, 9); c.new_path(); c.arc(0, 0, r * 0.72, 0, 2 * math.pi); fs(c, hx('2F7D57'), 7)
    for i in range(6):
        a = g * 2 + i * math.pi / 3; c.move_to(0, 0); c.line_to(math.cos(a) * r * 0.7, math.sin(a) * r * 0.7); rgb(c, INK, 0.5); c.set_line_width(4); c.stroke()
    c.new_path(); c.arc(0, 0, r * 0.2, 0, 2 * math.pi); fs(c, IRON, 6); c.restore()


def r6(c, t, f, g):
    a = L('r6'); q = LE('r6') - a; k = ease(seg(t, a + 0.2, a + q * 0.8))
    plaza(c, g, True, 880, dim=0.25 * (1 - k))
    spruce(c, 720, 912, 0.88, 'r6', f, face='grin' if k > 0.6 else 'smile', eyes='big', look=(0.6, 0), lights=k, g=g)
    panel(c, 1400, 300, 700, 240, num(50000 * k) + ("+" if k > 0.99 else ""), 150, pop(t, a + 0.3), GOLD, "LED lights on this year's tree")
    spool(c, 1210, 640, 110, g, pop(t, a + q * 0.62))
    panel(c, 1560, 640, 430, 190, "5 MILES", 104, pop(t, a + q * 0.68), CREAM, "of wire, about")


def r7(c, t, f, g):
    t2 = L('r7', 1); q = LE('r7', 1) - t2
    sky(c, hx('1B2450'), hx('2E2A66'))
    calendar(c, 260, 300, 1.25, "SWITCH TO LED", "2007", pop(t, L('r7') + 0.6), CORAL)
    k1 = ease(seg(t, t2 + q * 0.42, t2 + q * 0.6)); k2 = ease(seg(t, t2 + q * 0.78, t2 + q * 0.95))
    base = 860; sc = 0.17
    c.move_to(620, base); c.line_to(1800, base); rgb(c, CREAM); c.set_line_width(6); c.stroke()
    h1 = 3510 * sc * k1; h2 = 1297 * sc * k2
    rrect(c, 760, base - max(12, h1), 300, max(12, h1), 14); fs(c, CORAL, 8)
    rrect(c, 1300, base - max(12, h2), 300, max(12, h2), 14); fs(c, GREEN, 8)
    if k1 > 0.02: txt(c, num(3510 * k1), 910, base - h1 - 24, 84, CREAM)
    if k2 > 0.02: txt(c, num(1297 * k2), 1450, base - h2 - 24, 84, GOLD)
    txt(c, "BEFORE", 910, base + 62, 44, CREAM); txt(c, "WITH LEDs", 1450, base + 62, 44, CREAM)
    title(c, t, t2 + 0.3, "KILOWATT-HOURS PER DAY", 110, 64, GOLD, x=1190)
    credit(c, "Source: NBC New York", seg(t, t2, t2 + 0.5))


def bigstar(c, x, y, r, g, k=1.0, n=14):
    if k <= 0.01: return
    c.save(); c.translate(x, y); c.scale(k, k); c.rotate(0.05 * math.sin(g))
    c.new_path(); c.arc(0, 0, r * 1.5, 0, 2 * math.pi); rgb(c, GOLD, 0.14); c.fill()
    star5(c, 0, 0, r, CREAM, 8, n, 0.36); star5(c, 0, 0, r * 0.62, GOLD, 6, n, 0.5)
    for i in range(6):
        a = g * 1.3 + i * math.pi / 3; sparkle(c, math.cos(a) * r * 0.8, math.sin(a) * r * 0.8, 16 + 8 * math.sin(g * 5 + i), WHITE, 0.9)
    c.restore()


def r8(c, t, f, g):
    a = L('r8'); q = LE('r8') - a
    sky(c, NIGHT, NIGHT2); stars(c, g, 50, 6, 900)
    spruce(c, 560, 1643, 1.1, 'r8', f, face='grin', eyes='big', look=(0, -0.9), lights=1.0, g=g, fy=-675, facer=56)
    bigstar(c, 560, 400, 170, g, pop(t, 0.3, 0.5))
    panel(c, 1380, 250, 640, 200, "900 LB", 130, pop(t, a + q * 0.28), GOLD)
    panel(c, 1380, 490, 640, 200, "9 FT+ ACROSS", 100, pop(t, a + q * 0.52), CREAM)
    panel(c, 1380, 740, 640, 220, "3,000,000", 124, pop(t, a + q * 0.78), GOLD, "crystals")


def r8b(c, t, f, g):
    a = L('r8b'); q = LE('r8b') - a
    sky(c, NIGHT, NIGHT2); stars(c, g, 50, 6, 900)
    c.move_to(260, 700); c.line_to(1660, 700); rgb(c, CREAM); c.set_line_width(8); c.stroke()
    k1 = pop(t, a + q * 0.3); k2 = pop(t, a + q * 0.72)
    bigstar(c, 560, 470, 120, g, k1, 8); calendar(c, 560, 850, 0.9, "FIRST CRYSTAL STAR", "2004", k1, CORAL)
    bigstar(c, 1360, 440, 170, g, k2, 14); calendar(c, 1360, 850, 0.9, "CURRENT STAR", "2018", k2, GOLDD)


def r9(c, t, f, g):
    t2 = L('r9', 1); q = LE('r9', 1) - t2
    sky(c, NIGHT, NIGHT2); stars(c, g, 30, 6, 900)
    kx = ease(seg(t, t2 - 0.2, t2 + 0.8))
    # x-ray tree
    c.new_path(); c.move_to(960 - 330, 960); c.line_to(960, 250); c.line_to(960 + 330, 960); c.close_path(); rgb(c, SPR, 1 - 0.55 * kx); c.fill_preserve(); rgb(c, INK); c.set_line_width(9); c.stroke()
    c.rectangle(940, 960, 40, 80); fs(c, BARK, 8)
    if kx > 0.01:
        c.rectangle(960 - 13, 250 + 30, 26, 780 * kx); rgb(c, STEEL); c.fill_preserve(); rgb(c, INK); c.set_line_width(6); c.stroke()
        for i in range(3):
            u = (t * 0.9 + i / 3) % 1; yy = 330 + u * 520
            c.move_to(960 + 60, yy); c.line_to(960 + 60, yy + 60); c.line_to(960 + 44, yy + 44); c.move_to(960 + 60, yy + 60); c.line_to(960 + 76, yy + 44); rgb(c, GOLD, kx * (1 - u)); c.set_line_width(8); c.stroke()
    facef(c, 960 - 150, 760, 70, 'grin' if kx > 0.5 else 'o', (0.6, -0.6), 'big')
    bigstar(c, 960, 210, 130, g, 1.0)
    title(c, t, L('r9') + 1.2, "THE TREE DOES NOT CARRY THE STAR", 1000, 62, CREAM, t1=t2 + q * 0.4)
    title(c, t, t2 + q * 0.42, "A PIPE DOWN THE CENTER DOES", 1000, 68, GOLD)
    if kx > 0.5: sign(c, 1330, 560, "PIPE", GOLD, INK, 50, k=pop(t, t2 + 0.9)); c.move_to(1250, 560); c.line_to(990, 560); rgb(c, GOLD); c.set_line_width(6); c.stroke()


def peek(c, f, g, face='grin', eyes='big', look=(0, -0.6), x=1700, s=0.5, k=1.0):
    """the animated hero peeking up from the bottom edge of a real photo"""
    spruce(c, x, H + 620 * s - 330 * s * k, s, 'pk', f, face=face, eyes=eyes, look=look, lights=1.0, g=g, star=1.0)


def r10(c, t, f, g):
    d = D('r10'); t2 = L('r10', 1)
    fullphoto(c, t, d, 'tree2021', 1.25, 1.36, 0.34, 0.2)
    real_tag(c, 230, 110, pop(t, 0.5))
    peek(c, f, g, x=1640, k=eout(seg(t, 0.6, 1.3)))
    credit(c, "The 2021 tree. Photo: Anthony Quintano, CC BY 2.0", seg(t, 0.6, 1.0), x=60, y=1040)
    calendar(c, 330, 420, 1.15, "LIGHTS ON", "DEC 2", pop(t, L('r10') + 0.5), CORAL, "2026, a Wednesday")
    lower(c, t, t2 + 0.3, [("CHRISTMAS DAY: ", GOLD), ("LIT FOR ALL 24 HOURS", CREAM)], y=950)


def bulb(c, x, y, s, col, hookk=0.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    c.new_path(); c.arc(0, 20, 46, 0, 2 * math.pi); fs(c, col, 7); c.rectangle(-18, -44, 36, 30); fs(c, STEEL, 6)
    c.new_path(); c.arc(-14, 8, 12, 0, 2 * math.pi); rgb(c, WHITE, 0.6); c.fill()
    if hookk > 0.01:
        c.new_path(); c.arc(0, -64, 20 * hookk, math.pi * 0.2, math.pi * 1.9); rgb(c, GOLD); c.set_line_width(7); c.stroke()
    c.restore()


def r11(c, t, f, g):
    d = D('r11'); a = L('r11'); q = LE('r11') - a
    fullphoto(c, t, d, 'snow2020', 1.02, 1.12, 0.52, 0.5)
    real_tag(c, 230, 110, pop(t, 0.4))
    peek(c, f, g, x=330, s=0.46, k=eout(seg(t, 0.5, 1.2)), look=(0.6, -0.6))
    credit(c, "The 2020 tree in a snowstorm. Photo: Anthony Quintano, CC BY 2.0", seg(t, 0.5, 0.9))
    tb = a + q * 0.5
    for i, col in enumerate((CORAL, GOLD, TEAL, PINK)):
        kk = pop(t, tb + i * 0.18)
        if kk > 0.01: bulb(c, 1250 + i * 150, 330 + 14 * math.sin(g * 2 + i), 1.2 * kk, col, seg(t, tb + 0.9, tb + 1.4))
    lower(c, t, a + 0.3, [("NEW LIGHTS ", GOLD), ("EVERY YEAR", CREAM)], t1=tb, y=950, x=640)
    lower(c, t, tb + 0.2, [("OLD BULBS ", CREAM), ("BECAME ORNAMENTS", GOLD)], y=950, x=640)


FN = dict(r1=r1, r2=r2, r3=r3, r4=r4, r4b=r4b, r5=r5, r6=r6, r7=r7, r8=r8, r8b=r8b, r9=r9, r10=r10, r11=r11)
