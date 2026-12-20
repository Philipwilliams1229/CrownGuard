#!/usr/bin/env python3
# The PixelLab map run (2026-12-20, art/briefs/worldmap-pixellab.md): paints the world map window by window from the
# overlapping guide windows (scripts/worldmap-guide.cjs step=416), each window fed the finished art of the neighbours
# already painted (its west and north strips, and the corners), so the tiles join with no seam.
#
#   python3 scripts/pixellab-run.py [z=2] [out=<dir>] [only=w_1_3,...] [jobs=4] [floor=500]
#
# Order: waves of c + 2r (inside one wave no two windows overlap, and every window's west, north-west, north and
# north-east neighbours are in earlier waves). Resumable: a window whose raw/<name>.png exists is not asked again.
# Writes <out>/raw/<name>.png (PixelLab's answer), <out>/in/<name>.png (what was sent), <out>/map_z<z>.png (the
# whole map so far; transparent where nothing is painted yet), <out>/run.log. Stops when the balance falls under
# `floor` generations. Auth: the session's proxy adds the token (the header here is a placeholder).
import json, base64, sys, os, time, threading, urllib.request, urllib.error, io
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

ARG = dict(a.split("=", 1) for a in sys.argv[1:] if "=" in a)
Z = int(ARG.get("z", 2))
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
GDIR = os.path.join(ROOT, "art/briefs/ref/worldmap-guide")
OUT = os.path.abspath(ARG.get("out", os.path.join(ROOT, "art/briefs/ref/worldmap-pixellab-z%d" % Z)))
JOBS, FLOOR = int(ARG.get("jobs", 4)), float(ARG.get("floor", 500))
ONLY = set(ARG["only"].split(",")) if "only" in ARG else None
API = "https://api.pixellab.ai/v2"
META = json.load(open(os.path.join(GDIR, "windows_z%d.json" % Z)))
T, STEP = META["tile"], META["step"]
W_PX, H_PX = 1520 * Z, 1430 * Z
CW, CH = (META["cols"] - 1) * STEP + T, (META["rows"] - 1) * STEP + T
for d in ("raw", "in"): os.makedirs(os.path.join(OUT, d), exist_ok=True)
LOCK = threading.Lock()
CANVAS = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
LOGF = open(os.path.join(OUT, "run.log"), "a")
def log(*a):
    s = time.strftime("%H:%M:%S ") + " ".join(str(x) for x in a)
    with LOCK: print(s, flush=True); LOGF.write(s + "\n"); LOGF.flush()

DESC = ("Detailed pixel-art fantasy world map, high top-down view with a slight oblique tilt (hills, cliffs and buildings stand up "
 "toward the top), light from the upper left. Turn this flat colour-code guide into finished art and keep every shape exactly "
 "where it is. Light green = summer meadow; tan = autumn grassland on a high plateau with gold and russet trees; olive = grey-green "
 "fenland with pools; white = snowfields; dark grey island = a volcano. Dark greens = dense forest of round tree crowns (summer "
 "broadleaf, autumn woods, dark spruce in the snow). Grey = rock faces and cliffs, white on top = snow. Pale blue = glacier ice. "
 "Blue = rivers, lakes and the sea (pale shallow water along every coast, deep blue offshore). Red line = the main dirt road; tan "
 "and yellow lines = lanes and tracks; orange bars = small stone bridges. Pale green patches = farm fields with hedges; pink = "
 "villages, towns, castles and walls (thatch in the meadows, stone on the plateau, turf longhouses in the snow, dark slate in the "
 "fen). Thin dark lines = hedgerows. One-pixel dark plum outlines, flat stepped shading, chunky readable detail, no text, no "
 "labels, no grid.")

def req(method, path, body=None, tries=4):
    for t in range(tries):
        try:
            r = urllib.request.Request(API + path, method=method, data=json.dumps(body).encode() if body else None,
                headers={"Content-Type": "application/json", "Authorization": "Bearer placeholder"})
            with urllib.request.urlopen(r, timeout=180) as f: return json.loads(f.read())
        except urllib.error.HTTPError as e:
            msg = e.read()[:300]
            if e.code in (429, 500, 502, 503, 504) and t < tries - 1: log("retry", path, e.code, msg); time.sleep(15 * (t + 1)); continue
            raise RuntimeError("HTTP %d %s" % (e.code, msg))
        except (urllib.error.URLError, TimeoutError) as e:
            if t < tries - 1: log("retry", path, e); time.sleep(15 * (t + 1)); continue
            raise
def balance():
    r = urllib.request.Request("https://api.pixellab.ai/v1/balance", headers={"Authorization": "Bearer placeholder"})
    with urllib.request.urlopen(r, timeout=60) as f: return json.loads(f.read())["subscription"]["generations"]
def png_b64(im):
    b = io.BytesIO(); im.save(b, "PNG"); return "data:image/png;base64," + base64.b64encode(b.getvalue()).decode()

def paint(w):
    name, x0, y0 = w["name"], w["c"] * STEP, w["r"] * STEP
    raw = os.path.join(OUT, "raw", name + ".png")
    guide = Image.open(os.path.join(GDIR, "windows_z%d" % Z, name + ".png")).convert("RGBA")
    with LOCK: done = CANVAS.crop((x0, y0, x0 + T, y0 + T))
    inp = guide.copy(); inp.alpha_composite(done)      # finished neighbours' pixels over the guide
    sides = [s for s, box in (("left", (0, T - 128, 8, T)), ("top", (T - 128, 0, T, 8))) if done.crop(box).getextrema()[3][1] > 0]
    if not os.path.exists(raw):
        inp.convert("RGB").save(os.path.join(OUT, "in", name + ".png"))
        extra = (" The %s strip is already finished art: keep it as it is and continue it seamlessly." % " and ".join(sides)) if sides else ""
        j = req("POST", "/edit-images-v2", {"method": "edit_with_text",
            "edit_images": [{"image": {"type": "base64", "base64": png_b64(inp.convert("RGB")), "format": "png"}, "width": T, "height": T}],
            "image_size": {"width": T, "height": T}, "description": DESC + extra, "seed": 7})
        jid = j["background_job_id"]; log(name, "sent", jid, "sides", sides or "-")
        for _ in range(120):
            time.sleep(10); s = req("GET", "/background-jobs/" + jid)
            if s.get("status") in ("completed", "failed"): break
        if s.get("status") != "completed": raise RuntimeError("%s job %s %s" % (name, jid, s.get("status")))
        im = (s.get("last_response") or {}).get("images") or []
        if not im: raise RuntimeError(name + " no image")
        data = im[0]["base64"] if isinstance(im[0], dict) else im[0]
        open(raw, "wb").write(base64.b64decode(data.split(",", 1)[-1]))
        log(name, "done", (s.get("usage") or {}).get("generations"), "gens")
    res = Image.open(raw).convert("RGBA").resize((T, T)) if Image.open(raw).size != (T, T) else Image.open(raw).convert("RGBA")
    with LOCK:                                          # keep only what was not painted before
        keep = done.split()[3].point(lambda a: 0 if a else 255)
        CANVAS.paste(res, (x0, y0), keep)

def main():
    wins = [w for w in META["windows"] if w["land"] > 0.002 and (ONLY is None or w["name"] in ONLY)]
    waves = {}
    for w in wins: waves.setdefault(w["c"] + 2 * w["r"], []).append(w)
    log("run z%d: %d windows in %d waves, balance %.0f" % (Z, len(wins), len(waves), balance()))
    for d in sorted(waves):
        todo = [w for w in waves[d] if not os.path.exists(os.path.join(OUT, "raw", w["name"] + ".png"))]
        if todo and balance() < FLOOR + 25 * len(todo): log("STOP: balance under the floor"); break
        with ThreadPoolExecutor(JOBS) as ex:
            for w, f in [(w, ex.submit(paint, w)) for w in waves[d]]:
                try: f.result()
                except Exception as e: log(w["name"], "FAILED", e)
        CANVAS.crop((0, 0, W_PX, H_PX)).save(os.path.join(OUT, "map_z%d.png" % Z))
        log("wave", d, "saved; balance %.0f" % balance())
    log("end")
main()
