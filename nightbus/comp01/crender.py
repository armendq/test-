"""Compilation render wrapper for one Night Bus ride.
usage (cwd = ride work folder): python3 crender.py <ride no> "<ride name>" <make.py args...>
- drops the old vote lines ("Fox, owl or ghost? You pick.") from the cliffhanger captions,
- draws the ride marker ("Ride 3 of 12 · the owl") for the first seconds of the ride,
- ride 12 swaps the closing question for the clue line.
"""
import sys, os, re
sys.path.insert(0, os.getcwd())
RIDE, NAME = int(sys.argv[1]), sys.argv[2]
sys.argv = [sys.argv[0]] + sys.argv[3:]
import cairocffi as cairo
import base
from lib import W, H, ease, seg, rgb, rrect, GOLD
_cap2 = base.cap2
VOTE = re.compile(r".+, .+ or .+[?!]")
SWAP = {"Someone left a lantern behind.": "A lantern, left on the bench."} if RIDE == 12 else {}


def cap2(c, t, t0, lines, **kw):
    if any(VOTE.match(s) for s in lines): return
    _cap2(c, t, t0, [SWAP.get(s, s) for s in lines], **kw)


base.cap2 = cap2
import scenes
_draw = scenes.draw
HOLD = 3.2


def marker(c, g):
    if g > HOLD: return
    a = 1 - ease(seg(g, HOLD - 0.4, HOLD))
    if RIDE > 1: a *= ease(seg(g, 0.0, 0.3))
    s = f"Ride {RIDE} of 12  ·  {NAME}"
    if RIDE == 1: s = f"The Night Bus  ·  Ride 1 of 12"
    c.save()
    c.select_font_face(base.SERIF, cairo.FONT_SLANT_ITALIC, cairo.FONT_WEIGHT_BOLD); c.set_font_size(54)
    w = c.text_extents(s)[4]; y = 1640
    rrect(c, W / 2 - w / 2 - 36, y - 52, w + 72, 78, 39); rgb(c, base.NAVY, 0.86 * a); c.fill_preserve()
    rgb(c, GOLD, 0.9 * a); c.set_line_width(3); c.stroke()
    rgb(c, base.CREAMT, a); c.move_to(W / 2 - w / 2, y); c.show_text(s); c.new_path()
    c.restore()


def draw(c, g, f):
    c.save(); _draw(c, g, f); c.restore()
    c.identity_matrix(); c.reset_clip()
    marker(c, g)


scenes.draw = draw
import make  # runs main() with the remaining arguments
