#!/usr/bin/env python3
"""Generates showcase/data.js and cover thumbnails from dashboard-src static data."""
import re, json, os
from PIL import Image, ImageOps
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "dashboard-src/client/src/lib")
static = open(os.path.join(SRC, "staticData.ts"), encoding="utf-8").read()
photos_ts = open(os.path.join(SRC, "photos.ts"), encoding="utf-8").read()

def field(row, name):
    m = re.search(name + r': (null|"((?:[^"\\]|\\.)*)"|-?\d+)', row)
    if not m or m.group(1) == "null": return None
    return m.group(2) if m.group(2) is not None else int(m.group(1))

kb_block = static[static.find("keyboardsData: KeyboardData"):]
kb_block = kb_block[:kb_block.find("];")]
rows = re.findall(r"\{ id: \d+, name: .*? \}", kb_block)
photos = {}
for m in re.finditer(r'^\s+"([^"]+)": \[(.*?)\],?\s*$', photos_ts, re.M):
    photos[m.group(1)] = re.findall(r'"([^"]+)"', m.group(2))

# Обложка витрины, если первое фото каталога — деталь (шильдик, кейс, модель).
# Порядок фото в каталоге не меняется. Ключ — photoFolder, значение — имя файла без .jpg.
COVER_PICK = {
    "Neo Ergo": "Neo Ergo (10)",
    "Class60": "MMClass60 (3)",
    "F1-8X V2": "Geon F1-8X V2 (7)",
    "Navi70": "Navi70",
    "Corsa65": "Corsa65 (2)",
    "Frog Mini": "Frog Mini (10)",
}

out_dir = os.path.join(ROOT, "showcase/covers"); os.makedirs(out_dir, exist_ok=True)
items = []
for r in rows:
    k = {f: field(r, f) for f in ["id","name","color","keycaps","switchType","photoFolder","status","format"]}
    files = photos.get(k["photoFolder"] or "", [])
    files = [f for f in files if os.path.exists(os.path.join(ROOT, "Photos", k["photoFolder"], f + ".jpg"))]
    k["photos"] = [f"../Photos/{k['photoFolder']}/{f}.jpg" for f in files]
    k["cover"] = None
    if files:
        first = COVER_PICK.get(k["photoFolder"]) if COVER_PICK.get(k["photoFolder"]) in files else files[0]
        src = os.path.join(ROOT, "Photos", k["photoFolder"], first + ".jpg")
        dst = os.path.join(out_dir, f"{k['id']}.jpg")
        if k["photoFolder"] in COVER_PICK or not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src):
            im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
            im = ImageOps.fit(im, (960, 720), Image.LANCZOS)
            im.save(dst, quality=84, optimize=True, progressive=True)
        k["cover"] = f"covers/{k['id']}.jpg"
    items.append(k)

kc_block = static[static.find("keycapSetsData: KeycapSetData"):]
kc_block = kc_block[:kc_block.find("];")]
gmk = [{"name": n, "status": s} for n, s in re.findall(r'name: "([^"]+)", status: "([a-z_]+)"', kc_block)]
with open(os.path.join(ROOT, "showcase/data.js"), "w", encoding="utf-8") as f:
    f.write("window.COLLECTION = " + json.dumps({"keyboards": items, "keycaps": gmk}, ensure_ascii=False, indent=1) + ";\n")
print(len(items), "keyboards,", sum(1 for i in items if i["cover"]), "with covers;", len(gmk), "keycaps")
