// NORMALS for the new-style heroes (2026-12-15, Ysolde first): so a level's sun and nearby spell light light a sheet
// figure the way they light a sculpted one (src/render/pix/sheetfig.js `relight` / `rimFrom`).
// PixelLab's normal map tool (create_normal_map, mode lite, 0.1 generation a CALL, up to 32 frames a call) reads which
// way each pixel faces from the art. The maps live in the repo, one strip per clip, and the build carries them in:
//   1. node scripts/build-hero-sheets.mjs                 (the frames, cropped)
//   2. node scripts/hero-normals.mjs export <hero> <dir>  one GIF per clip of the frames EXACTLY as the game crops them
//   3. PixelLab create_normal_map on each GIF (image: upload:<id> of the GIF, mode "lite", kind "character"); save each
//      returned strip as art/heroes/normals/<hero>/<clip>.png (one map per frame, side by side, frame order)
//   4. node scripts/hero-normals.mjs check <hero>         every strip matches its frames (size, and the map covers the body)
//   5. node scripts/build-hero-sheets.mjs                 now writes `normals` into src/render/pix/newheroes/<hero>.js
// Redo 2-5 for a clip whenever its frames change (step 4 says which are stale). Needs ImageMagick (`magick`).
import fs from "node:fs";
import { execFileSync } from "node:child_process";
const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#$%&()*+,-/:;<=>?@[]^_{|}~ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿĀāĂăĄąĆćĈĉĊċČčĎďĐđĒēĔĕĖėĘęĚěĜĝĞğĠġĢģĤĥĦħĨĩĪīĬĭĮįİıĲĳĴĵĶķĸĹĺĻļĽľĿŀŁłŃńŅņŇňŉŊŋŌōŎŏŐőŒœŔŕŖŗŘřŚśŜŝŞşŠšŢţŤťŦŧŨũŪūŬŭŮůŰűŲųŴŵŶŷŸŹźŻżŽžſƀƁƂƃƄƅƆƇƈƉƊƋƌƍƎƏƐƑƒƓƔƕƖƗƘƙƚƛƜƝƞƟƠơƢƣƤƥƦƧƨƩƪƫƬƭƮƯưƱƲƳƴƵƶƷƸƹƺƻƼƽƾƿǀǁǂǃǄǅǆǇǈǉǊǋǌǍǎǏǐǑǒǓǔǕǖǗǘǙǚǛǜǝǞǟǠǡǢǣǤǥǦǧǨǩǪǫǬǭǮǯǰǱǲǳǴǵǶǷǸǹǺǻǼǽǾǿȀȁȂȃȄȅȆȇȈȉȊȋȌȍȎȏȐȑȒȓȔȕȖȗȘșȚțȜȝȞȟȠȡȢȣȤȥȦȧȨȩȪȫȬȭȮȯȰȱȲȳȴȵȶȷȸȹȺȻȼȽȾȿɀɁɂɃɄɅɆɇɈɉɊɋɌɍɎɏɐɑɒɓɔɕɖɗɘəɚɛɜɝɞɟɠɡɢɣɤɥɦɧɨɩɪɫɬɭɮɯɰɱɲɳɴɵɶɷɸɹɺɻɼɽɾɿʀʁʂʃʄʅʆʇʈʉʊʋʌʍʎʏʐʑʒʓʔʕʖʗʘʙʚʛʜʝʞʟʠʡʢʣʤʥʦʧʨʩʪʫʬʭʮʯʰʱʲʳʴʵʶʷʸʹʺʻʼʽʾʿˀˁ˂˃˄˅ˆˇˈˉˊˋˌˍˎˏːˑ˒˓˔˕˖˗˘˙˚˛˜˝˞˟ˠˡˢˣˤ˥˦˧˨˩˪˫ˬ˭ˮ˯˰˱˲˳˴˵˶˷˸˹˺˻˼˽˾˿̴̵̶̷̸̡̢̧̨̛̖̗̘̙̜̝̞̟̠̣̤̥̦̩̪̫̬̭̮̯̰̱̲̳̹̺̻̼͇͈͉͍͎̀́̂̃̄̅̆̇̈̉̊̋̌̍̎̏̐̑̒̓̔̽̾̿̀́͂̓̈́͆͊͋͌̕̚ͅ͏͓͔͕͖͙͚͐͑͒͗͛ͣͤͥͦͧͨͩͪͫͬͭͮͯ͘͜͟͢͝͞͠͡ͰͱͲͳʹ͵Ͷͷ͸͹ͺͻͼͽ;Ϳ΀΁΂΃΄΅Ά·ΈΉΊ΋Ό΍ΎΏΐΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡ΢ΣΤΥΦΧΨΩΪΫάέήίΰαβγδεζηθικλμνξοπρςστυφχψωϊϋόύώϏϐϑϒϓϔϕϖϗϘϙϚϛϜϝϞϟϠϡϢϣϤϥϦϧϨϩϪϫϬϭϮϯϰϱϲϳϴϵ϶ϷϸϹϺϻϼϽϾϿЀЁЂЃЄЅІЇЈЉЊЋЌЍЎЏАБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдежзийклмнопрстуфхцчшщъыьэюяѐёђѓєѕіїјљњћќѝўџѠѡѢѣѤѥѦѧѨѩѪѫѬѭѮѯѰѱѲѳѴѵѶѷѸѹѺѻѼѽѾѿҀҁ҂҃҄҅҆҇҈҉ҊҋҌҍҎҏҐґҒғҔҕҖҗҘҙҚқҜҝҞҟҠҡҢңҤҥҦҧҨҩҪҫҬҭҮүҰұҲҳҴҵҶҷҸҹҺһҼҽҾҿӀӁӂӃӄӅӆӇӈӉӊӋӌӍӎӏӐӑӒӓӔӕӖӗӘәӚӛӜӝӞӟӠӡӢӣӤӥӦӧӨөӪӫӬӭӮӯӰӱӲӳӴӵӶӷӸӹӺӻӼӽӾӿԀԁԂԃԄԅԆԇԈԉԊԋԌԍԎԏԐԑԒԓԔԕԖԗԘԙԚԛԜԝԞԟԠԡԢԣԤԥԦԧԨԩԪԫԬԭԮԯ԰ԱԲԳԴԵԶԷԸԹԺԻԼԽԾԿՀՁՂՃՄՅՆՇՈՉՊՋՌՍՎՏՐՑՒՓՔՕՖ՗՘ՙ՚՛՜՝՞՟ՠաբգդեզէըթժիլխծկհձղճմյնշոչպջռսվտրցւփքօֆևֈ։֊֋֌֍֎֏֐ְֱֲֳִֵֶַָֹֺֻּֽ֑֖֛֢֣֤֥֦֧֪֚֭֮֒֓֔֕֗֘֙֜֝֞֟֠֡֨֩֫֬֯־ֿ׀ׁׂ׃ׅׄ׆ׇ׈׉׊׋׌׍׎׏אבגדהוזחטיךכלםמןנסעףפץצקרשת׫׬׭׮ׯװױײ׳״׵׶׷׸׹׺׻׼׽׾׿؀؁؂؃؄؅؆؇؈؉؊؋،؍؎؏ؘؙؚؐؑؒؓؔؕؖؗ؛؜؝؞؟ؠءآأؤإئابةتثجحخدذرزسشصضطظعغػؼؽؾؿـفقكلمنهوىيًٌٍَُِّْٕٖٜٟٓٔٗ٘ٙٚٛٝٞ٠١٢٣٤٥٦٧٨٩٪٫٬٭ٮٯٰٱٲٳٴٵٶٷٸٹٺٻټٽپٿڀځڂڃڄڅچڇڈډڊڋڌڍڎڏڐڑڒړڔڕږڗژڙښڛڜڝڞڟڠڡڢڣڤڥڦڧڨکڪګڬڭڮگڰڱڲڳڴڵڶڷڸڹںڻڼڽھڿۀہۂۃۄۅۆۇۈۉۊۋیۍێۏېۑےۓ۔ەۖۗۘۙۚۛۜ۝۞ۣ۟۠ۡۢۤۥۦۧۨ۩۪ۭ۫۬ۮۯ۰۱۲۳۴۵۶۷۸۹ۺۻۼ۽۾ۿ܀܁܂܃܄܅܆܇܈܉܊܋܌܍܎܏ܐܑܒܓܔܕܖܗܘܙܚܛܜܝܞܟܠܡܢܣܤܥܦܧܨܩܪܫܬܭܮܯܱܴܷܸܹܻܼܾ݂݄݆݈ܰܲܳܵܶܺܽܿ݀݁݃݅݇݉݊݋݌ݍݎݏݐݑݒݓݔݕݖݗݘݙݚݛݜݝݞݟݠݡݢݣݤݥݦݧݨݩݪݫݬݭݮݯݰݱݲݳݴݵݶݷݸݹݺݻݼݽݾݿހށނރބޅކއވމފދތލގޏސޑޒޓޔޕޖޗޘޙޚޛޜޝޞޟޠޡޢޣޤޥަާިީުޫެޭޮޯްޱ޲޳޴޵޶޷޸޹޺޻޼޽޾޿߀߁߂߃߄߅߆߇߈߉ߊߋߌߍߎߏߐߑߒߓߔߕߖߗߘߙߚߛߜߝߞߟߠߡߢߣߤߥߦߧߨߩߪ߲߫߬߭߮߯߰߱߳ߴߵ߶߷߸߹ߺ߻߼߽߾߿";   // the letters past "~" (Latin letters) carry PixelLab figures' many colours; the first 80 are unchanged
const hexRGB = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

// one frame of the generated data as RGBA (transparent where empty)
export const frameRGBA = (data, c, s) => {
  const pal = data.pal.map(hexRGB), out = Buffer.alloc(c.w * c.h * 4);
  let p = 0;
  for (let i = 0; i < s.length;) {
    const ch = s[i++]; let n = 0;
    while (i < s.length && s.charCodeAt(i) >= 48 && s.charCodeAt(i) <= 57) n = n * 10 + s.charCodeAt(i++) - 48;
    n = n || 1;
    if (ch !== ".") { const col = pal[ALPHA.indexOf(ch)]; if (col) for (let k = 0; k < n; k++) { const q = (p + k) * 4; out[q] = col[0]; out[q + 1] = col[1]; out[q + 2] = col[2]; out[q + 3] = 255; } }
    p += n;
  }
  return out;
};
export const readRGBA = (file) => {
  const [w, h] = execFileSync("magick", ["identify", "-format", "%w %h", file]).toString().split(" ").map(Number);
  return { w, h, px: execFileSync("magick", [file, "-depth", "8", "rgba:-"], { maxBuffer: 1 << 28 }) };
};
// a strip of maps -> one run-length string a frame over the 7 x 7 facings (sheetfig.js NDIR), only where the frame
// has body pixels (effect letters excluded); returns { frames, miss } (miss: body pixels the map left empty)
export const encodeNormals = (data, c, strip) => {
  const fxSet = new Set(data.fx || ""); let miss = 0, body = 0;
  const frames = c.frames.map((s, f) => {
    const rgba = frameRGBA(data, c, s);
    // the effect pixels are not body: rebuild a mask without them
    const isFx = new Uint8Array(c.w * c.h); let p = 0;
    for (let i = 0; i < s.length;) { const ch = s[i++]; let n = 0; while (i < s.length && s.charCodeAt(i) >= 48 && s.charCodeAt(i) <= 57) n = n * 10 + s.charCodeAt(i++) - 48; n = n || 1; if (fxSet.has(ch)) isFx.fill(1, p, p + n); p += n; }
    let out = "";
    for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
      const k = y * c.w + x;
      if (!rgba[k * 4 + 3] || isFx[k]) { out += "."; continue; }
      body++;
      const q = (y * strip.w + f * c.w + x) * 4;
      let ix = 3, iy = 3;
      if (strip.px[q + 3] > 0) { ix = Math.max(0, Math.min(6, Math.round((strip.px[q] / 127.5 - 1 + 1) * 3))); iy = Math.max(0, Math.min(6, Math.round((strip.px[q + 1] / 127.5 - 1 + 1) * 3))); }
      else miss++;
      out += ALPHA[ix * 7 + iy];
    }
    return out.replace(/(.)\1+/g, (m, ch) => ch + m.length);
  });
  return { frames, miss, body };
};
export const stripFile = (hero, clip) => `${ROOT}/art/heroes/normals/${hero}/${clip}.png`;

if (import.meta.url === `file://${process.argv[1]}`) {
  const [mode, hero, dir] = process.argv.slice(2);
  const data = (await import(`${ROOT}/src/render/pix/newheroes/${hero}.js`)).default;
  if (mode === "export") {
    fs.mkdirSync(dir, { recursive: true });
    for (const [name, c] of Object.entries(data.clips)) {
      const raws = c.frames.map((s, i) => { const f = `${dir}/${name}_${i}.rgba`; fs.writeFileSync(f, frameRGBA(data, c, s)); return f; });
      // -dispose background BEFORE the frames, or each frame keeps the ones before it underneath (the round-7 lesson)
      execFileSync("magick", ["-dispose", "background", "-delay", "10", "-size", `${c.w}x${c.h}`, "-depth", "8", ...raws.map((f) => "rgba:" + f), "-loop", "0", `${dir}/${name}.gif`]);
      raws.forEach((f) => fs.unlinkSync(f));
      const n = execFileSync("magick", ["identify", `${dir}/${name}.gif`]).toString().trim().split("\n").length;
      console.log(name, `${c.frames.length}f ${c.w}x${c.h}`, n === c.frames.length ? "ok" : `GIF has ${n} frames!`);
    }
  } else if (mode === "check") {
    let bad = 0;
    for (const [name, c] of Object.entries(data.clips)) {
      const file = stripFile(hero, name);
      if (!fs.existsSync(file)) { console.log(name, "no map"); continue; }
      const strip = readRGBA(file);
      if (strip.w !== c.w * c.frames.length || strip.h !== c.h) { console.log(name, `STALE: map ${strip.w}x${strip.h}, frames need ${c.w * c.frames.length}x${c.h}`); bad++; continue; }
      const { miss, body } = encodeNormals(data, c, strip), pct = (100 * miss) / Math.max(1, body);
      console.log(name, pct > 3 ? `STALE: the map misses ${pct.toFixed(1)}% of the body` : `ok (${pct.toFixed(1)}% uncovered)`);
      if (pct > 3) bad++;
    }
    process.exit(bad ? 1 : 0);
  } else console.log("usage: node scripts/hero-normals.mjs export <hero> <dir> | check <hero>");
}
