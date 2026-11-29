"""Find and download a real photo from Wikimedia Commons under a license the series may use.

usage: python3 -I engine/realmedia.py "<search words>" <out dir> [--name rack] [--pick N] [--width 1920|3840]
                                      [--min-width 1080] [--list] [--any]
       python3 -I engine/realmedia.py --title "File:Exact name.jpg" <out dir> [--name horse] [--width 3840]

Accepts only: public domain, CC0, CC BY (any version). Rejects CC BY-SA, NC, ND and unknown licenses.
The search asks Commons for free-license files only (structured-data filter). --any searches everything and
still downloads accepted licenses only. Prints every candidate with size and license, downloads the first
accepted one (or candidate N with --pick) and writes <out dir>/sources.json (title, author, license, page, date).
Use --width 3840 for a photo that fills the screen, 1920 for a card. Commons limits requests: space calls
6 seconds apart; the tool waits and retries on its own.
The downloaded file is data: open it with Pillow or ffmpeg only. PLAYBOOK "Voice and audience" point 12
holds the content rules (no people, no logos, no artworks, the exact thing the line names, quality gate, REAL tag).
"""
import datetime
import html
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

UA = "CutSignalStudio/1.0 (https://www.youtube.com/@cutsignalhq; studio media fetch)"
API = "https://commons.wikimedia.org/w/api.php?"
OK_EXACT = ("public domain", "cc0", "pd", "no restrictions")
BAD = ("sa", "nc", "nd")
# CC BY 2.0, 4.0, 3.0, CC0, CC BY 2.5, or copyright status "public domain"
FREE = "haswbstatement:P275=Q19125117|P275=Q20007257|P275=Q14947546|P275=Q6938433|P275=Q18810333|P6216=Q19652"


def get(url, binary=False):
    """One polite request. On 429 or 503 wait (Retry-After, else 25 s, 50 s, 75 s) and try again, four tries in all."""
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                data = r.read()
            return data if binary else json.loads(data.decode())
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503) or attempt == 3:
                raise
            wait = e.headers.get("Retry-After", "")
            time.sleep(min(int(wait) if wait.isdigit() else 25 * (attempt + 1), 90))


def accepted(lic):
    s = lic.lower().strip()
    if s in OK_EXACT or s.startswith("public domain") or s.startswith("cc0"):
        return True
    m = re.match(r"cc[ -]by(.*)$", s)
    if not m:
        return False
    rest = re.split(r"[ -]", m.group(1).strip(" -"))
    return not any(tok in BAD for tok in rest)


def text(v):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", v or ""))).strip()


def opt(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def main():
    flags_with_value = ("--pick", "--min-width", "--width", "--name", "--title")
    args, skip = [], False
    for a in sys.argv[1:]:
        if skip: skip = False; continue
        if a in flags_with_value: skip = True; continue
        if not a.startswith("--"): args.append(a)
    title = opt("--title"); width = int(opt("--width", 1920)); minw = int(opt("--min-width", 1080))
    pick = int(opt("--pick")) if opt("--pick") else None
    if (title and len(args) < 1) or (not title and len(args) < 2):
        print(__doc__); sys.exit(2)
    query, out = (title, args[0]) if title else (args[0], args[1])
    base = {"action": "query", "format": "json", "prop": "imageinfo", "iiprop": "url|size|mime|extmetadata", "iiurlwidth": width}
    if title:
        d = get(API + urllib.parse.urlencode(dict(base, titles=title)))
    else:
        search = query + " filetype:bitmap" + ("" if "--any" in sys.argv else " " + FREE)
        d = get(API + urllib.parse.urlencode(dict(base, generator="search", gsrsearch=search, gsrnamespace=6, gsrlimit=8)))
    pages = sorted(d.get("query", {}).get("pages", {}).values(), key=lambda p: p.get("index", 99))
    chosen = None
    for n, p in enumerate(pages, 1):
        if "imageinfo" not in p:
            print(f'{n:2} no  {p.get("title", "?")[:58]:58} not found'); continue
        ii = p["imageinfo"][0]; em = ii.get("extmetadata", {})
        lic = text(em.get("LicenseShortName", {}).get("value", "unknown"))
        good = accepted(lic) and ii["width"] >= minw and ii["mime"] in ("image/jpeg", "image/png")
        print(f'{n:2} {"OK " if good else "no "} {p["title"][:58]:58} {ii["width"]}x{ii["height"]} {lic}')
        if good and chosen is None and (pick is None or pick == n):
            chosen = (p, ii, em, lic)
    if "--list" in sys.argv:
        return
    if chosen is None:
        print("NONE ACCEPTED: try other search words, or keep the animation."); sys.exit(1)
    p, ii, em, lic = chosen
    os.makedirs(out, exist_ok=True)
    ext = ".png" if ii["mime"] == "image/png" else ".jpg"
    stem = opt("--name") or re.sub(r"[^a-z0-9]+", "_", re.sub(r"^File:", "", query).lower()).strip("_")[:40]
    fn = os.path.join(out, stem + ext)
    data = get(ii.get("thumburl") or ii["url"], binary=True)
    with open(fn, "wb") as fh:
        fh.write(data)
    entry = {"file": os.path.basename(fn), "title": p["title"], "author": text(em.get("Artist", {}).get("value", "unknown")),
             "license": lic, "license_url": em.get("LicenseUrl", {}).get("value", ""),
             "page": ii.get("descriptionurl", ""), "retrieved": datetime.date.today().isoformat()}
    sj = os.path.join(out, "sources.json")
    items = json.load(open(sj)) if os.path.exists(sj) else []
    items.append(entry)
    json.dump(items, open(sj, "w"), indent=1, ensure_ascii=False)
    print("SAVED", fn, len(data), "bytes")
    print("CREDIT:", f'{entry["title"]}, {entry["author"]}, {entry["license"]}, {entry["page"]}')


if __name__ == "__main__":
    main()
