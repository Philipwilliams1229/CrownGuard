#!/usr/bin/env python3
"""ONE review page with every foe of every army and every animation (owner, 2026-12-23: "one ginormous sheet with everything
on it", "for all the characters and animations for all areas. Include a button at the top to swap between armies").
Reads each chapter's own branch, so rerun it whenever a chapter's art changes, then add the boxes and republish:

  git fetch origin && python3 scripts/horde-sheet.py work=<scratch dir> out=<dir>/raw.html
  python3 scripts/page-comments.py in=<dir>/raw.html out=<dir>/index.html sel="section, .opt" pick=".opt"

Clips, order and timing come from art/hordes/<chapter>/game/<foe>.json (what the game plays); a foe whose art differs from
main also shows today's walk beside it. Names, words and states are in FOES below: keep names stable, a comment is filed under
its section's heading. Refs: base=origin/claude/hordes- (the chapter branches), extra foes from REF."""
import base64, hashlib, html, io, json, re, subprocess, sys
from pathlib import Path
from PIL import Image
q = dict(a.split("=", 1) for a in sys.argv[1:])
REPO = Path(__file__).resolve().parents[1]; W = Path(q.get("work", "/tmp/horde-sheet")); esc = html.escape
REF = {c: f"origin/claude/hordes-{c}" for c in ("greenwood", "hollow", "rime", "iron")} | {"main": "origin/main", "newt": "origin/claude/gifted-newton-bfumzj"}
for k, ref in REF.items():
    sha = subprocess.check_output(["git", "-C", REPO, "rev-parse", ref], text=True).strip(); d = W / k; st = d / ".sha"
    if st.exists() and st.read_text() == sha: continue
    subprocess.run(["rm", "-rf", str(d)]); d.mkdir(parents=True)
    paths = ["art/hordes"] + (["art/heroes/aldric-pixellab/frames/idle"] if k == "main" else [])
    subprocess.run(f"git -C '{REPO}' archive {sha} {' '.join(paths)} | tar x -C '{d}'", shell=True, check=True); st.write_text(sha)

SHEETS, SEEN = {}, {}
def frames(d, order=None, fx=None):
    fs = sorted(Path(d).glob("frame_*.png")) or sorted(Path(d).glob("*.png"))
    ims = [Image.open(f).convert("RGBA") for f in fs]
    if fx and Path(fx).is_dir():
        o = [Image.open(f).convert("RGBA") for f in sorted(Path(fx).glob("*.png"))]
        if len(o) == len(ims): ims = [Image.alpha_composite(a, b) if a.size == b.size else a for a, b in zip(ims, o)]
        at = {((400, 380), (256, 256)): (40, 30), ((400, 300), (192, 192)): (104, 40)}.get((o[0].size, ims[0].size))   # the Marshal's supers: a bigger canvas, laid under him
        if len(o) == len(ims) and at:
            for b, i in zip(o, ims): b.alpha_composite(i, at)
            ims = o
    return [ims[i] for i in order if i < len(ims)] if order else ims
def sheet(ims, ms):
    """frames cropped to one shared box, side by side, lossless; returns the key the page draws from"""
    bbs = [b for b in (i.getbbox() for i in ims) if b]; bb = (min(b[0] for b in bbs), min(b[1] for b in bbs), max(b[2] for b in bbs), max(b[3] for b in bbs))
    w, h = bb[2] - bb[0], bb[3] - bb[1]; s = Image.new("RGBA", (w * len(ims), h))
    for k, i in enumerate(ims): s.paste(i.crop(bb), (k * w, 0))
    dg = hashlib.md5(s.tobytes() + str(s.size).encode()).hexdigest(); f = W / "webp" / dg   # kept, so a rerun only packs what changed
    if not f.exists(): f.parent.mkdir(exist_ok=True); b = io.BytesIO(); s.save(b, "WEBP", lossless=True, quality=40, method=3); f.write_bytes(b.getvalue())
    raw = f.read_bytes(); key = hashlib.md5((dg + str(ms)).encode()).hexdigest()[:10]
    SHEETS.setdefault(key, {"s": base64.b64encode(raw).decode(), "w": w, "h": h, "n": len(ims), "ms": ms}); return key
def digest(ims): return hashlib.md5(b"".join(i.tobytes() for i in ims)).hexdigest()
def cell(key, lab, cls=""):
    z = SHEETS[key]
    return f'<figure class="{cls}"><canvas class="big" data-k="{key}" role="img" aria-label="{esc(lab)}"></canvas><canvas data-k="{key}" data-z="1" aria-hidden="true"></canvas><figcaption>{esc(lab)}</figcaption></figure>'
def trim(p):
    i = Image.open(p).convert("RGBA"); return i.crop(i.getbbox())
def quake():
    """the Jarl's Icequake: body, ice and the two light layers laid together by its timing file, one frame a step -> (frames, ms)"""
    R = W / "rime/art/hordes/rime"; F = R / "frames/rimejarl"; t = json.loads((R / "jarl/icequake-timing.json").read_text()); X, Y = 10, 10; op = lambda f: Image.open(f).convert("RGBA"); out = []
    for n, z in enumerate(t["steps"]):
        o = Image.new("RGBA", (420, 300))
        if z["light"]: o.alpha_composite(op(F / f"icequake-glow/step_{n:02d}.png").crop((0, 0, 316, 64)), (X + t["glowAt"][0], Y + t["glowAt"][1]))
        o.alpha_composite(op(sorted((F / "icequake/south-east").glob("frame_*.png"))[z["body"]]), (X + z["shift"], Y))
        if z["light"]: o.alpha_composite(op(F / f"icequake-rim/step_{n:02d}.png"), (X + z["shift"], Y))
        if z["ice"] is not None: o.alpha_composite(op(F / f"icequake-ice/frame_{z['ice']:03d}.png"), (X + t["iceAt"][0], Y + t["iceAt"][1]))
        out.append(o)
    return out, sum(z["ms"] for z in t["steps"])
def rise():
    """the Hollow King's Rise, My Court: the ground fire under and over him, laid together"""
    R = W / "hollow/art/hordes/hollow/frames/king/rise-pl"; out = []; op = lambda f: Image.open(f).convert("RGBA")
    for n, f in enumerate(sorted((R / "south-east").glob("*.png"))):
        o = op(R / f"fx/under_{n:03d}.png"); o.alpha_composite(op(f)); o.alpha_composite(op(R / f"fx/over_{n:03d}.png")); out.append(o)
    return out, 2400
def tide():
    """his Grave Tide: the cleave, then the skull wave rolling off down the road and breaking (as the branch's preview-with-wave.gif)"""
    R = W / "hollow/art/hordes/hollow/frames/king/tide-pl"; op = lambda f: Image.open(f).convert("RGBA"); K, out = [], []
    for n, f in enumerate(sorted((R / "south-east").glob("*.png"))): o = op(R / f"fx/under_{n:03d}.png"); o.alpha_composite(op(f)); K.append(o)
    wv = [op(f) for f in sorted((R / "wave").glob("loop_*.png"))]; br = [op(f) for f in sorted((R / "wave").glob("break_*.png"))]
    for i in range(30):
        o = Image.new("RGBA", (470, 204)); o.alpha_composite(K[i] if i < 16 else K[0]); k = i - 10
        z = wv[k % 8] if 0 <= k < 14 else br[k - 14] if 14 <= k < 20 else None
        if z and 150 + k * 11 < 470: o.alpha_composite(z, (150 + k * 11, 145))
        out.append(o)
    return out, 30 * 106
def tithe():
    """his Soul Tithe: the stolen souls drawn over him"""
    R = W / "hollow/art/hordes/hollow/frames/king/tithe-pl"; op = lambda f: Image.open(f).convert("RGBA"); out = [op(f) for f in sorted((R / "south-east").glob("*.png"))]; fx = sorted((R / "fx").glob("*.png"))
    assert len(out) == len(fx)
    for o, f in zip(out, fx): o.alpha_composite(op(f))
    return out, 2040
def crown(*parts):
    """The Crown Falls: his fall and his re-forming back to back, or his death; the last picture held a moment"""
    out, ms = [], 0
    for d, t, hold in parts: f = frames(W / f"hollow/art/hordes/hollow/frames/king/{d}/south-east"); out += f + [f[-1]] * hold; ms += t + round(t / len(f)) * hold
    return out, ms
def jarl(name):
    """the Jarl's Whiteout / Horn / Rimecleaver from their layers and timing files (scripts/jarl-specials-fx.py on his branch)"""
    F = W / "rime/art/hordes/rime/frames/rimejarl"; t = json.loads((W / f"rime/art/hordes/rime/jarl/{name}-timing.json").read_text()); X, Y = 60, 10
    ls = lambda d: [Image.open(f).convert("RGBA") for f in sorted((F / d).glob("*.png"))]; body = ls(f"{name}/south-east"); out, path = [], []
    over = lambda o, i, x, y: o.alpha_composite(i, (max(0, x), max(0, y)), (max(0, -x), max(0, -y)))
    snow = ls("whiteout-snow") if name == "whiteout" else []; axe, puff = (ls("rimecleaver-axe"), ls("rimecleaver-frost")) if name == "rimecleaver" else ([], [])
    for n, z in enumerate(t["steps"]):
        o = Image.new("RGBA", (640, 290)); o.alpha_composite(body[z["body"]], (X, Y))
        if z.get("rim"): o.alpha_composite(Image.open(F / f"whiteout-rim/step_{n:02d}.png").convert("RGBA"), (X, Y))
        if z.get("snow") is not None: over(o, snow[z["snow"]], X + z["tip"][0] - t["snowTipAt"][0], Y + z["tip"][1] - t["snowTipAt"][1])
        if name == "rimecleaver":
            f = n - t["throw"]
            if z["at"]: path.append(z["at"])
            for j in range(4, 0, -1):
                if 0 <= f - j < len(path): over(o, puff[j - 1], X + path[f - j][0] - 24, Y + path[f - j][1] - 24)
            if z["at"]: over(o, axe[z["axe"]], X + z["at"][0] - 40, Y + z["at"][1] - 40)
        out.append(o)
    return out, sum(z["ms"] for z in t["steps"])
SPECIAL = {"rise": rise, "tide": tide, "tithe": tithe, "crownfalls": lambda: crown(("fall-pl", 2600, 4), ("reform-pl", 1800, 3)), "kingdeath": lambda: crown(("death-pl", 3330, 8)), "quake": quake} | {n: (lambda n=n: jarl(n)) for n in ("whiteout", "horn", "rimecleaver")}
def still(p, lab, scale=1):
    if isinstance(p, str) and p in SPECIAL: return cell(sheet(*SPECIAL[p]()), lab)
    if isinstance(p, tuple): return cell(sheet(frames(p[0], p[2] if len(p) > 2 else None), p[1]), lab)   # (folder, ms[, order]): a playing clip among the stills
    i = trim(p) if not isinstance(p, Image.Image) else p
    if scale != 1: i = i.resize((round(i.width * scale), round(i.height * scale)), Image.LANCZOS); a = i.split()[3].point(lambda v: 255 if v > 110 else 0); i.putalpha(a)
    return cell(sheet([i], 1000), lab)
LAB = {"walk": "walk, side", "front": "walk, toward us", "back": "walk, away", "attack": "attack", "shootFront": "shooting, toward us", "shootBack": "shooting, away",
       "horn": "blows his horn", "raise": "raises the dead", "chant": "heals, side", "chant_front": "heals, toward us", "chant_back": "heals, away", "toll": "rings the bell", "toll_front": "rings the bell, toward us", "toll_back": "rings the bell, away",
       "freeze": "freezes a tower, side", "freeze_front": "freezes a tower, toward us", "freeze_back": "freezes a tower, away", "ward": "lays shields, side", "ward_front": "lays shields, toward us", "ward_back": "lays shields, away"}

def label(c, own):
    """a clip's words; "<cast>Walk[_front|_back]" is the cast made on the move (owner, 2026-12-23)"""
    m = re.fullmatch(r"(\w+?)Walk(_front|_back)?", c)
    v = re.fullmatch(r"(\w+?)(_front|_back)", c)
    if not m and v and c not in own and c not in LAB: return own.get(v[1], LAB.get(v[1], v[1])).split(",")[0] + (", toward us" if v[2] == "_front" else ", away")
    if not m: return own.get(c, LAB.get(c, c))
    side = {"_front": "toward us", "_back": "away", None: "side"}[m[2]]
    return own.get(m[1], LAB.get(m[1], "shooting" if m[1] == "shoot" else m[1])).split(",")[0] + " WHILE WALKING, " + side
LIVE, OK, NEW, WIP, PICK = "In the game", "New foe, going live with the balance update", "Needs your OK", "Being worked on", "Needs your pick"
LATER = "Parked for later"
YES = "You approved it, going in the game soon"
# left out on the owner's word (2026-12-23, "leave out for now"): the raft goblin, the dragon (art kept in art/hordes/greenwood)
# army: name, ground colour, [(name, game file or None, state, what it does, note, {opts})]
FOES = {
"greenwood": ("Greenwood", "#7fae55", [
 ("Goblin Raider, hooded", "goblin", LIVE, "The horde's foot soldier: fragile and quick, dangerous only in a party. The hooded ones run a little ahead.", "", {}),
 ("Goblin Raider, bare-headed", "goblin-bare", LIVE, "The same raider without the hood; he keeps the party's pace.", "", {}),
 ("Goblin Slinger", "slinger", OK, "Walks behind the trolls and Ironclads and pelts your soldiers with stones from out of sword reach. Dies to almost anything that reaches him.", "", {"src": "newt", "lab": {"attack": "slings a stone, side", "shoot": "slings a stone", "shootFront": "slings a stone, toward us", "shootBack": "slings a stone, away"}}),
 ("Goblin Burrower", None, WIP, "A mole goblin. Digs under your line and comes up out of the road.", "You said he's perfect. He's waiting on your idea for how he comes into the game.", {"src": "newt", "clips": [("walk/south-east", "walk, side", 900), ("walk/south", "walk, toward us", 900), ("walk/north", "walk, away", 900), ("attack/south-east", "attack", 850, [9, 1, 2, 3, 4, 6, 7, 8, 9]), ("emerge/south-east", "comes up out of the ground", 1700)], "dir": "burrower"}),
 ("Dire Wolf", "wolf", LIVE, "Extremely fast. Slows and stuns bring it to heel.", "", {}),
 ("Orc", "orc", LIVE, "A heavy bruiser with a big pool of health.", "", {}),
 ("Ironclad", "armored", LIVE, "The orc's build in riveted plate: much of every arrow, stone or sword blow bounces off. Magic ignores his armour.", "", {}),
 ("Troll", "troll", LIVE, "A slow giant who mends as he walks, so he has to be burst down. Hits knights hard.", "", {}),
 ("Goblin Shaman", "shaman", LIVE, "The healer: his chant mends the whole warband. Most magic fizzles against him.", "", {"lab": {"chant": "his healing chant"}}),
 ("Necromancer", "necro", LIVE, "Walks in the middle of the warband and raises its nearest fallen at full strength, every 3 seconds.", "", {}),
 ("Fell Bat", "bat", LIVE, "Flies clean over your knights, but almost anything that hits it ends it.", "", {"fly": 1}),
 ("Boar Rider", "boarrider", LIVE, "A goblin lancer on a boar. The charge flattens the first knight who steps up. Half the time he leaps clear when the boar falls, and fights on as a goblin.", "", {"ride": 1}),
 ("Boar without its rider", "boarMount", LIVE, "Not a foe of its own: the boar you see fall when the lancer leaps clear.", "", {"still": 1}),
 ("Hobgoblin Warchief", "hobgoblin", NEW, "Every goblin, wolf and boar near him is faster and harder to kill, and his horn calls 25 more goblins out of the wood every 20 seconds.", "He is in the game as you approved him. His horn from behind was drawn by us, so PixelLab has drawn it again, all of it. Same move, same trumpet; tell me if you want it.", {"pick": [("PixelLab's horn from behind", "The trumpet, the fist and the far helmet horn are PixelLab's now. He blows with a small sway, and his hand is properly open before he reaches for the horn.", [("../redo/warchief-horn-back/a", "blows his horn, away", 1700)])]}),
]),
"rime": ("Rimewater", "#cfd9e2", [
 ("Thrall", "thrall", YES, None, "New: his attack is slower, with the axe hanging overhead for a beat before it drops.", {}), ("Huscarl", "huscarl", YES, None, "New: crisper, like the frost giant. The animations are the same ones.", {}), ("Berserker", "berserker", YES, None, "New: crisper. The animations are the same ones.", {}),
 ("Berserker, raging", "berserkerRage", YES, "The same man once he's past half health: faster, and hitting harder.", "New: crisper. The animations, the red eyes and the smoke are the same ones.", {"ride": 1}),
 ("Rime Seer", "rimeseer", YES, None, None, {}), ("Skald", "skald", YES, None, None, {"lab": {"chant": "beats his drum, side", "chant_front": "beats his drum, toward us", "chant_back": "beats his drum, away"}}),
 ("Wolf-Rider", "rimerider", YES, None, None, {"ride": 1}), ("Frost Wolf, riderless", "rimewolf", YES, None, None, {"ride": 1, "notes": "rimewolf"}),
 ("Frost Giant", None, YES, None, None, {"dir": "frostgiant", "clips": [("walk/south-east", "walk, side", 1300), ("walk/south", "walk, toward us", 1300), ("walk/north", "walk, away", 1300), ("attack/south-east", "slam", 1300)]}),
 ("Harpooner", "harpooner", OK, "Throws a barbed iron on a rope at the man holding your line, hauls him off his feet, and whoever that man was holding walks on. Heroes and riders shrug it off.", "", {"src": "newt", "lab": {"attack": "jab", "cast": "throws and hauls the rope"}}),
 ("Tusker", "tusker", YES, "A bull walrus in war harness. Blasts spend themselves in his blubber, a rolling log stops dead on him, and he bowls over the first two men in his way.", "New: crisper. The animations are the same ones.", {"src": "newt"}),
 ("Frost Owl", "frostowl", YES, "Takes the ice drake's place. Hard to see, easy to kill, and it flies straight from the wood to your gate instead of following the road.", "New: it looks where it is flying now, and coming toward us it watches the road. It has no attack, so it only has flying.", {"src": "newt", "fly": 1, "noattack": 1}),
]),
"hollow": ("Hollowfen", "#7c8f63", [
 ("Risen", "skeleton", LIVE, None, "", {}), ("Ghoul", "ghoul", LIVE, None, None, {"ride": 1}), ("Barrow Archer", "bonearcher", LIVE, None, "", {"lab": {"attack": "shooting, side"}}),
 ("Wraith", "wraith", LIVE, None, None, {"fly": 1}), ("Barrow Wight", "wight", LIVE, None, "", {"fly": 1}),
 ("Plague Ghast", "ghast", LIVE, None, "", {"big": 1}), ("Crypt Warden", "crypt", LIVE, None, "His attack is your pick, the ram, drawn by PixelLab now instead of moved by us.", {}), ("Gravecaller", "gravecaller", LIVE, None, None, {}), ("Grave Amalgam", "amalgam", PICK, None, "PixelLab has drawn his arms from behind now: two closed fists, facing away from us. It made two walks. Pick one below. The game keeps the smaller Amalgam until then.", {"skip": ("back",), "pick": [("Walk 1: the big heave", "He swings the big arm up high and slams it down.", [("north5", "walk, away", 1500)]), ("Walk 2: the knuckle walk", "The big fist lifts a little and plants, and he drags himself over it. My pick: it looks heavier.", [("north5-low", "walk, away", 1500)])]}),
 ("Bonesetter", "bonesetter", YES, "Any Risen your arrows, stones or steel knock apart near him is stitched together and gets up again, once, moon or no moon.", "New: blue flame eyes with thin smoke trailing off them, in every move.", {"src": "newt", "lab": {"mend": "stitches the dead together"}}),
 ("Keening Widow", "widow", YES, "Walks among the dead until she sees your line, then screams. Every soldier near her lets go of whatever he is holding and backs away, and the dead walk through.", "New: her scream from the front and from behind. She always stops to scream.", {"src": "newt", "lab": {"wail": "her scream"}}),
]),
"iron": ("Iron Marches", "#a3a35c", [
 ("Levy", "levy", NEW, None, "One small thing to look at: from the side, the tower on his shield is a scrap of one in the game. PixelLab has drawn a proper one, below.", {"big": 0, "pick": [("PixelLab's tower on his shield", "A proper silver tower, the same as on the front of his shield. Nothing else changes.", [("pl/b/walk/south-east", "walk, side", 800), ("pl/b/attack/south-east", "attack", 700, [0, 2, 3, 10, 8, 9])])]}), ("Crossbowman", "crossbow", NEW, None, "In the game as you approved him. His left arm toward us was partly drawn by us, so PixelLab has drawn it again, below.", {"lab": {"attack": "shooting"}, "pick": [("PixelLab's left arm", "Nearly the same arm, with a smoother elbow. Nothing else changes.", [("pl/a/walk/south", "walk, toward us", 800), ("pl/a/shoot/south", "shooting, toward us", 900)])]}), ("Knight-Sergeant", "sergeant", NEW, None, "In the game as you approved him. The shield was partly drawn by us, so PixelLab has painted it again, below.", {"pick": [("PixelLab's shield", "The red has some light and shade now. To be straight with you: PixelLab painted over our shield, so the shape and most of the tower are still ours. When it drew one from nothing, the tower turned to mush.", [("pl/t2/walk/south-east", "walk, side", 800), ("pl/t2/walk/south", "walk, toward us", 800), ("pl/t2/walk/north", "walk, away", 800), ("pl/t2/attack/south-east", "attack", 1000, [0, 1, 2, 3, 4, 5, 8, 11])])]}), ("Battle Chaplain", "chaplain", LIVE, None, "", {}),
 ("Aegis Magister", "magister", NEW, None, "In the game as you approved him. His free arm and hand were drawn by us, so PixelLab has drawn them again, below.", {"big": 0, "pick": [("PixelLab's arm and hand", "The same quiet arm, but the hand is a real hand with a thumb now.", [("pl/C/walk/south-east", "walk, side", 900), ("pl/C/walk/south", "walk, toward us", 900), ("pl/C/walk/north", "walk, away", 900), ("pl/C/attack/south-east", "attack", 900)])]}), ("Cavalier", "cavalier", LIVE, None, "", {"ride": 1}), ("Unhorsed Knight", "unhorsed", LIVE, None, "", {}),
 ("Horse without its rider", "cavalierMount", LIVE, "Not a foe of its own: the horse you see fall when the knight rolls clear.", "", {"still": 1}),
 ("Loose horse", "loosehorse", LIVE, "A horse whose knight was thrown by thunder. It bolts down the road on its own.", "", {"ride": 1}),
 ("Gryphon Knight", "gryphon", LIVE, None, "Back to the one in the game, as you asked: nothing about him changes.", {"fly": 1}), ("Unseated Knight", "unseated", NEW, None, "In the game as you approved him. The shield was drawn by us, so PixelLab has painted it again, below.", {"pick": [("PixelLab's shield", "Very close to the one in the game. The same goes here: PixelLab painted over our shield, so the shape is still ours.", [("pl/t3/walk/south-east", "walk, side", 900), ("pl/t3/walk/south", "walk, toward us", 900), ("pl/t3/walk/north", "walk, away", 900), ("pl/t3/attack/south-east", "attack", 900)])]}),
 ("Gryphon without its rider", "gryphonMount", LIVE, "Not a foe of its own: the gryphon you see fall when the knight survives.", "Back to the one in the game too, to match.", {"still": 1}),
 ("Siege Ram", "ram", LIVE, None, "", {"lab": {"walk": "rolling, side", "front": "rolling, toward us", "back": "rolling, away", "attack": "batters the gate"}}),
 ("Lord Marshal, the usurper king", None, LATER, "The boss. His banner drives the whole column faster and harder, and he rides down the first knights who try to hold him.",
  "You said he needs a full redo, later. Nobody is working on him. The game keeps its current Marshal until then.",
  {"dir": "marshal", "clips": [("walk/south-east", "walk, side", 840), ("walk/south", "walk, toward us", 840), ("walk/north", "walk, away", 840), ("idle/south-east", "standing", 1360), ("attack/south-east", "normal attack", 1020),
   ("groundbreaker/south-east", "super: Groundbreaker, the mace cracks the road open", 1425), ("groundbreaker/south", "Groundbreaker, toward us", 1425), ("reaping/south-east", "super: Reaping Circle, a full spin (older body)", 1500), ("hurl/south-east", "super: Hurled Mace (older body)", 1600), ("banner/south-east", "super: Plant the Banner (older body)", 2000)]}),
 ("Siege Bombardier", "bombardier", OK, "New foe, not in the game yet. He stops in the road and lobs bombs at your towers, and a tower he hits goes quiet for a few seconds.",
  "New: your pick, number 1, with all his moves. From the front, the mortar covers most of his face while he fires. After a shot he doesn't reach back for the next bomb. He is PixelLab's, all of him.", {"src": "newt", "lab": {"attack": "shoves a soldier back", "lob": "fires, side"}}),
])}
iron_does = json.loads((W / "iron/art/hordes/iron/roles.json").read_text())
note = {"rime": json.loads((W / "rime/art/hordes/rime/anim-notes.json").read_text()), "hollow": json.loads((W / "hollow/art/hordes/hollow/anim-notes.json").read_text())}
for k, v in json.loads((W / "hollow/art/hordes/hollow/ba-notes.json").read_text()).items(): note["hollow"][k] = v
def words(army, fid, does, extra):
    n = note.get(army, {}).get(fid, {})
    if does is None: does = n.get("does") or iron_does.get(fid, "")
    if extra is None: extra = " ".join(x for x in [n.get("new", ""), ("Weak spots: " + n["weak"]) if n.get("weak") else ""] if x)
    return does.replace("your big one", ""), extra
P = lambda army, rel: W / army / rel
OPTS = {
"rime": ("The Rime Jarl", "The Rimewater's boss, on his war-mammoth. He rides down up to three soldiers at a time, his song freezes the towers he passes, and his horn calls in a longship.", [
  ("Jarl A, smaller and crisp", "New, as you asked: the man is just under one and a half times Aldric, the mammoth is as big as before, and both are crisper. The squiggle on his banner became a plain gold diamond, because it read as scribble at this size. All his basic moves are in, playing, and so are all four of his special attacks. Icequake: the mammoth rears up and slams down, and a crack of ice runs down the road. Whiteout: the mammoth blasts a blizzard from its trunk. Horn of the Clans: he calls a longship while the mammoth trumpets. Rimecleaver: he throws his axe down the road and catches it coming back. The specials are side view only until you like them.", [((P("rime", "art/hordes/rime/frames/rimejarl/walk/south-east"), 1500), "walk, side"), ((P("rime", "art/hordes/rime/frames/rimejarl/walk/south"), 1500), "walk, toward us"), ((P("rime", "art/hordes/rime/frames/rimejarl/walk/north"), 1500), "walk, away"),
    ((P("rime", "art/hordes/rime/frames/rimejarl/idle/south-east"), 2000), "standing"), ((P("rime", "art/hordes/rime/frames/rimejarl/attack/south-east"), 1600, [0, 1, 2, 3, 4, 5, 6, 7, 7, 8, 9, 10, 11, 12, 13, 14]), "attack: the axe, then the tusks"), ("quake", "special: Icequake"), ("whiteout", "special: Whiteout"), ("horn", "special: Horn of the Clans"), ("rimecleaver", "special: Rimecleaver"), (P("rime", "art/hordes/rime/jarl/A.png"), "the first Jarl A, before")])], []),
"hollow": ("The Hollow King", "The Hollowfen's boss: 4,400 health, slow, a heavy hitter who can't be stunned. Every ten seconds he pulls fifty Risen out of the ground. In your story he is the heroes' own murdered king.", [
  ("Hollow King, your pick drawn", "New, as you asked: B's body with A's flaming sword, at the size you liked, one and a half times Aldric, and crisp. He holds the sword in both hands. PixelLab has drawn his front and back walks and his sword swing again, all of it, in place of the ones we moved by hand. All four of his special moves and his death are in too. Rise, My Court: he drives the sword into the road, kneels, then raises his hand and the ground splits with fire for the dead to climb out of. Grave Tide: he brings the sword down on the road and a wave of burning skulls rolls off it. Soul Tithe: he reaches out and drags souls into his chest. The Crown Falls: he collapses into a heap of bones, then the pieces rise in blue fire and he stands up again. The specials are side view only until you like them.", [((P("hollow", "art/hordes/hollow/frames/king/walk/south-east"), 1400), "walk, side"), ((P("hollow", "art/hordes/hollow/frames/king/walk-pl/south"), 1400), "walk, toward us"), ((P("hollow", "art/hordes/hollow/frames/king/walk-pl/north"), 1400), "walk, away"), ((P("hollow", "art/hordes/hollow/frames/king/attack-pl/south-east"), 1540), "attack"), ("rise", "special: Rise, My Court"), ("tide", "special: Grave Tide"), ("tithe", "special: Soul Tithe"), ("crownfalls", "special: The Crown Falls, then he gets back up"), ("kingdeath", "his death")])],
  [(P("hollow", "art/hordes/hollow/today/hollowking.png"), "in the game today")]),
}
NEWPICK = {"iron": [
 ("Houndmaster", "New foe, not in the game. He would walk in the column with war dogs on the leash, and let them go when he meets your line, so they run past your soldiers for the gate. Parked, as you asked: nobody is working on him.", [
  ("Houndmaster 1", "His wolf pelt turned into a wolf's head, and it paints a face on his back.", "houndmaster-1"), ("Houndmaster 2", "You see the man's face, and the dog shows what he's for.", "houndmaster-2")])]}
ALD = trim(W / "main/art/heroes/aldric-pixellab/frames/idle/frame_000.png")
def beside(ims, ms, lab, scale=1):
    """Sir Aldric and the foe on one ground line, the foe moving: how a big one stacks up (owner, 2026-12-23)"""
    if scale != 1: ims = [i.resize((round(i.width * scale), round(i.height * scale)), Image.NEAREST) for i in ims]
    bbs = [b for b in (i.getbbox() for i in ims) if b]; x0, y0, x1, y1 = min(b[0] for b in bbs), min(b[1] for b in bbs), max(b[2] for b in bbs), max(b[3] for b in bbs)
    g = sorted(b[3] for b in bbs)[len(bbs) // 2]   # the ground: where the feet are in most frames, not the lowest a club ever swings
    up = max(g - y0, ALD.height); out = []
    for i in ims:
        o = Image.new("RGBA", (ALD.width + 8 + x1 - x0, up + y1 - g)); o.alpha_composite(ALD, (0, up - ALD.height)); o.alpha_composite(i.crop((x0, y0, x1, y1)), (ALD.width + 8, up - g + y0)); out.append(o)
    return cell(sheet(out, ms), lab, "vs")
def large(i): b = i.getbbox(); return b[3] - b[1] > ALD.height * 1.08 or (b[2] - b[0]) * (b[3] - b[1]) > ALD.width * ALD.height * 1.7
def lineup(ims):
    w = sum(i.width + 10 for i in ims) + 10; h = max(i.height for i in ims) + 10; o = Image.new("RGBA", (w, h)); x = 10
    for i in ims: o.alpha_composite(i, (x, h - 5 - i.height)); x += i.width + 10
    b = io.BytesIO(); o.save(b, "WEBP", lossless=True); return f'<div class="lu"><img src="data:image/webp;base64,{base64.b64encode(b.getvalue()).decode()}" width="{w*2}" height="{h*2}" alt="Everyone in this army on one ground line beside Sir Aldric"></div>'
BIG = []; CLS = {LIVE: "live", OK: "wip", YES: "live", NEW: "new", WIP: "wip", PICK: "new", LATER: "wip"}
body, tabs, count = [], [], {}
for army, (aname, ground, foes) in FOES.items():
    secs, jump, line, need = [], [], [ALD], 0
    for name, gf, state, does, extra, o in foes:
        src = o.get("src", army); A = W / src / f"art/hordes/{army}"; cells = []; fid = o.get("notes") or gf or o["dir"]
        if o.get("first"): cells.append(still(W / src / o["first"][0], o["first"][1])); line.append(trim(W / src / o["first"][0]))
        if gf:
            g = json.loads((A / f"game/{gf}.json").read_text()); base = Path(g["base"]).name; clips = []
            for c, v in g["clips"].items():
                if c == "attack" and o.get("noattack") or c in o.get("skip", ()): continue
                l = label(c, o.get("lab", {}))
                if c in ("walk", "front", "back"):
                    if o.get("ride"): l = l.replace("walk", "run")
                    if o.get("fly"): l = l.replace("walk", "flying")
                    if o.get("still"): l = l.replace("walk, ", "")
                clips.append((o.get("swap", {}).get(c, v["dir"]), l, o.get("ms", {}).get(c, v["ms"]), None if c in o.get("swap", {}) else v.get("order")))
        else: base, clips = o["dir"], [(*c, None)[:4] for c in o["clips"]]
        clips += [(*c, None) for c in o.get("more", [])]
        walk = frames(A / "frames" / base / clips[0][0], clips[0][3])
        if o.get("stills"): walk = [Image.open(A / o["stills"][0][0]).convert("RGBA")]; cells = [still(A / f, l) for f, l in o["stills"]] + cells; line.append(trim(A / o["stills"][0][0]))
        if o.get("first"): walk = [Image.open(W / src / o["first"][0]).convert("RGBA")]
        if o.get("big", large(walk[0])):   # big: 0 / 1 overrules (a tall spear is not a large man)
            cells.insert(0, beside(walk, clips[0][2], "beside Sir Aldric")); BIG.append(name)
        # what the game shows today, when this walk is new
        mj = W / f"main/art/hordes/{army}/game/{gf}.json"
        if gf and src == army and mj.exists():
            m = json.loads(mj.read_text()); mv = m["clips"]["walk"]; mine = frames(A / "frames" / base / clips[0][0], clips[0][3]); old = frames(W / "main" / m["base"] / mv["dir"], mv.get("order"))
            if any(digest(frames(A / "frames" / base / v[0], v[3])) != digest(frames(W / "main" / m["base"] / m["clips"][c]["dir"], m["clips"][c].get("order"))) for c, v in zip(g["clips"], clips) if c in m["clips"]) and digest(mine) != digest(old):
                cells.append(cell(sheet(old, mv["ms"]), "in the game today", "old"))
        for d, l, ms, order in clips:
            ims = frames(A / "frames" / base / d, order, fx=A / "frames" / base / d.replace("/", "-fx/", 1))
            if not ims: print("MISSING", name, d); continue
            cells.append(cell(sheet(ims, ms), l))
            if d == clips[0][0] and not o.get("first") and not o.get("stills"): line.append(ims[0].crop(ims[0].getbbox()))
        does, extra = words(army, fid, does, extra); sid = f"{army}-{len(secs)}"
        need += state in (NEW, PICK); jump.append(f'<a href="#{sid}">{esc(name)}</a>'); count[state] = count.get(state, 0) + 1
        secs.append(f'<section id="{sid}"><h2>{esc(name)}</h2><p class="st {CLS.get(state, "wip")}">{esc(state)}</p><p>{esc(does)}</p>' + (f'<p class="note">{esc(extra)}</p>' if extra else "") + f'<div class="row">{"".join(cells)}</div>' + "".join(f'<div class="opt"><h3>{esc(n)}</h3><p>{esc(x)}</p><div class="row">{"".join(cell(sheet(frames((A / d[3:]) if d.startswith("../") else A / "frames" / base / d, (r or [None])[0]), ms), l) for d, l, ms, *r in cs)}</div></div>' for n, x, cs in o.get("pick", [])) + "</section>")
    if army in OPTS:
        t, intro, opts, before = OPTS[army]; sid = f"{army}-boss"; jump.append(f'<a href="#{sid}">{esc(t)}</a>'); bst = WIP if any("being animated" in x or "being drawn" in x for _, x, _ in opts) else NEW; count[bst] = count.get(bst, 0) + 1; need += bst == NEW
        b = f'<div class="row">{"".join(still(p, l) for p, l in before)}</div>' if before else ""
        b += "".join(f'<div class="opt"><h3>{esc(n)}</h3><p>{esc(x)}</p><div class="row">{beside([trim(pics[0][0])] if not isinstance(pics[0][0], tuple) else frames(pics[0][0][0], None), 1000 if not isinstance(pics[0][0], tuple) else pics[0][0][1], "beside Sir Aldric") if pics else ""}{"".join(still(p, l) for p, l in pics)}</div></div>' for n, x, pics in opts)
        secs.append(f'<section id="{sid}"><h2>{esc(t)}</h2><p class="st {CLS.get(bst, "wip")}">{esc(bst)}</p><p>{esc(intro)}</p>{b}</section>')
        lp = opts[-1][2][0][0] if opts else None; lp = sorted(Path(lp[0]).glob("*.png"))[0] if isinstance(lp, tuple) else lp; line += [trim(lp)] if lp else []
    for t, intro, opts in NEWPICK.get(army, []):
        sid = f"{army}-p{len(secs)}"; jump.append(f'<a href="#{sid}">{esc(t)}</a>'); st = LATER if "Parked" in intro else PICK if len(opts) > 1 else WIP; count[st] = count.get(st, 0) + 1; need += st == PICK
        secs.append(f'<section id="{sid}"><h2>{esc(t)}</h2><p class="st {CLS[st]}">{st}</p><p>{esc(intro)}</p>' + "".join(f'<div class="opt"><h3>{esc(n)}</h3><p>{esc(x)}</p><div class="row">{"".join(still(P("newt", f"art/hordes/iron/pass5/{k}{e}.png"), l) for e, l in (("", "side"), ("-front", "toward us"), ("-back", "away")))}</div></div>' for n, x, k in opts) + "</section>")
    tabs.append(f'<button type="button" role="tab" data-t="{army}" aria-controls="t-{army}">{esc(aname)}{f' <i aria-label="{need} need you">{need}</i>' if need else ""}</button>')
    body.append(f'<div class="army" id="t-{army}" role="tabpanel" style="--g:{ground}" hidden><nav class="jump" aria-label="Jump to a character">{"".join(jump)}</nav><p class="lab">Everyone in the {esc(aname)} beside Sir Aldric, at one scale (swipe sideways):</p>{lineup(line)}{"".join(secs)}</div>')
T = "Crownguard: every army, every animation"
page = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{T}</title>
<meta name="claude:search" content="Review sheet of every enemy character we redid in the Crownguard tower defense, one tab per army, each with its animations playing and a comment box.">
<style>:root{{color-scheme:dark}}*{{box-sizing:border-box}}body{{margin:0;background:#1d2128;color:#ece6d6;font:16px/1.45 system-ui,sans-serif}}
header,section{{padding:16px 18px;border-bottom:1px solid #333a45}}h1{{font-size:22px;margin:0 0 6px}}h2{{font-size:20px;margin:0 0 6px}}h3{{font-size:17px;margin:14px 0 4px;color:#f0c860}}p{{max-width:820px;margin:0 0 8px}}section{{scroll-margin-top:var(--bar,120px)}}
.top{{position:sticky;top:env(safe-area-inset-top,0);z-index:5;background:#12151d;padding:8px 12px;border-bottom:1px solid #465069}}.tabs,.ctl{{display:flex;flex-wrap:wrap;gap:6px;align-items:center}}.ctl{{margin-top:6px;font-size:14px;color:#cfc8b4}}
.top button{{font:600 15px system-ui,sans-serif;min-height:44px;padding:6px 12px;border:0;border-radius:8px;background:#3a4258;color:#fff;cursor:pointer}}.tabs button{{flex:1 1 auto}}.tabs i{{font-style:normal;font-size:12px;background:#12151d;color:#f0c860;border-radius:9px;padding:1px 6px}}@media(max-width:600px){{.tabs{{flex-wrap:nowrap;gap:4px}}.tabs button{{flex:1 1 0;min-width:0;padding:4px 2px;font-size:12.5px;line-height:1.25}}.lu img{{width:auto;height:auto;zoom:.5}}}}.ctl button{{min-height:36px;font-size:14px}}.top button.on{{background:#e0b04a;color:#1b1b1b}}button:focus-visible,a:focus-visible{{outline:3px solid #8fc4ff;outline-offset:2px}}
.jump{{display:flex;flex-wrap:wrap;gap:8px;padding:14px 18px 6px}}.jump a{{color:#ece6d6;background:#2a303c;border-radius:16px;padding:7px 12px;font-size:14px;text-decoration:none}}.lab{{padding:6px 18px 0;font-size:14px;color:#cfc8b4}}
.lu{{overflow-x:auto;margin:0 18px 14px;background:var(--g);border-radius:8px}}.lu img{{display:block;image-rendering:pixelated;max-width:none}}
.st{{display:inline-block;font-size:13px;font-weight:700;padding:2px 10px;border-radius:12px;margin:0 0 8px}}.live{{background:#2f5a3a;color:#d6f5da}}.new{{background:#e0b04a;color:#1b1b1b}}.wip{{background:#46506e;color:#e6ebff}}.note{{color:#f0c890;font-size:15px}}
.row{{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end}}figure{{margin:0;background:var(--g);border-radius:8px;padding:10px;max-width:100%;display:flex;flex-direction:column;align-items:center;gap:8px}}figure.vs{{outline:2px solid #1f2a5c;outline-offset:-4px}}figure.old{{outline:2px dashed #cfc8b4;outline-offset:-4px}}figcaption{{color:#14190d;font-weight:600;font-size:13px;text-align:center;max-width:220px}}
canvas{{display:block;image-rendering:pixelated;max-width:100%;height:auto}}.opt{{border-left:3px solid #e0b04a;padding:2px 0 2px 14px;margin:16px 0}}[hidden]{{display:none!important}}</style></head><body>
<header><h1>{T}</h1><p>Tap an army, then write under any character, or tap <b>Looks good</b> or <b>Pick this one</b>. Every note comes straight to me and I pass it to the chat drawing that army. Every large foe has a blue-framed picture beside Sir Aldric. A dashed frame is what the game shows today, where the new one differs. The small copy under each picture is its true size. The number on an army is how many there still need a yes or a pick from you.</p></header>
<div class="top"><div class="tabs" role="tablist" aria-label="Army">{"".join(tabs)}</div><div class="ctl">Size <button type="button" data-z="2">2x</button><button type="button" data-z="3" class="on">3x</button><button type="button" data-z="4">4x</button> Speed <button type="button" data-s="0.4">slow</button><button type="button" data-s="1" class="on">normal</button></div></div>
<main>{"".join(body)}</main>
<script>{{
const D = {json.dumps(SHEETS, separators=(",", ":"))};
let zoom = 3, speed = 1, clock = 0, last = 0; const vis = new Set(), $ = (s) => [...document.querySelectorAll(s)];
const size = (c) => {{ const d = D[c.dataset.k], z = +(c.dataset.z || zoom); c.style.width = d.w * z + 'px'; }};
const img = (d) => {{ if (!d.i) {{ d.i = new Image(); d.i.src = 'data:image/webp;base64,' + d.s; }} return d.i; }};
const all = $('canvas[data-k]'); all.forEach((c) => {{ const d = D[c.dataset.k]; c.width = d.w; c.height = d.h; c.f = -1; size(c); }});
const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting ? vis.add(e.target) : vis.delete(e.target)), {{ rootMargin: '300px' }}); all.forEach((c) => io.observe(c));
const tick = (t) => {{ clock += Math.min(100, t - last) * speed; last = t; for (const c of vis) {{ const d = D[c.dataset.k], i = img(d); if (!i.complete || !i.naturalWidth) continue;
  const f = Math.floor(clock / d.ms * d.n) % d.n; if (f === c.f) continue; c.f = f; const x = c.getContext('2d'); x.clearRect(0, 0, d.w, d.h); x.drawImage(i, f * d.w, 0, d.w, d.h, 0, 0, d.w, d.h); }} requestAnimationFrame(tick); }}; requestAnimationFrame(tick);
const KEY = 'cg-horde-army', pos = {{}}; let cur = '';
const bar = () => document.documentElement.style.setProperty('--bar', document.querySelector('.top').offsetHeight + 10 + 'px');
const show = (a, jump) => {{ if (cur) pos[cur] = scrollY; const was = cur; cur = a; $('.army').forEach((e) => e.hidden = e.id !== 't-' + a); $('.tabs button').forEach((b) => {{ const on = b.dataset.t === a; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); }});
  try {{ localStorage.setItem(KEY, a); }} catch {{}} if (was && was !== a && !jump) {{ const top = document.querySelector('main').offsetTop - document.querySelector('.top').offsetHeight; scrollTo(0, scrollY < top ? scrollY : (pos[a] ?? top)); }} }};
$('.tabs button').forEach((b) => b.onclick = () => show(b.dataset.t));
$('[data-z]').filter((b) => b.tagName === 'BUTTON').forEach((b) => b.onclick = () => {{ zoom = +b.dataset.z; $('button[data-z]').forEach((x) => x.classList.toggle('on', x === b)); all.forEach(size); }});
$('button[data-s]').forEach((b) => b.onclick = () => {{ speed = +b.dataset.s; $('button[data-s]').forEach((x) => x.classList.toggle('on', x === b)); }});
$('.jump a').forEach((a) => a.onclick = (e) => {{ e.preventDefault(); document.querySelector(a.getAttribute('href')).scrollIntoView(); }});
let first = 'greenwood'; try {{ first = localStorage.getItem(KEY) || first; }} catch {{}} if (!document.getElementById('t-' + first)) first = 'greenwood'; show(first); bar(); addEventListener('resize', bar);
}}</script></body></html>'''
Path(q["out"]).parent.mkdir(parents=True, exist_ok=True); Path(q["out"]).write_text(page); print("beside Aldric:", ", ".join(BIG)); print(q["out"], len(page) // 1024, "KB", len(SHEETS), "sheets", count)
