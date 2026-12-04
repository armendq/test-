"""geo_prep.py <natural-earth-dir> -> geo.json: outlines for the two maps of the film, from Natural Earth (public domain).
eu: country rings inside lon -6..12, lat 41..54.5 (1:50m). jura: France and Switzerland rings, lakes and the Doubs and Rhone inside
lon 5.0..7.5, lat 45.85..47.65 (1:10m). Present-day borders. Run with python3 -I."""
import json, sys
D = sys.argv[1].rstrip('/') + '/'
def rings(g):
    if not g: return []
    return [p[0] for p in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']])]
def lines(g): return g['coordinates'] if g['type'] == 'MultiLineString' else [g['coordinates']]
def clip(r, b, pad=0.6):   # keep the ring when any point lies in the box; drop far points of huge rings by clamping
    if not any(b[0] <= x <= b[1] and b[2] <= y <= b[3] for x, y in r): return None
    return [[round(min(max(x, b[0] - pad), b[1] + pad), 3), round(min(max(y, b[2] - pad), b[3] + pad), 3)] for x, y in r]
def thin(r, eps):
    out = [r[0]]
    for p in r[1:]:
        if abs(p[0] - out[-1][0]) + abs(p[1] - out[-1][1]) >= eps: out.append(p)
    return out
EU = (-6, 12, 41, 54.5); JU = (5.0, 7.5, 45.85, 47.65); out = dict(eu={}, jura=dict(countries={}, lakes={}, rivers={}))
for f in json.load(open(D + 'ne_50m_admin_0_countries.geojson'))['features']:
    n = f['properties']['NAME']; rs = [thin(c, 0.02) for c in (clip(r, EU) for r in rings(f['geometry'])) if c]
    rs = [r for r in rs if len(r) > 5]
    if rs: out['eu'][n] = rs
for f in json.load(open(D + 'ne_10m_admin_0_countries.geojson'))['features']:
    n = f['properties']['NAME']
    if n not in ('France', 'Switzerland'): continue
    out['jura']['countries'][n] = [thin(c, 0.004) for c in (clip(r, JU, 0.3) for r in rings(f['geometry'])) if c]
for fn in ('ne_10m_lakes', 'ne_10m_lakes_europe'):
    for f in json.load(open(D + fn + '.geojson'))['features']:
        for r in rings(f['geometry']):
            c = clip(r, JU, 0.3)
            if c: out['jura']['lakes'].setdefault(f['properties'].get('name') or 'lake', []).append(c)
for fn in ('ne_10m_rivers_lake_centerlines', 'ne_10m_rivers_europe'):
    for f in json.load(open(D + fn + '.geojson'))['features']:
        n = f['properties'].get('name') or ''
        if n not in ('Doubs', 'Rhône'): continue
        for l in lines(f['geometry']):
            pts = [[round(x, 3), round(y, 3)] for x, y in l if JU[0] - 0.3 <= x <= JU[1] + 0.3 and JU[2] - 0.3 <= y <= JU[3] + 0.3]
            if len(pts) > 1: out['jura']['rivers'].setdefault(n, []).append(pts)
json.dump(out, open('geo.json', 'w'), separators=(',', ':'))
print('eu', sorted(out['eu']), '\njura countries', {k: [len(r) for r in v] for k, v in out['jura']['countries'].items()}, '\nlakes', {k: len(v) for k, v in out['jura']['lakes'].items()}, 'rivers', {k: [len(l) for l in v] for k, v in out['jura']['rivers'].items()})
import os; print(os.path.getsize('geo.json'))
