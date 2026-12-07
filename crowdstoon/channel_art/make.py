#!/usr/bin/env python3
"""Crowdstoon channel art: the three comment-heads mark (avatar) and the YouTube banner.
Original vector art. Usage: python3 make.py  -> out/avatar_*.png, out/banner_2560.jpg, out/avatar.svg"""
import asyncio, os, sys, base64
from pathlib import Path
from PIL import Image, ImageDraw

HERE = Path(__file__).parent
OUT = HERE / 'out'; OUT.mkdir(exist_ok=True)
NAVY = '#1B1840'
CORAL = '#FF5B4D'
YELLOW = '#FFC928'
TEAL = '#17BFA8'
SKY = '#BFE9FF'
WHITE = '#FFFDF7'
PINK = '#FF9AA8'


def head(cx, cy, s, fill, rot=0, tail=False, mouth=True, look=(0, 0), stroke=None, eye_scale=1.0):
    """A comment bubble that is a block head. s = side length."""
    sw = stroke if stroke is not None else s * 0.05
    r = s * 0.2
    x0, y0 = cx - s / 2, cy - s / 2
    g = [f'<g transform="rotate({rot} {cx} {cy})">']
    # one outline around body plus tail: thick stroke first, plain fills on top
    bx, by, bs, br = x0 + sw / 2, y0 + sw / 2, s - sw, max(r - sw / 2, 1)
    body = f'x="{bx:.1f}" y="{by:.1f}" width="{bs:.1f}" height="{bs:.1f}" rx="{br:.1f}"'
    tailp = ''
    if tail:
        tx, ty = x0 + s * 0.8, y0 + s * 0.9
        tailp = f'd="M{tx:.1f} {ty:.1f} L{tx + s*0.11:.1f} {ty + s*0.31:.1f} L{tx - s*0.27:.1f} {ty:.1f} Z"'
        g.append(f'<path {tailp} fill="{NAVY}" stroke="{NAVY}" stroke-width="{2*sw:.1f}" stroke-linejoin="round"/>')
    g.append(f'<rect {body} fill="{NAVY}" stroke="{NAVY}" stroke-width="{2*sw:.1f}"/>')
    if tail:
        g.append(f'<path {tailp} fill="{fill}"/>')
    g.append(f'<rect {body} fill="{fill}"/>')
    # eyes: rounded squares, the block cast's own kind
    ew, eh = s * 0.17 * eye_scale, s * 0.235 * eye_scale
    ey = cy - s * 0.12
    for sx in (-1, 1):
        ex = cx + sx * s * 0.2
        g.append(f'<rect x="{ex - ew/2:.1f}" y="{ey - eh/2:.1f}" width="{ew:.1f}" height="{eh:.1f}" rx="{ew*0.36:.1f}" fill="{WHITE}" stroke="{NAVY}" stroke-width="{sw*0.55:.1f}"/>')
        pw, ph = ew * 0.52, eh * 0.56
        px, py = ex + look[0] * ew * 0.16, ey + look[1] * eh * 0.14 + eh * 0.06
        g.append(f'<rect x="{px - pw/2:.1f}" y="{py - ph/2:.1f}" width="{pw:.1f}" height="{ph:.1f}" rx="{pw*0.4:.1f}" fill="{NAVY}"/>')
        g.append(f'<rect x="{px - pw*0.28:.1f}" y="{py - ph*0.34:.1f}" width="{pw*0.3:.1f}" height="{pw*0.3:.1f}" rx="{pw*0.09:.1f}" fill="{WHITE}"/>')
    if mouth:
        mw, mh = s * 0.36, s * 0.2
        mx, my = cx, cy + s * 0.17
        g.append(f'<path d="M{mx - mw/2:.1f} {my:.1f} L{mx + mw/2:.1f} {my:.1f} Q{mx + mw/2:.1f} {my + mh:.1f} {mx:.1f} {my + mh:.1f} Q{mx - mw/2:.1f} {my + mh:.1f} {mx - mw/2:.1f} {my:.1f} Z" '
                 f'fill="{NAVY}" stroke="{NAVY}" stroke-width="{sw*0.6:.1f}" stroke-linejoin="round"/>')
        g.append(f'<ellipse cx="{mx:.1f}" cy="{my + mh*0.86:.1f}" rx="{mw*0.24:.1f}" ry="{mh*0.3:.1f}" fill="{PINK}"/>')
        g.append(f'<rect x="{mx - mw*0.3:.1f}" y="{my:.1f}" width="{mw*0.6:.1f}" height="{mh*0.2:.1f}" rx="{mh*0.06:.1f}" fill="{WHITE}"/>')
    g.append('</g>')
    return '\n'.join(g)


def trio(cx, cy, k=1.0):
    """The mark: three comment-heads, one in front. k scales (k=1 fits a 1080 canvas)."""
    p = []
    p.append(head(cx - 200 * k, cy - 150 * k, 380 * k, YELLOW, rot=-9, mouth=False, look=(0.9, 0.6), stroke=24 * k))
    p.append(head(cx + 200 * k, cy - 150 * k, 380 * k, TEAL, rot=9, mouth=False, look=(-0.9, 0.6), stroke=24 * k))
    p.append(head(cx, cy + 60 * k, 540 * k, CORAL, tail=True, stroke=27 * k))
    return '\n'.join(p)


def avatar_svg(bg=SKY, size=1080):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 1080 1080">'
            f'<rect width="1080" height="1080" fill="{bg}"/>' + trio(540, 545, 1.0) + '</svg>')


def banner_html():
    W, H = 2560, 1440
    lil = (HERE / 'fonts' / 'LilitaOne-Regular.ttf').as_uri()
    bal = (HERE / 'fonts' / 'Baloo2.ttf').as_uri()
    # safe area for every device: 1546 x 423, centred -> x 507..2053, y 508.5..931.5
    sx0, sy0 = 507, 508.5
    svg = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">']
    svg.append('<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FD8FF"/><stop offset="0.62" stop-color="#C9EEFF"/><stop offset="1" stop-color="#E9F8FF"/></linearGradient></defs>')
    svg.append(f'<rect width="{W}" height="{H}" fill="url(#sky)"/>')
    # soft clouds (TV and wide desktop areas only)
    for (x, y, k) in [(300, 250, 1.2), (2150, 190, 1.0), (1250, 120, 0.8), (700, 1180, 0.9), (1900, 1230, 1.1), (120, 820, 0.7), (2440, 700, 0.8)]:
        svg.append(f'<g fill="#FFFFFF" opacity="0.8"><rect x="{x - 150*k:.0f}" y="{y:.0f}" width="{300*k:.0f}" height="{70*k:.0f}" rx="{35*k:.0f}"/><rect x="{x - 80*k:.0f}" y="{y - 46*k:.0f}" width="{170*k:.0f}" height="{90*k:.0f}" rx="{45*k:.0f}"/></g>')
    # a crowd of comment-heads below and above the safe band (TV crop shows them, desktop hides them)
    import random
    rnd = random.Random(7)
    cols = [CORAL, YELLOW, TEAL, '#7C6BFF', '#FF8FB1', '#5CC8FF', '#FF9F43']
    def peek(x):  # outside the all-device band the crowd climbs and peeks into the desktop band
        return x < 370 or x > 2190
    rows = [(0, 1010, 215), (1, 1150, 225), (0, 1300, 250), (1, 1440, 260)]
    for ri, (off, y, s) in enumerate(rows):
        n = 13
        for i in range(n + 1):
            x = (i - (0.5 if off else 0)) * (W / (n - 0.5)) + rnd.uniform(-18, 18)
            yy = y + rnd.uniform(-16, 16)
            if ri == 0:
                if not peek(x):
                    continue
                yy -= 105
            c = cols[(i * 3 + ri * 2) % len(cols)]
            lookx = 0.9 if x < W / 2 else -0.9
            svg.append(head(x, yy, s, c, rot=rnd.uniform(-8, 8), mouth=(i + ri) % 2 == 0, look=(lookx, -0.9), stroke=s * 0.052))
    svg.append(trio(sx0 + 190, sy0 + 222, 0.36))
    svg.append('</svg>')
    text = (f'<div id="tb" style="position:absolute;left:{sx0 + 392}px;top:{sy0 + 22}px;width:{1546 - 392 - 26}px;height:380px;display:flex;flex-direction:column;justify-content:center;color:{NAVY}">'
            f'<div id="ti" style="font-family:\'Lilita One\';font-size:200px;line-height:0.95;white-space:nowrap;letter-spacing:2px">CROWDSTOON</div>'
            f'<div id="tg" style="font-family:\'Baloo 2\';font-weight:700;font-size:70px;line-height:1.15;white-space:nowrap;margin-top:6px">The comments write the cartoon.</div>'
            f'<div id="ch" style="display:flex;gap:18px;margin-top:14px;font-family:\'Baloo 2\';font-weight:800;font-size:40px;letter-spacing:1.5px;white-space:nowrap">'
            f'<span style="background:{CORAL};color:{WHITE};border-radius:40px;padding:6px 30px 2px">TOP COMMENT = THE NEXT LAW</span>'
            f'<span style="background:{NAVY};color:{WHITE};border-radius:40px;padding:6px 30px 2px">NEW DAY DAILY</span>'
            f'<span style="background:{YELLOW};color:{NAVY};border-radius:40px;padding:6px 30px 2px">FICTION</span></div></div>'
            '<script>document.fonts.ready.then(()=>{const tb=document.getElementById("tb");for(const id of ["ti","tg","ch"]){const e=document.getElementById(id);let fs=parseFloat(e.style.fontSize);while(e.scrollWidth>tb.clientWidth&&fs>20){fs-=1;e.style.fontSize=fs+"px";}}document.body.dataset.fit=[...["ti","tg","ch"]].map(id=>document.getElementById(id).style.fontSize).join(",");});</script>')
    guide = os.environ.get('GUIDE') == '1'
    g = (f'<div style="position:absolute;left:507px;top:508.5px;width:1546px;height:423px;outline:4px dashed red"></div>'
         f'<div style="position:absolute;left:0;top:508.5px;width:2560px;height:423px;outline:3px dashed blue"></div>') if guide else ''
    return (f'<!doctype html><html><head><style>@font-face{{font-family:"Lilita One";src:url("{lil}")}}'
            f'@font-face{{font-family:"Baloo 2";src:url("{bal}");font-weight:400 800}}'
            f'html,body{{margin:0;background:#fff}}</style></head><body style="position:relative;width:{W}px;height:{H}px;overflow:hidden">{"".join(svg)}{text}{g}</body></html>')


async def shoot(html_path, w, h, out_png):
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=1)
        await pg.goto(Path(html_path).as_uri())
        await pg.evaluate('document.fonts.ready')
        await pg.wait_for_timeout(600)
        fit = await pg.evaluate('document.body.dataset.fit||""')
        if fit: print('fit', fit)
        await pg.screenshot(path=str(out_png), clip={'x': 0, 'y': 0, 'width': w, 'height': h})
        await b.close()


def circle_preview(src, sizes=(320, 110, 40), bg=(255, 255, 255)):
    im = Image.open(src).convert('RGB')
    tiles = []
    for bgc in ((255, 255, 255), (18, 18, 18)):
        row = Image.new('RGB', (sum(sizes) + 40 * (len(sizes) + 1), max(sizes) + 80), bgc)
        x = 40
        for s in sizes:
            t = im.resize((s * 4, s * 4), Image.LANCZOS).resize((s, s), Image.LANCZOS)
            m = Image.new('L', (s * 4, s * 4), 0); ImageDraw.Draw(m).ellipse((0, 0, s * 4 - 1, s * 4 - 1), fill=255); m = m.resize((s, s), Image.LANCZOS)
            row.paste(t, (x, 40), m); x += s + 40
        tiles.append(row)
    sheet = Image.new('RGB', (tiles[0].width, tiles[0].height * 2))
    sheet.paste(tiles[0], (0, 0)); sheet.paste(tiles[1], (0, tiles[0].height))
    return sheet


def main():
    variants = {'sky': SKY, 'navy': NAVY, 'cream': '#FFF4D6'}
    for name, bg in variants.items():
        svg = avatar_svg(bg)
        (OUT / f'avatar_{name}.svg').write_text(svg)
        html = OUT / f'_avatar_{name}.html'
        html.write_text(f'<!doctype html><html><body style="margin:0">{svg}</body></html>')
        asyncio.run(shoot(html, 1080, 1080, OUT / f'avatar_{name}_1080.png'))
        circle_preview(OUT / f'avatar_{name}_1080.png').save(OUT / f'preview_{name}.png')
    bh = OUT / '_banner.html'; bh.write_text(banner_html())
    asyncio.run(shoot(bh, 2560, 1440, OUT / ('banner_guide.png' if os.environ.get('GUIDE') == '1' else 'banner_2560.png')))
    print('done')


if __name__ == '__main__':
    main()
