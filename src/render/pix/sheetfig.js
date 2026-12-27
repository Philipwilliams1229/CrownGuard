// ============ SHEET FIGURES: the new-style heroes (owner, 2026-12-14: "i want these in the game") ============
// The five heroes approved in their own concept sessions (art/HERO-DIRECTION.md, art/briefs/hero-rig.md) are hand-
// pixelled frames, not sculpts: scripts/build-hero-sheets.mjs carries each clip's frames from concept/hero-rig-<hero>.js
// into ./newheroes/<hero>.js, and this file hands them to the game in the shape bake.js gives a sculpted frame
// ({ cv, fx, ox, oy, ... }), so rigs.js draws them through the same door. What a sheet figure does NOT have: a sculpt
// buffer, so no per-angle aim and no named marks; its light is painted in, upper left, and facing left is a mirror (the
// owner's call). UNLESS its data carries NORMALS (2026-12-15, Ysolde first; PixelLab's normal maps, see
// scripts/hero-normals.mjs): then a level's sun (data/sun.js, not noon) re-lights each frame from the sun's side, baked
// once per frame and facing, and nearby spell light, firelight and the moon lay a rim on it (rimFrom, read by bake.js
// rimOf), as they do on a sculpted figure. A figure without normals is drawn exactly as before.
//   sheetFig(NAME, data, o)  ->  a figure for PIX: { NAME, sheet: true, BOX, CLIPS: { <clip>: { n, ms, loop } }, rec(clip, f) }
//     o.clips  { <game name>: <data clip name> }   which data clips to expose and under what names
//     o.loop   names that loop (idle, walk)
//     o.nofx   clips whose free-flying effect pixels (the data's `fx` letters: an arrow in flight, a bolt, a ring) are
//              left out because the engine draws the real thing; "*" = every clip
import { DAY, onDay } from "../../data/sun.js";
import { releaseDeep } from "../release.js";
import { packOf } from "./sheetdata.js";
const hexRGB = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#$%&()*+,-/:;<=>?@[]^_{|}~ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿĀāĂăĄąĆćĈĉĊċČčĎďĐđĒēĔĕĖėĘęĚěĜĝĞğĠġĢģĤĥĦħĨĩĪīĬĭĮįİıĲĳĴĵĶķĸĹĺĻļĽľĿŀŁłŃńŅņŇňŉŊŋŌōŎŏŐőŒœŔŕŖŗŘřŚśŜŝŞşŠšŢţŤťŦŧŨũŪūŬŭŮůŰűŲųŴŵŶŷŸŹźŻżŽžſƀƁƂƃƄƅƆƇƈƉƊƋƌƍƎƏƐƑƒƓƔƕƖƗƘƙƚƛƜƝƞƟƠơƢƣƤƥƦƧƨƩƪƫƬƭƮƯưƱƲƳƴƵƶƷƸƹƺƻƼƽƾƿǀǁǂǃǄǅǆǇǈǉǊǋǌǍǎǏǐǑǒǓǔǕǖǗǘǙǚǛǜǝǞǟǠǡǢǣǤǥǦǧǨǩǪǫǬǭǮǯǰǱǲǳǴǵǶǷǸǹǺǻǼǽǾǿȀȁȂȃȄȅȆȇȈȉȊȋȌȍȎȏȐȑȒȓȔȕȖȗȘșȚțȜȝȞȟȠȡȢȣȤȥȦȧȨȩȪȫȬȭȮȯȰȱȲȳȴȵȶȷȸȹȺȻȼȽȾȿɀɁɂɃɄɅɆɇɈɉɊɋɌɍɎɏɐɑɒɓɔɕɖɗɘəɚɛɜɝɞɟɠɡɢɣɤɥɦɧɨɩɪɫɬɭɮɯɰɱɲɳɴɵɶɷɸɹɺɻɼɽɾɿʀʁʂʃʄʅʆʇʈʉʊʋʌʍʎʏʐʑʒʓʔʕʖʗʘʙʚʛʜʝʞʟʠʡʢʣʤʥʦʧʨʩʪʫʬʭʮʯʰʱʲʳʴʵʶʷʸʹʺʻʼʽʾʿˀˁ˂˃˄˅ˆˇˈˉˊˋˌˍˎˏːˑ˒˓˔˕˖˗˘˙˚˛˜˝˞˟ˠˡˢˣˤ˥˦˧˨˩˪˫ˬ˭ˮ˯˰˱˲˳˴˵˶˷˸˹˺˻˼˽˾˿̴̵̶̷̸̡̢̧̨̛̖̗̘̙̜̝̞̟̠̣̤̥̦̩̪̫̬̭̮̯̰̱̲̳̹̺̻̼͇͈͉͍͎̀́̂̃̄̅̆̇̈̉̊̋̌̍̎̏̐̑̒̓̔̽̾̿̀́͂̓̈́͆͊͋͌̕̚ͅ͏͓͔͕͖͙͚͐͑͒͗͛ͣͤͥͦͧͨͩͪͫͬͭͮͯ͘͜͟͢͝͞͠͡ͰͱͲͳʹ͵Ͷͷ͸͹ͺͻͼͽ;Ϳ΀΁΂΃΄΅Ά·ΈΉΊ΋Ό΍ΎΏΐΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡ΢ΣΤΥΦΧΨΩΪΫάέήίΰαβγδεζηθικλμνξοπρςστυφχψωϊϋόύώϏϐϑϒϓϔϕϖϗϘϙϚϛϜϝϞϟϠϡϢϣϤϥϦϧϨϩϪϫϬϭϮϯϰϱϲϳϴϵ϶ϷϸϹϺϻϼϽϾϿЀЁЂЃЄЅІЇЈЉЊЋЌЍЎЏАБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдежзийклмнопрстуфхцчшщъыьэюяѐёђѓєѕіїјљњћќѝўџѠѡѢѣѤѥѦѧѨѩѪѫѬѭѮѯѰѱѲѳѴѵѶѷѸѹѺѻѼѽѾѿҀҁ҂҃҄҅҆҇҈҉ҊҋҌҍҎҏҐґҒғҔҕҖҗҘҙҚқҜҝҞҟҠҡҢңҤҥҦҧҨҩҪҫҬҭҮүҰұҲҳҴҵҶҷҸҹҺһҼҽҾҿӀӁӂӃӄӅӆӇӈӉӊӋӌӍӎӏӐӑӒӓӔӕӖӗӘәӚӛӜӝӞӟӠӡӢӣӤӥӦӧӨөӪӫӬӭӮӯӰӱӲӳӴӵӶӷӸӹӺӻӼӽӾӿԀԁԂԃԄԅԆԇԈԉԊԋԌԍԎԏԐԑԒԓԔԕԖԗԘԙԚԛԜԝԞԟԠԡԢԣԤԥԦԧԨԩԪԫԬԭԮԯ԰ԱԲԳԴԵԶԷԸԹԺԻԼԽԾԿՀՁՂՃՄՅՆՇՈՉՊՋՌՍՎՏՐՑՒՓՔՕՖ՗՘ՙ՚՛՜՝՞՟ՠաբգդեզէըթժիլխծկհձղճմյնշոչպջռսվտրցւփքօֆևֈ։֊֋֌֍֎֏֐ְֱֲֳִֵֶַָֹֺֻּֽ֑֖֛֢֣֤֥֦֧֪֚֭֮֒֓֔֕֗֘֙֜֝֞֟֠֡֨֩֫֬֯־ֿ׀ׁׂ׃ׅׄ׆ׇ׈׉׊׋׌׍׎׏אבגדהוזחטיךכלםמןנסעףפץצקרשת׫׬׭׮ׯװױײ׳״׵׶׷׸׹׺׻׼׽׾׿؀؁؂؃؄؅؆؇؈؉؊؋،؍؎؏ؘؙؚؐؑؒؓؔؕؖؗ؛؜؝؞؟ؠءآأؤإئابةتثجحخدذرزسشصضطظعغػؼؽؾؿـفقكلمنهوىيًٌٍَُِّْٕٖٜٟٓٔٗ٘ٙٚٛٝٞ٠١٢٣٤٥٦٧٨٩٪٫٬٭ٮٯٰٱٲٳٴٵٶٷٸٹٺٻټٽپٿڀځڂڃڄڅچڇڈډڊڋڌڍڎڏڐڑڒړڔڕږڗژڙښڛڜڝڞڟڠڡڢڣڤڥڦڧڨکڪګڬڭڮگڰڱڲڳڴڵڶڷڸڹںڻڼڽھڿۀہۂۃۄۅۆۇۈۉۊۋیۍێۏېۑےۓ۔ەۖۗۘۙۚۛۜ۝۞ۣ۟۠ۡۢۤۥۦۧۨ۩۪ۭ۫۬ۮۯ۰۱۲۳۴۵۶۷۸۹ۺۻۼ۽۾ۿ܀܁܂܃܄܅܆܇܈܉܊܋܌܍܎܏ܐܑܒܓܔܕܖܗܘܙܚܛܜܝܞܟܠܡܢܣܤܥܦܧܨܩܪܫܬܭܮܯܱܴܷܸܹܻܼܾ݂݄݆݈ܰܲܳܵܶܺܽܿ݀݁݃݅݇݉݊݋݌ݍݎݏݐݑݒݓݔݕݖݗݘݙݚݛݜݝݞݟݠݡݢݣݤݥݦݧݨݩݪݫݬݭݮݯݰݱݲݳݴݵݶݷݸݹݺݻݼݽݾݿހށނރބޅކއވމފދތލގޏސޑޒޓޔޕޖޗޘޙޚޛޜޝޞޟޠޡޢޣޤޥަާިީުޫެޭޮޯްޱ޲޳޴޵޶޷޸޹޺޻޼޽޾޿߀߁߂߃߄߅߆߇߈߉ߊߋߌߍߎߏߐߑߒߓߔߕߖߗߘߙߚߛߜߝߞߟߠߡߢߣߤߥߦߧߨߩߪ߲߫߬߭߮߯߰߱߳ߴߵ߶߷߸߹ߺ߻߼߽߾߿";   // the letters past "~" (Latin letters) carry PixelLab figures' many colours; the first 80 are unchanged
const EMPTY = typeof document === "undefined" ? null : (() => { const c = document.createElement("canvas"); c.width = c.height = 1; return c; })();
// ---- normals: one character a pixel over a 7 x 7 grid of facings (x right, y UP, each -1 .. 1 in thirds; z toward
// the eye from the rest), run-length coded like the frames (scripts/build-hero-sheets.mjs writes them) ----
const NDIR = [...Array(49)].map((_, i) => { let x = (Math.floor(i / 7) - 3) / 3, y = (i % 7 - 3) / 3; const l = Math.hypot(x, y); if (l > 0.97) { x *= 0.97 / l; y *= 0.97 / l; } return [x, y, Math.sqrt(Math.max(0, 1 - x * x - y * y))]; });
const unrun = (s, n) => { const out = new Int8Array(n).fill(-1); let p = 0; for (let i = 0; i < s.length;) { const ch = s[i++]; let k = 0; while (i < s.length && s.charCodeAt(i) >= 48 && s.charCodeAt(i) <= 57) k = k * 10 + s.charCodeAt(i++) - 48; k = k || 1; if (ch !== ".") out.fill(ALPHA.indexOf(ch), p, p + k); p += k; } return out; };
const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const PAINTED = unit([-0.6, 0.62, 0.5]);              // the light the heroes are painted with: upper left, toward us
// the level's sun on a frame (`left`: the frame is drawn mirrored, so the sun stands on the other side of it):
// shade x (1 + 0.45 (sun - painted)), and a warm edge in the sun's colour where a part faces it (round 6 of the
// PixelLab trial, the owner's look: art/heroes/ysolde-battlemage/README.md)
const relight = (body, nrm, W, H, left) => {
  const S = unit([DAY.L[0] * (left ? -1 : 1), -DAY.L[1], DAY.L[2]]), col = hexRGB(DAY.col), edge = (DAY.rim || 0) * 0.5, sx = Math.sign(S[0]) || 1;
  for (let k = 0; k < W * H; k++) {
    const d = nrm[k]; if (d < 0 || !body[k * 4 + 3]) continue;
    const n = NDIR[d], ls = n[0] * S[0] + n[1] * S[1] + n[2] * S[2], lp = n[0] * PAINTED[0] + n[1] * PAINTED[1] + n[2] * PAINTED[2];
    const hx = n[0] * sx, f = Math.max(0.55, Math.min(1.5, 1 + 0.45 * (ls - lp))), w = hx > 0.4 ? Math.min(1, (hx - 0.4) / 0.35) * edge : 0;   // the warm edge: only parts turned toward the sun's side
    for (let c = 0; c < 3; c++) { const v = body[k * 4 + c] * f; body[k * 4 + c] = v + (col[c] * (0.55 + 0.45 * f) - v) * w; }
  }
};
// a far light's rim overlay from the normals, in the sculptor's steps (pix.js lightLayer, `dir` toward the light in
// screen terms, y down): the light's colour with a stepped alpha where a part faces it; `line`: the outer edge only
const rimLayer = (body, nrm, W, H, dir, hex, line) => {
  const out = new Uint8ClampedArray(W * H * 4), col = hexRGB(hex), hot = col.map((v, c) => v + ([255, 250, 235][c] - v) * 0.32), A = [0, 61, 128, 199], AI = [0, 40, 80, 125];   // AI: inside the outline, a step softer
  const l = Math.hypot(dir[0], dir[1]) || 1, ux = dir[0] / l, uy = dir[1] / l;
  const solid = (i, j) => i >= 0 && j >= 0 && i < W && j < H && body[(j * W + i) * 4 + 3] > 0;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i; if (!body[k * 4 + 3] || nrm[k] < 0) continue;
    const edgePx = !solid(i + 1, j) || !solid(i - 1, j) || !solid(i, j + 1) || !solid(i, j - 1);
    let s = 0;
    if (edgePx && !solid(i + Math.round(ux), j + Math.round(uy)) && solid(i - Math.round(ux), j - Math.round(uy))) s = 3;
    // no wrap (the sculptor's 0.14): a sheet's normals tilt more than a sculpt's, so a part facing us stays unlit
    else if (!line) { const n = NDIR[nrm[k]], e = Math.max(0, (n[0] * ux - n[1] * uy) * 0.82) * 1.9; s = e > 0.85 ? 3 : e > 0.55 ? 2 : e > 0.3 ? 1 : 0; }
    else continue;
    if (!s) continue;
    const c = s === 3 && !edgePx ? hot : col;
    out[k * 4] = c[0]; out[k * 4 + 1] = c[1]; out[k * 4 + 2] = c[2]; out[k * 4 + 3] = line ? 255 : edgePx ? A[s] : AI[s];
  }
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H; cv.getContext("2d").putImageData(new ImageData(out, W, H), 0, 0); return cv;
};
// Every figure's frames, kept from the first time each is drawn (a Map a figure). They have no budget, so nothing dropped
// them until 2026-12-27: chapter after chapter piled up in a session (three levels, 62 MB), which the phones pay for.
// dropSheets() hands them all back at a level's start (rigs.js dropFigures); a frame is unpacked again in 0.1-0.5 ms.
const CACHES = [];
const drop = (c, k) => { releaseDeep(c.get(k), 3); c.delete(k); };   // (3 deep: the frame, its rims / looks / boxed copy, the canvas)
onDay(() => { for (const c of CACHES) for (const k of [...c.keys()]) if (k.endsWith("|lit")) drop(c, k); });
export const dropSheets = () => { for (const c of CACHES) for (const k of [...c.keys()]) drop(c, k); };
// how many bytes of pictures a cache of frames holds (each frame's looks, rims and boxed copy too): bake.js bakeStats
export const pixBytes = (v, seen = new Set()) => {
  if (!v || typeof v !== "object" || seen.has(v)) return 0;
  if (v instanceof HTMLCanvasElement) { seen.add(v); return v.width * v.height * 4; }
  let b = 0;
  if (v instanceof Map || Array.isArray(v)) for (const x of v.values()) b += pixBytes(x, seen);
  else if (Object.getPrototypeOf(v) === Object.prototype) for (const k in v) b += pixBytes(v[k], seen);
  return b;
};
export const sheetBytes = () => pixBytes(CACHES);
export const sheetFig = (NAME, data, o = {}) => {
  const BACK = /-back$/.test(NAME);   // the view seen from behind (pixrigs.js sheetHero names it so): no face, so no eyes for the bone look
  const pal = data.pal.map(hexRGB), fxSet = new Set(data.fx || "");
  const map = o.clips || Object.fromEntries(Object.keys(data.clips).map((k) => [k, k]));
  const loops = new Set(o.loop || ["idle", "walk"]), nofx = new Set(o.nofx || []);
  const CLIPS = {}, cache = new Map(), NRM = data.normals || null;
  CACHES.push(cache);
  let L = 1, R = 1, U = 1, D = 0;
  for (const [nm, src] of Object.entries(map)) {
    const c = data.clips[src];
    if (!c) continue;
    CLIPS[nm] = { n: c.frames.length, ms: c.ms, loop: loops.has(nm), src };
    const ox = Math.round(c.ox);
    L = Math.max(L, ox); R = Math.max(R, c.w - ox); U = Math.max(U, c.oy); D = Math.max(D, c.h - c.oy);
  }
  const rec = (name, f, left = false) => {
    const info = CLIPS[name], fi = Math.max(0, Math.min(data.clips[info.src].frames.length - 1, f));
    const ns = NRM && NRM[info.src] && NRM[info.src][fi], lit = !!(ns && DAY.on);
    const key = name + "|" + f + (lit ? (left ? "|L" : "|R") + "|lit" : "");
    let r = cache.get(key);
    if (r) return r;
    const c = data.clips[info.src], s = c.frames[fi];
    // (a build whose pack is not in yet, sheetpacks.js: he stands, never a gap. A battle waits for its packs, so only a menu could ask)
    if (s === undefined) { const st = CLIPS.idle || CLIPS.walk; return data.clips[st.src].frames[0] !== undefined ? rec(st === CLIPS.idle ? "idle" : "walk", 0, left) : { cv: EMPTY, glow: null, fx: null, ox: 0, oy: 0, ph: 0, light: null, marks: null, flat: true, rims: new Map(), back: BACK }; }
    const W = c.w, H = c.h, body = new Uint8ClampedArray(W * H * 4), fxd = new Uint8ClampedArray(W * H * 4);
    const drop = nofx.has("*") || nofx.has(name);
    let p = 0, anyFx = false;
    for (let i = 0; i < s.length;) {
      const ch = s[i++]; let n = 0;
      while (i < s.length && s.charCodeAt(i) >= 48 && s.charCodeAt(i) <= 57) n = n * 10 + s.charCodeAt(i++) - 48;
      n = n || 1;
      if (ch !== ".") {
        const col = pal[ALPHA.indexOf(ch)], isFx = fxSet.has(ch), d = isFx ? fxd : body;
        if (isFx) anyFx = true;
        if (col) for (let k = 0; k < n; k++) { const q = (p + k) * 4; d[q] = col[0]; d[q + 1] = col[1]; d[q + 2] = col[2]; d[q + 3] = 255; }
      }
      p += n;
    }
    const nrm = ns ? unrun(ns, W * H) : null;
    if (lit) relight(body, nrm, W, H, left);
    const mk = (d) => { const cv = document.createElement("canvas"); cv.width = W; cv.height = H; cv.getContext("2d").putImageData(new ImageData(d, W, H), 0, 0); return cv; };
    r = { cv: mk(body), glow: null, fx: anyFx && !drop ? mk(fxd) : null, ox: Math.round(c.ox), oy: c.oy, ph: f / Math.max(1, c.frames.length - 1), light: null, marks: null, flat: true, rims: new Map(), back: BACK };
    if (c.eyes) r.eyes = c.eyes[fi] || [];   // measured eye pixels (scripts/build-pixellab-hero.mjs), for the Blood Moon
    // (read when a light first falls on him: the title cuts a hero's walk before his normals are in)
    if (NRM && NRM[info.src]) { let m = nrm; r.rimFrom = (dir, col, line) => { const n = NRM[info.src][fi]; return (m ||= n && unrun(n, W * H)) ? rimLayer(body, m, W, H, dir, col, line) : EMPTY; }; }
    cache.set(key, r);
    return r;
  };
  return { NAME, sheet: true, BOX: { w: L + R, h: U + D, ox: L, oy: U }, CLIPS, rec, pack: packOf(data) };
};
// the overlay rigs.js lays for light from one side: a sheet frame has none
export const noRim = () => EMPTY;
