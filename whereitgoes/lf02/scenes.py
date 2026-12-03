# Where It Goes, long-form 2: the letter to Santa. 16:9, 24 fps.
# Render: STUDIO_W=1920 STUDIO_H=1080 STUDIO_FPS=24 python3 make.py render
from lfkit import *
FN = {}
import importlib
for _m in ('sc_a', 'sc_m', 'sc_s', 'sc_g', 'sc_n', 'sc_e'):
    try:
        FN.update(importlib.import_module(_m).FN)
    except ModuleNotFoundError as e:
        if e.name != _m: raise
draw = make_draw(FN)
