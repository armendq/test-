"""mids.py a b [frac] -> the times at frac (default 0.5) of every shot from index a to b-1 (for render.py sheet)"""
import json, sys
C = json.load(open('cuts.json')); cuts = C['cuts'] + [C['end']]; a, b = int(sys.argv[1]), int(sys.argv[2]); f = float(sys.argv[3]) if len(sys.argv) > 3 else 0.5
print(' '.join(f'{cuts[i] + (cuts[i + 1] - cuts[i]) * f:.2f}' for i in range(a, min(b, len(C['names'])))))
