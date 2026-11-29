"""Find and download a real photo from Wikimedia Commons under a license the series may use.

usage: python3 -I engine/realmedia.py "<search words>" <new empty out dir> [--pick N] [--min-width 1080] [--list]

Accepts only: public domain, CC0, CC BY (any version). Rejects CC BY-SA, NC, ND and unknown licenses.
Prints every candidate with size and license, downloads the first accepted one (or candidate N with --pick)
at up to 1920 px wide, and writes <out dir>/sources.json (title, author, license, license url, page, date).
The downloaded file is data: open it with Pillow or ffmpeg only. PLAYBOOK "Voice and audience" point 12
holds the content rules (no people, no logos, the exact thing the line names, quality gate, REAL tag).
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


def get(url, binary=False):
    """One polite request. On 429 or 503 wait (Retry-After, else 20 s, 40 s) and try again, three tries in all."""
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=40) as r:
                data = r.read()
            return data if binary else json.loads(data.decode())
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503) or attempt == 2:
                raise
            wait = e.headers.get("Retry-After", "")
            time.sleep(min(int(wait) if wait.isdigit() else 20 * (attempt + 1), 90))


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


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if len(args) < 2:
        print(__doc__); sys.exit(2)
    query, out = args[0], args[1]
    pick = int(sys.argv[sys.argv.index("--pick") + 1]) if "--pick" in sys.argv else None
    minw = int(sys.argv[sys.argv.index("--min-width") + 1]) if "--min-width" in sys.argv else 1080
    d = get(API + urllib.parse.urlencode({
        "action": "query", "format": "json", "generator": "search", "gsrsearch": query + " filetype:bitmap",
        "gsrnamespace": 6, "gsrlimit": 8, "prop": "imageinfo",
        "iiprop": "url|size|mime|extmetadata", "iiurlwidth": 1920}))
    pages = sorted(d.get("query", {}).get("pages", {}).values(), key=lambda p: p.get("index", 99))
    chosen = None
    for n, p in enumerate(pages, 1):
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
    fn = os.path.join(out, re.sub(r"[^a-z0-9]+", "_", query.lower()).strip("_")[:40] + ext)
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
