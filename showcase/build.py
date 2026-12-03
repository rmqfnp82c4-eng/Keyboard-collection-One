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

# Обложка витрины — самый эффектный кадр (детали допустимы), не обязательно первое фото каталога.
# Порядок фото в каталоге не меняется. Ключ — photoFolder, значение — имя файла без .jpg.
COVER_PICK = {
    "Navi70": "Navi70 (2)",
    "Frog Mini": "Frog Mini (15)",
    "Otsukimi": "Otsukimi (6)",
    "F2-84": "Geon F2-84 (13)",
    "F1-8X V2": "Geon F1-8X V2 (4)",
    "Monokei & TGR TOMO": "Monokei & TGR TOMO (3)",
    "Neo Ergo": "Neo Ergo (12)",
    "Machina Tiga": "Machina-Tiga-1",
    "El Chibre": "El-Chibre-4",
    "Keyboy40": "Keyboy-2",
    "Owlab Jelly Evolv": "JELLY-7",
    "KBDFans Pluto": "Pluto-3",
    "Tofu60 3.0": "Tofu60-3.0-3",
    "Umbra I Moonbreaker": "Umbra-I-Moonbreaker-2",
    "Geonworks F1-8X 722": "722-9",
    "TGR & SM Lin Shi Alice": "LinShi-16",
    "Finder Works Tengu": "Tengu-4",
    "Pandora60": "Pandora60-4",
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
        if True:  # всегда пересобираем: дёшево и не залипает старая обложка
            im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
            im = ImageOps.fit(im, (960, 720), Image.LANCZOS)
            im.save(dst, quality=84, optimize=True, progressive=True)
        k["cover"] = f"covers/{k['id']}.jpg"
    items.append(k)

kc_block = static[static.find("keycapSetsData: KeycapSetData"):]
kc_block = kc_block[:kc_block.find("];")]
# Keyboard "keycaps" field -> keycap set name, where the spelling differs
ALIAS = {
    "GMK Dracula V2.0 GIT CORE": "GMK Dracula V2",
    "GMK Analog Dreams R2 Digital Nightmares": "GMK Analog Dreams R2 Digital Nightmare",
    "GMK Metropolis R2": "GMK Metropolis",
    "GMK Skeletor R2": "GMK Skeletor (2nd)",
    "GMK Black Snail (Red Cyrillic)": "GMK Black Snail",
}
# Renders for sets without own photos: showcase/renders.json {id: [file, source, url]}
RENDERS = {int(k): v for k, v in json.load(open(os.path.join(ROOT, "showcase/renders.json"), encoding="utf-8")).items()}
_bj = os.path.join(ROOT, "showcase/boxes.json")
BOXES = json.load(open(_bj, encoding="utf-8")) if os.path.exists(_bj) else {}
PROFILE = {"GMK SUSU": "MTNU", "GMK Foundation": "MTNU"}
gmk = []
for kid, n, s in re.findall(r'id: (\d+), name: "([^"]+)", status: "([a-z_]+)"', kc_block):
    on = [k for k in items if k["keycaps"] and ALIAS.get(k["keycaps"], k["keycaps"]) == n]
    gmk.append({"id": int(kid), "name": n, "status": s,
                "on": [{"id": k["id"], "name": k["name"], "switchType": k["switchType"], "format": k["format"]} for k in on],
                "cover": next((k["cover"] for k in on if k["cover"]), None),
                "photos": next((k["photos"] for k in on if k["photos"]), []),
                "profile": PROFILE.get(n, "CYL")})
    g = gmk[-1]
    r = RENDERS.get(g["id"])
    if not g["cover"] and r:
        g["cover"], g["photos"], g["render"] = r[0], [r[0]], {"source": r[1], "url": r[2]}
    bx = BOXES.get(str(g["id"]))
    if bx and os.path.exists(os.path.join(ROOT, "showcase/boxes", f"{g['id']}.jpg")):
        g["cover"] = f"boxes/{g['id']}.jpg"
        g["box"] = bx
        if bx["kind"] == "photo": g["photos"] = [g["cover"]] + g["photos"]
with open(os.path.join(ROOT, "showcase/data.js"), "w", encoding="utf-8") as f:
    f.write("window.COLLECTION = " + json.dumps({"keyboards": items, "keycaps": gmk}, ensure_ascii=False, indent=1) + ";\n")
print(len(items), "keyboards,", sum(1 for i in items if i["cover"]), "with covers;", len(gmk), "keycaps")
