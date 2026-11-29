# Where It Goes, long-form 1: the Rockefeller Center Christmas tree, from a yard upstate to a Habitat home.
# 16:9, 24 fps. Render: STUDIO_W=1920 STUDIO_H=1080 STUDIO_FPS=24 python3 make.py render
from lfkit import *
FN = {}
import importlib
for _m in ('sc_open', 'sc_cut', 'sc_raise', 'sc_hist', 'sc_mill', 'sc_home'):
    try:
        FN.update(importlib.import_module(_m).FN)
    except ModuleNotFoundError as e:
        if e.name != _m: raise
draw = make_draw(FN)
