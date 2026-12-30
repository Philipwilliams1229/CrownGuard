// The new-style heroes' (and, since 2026-12-14, their followers') frames, carried from the approved concept rigs into the game (2026-12-14).
//   node scripts/build-hero-sheets.mjs
// Imports concept/hero-rig-<hero>.js (LEGEND, CLIPS, FX; concept/hero-rig.js BAKED for each clip's anchor) and writes
// GENERATED data modules src/render/pix/newheroes/<hero>.js, read by src/render/pix/sheetfig.js. Nothing in src/
// imports from concept/: rerun this after a concept rig changes. Each clip is cropped to the pixels its frames use;
// a frame is one run-length string over a palette alphabet (index char + optional decimal count; "." = empty).
import fs from "node:fs";
const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const { BAKED } = await import(ROOT + "/concept/hero-rig.js");
// PixelLab's normal maps, where a hero has them (scripts/hero-normals.mjs): the sun and spell light then light it
const { encodeNormals, readRGBA, stripFile } = await import(ROOT + "/scripts/hero-normals.mjs");
const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#$%&()*+,-/:;<=>?@[]^_{|}~ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿĀāĂăĄąĆćĈĉĊċČčĎďĐđĒēĔĕĖėĘęĚěĜĝĞğĠġĢģĤĥĦħĨĩĪīĬĭĮįİıĲĳĴĵĶķĸĹĺĻļĽľĿŀŁłŃńŅņŇňŉŊŋŌōŎŏŐőŒœŔŕŖŗŘřŚśŜŝŞşŠšŢţŤťŦŧŨũŪūŬŭŮůŰűŲųŴŵŶŷŸŹźŻżŽžſƀƁƂƃƄƅƆƇƈƉƊƋƌƍƎƏƐƑƒƓƔƕƖƗƘƙƚƛƜƝƞƟƠơƢƣƤƥƦƧƨƩƪƫƬƭƮƯưƱƲƳƴƵƶƷƸƹƺƻƼƽƾƿǀǁǂǃǄǅǆǇǈǉǊǋǌǍǎǏǐǑǒǓǔǕǖǗǘǙǚǛǜǝǞǟǠǡǢǣǤǥǦǧǨǩǪǫǬǭǮǯǰǱǲǳǴǵǶǷǸǹǺǻǼǽǾǿȀȁȂȃȄȅȆȇȈȉȊȋȌȍȎȏȐȑȒȓȔȕȖȗȘșȚțȜȝȞȟȠȡȢȣȤȥȦȧȨȩȪȫȬȭȮȯȰȱȲȳȴȵȶȷȸȹȺȻȼȽȾȿɀɁɂɃɄɅɆɇɈɉɊɋɌɍɎɏɐɑɒɓɔɕɖɗɘəɚɛɜɝɞɟɠɡɢɣɤɥɦɧɨɩɪɫɬɭɮɯɰɱɲɳɴɵɶɷɸɹɺɻɼɽɾɿʀʁʂʃʄʅʆʇʈʉʊʋʌʍʎʏʐʑʒʓʔʕʖʗʘʙʚʛʜʝʞʟʠʡʢʣʤʥʦʧʨʩʪʫʬʭʮʯʰʱʲʳʴʵʶʷʸʹʺʻʼʽʾʿˀˁ˂˃˄˅ˆˇˈˉˊˋˌˍˎˏːˑ˒˓˔˕˖˗˘˙˚˛˜˝˞˟ˠˡˢˣˤ˥˦˧˨˩˪˫ˬ˭ˮ˯˰˱˲˳˴˵˶˷˸˹˺˻˼˽˾˿̴̵̶̷̸̡̢̧̨̛̖̗̘̙̜̝̞̟̠̣̤̥̦̩̪̫̬̭̮̯̰̱̲̳̹̺̻̼͇͈͉͍͎̀́̂̃̄̅̆̇̈̉̊̋̌̍̎̏̐̑̒̓̔̽̾̿̀́͂̓̈́͆͊͋͌̕̚ͅ͏͓͔͕͖͙͚͐͑͒͗͛ͣͤͥͦͧͨͩͪͫͬͭͮͯ͘͜͟͢͝͞͠͡ͰͱͲͳʹ͵Ͷͷ͸͹ͺͻͼͽ;Ϳ΀΁΂΃΄΅Ά·ΈΉΊ΋Ό΍ΎΏΐΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡ΢ΣΤΥΦΧΨΩΪΫάέήίΰαβγδεζηθικλμνξοπρςστυφχψωϊϋόύώϏϐϑϒϓϔϕϖϗϘϙϚϛϜϝϞϟϠϡϢϣϤϥϦϧϨϩϪϫϬϭϮϯϰϱϲϳϴϵ϶ϷϸϹϺϻϼϽϾϿЀЁЂЃЄЅІЇЈЉЊЋЌЍЎЏАБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдежзийклмнопрстуфхцчшщъыьэюяѐёђѓєѕіїјљњћќѝўџѠѡѢѣѤѥѦѧѨѩѪѫѬѭѮѯѰѱѲѳѴѵѶѷѸѹѺѻѼѽѾѿҀҁ҂҃҄҅҆҇҈҉ҊҋҌҍҎҏҐґҒғҔҕҖҗҘҙҚқҜҝҞҟҠҡҢңҤҥҦҧҨҩҪҫҬҭҮүҰұҲҳҴҵҶҷҸҹҺһҼҽҾҿӀӁӂӃӄӅӆӇӈӉӊӋӌӍӎӏӐӑӒӓӔӕӖӗӘәӚӛӜӝӞӟӠӡӢӣӤӥӦӧӨөӪӫӬӭӮӯӰӱӲӳӴӵӶӷӸӹӺӻӼӽӾӿԀԁԂԃԄԅԆԇԈԉԊԋԌԍԎԏԐԑԒԓԔԕԖԗԘԙԚԛԜԝԞԟԠԡԢԣԤԥԦԧԨԩԪԫԬԭԮԯ԰ԱԲԳԴԵԶԷԸԹԺԻԼԽԾԿՀՁՂՃՄՅՆՇՈՉՊՋՌՍՎՏՐՑՒՓՔՕՖ՗՘ՙ՚՛՜՝՞՟ՠաբգդեզէըթժիլխծկհձղճմյնշոչպջռսվտրցւփքօֆևֈ։֊֋֌֍֎֏֐ְֱֲֳִֵֶַָֹֺֻּֽ֑֖֛֢֣֤֥֦֧֪֚֭֮֒֓֔֕֗֘֙֜֝֞֟֠֡֨֩֫֬֯־ֿ׀ׁׂ׃ׅׄ׆ׇ׈׉׊׋׌׍׎׏אבגדהוזחטיךכלםמןנסעףפץצקרשת׫׬׭׮ׯװױײ׳״׵׶׷׸׹׺׻׼׽׾׿؀؁؂؃؄؅؆؇؈؉؊؋،؍؎؏ؘؙؚؐؑؒؓؔؕؖؗ؛؜؝؞؟ؠءآأؤإئابةتثجحخدذرزسشصضطظعغػؼؽؾؿـفقكلمنهوىيًٌٍَُِّْٕٖٜٟٓٔٗ٘ٙٚٛٝٞ٠١٢٣٤٥٦٧٨٩٪٫٬٭ٮٯٰٱٲٳٴٵٶٷٸٹٺٻټٽپٿڀځڂڃڄڅچڇڈډڊڋڌڍڎڏڐڑڒړڔڕږڗژڙښڛڜڝڞڟڠڡڢڣڤڥڦڧڨکڪګڬڭڮگڰڱڲڳڴڵڶڷڸڹںڻڼڽھڿۀہۂۃۄۅۆۇۈۉۊۋیۍێۏېۑےۓ۔ەۖۗۘۙۚۛۜ۝۞ۣ۟۠ۡۢۤۥۦۧۨ۩۪ۭ۫۬ۮۯ۰۱۲۳۴۵۶۷۸۹ۺۻۼ۽۾ۿ܀܁܂܃܄܅܆܇܈܉܊܋܌܍܎܏ܐܑܒܓܔܕܖܗܘܙܚܛܜܝܞܟܠܡܢܣܤܥܦܧܨܩܪܫܬܭܮܯܱܴܷܸܹܻܼܾ݂݄݆݈ܰܲܳܵܶܺܽܿ݀݁݃݅݇݉݊݋݌ݍݎݏݐݑݒݓݔݕݖݗݘݙݚݛݜݝݞݟݠݡݢݣݤݥݦݧݨݩݪݫݬݭݮݯݰݱݲݳݴݵݶݷݸݹݺݻݼݽݾݿހށނރބޅކއވމފދތލގޏސޑޒޓޔޕޖޗޘޙޚޛޜޝޞޟޠޡޢޣޤޥަާިީުޫެޭޮޯްޱ޲޳޴޵޶޷޸޹޺޻޼޽޾޿߀߁߂߃߄߅߆߇߈߉ߊߋߌߍߎߏߐߑߒߓߔߕߖߗߘߙߚߛߜߝߞߟߠߡߢߣߤߥߦߧߨߩߪ߲߫߬߭߮߯߰߱߳ߴߵ߶߷߸߹ߺ߻߼߽߾߿";   // the letters past "~" (Latin letters) carry PixelLab figures' many colours; the first 80 are unchanged
const HEROES = ["aldric", "wren", "osric", "hale", "ysolde"];
// the heroes' followers (owner, 2026-12-14: signed off, "Yes, wire them in"); SKIP: clips that only repeat another
// under a second name for the checker (the archer's `attack` = `shoot`)
const FOLLOWERS = [];   // (since 2026-12-30 they are PixelLab's: scripts/build-helpers.sh; Hale's watchman is a gate guard, pixrigs.js retWatchman)
const SKIP = { archer: ["attack"] };
let total = 0;
for (const h of [...HEROES, ...FOLLOWERS]) {
  // a hero carried in from PixelLab (art/heroes/<h>-pixellab/) is built by scripts/build-pixellab-hero.mjs instead
  if (fs.existsSync(`${ROOT}/art/heroes/${h}-pixellab/manifest.json`)) { console.log(h, "from PixelLab: node scripts/build-pixellab-hero.mjs " + h); continue; }
  const n0 = BAKED.length, M = await import(`${ROOT}/concept/hero-rig-${h}.js`), baked = BAKED.slice(n0);
  const letters = Object.keys(M.LEGEND), fxSet = new Set(M.FX || "");
  if (letters.length > ALPHA.length) throw new Error(h + ": too many colours");
  const idx = Object.fromEntries(letters.map((l, i) => [l, ALPHA[i]]));
  const clips = {};
  for (const [name, c] of Object.entries(M.CLIPS)) {
    if ((SKIP[h] || []).includes(name)) continue;
    const b = [...baked].reverse().find((x) => x.name === name);
    if (!b) throw new Error(`${h} ${name}: no anchor (concept/hero-rig.js BAKED)`);
    const W = c.frames[0][0].length, H = c.frames[0].length;
    let x0 = W, x1 = -1, y0 = H, y1 = -1;
    for (const fr of c.frames) fr.forEach((row, y) => { for (let x = 0; x < W; x++) if (M.LEGEND[row[x]]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } });
    y1 = Math.max(y1, Math.ceil(b.ground) - 1);   // keep the ground row inside the crop
    const w = x1 - x0 + 1, hh = y1 - y0 + 1;
    const frames = c.frames.map((fr) => {
      let s = ""; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const ch = fr[y][x]; s += M.LEGEND[ch] ? idx[ch] : "."; }
      return s.replace(/(.)\1+/g, (m, ch) => ch + m.length);
    });
    // the anchor in the cropped canvas: the feet's centre column (rig x 0 lies at grid index ox, a pixel's left edge + 0.5) and the ground line
    clips[name] = { ms: c.ms, w, h: hh, ox: b.ox + 0.5 - x0, oy: b.ground - y0, frames };
  }
  const data = { name: h, pal: letters.map((l) => M.LEGEND[l]), fx: [...fxSet].filter((l) => idx[l]).map((l) => idx[l]).join(""), clips };
  const normals = {};
  for (const [name, c] of Object.entries(clips)) {
    const file = stripFile(h, name);
    if (!fs.existsSync(file)) continue;
    const strip = readRGBA(file);
    if (strip.w !== c.w * c.frames.length || strip.h !== c.h) { console.warn(`${h} ${name}: normal map is stale (size), left out: redo it (scripts/hero-normals.mjs)`); continue; }
    const enc = encodeNormals(data, c, strip);
    if (enc.miss > 0.03 * enc.body) { console.warn(`${h} ${name}: normal map is stale (misses ${enc.miss} of ${enc.body} body pixels), left out`); continue; }
    normals[name] = enc.frames;
  }
  if (Object.keys(normals).length) data.normals = normals;
  const out = `// GENERATED by scripts/build-hero-sheets.mjs from concept/hero-rig-${h}.js: do not edit by hand.\nexport default ${JSON.stringify(data)};\n`;
  fs.writeFileSync(`${ROOT}/src/render/pix/newheroes/${h}.js`, out);
  total += out.length;
  console.log(h, (out.length / 1024).toFixed(0) + " KB", Object.entries(clips).map(([k, c]) => `${k} ${c.frames.length}f ${c.w}x${c.h} @${c.ox},${c.oy}`).join("; "));
}
console.log("total", (total / 1024).toFixed(0), "KB");
