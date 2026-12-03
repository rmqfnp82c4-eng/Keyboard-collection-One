#!/usr/bin/env python3
"""Коробки GMK для витрины -> showcase/boxes/<id>.jpg (960x720) + showcase/boxes.json.
Источник: showcase/boxsrc/part*.json ({id: {type: photo|draw, file, source, url, base, accent}}).
photo — официальное фото коробки, вписывается в кадр; draw — коробка рисуется в цветах сета.
Свои фото коробок: положить showcase/boxsrc/<id>.jpg и указать type=photo, source="H2O".
Порядок: python3 showcase/build.py && python3 showcase/boxes.py && python3 showcase/build.py"""
import json, os, sys, glob, html
from PIL import Image, ImageFilter, ImageStat
from playwright.sync_api import sync_playwright
SC = os.path.dirname(os.path.abspath(__file__))
d = json.loads(open(os.path.join(SC, "data.js"), encoding="utf-8").read().split("=", 1)[1].rstrip().rstrip(";"))
spec = {}
for f in sorted(glob.glob(os.path.join(SC, "boxsrc", "part*.json"))) + glob.glob(os.path.join(SC, "boxsrc", "manual.json")):
    spec.update(json.load(open(f, encoding="utf-8")))
DUP = {46: 1, 68: 20, 80: 7}  # «(2nd)» — та же коробка
TPL = open(os.path.join(SC, "box_tpl.html"), encoding="utf-8").read()

def rgb(h): h = h.lstrip("#"); return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))
def hexc(c): return "#%02x%02x%02x" % tuple(max(0, min(255, int(v))) for v in c)
def lum(c): return (0.299*c[0] + 0.587*c[1] + 0.114*c[2]) / 255

def fit_photo(path, out):
    im = Image.open(path).convert("RGB"); W, H = 960, 720
    r = min(W / im.width, H / im.height)
    if 0.92 < (im.width / im.height) / (W / H) < 1.09:  # почти 4:3 — заполняем
        r = max(W / im.width, H / im.height)
    fg = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    bg = im.resize((W, H)).filter(ImageFilter.GaussianBlur(40))
    bg = Image.blend(bg, Image.new("RGB", (W, H), tuple(int(v) for v in ImageStat.Stat(im.crop((0, 0, im.width, 8))).mean)), .5)
    bg.paste(fg, ((W - fg.width) // 2, (H - fg.height) // 2)); bg.save(out, quality=88)

def page(g, s):
    base = rgb(s.get("base") or "#3c3c46"); acc = rgb(s.get("accent") or "#d0d0d8")
    ink = acc if abs(lum(acc) - lum(base)) > .25 else ((20, 20, 22) if lum(base) > .55 else (245, 245, 240))
    name = g["name"].replace("GMK ", "", 1).replace(" (2nd)", "")
    return (TPL.replace("{{BASE}}", hexc(base)).replace("{{ACCENT}}", hexc(acc)).replace("{{INK}}", hexc(ink))
            .replace("{{SIDE}}", hexc([v * .86 for v in base])).replace("{{DARK}}", hexc([v * .6 for v in base]))
            .replace("{{NAME}}", html.escape(name)).replace("{{LEN}}", str(max(len(name), 6)))
            .replace("{{PROFILE}}", "MT<br>NU" if g.get("profile") == "MTNU" else "CYL"))

ids = {int(x) for x in sys.argv[1:]}
meta = {}
os.makedirs(os.path.join(SC, "boxes"), exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 960, "height": 720})
    for g in d["keycaps"]:
        sid = DUP.get(g["id"], g["id"]); s = spec.get(str(sid), {})
        out = os.path.join(SC, "boxes", f"{g['id']}.jpg")
        if s.get("type") == "photo" and s.get("file") and os.path.exists(os.path.join(SC, s["file"])):
            meta[g["id"]] = {"kind": "photo", "source": s.get("source", ""), "url": s.get("url", "")}
            if not ids or g["id"] in ids: fit_photo(os.path.join(SC, s["file"]), out)
        else:
            meta[g["id"]] = {"kind": "draw"}
            if not ids or g["id"] in ids:
                pg.set_content(page(g, s)); pg.wait_for_timeout(40); pg.screenshot(path="/tmp/box.png")
                Image.open("/tmp/box.png").convert("RGB").save(out, quality=86)
    b.close()
json.dump(meta, open(os.path.join(SC, "boxes.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print(sum(1 for m in meta.values() if m["kind"] == "photo"), "photo,", sum(1 for m in meta.values() if m["kind"] == "draw"), "draw")
