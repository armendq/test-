from k2 import *
from sc_n import LABELS, TINT

# ---------- part 6: after Christmas ----------

def e1(c, t, f, g):
    a = L('e1'); q = LE('e1') - a; t2 = L('e1', 1); q2 = LE('e1', 1) - t2
    mailroom(c, g, 720, dim=0.25)
    browser(c, 1060, 150, 700, 440, k=1.0)
    for n in range(6): thumb(c, 1200 + (n % 3) * 200, 330 + (n // 3) * 170, 0.6, ('e1', n), f, a=1 - 0.6 * seg(t, a + q * 0.5, a + q * 0.8))
    rubber(c, 1410, 380, "CLOSED", seg(t, a + q * 0.55, a + q * 0.8), size=110)
    env(c, 600, 620 + bob(g, 2, 6), 1.3, 'e1', f, face='flat' if t < t2 else 'o', eyes='big', look=(0.8, -0.5), addr=US, retbar=1, slit=1, rot=-0.03)
    title(c, t, t2 + 0.05, "WHERE IS THE PAPER NOW?", y=120, size=92, x=1100)


def e2(c, t, f, g):
    a = L('e2'); q = LE('e2') - a; t2 = L('e2', 1); q2 = LE('e2', 1) - t2
    mailroom(c, g, 720, dim=0.3)
    fade = 1 - 0.85 * ease(seg(t, a + q * 0.55, t2 + q2))
    env(c, 520, 640 + bob(g, 2, 4), 1.25, 'e2', f, face='flat', eyes='closed' if fade < 0.6 else 'big', look=(0.6, -0.4), addr=US, retbar=1, slit=1, rot=-0.03, a=fade)
    if fade < 0.95:
        rrect(c, 520 - 330, 640 - 218, 660, 436, 6); rgb(c, CREAM, 0.5 * (1 - fade)); c.set_line_width(5); c.set_dash([16, 14]); c.stroke(); c.set_dash([])
    panel(c, 1300, 420, 1040, 300, '"WE DON\'T KEEP ANY PHYSICAL LETTERS', 46, pop(t, a + q * 0.3), CREAM, sub="USPS Operation Santa, frequently asked questions")
    if t > a + q * 0.3 + 0.2: fit(c, 'AFTER THE SEASON IS OVER"', 1300, 470, 46, 980, CREAM)
    lower(c, t, t2 + 0.2, [("ADOPTED OR NOT: ", CREAM), ("NOBODY GETS THEIRS BACK", GOLD)])


def e3(c, t, f, g):
    a = L('e3'); q = LE('e3') - a; t2 = L('e3', 1); q2 = LE('e3', 1) - t2
    north(c, g, 800)
    env(c, 330, 600, 0.8, 'e3us', f, face=None, addr=US, retbar=1, slit=1, a=0.16)
    sign(c, 330, 830, "U.S.: NOT KEPT", INK, CREAM, size=36)
    kf = seg(t, a + q * 0.35, a + q * 0.9)
    for i in range(5):
        env(c, 800 + i * 150, 560 + (i % 2) * 60, 0.4, ('e3old', i), f, face=None, addr=["JOULUPUKKI"] if i % 2 else ["SANTA", "FINLAND"], ret=False, col=TINT[4], rot=0.2 * (i - 2), a=max(0.0, 1 - clamp(kf * 5 - i * 0.7)) * (1 - seg(t, t2 - 0.2, t2 + 0.2)))
    panel(c, 1100, 250, 900, 180, "BEFORE 1997: DESTROYED", 62, pop(t, a + q * 0.3) * (1 - seg(t, t2 - 0.2, t2 + 0.2)), CORAL, sub="there was nowhere to store them")
    k2_ = pop(t, t2 + q2 * 0.15)
    if k2_ > 0.01:
        for i in range(2): person(c, 980 + i * 520, 1020, 0.9 * k2_, ('e3a', i), f, lh=(-50, -60), rh=(60, -150), shirt=(hx('4C6FA8'), hx('8A4FB0'))[i], look=(0.8 - 1.6 * i, -0.6), face='grin')
        kb = pop(t, t2 + q2 * 0.45)
        c.save(); c.translate(1240, 640); c.scale(kb, kb); rrect(c, -150, -170, 300, 300, 12); fs(c, ARCH, 9); rrect(c, -110, -110, 220, 120, 8); rgb(c, PAPERW); c.fill(); fit(c, "SANTA'S", 0, -64, 34, 200, INK); fit(c, "LETTERS", 0, -22, 34, 200, INK); c.restore()
        c.new_path(); c.arc(1240, 330, 60 * pop(t, t2 + q2 * 0.3), 0, 2 * math.pi); fs(c, GOLD, 8); glow(c, 1240, 330, 220, GOLD, 0.3 * k2_)
        lower(c, t, t2 + q2 * 0.5, [("ARCHIVISTS IN NORTHERN FINLAND: ", CREAM), ("HE DESERVES HIS OWN ARCHIVE", GOLD)])
    env(c, 1700, 600 + bob(g, 2, 6), 0.5, 'e3fi', f, face='o' if t < t2 else 'grin', eyes='big', look=(-0.8, 0), addr=LABELS[4], col=TINT[4], rot=0.04)


def e4(c, t, f, g):
    a = L('e4'); q = LE('e4') - a
    u = ease(seg(t, a + q * 0.45, a + q * 0.9))
    archive(c, g, hi=2026, hik=u, y0=290)
    # window: seasons pass outside while the letter stays the same
    wx, wy = 1130, 290 + 250 * 2 + 4; ww = 620
    yr = (t - a) * 0.9; ph = yr % 1.0; col = lerp3(SNOW, hx('8FD08A'), 0.5 - 0.5 * math.cos(ph * 2 * math.pi))
    rrect(c, wx, wy, ww, 190, 10); fs(c, lerp3(hx('55617E'), SKY, 0.5 - 0.5 * math.cos(ph * 2 * math.pi)), 8); c.rectangle(wx + 4, wy + 120, ww - 8, 66); rgb(c, col); c.fill()
    for i_ in range(5): minitree(c, wx + 70 + i_ * 120, wy + 150, 0.9 - 0.2 * (i_ % 2), PINE)
    for i_ in (1, 2): c.move_to(wx + ww * i_ / 3, wy); c.line_to(wx + ww * i_ / 3, wy + 190)
    rgb(c, INK); c.set_line_width(6); c.stroke()
    sign(c, wx + ww / 2, wy - 34, 'YEARS PASS. THE LETTERS STAY.', INK, CREAM, size=30, k=pop(t, a + q * 0.95))
    # the Finnish twin gets an archive reference and slides into the 2026 box
    bx = 120 + 5 * 142 + 61; by = 290 + 500 + 110
    ex = lerp(700, bx, u); ey = lerp(470, by - 30, u); s = lerp(1.25, 0.2, u)
    kt = pop(t, a + q * 0.25)
    env(c, ex, ey + bob(g, 2, 5) * (1 - u), s, 'e4', f, face='grin' if u < 0.8 else 'smile', eyes='big', look=(0.6, 0.6), addr=LABELS[4], col=TINT[4], rot=-0.03 * (1 - u), a=1 - seg(u, 0.9, 1.0))
    if kt > 0.01 and u < 0.5: sign(c, ex + 250, ey - 250, "ARCHIVE REF.", GOLD, INK, size=44, k=kt, rot=0.06)
    te = a + q * 0.92
    title(c, t, a + q * 0.5, "FINLAND'S NATIONAL ARCHIVES", y=118, size=92)
    sign(c, 960, 228, "SINCE 1997", INK, GOLD, size=64, k=pop(t, a + q * 0.62))


FN = {k: v for k, v in list(globals().items()) if callable(v) and k in ('e1', 'e2', 'e3', 'e4')}
