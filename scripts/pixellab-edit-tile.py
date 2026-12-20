import json, base64, sys, time, urllib.request
API = "https://api.pixellab.ai/v2"
def req(method, path, body=None):
    r = urllib.request.Request(API + path, method=method, data=json.dumps(body).encode() if body else None,
        headers={"Content-Type": "application/json", "Authorization": "Bearer dummy"})
    with urllib.request.urlopen(r, timeout=120) as f: return json.loads(f.read())
def b64(p): return {"type": "base64", "base64": "data:image/png;base64," + base64.b64encode(open(p, "rb").read()).decode(), "format": "png"}
def run(name, body):
    try: j = req("POST", "/edit-images-v2", body)
    except urllib.error.HTTPError as e: print(name, "HTTP", e.code, e.read()[:800]); return
    jid = j.get("background_job_id"); print(name, "job", jid, {k: v for k, v in j.items() if k != "background_job_id"})
    for _ in range(90):
        time.sleep(8); s = req("GET", "/background-jobs/" + jid)
        if s.get("status") in ("completed", "failed"): break
    print(name, s.get("status"), json.dumps({k: v for k, v in s.items() if k != "last_response"})[:300])
    lr = s.get("last_response") or {}
    json.dump(lr, open(name + ".json", "w"))
    imgs = lr.get("images") or []
    for i, im in enumerate(imgs):
        data = im.get("base64", "") if isinstance(im, dict) else im
        data = data.split(",", 1)[-1]
        open(f"{name}_{i}.png", "wb").write(base64.b64decode(data))
    print(name, "images", len(imgs), list(lr.keys())[:10])
STYLE = ("Detailed pixel-art fantasy world map, high top-down view with a slight oblique tilt, light from the upper left. "
 "Turn this flat colour-code guide into finished art and keep every shape exactly where it is: light green = summer meadow, "
 "dark green = dense broadleaf forest of round tree crowns, blue = rivers and ponds, red line = a dirt road, tan lines = narrow lanes, "
 "orange bar = a small stone bridge, pink patches = small thatched villages and farmsteads, thin dark lines = hedgerows. "
 "One-pixel dark plum outlines, flat stepped shading, chunky readable detail, no text, no labels.")
size = {"width": 512, "height": 512}
which = sys.argv[1]
if which.startswith("file:"):
    _, src, name = which.split(":")
    extra = " The left strip is already finished art: continue it seamlessly." if "overlap" in src else ""
    run(name, {"method": "edit_with_text", "edit_images": [{"image": b64(src), "width": 512, "height": 512}], "image_size": size, "description": STYLE + extra, "seed": 7}); sys.exit()
if which == "text":
    run("text", {"method": "edit_with_text", "edit_images": [{"image": b64("guide.png"), "width": 512, "height": 512}], "image_size": size, "description": STYLE, "seed": 7})
else:
    run("ref", {"method": "edit_with_reference", "edit_images": [{"image": b64("guide.png"), "width": 512, "height": 512}], "image_size": size, "reference_image": {"image": b64("painted.png"), "width": 512, "height": 512}, "description": STYLE, "seed": 7})
