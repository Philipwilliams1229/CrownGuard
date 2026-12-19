// GLCtx: a Canvas 2D context that draws with WebGL2 (owner, 2026-12-19: the phone ran hot; "the webgl sounds
// like the right move"). draw.js and every painter call it exactly as they call a 2D context; nothing they do
// changes. What it does with each call:
//   - drawImage of a canvas or image: the source becomes a GPU texture (uploaded once, again only when the
//     canvas is drawn on: every 2D context's drawing calls stamp their canvas's `__glv`, see patchCanvases),
//     and the stamp is a quad in a batch of up to 4096 (8 textures a draw call).
//   - fillRect / clearRect with a colour: a quad in the same batch, edges antialiased as the canvas does.
//   - a radial or linear gradient filling a disc (paint.js soft(): shadows, glows, cloud shadows) or a
//     rectangle: one GPU draw with the gradient worked out per pixel (the canvas's own two-circle rule).
//   - composite modes: source-over, lighter, multiply, screen and the other simple ones by the GPU's blending;
//     soft-light, overlay and the rest by a shader that reads a copy of the picture under it.
//   - everything else (paths that aren't one disc, strokes, text, shadows, filters, odd clips): painted by the
//     real Canvas 2D on a scratch canvas the size of the board, then the painted rectangle is handed to the GPU
//     in its place, in order (finalize()). About a dozen of these a frame in the census (gl-census.html).
// Rectangular clips are a scissor; any other clip sends the calls under it to the scratch canvas.
// Every texture counts against TEX_BUDGET; textures not drawn for SWEEP_IDLE frames are freed, and a canvas
// handed back with release() (width 1) frees its texture at once.
import { parseColour, isColour } from "./colour.js";
import { VS_BATCH, FS_BATCH, VS_GRAD, FS_GRAD, FS_BLEND, TEX_SLOTS, MAX_STOPS } from "./shaders.js";

export const GLSTATS = { frame: 0, draws: 0, quads: 0, uploads: 0, uploadMB: 0, fallbacks: 0, finalizes: 0, grads: 0, shaderBlends: 0, textures: 0, texMB: 0 };

const TEX_BUDGET = 96 * 1048576, SWEEP_EVERY = 120, SWEEP_IDLE = 900, LOST_WAIT = 4000;
const MAXQ = 4096, VF = 13, STAGES = 3;   // quads a batch, floats a vertex

// ---- version stamps on every 2D canvas: a texture is uploaded again only when its canvas changed ----
const SHRINK = new Set();   // live GLCtx's, told when a canvas is shrunk (release(): its texture goes at once)
let patched = false;
function patchCanvases() {
  if (patched || typeof CanvasRenderingContext2D === "undefined") return;
  patched = true;
  const P = CanvasRenderingContext2D.prototype;
  // the pixel sculptor calls fillRect per pixel while baking: a fixed-arity wrapper, no apply(arguments)
  const fr = P.fillRect, cr = P.clearRect;
  P.fillRect = function (x, y, w, h) { const c = this.canvas; if (c) c.__glv = (c.__glv | 0) + 1; return fr.call(this, x, y, w, h); };
  P.clearRect = function (x, y, w, h) { const c = this.canvas; if (c) c.__glv = (c.__glv | 0) + 1; return cr.call(this, x, y, w, h); };
  for (const name of ["strokeRect", "fill", "stroke", "fillText", "strokeText", "putImageData", "reset"]) {
    const f = P[name];
    if (typeof f !== "function") continue;
    P[name] = function () { const c = this.canvas; if (c) c.__glv = (c.__glv | 0) + 1; return f.apply(this, arguments); };
  }
  const di = P.drawImage;
  P.drawImage = function (src) {
    const c = this.canvas; if (c) c.__glv = (c.__glv | 0) + 1;
    if (src && src.__glctx) src.__glctx.flushAll();   // reading the WebGL board (weatherfx.js sampleLum): send what is queued first
    return di.apply(this, arguments);
  };
  const C = HTMLCanvasElement.prototype;
  for (const k of ["width", "height"]) {
    const d = Object.getOwnPropertyDescriptor(C, k);
    if (!d || !d.set) continue;
    Object.defineProperty(C, k, {
      configurable: true, enumerable: d.enumerable, get: d.get,
      set(v) {
        this.__glv = (this.__glv | 0) + 1;
        d.set.call(this, v);
        if (this.width * this.height <= 1) for (const g of SHRINK) g.dropTex(this);
      },
    });
  }
}

// ---- gradients and patterns made by this context: their stops can be read (a CanvasGradient's can't) ----
class GLGradient {
  constructor(kind, args) { this.kind = kind; this.args = args; this.stops = []; this._real = null; this._for = null; }
  addColorStop(off, col) {
    if (!(off >= 0 && off <= 1)) throw new RangeError("offset out of range");
    const c = parseColour(col);
    this.stops.push([off, c[0] / 255, c[1] / 255, c[2] / 255, c[3]]);
    this.stops.sort((a, b) => a[0] - b[0]);   // stable: equal offsets keep their order, as the canvas does
    this._real = null; this._u = null;
  }
  real(ctx) {
    if (this._real && this._for === ctx) return this._real;
    const a = this.args;
    const g = this.kind === "linear" ? ctx.createLinearGradient(a[0], a[1], a[2], a[3])
      : this.kind === "radial" ? ctx.createRadialGradient(a[0], a[1], a[2], a[3], a[4], a[5])
      : ctx.createConicGradient(a[0], a[1], a[2]);
    for (const s of this.stops) g.addColorStop(s[0], `rgba(${Math.round(s[1] * 255)},${Math.round(s[2] * 255)},${Math.round(s[3] * 255)},${s[4]})`);
    this._real = g; this._for = ctx;
    return g;
  }
}
class GLPattern {
  constructor(src, rep) { this.src = src; this.rep = rep; this.m = null; this._real = null; this._for = null; }
  setTransform(m) { this.m = m; this._real = null; }
  real(ctx) {
    if (this._real && this._for === ctx) return this._real;
    const p = ctx.createPattern(this.src, this.rep);
    if (p && this.m) p.setTransform(this.m);
    this._real = p; this._for = ctx;
    return p;
  }
}

const BATCH_BLEND = {
  "source-over": [1, 0x0303, 1, 0x0303],             // ONE, ONE_MINUS_SRC_ALPHA
  lighter: [1, 1, 1, 1],
  multiply: [0x0306, 0x0303, 1, 0x0303],             // DST_COLOR (exact over an opaque picture, as the board is)
  screen: [1, 0x0301, 1, 0x0303],                    // ONE, ONE_MINUS_SRC_COLOR
  "destination-out": [0, 0x0303, 0, 0x0303],
  "source-atop": [0x0304, 0x0303, 0, 1],             // DST_ALPHA
  "destination-over": [0x0305, 1, 0x0305, 1],        // ONE_MINUS_DST_ALPHA
  xor: [0x0305, 0x0303, 0x0305, 0x0303],
  // the canvas clears everything outside the drawing for these; here only the drawn quad is touched
  copy: [1, 0, 1, 0], "source-in": [0x0304, 0, 0x0304, 0], "source-out": [0x0305, 0, 0x0305, 0],
  "destination-in": [0, 0x0302, 0, 0x0302], "destination-atop": [0x0305, 0x0302, 0x0305, 0x0302],
  __clear: [0, 0x0303, 0, 0x0303],
};
const SHADER_BLEND = { overlay: 3, darken: 4, lighten: 5, "color-dodge": 6, "color-burn": 7, "hard-light": 8, "soft-light": 9,
  difference: 10, exclusion: 11, hue: 12, saturation: 13, color: 14, luminosity: 15 };

const freshState = () => ({
  m: [1, 0, 0, 1, 0, 0], alpha: 1, op: "source-over", fill: "#000000", stroke: "#000000",
  lineWidth: 1, lineCap: "butt", lineJoin: "miter", miterLimit: 10, dash: [], dashOffset: 0,
  font: "10px sans-serif", textAlign: "start", textBaseline: "alphabetic", direction: "inherit", letterSpacing: "0px",
  smooth: true, smoothQ: "low", shadowBlur: 0, shadowColor: "rgba(0, 0, 0, 0)", shadowOffsetX: 0, shadowOffsetY: 0, filter: "none",
  scissor: null,      // device rect [x0, y0, x1, y1] all clips so far fit in, or null
  clips: null,        // array of { path, rule } every clip so far (replayed on the scratch canvas)
  complex: false,     // a clip that isn't a rectangle: every call goes to the scratch canvas
});
const copyState = (s) => ({ ...s, m: s.m.slice() });

const apply = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
const axisAligned = (m) => Math.abs(m[1]) < 1e-9 && Math.abs(m[2]) < 1e-9;
const invert = (m) => {
  const det = m[0] * m[3] - m[1] * m[2];
  if (!det) return null;
  const a = m[3] / det, b = -m[1] / det, c = -m[2] / det, d = m[0] / det;
  return [a, b, c, d, -(a * m[4] + c * m[5]), -(b * m[4] + d * m[5])];
};
const fin = (...v) => v.every(Number.isFinite);

export class GLCtx {
  constructor(canvas, opts = {}) {
    this.ok = false;
    patchCanvases();
    const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false,
      preserveDrawingBuffer: !!opts.preserveDrawingBuffer, powerPreference: "default" });
    if (!gl) return;
    this.gl = gl; this._canvas = canvas; this.onLost = opts.onLost;
    canvas.__glctx = this;
    // A lost context (iOS drops them when the app goes to the background, or under memory pressure) is asked
    // back (preventDefault); restored, everything is set up again and every texture uploaded afresh as it is
    // drawn. Not back within LOST_WAIT ms: onLost (index.js turns the renderer off for the session).
    // The wait only counts while the page is visible: iOS suspends timers in the background and may hand the
    // restored event over only after an overdue timer has run.
    this._onLost = (e) => {
      e.preventDefault(); if (this.dead) return;
      this.ok = false; this.lost = true;
      this._armLost();
    };
    this._onRestored = () => {
      clearTimeout(this._lostT); if (this.dead) return;
      try { this._restore(); } catch (err) { if (this.onLost) this.onLost("WebGL restore failed"); }
    };
    this._onVis = () => { if (this.lost && !this.dead && typeof document !== "undefined" && !document.hidden) this._armLost(); };
    canvas.addEventListener("webglcontextlost", this._onLost, false);
    canvas.addEventListener("webglcontextrestored", this._onRestored, false);
    if (typeof document !== "undefined") document.addEventListener("visibilitychange", this._onVis);
    this.maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    this._init();
    this.st = freshState(); this.stack = [];
    this.path = []; this.pbox = null;
    this.frame = 0;
    this.tex = new WeakMap(); this.texList = []; this.texBytes = 0;
    this.batchSerial = 1;
    this.pend = null;   // the scratch canvas's painted, not yet handed-over pieces { op, rects: [[x0, y0, x1, y1], ...] }
    this.ok = !gl.isContextLost();
    SHRINK.add(this);
  }

  _armLost() {
    clearTimeout(this._lostT);
    this._lostT = setTimeout(() => {
      if (!this.lost || this.dead) return;
      if (typeof document !== "undefined" && document.hidden) return;   // counted again when the page is back
      if (this.onLost) this.onLost("WebGL context lost");
    }, LOST_WAIT);
  }
  // Let everything go: the textures, buffers, programs, the scratch and staging canvases, and the context itself
  // (a browser keeps only ~16 live WebGL contexts and force-loses the oldest). Called when the battle canvas
  // leaves the page or the renderer is turned off. Safe to call twice.
  dispose() {
    if (this.dead) return;
    this.dead = true; this.ok = false;
    clearTimeout(this._lostT);
    SHRINK.delete(this);
    const cv = this._canvas, gl = this.gl;
    cv.removeEventListener("webglcontextlost", this._onLost, false);
    cv.removeEventListener("webglcontextrestored", this._onRestored, false);
    if (typeof document !== "undefined") document.removeEventListener("visibilitychange", this._onVis);
    if (cv.__glctx === this) cv.__glctx = null;
    const shrink = (c) => { if (c) { c.width = 1; c.height = 1; } };
    shrink(this.scratch); this.scratch = this.sx = null;
    for (const s of this.stage.values()) shrink(s.cv);
    if (!gl.isContextLost()) {
      for (const e of this.texList) if (e.tex) gl.deleteTexture(e.tex);
      for (const s of this.stage.values()) gl.deleteTexture(s.e.tex);
      if (this.dstTex) gl.deleteTexture(this.dstTex);
      for (const b of [this.vbo, this.ibo, this.gvbo]) gl.deleteBuffer(b);
      gl.deleteVertexArray(this.vao); gl.deleteVertexArray(this.gvao);
      for (const p of [this.pb, this.pg, this.px]) gl.deleteProgram(p.p);
      gl.deleteSampler(this.smpN); gl.deleteSampler(this.smpL);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
    this.stage.clear(); this.tex = new WeakMap(); this.texList = []; this.texBytes = 0;
  }

  _restore() {
    if (this.scratch) { this.scratch.width = 1; this.scratch.height = 1; }
    for (const s of this.stage.values()) { s.cv.width = 1; s.cv.height = 1; }
    this._init();
    this.tex = new WeakMap(); this.texList = []; this.texBytes = 0;
    this.vw = 0; this.vh = 0;
    this.lost = false;
    this.ok = !this.gl.isContextLost();
  }

  // ---------------------------------------------------------------- GL setup
  _prog(vs, fs, attrs) {
    const gl = this.gl;
    const sh = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error("shader: " + gl.getShaderInfoLog(s));
      return s;
    };
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
    attrs.forEach((a, i) => gl.bindAttribLocation(p, i, a));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("link: " + gl.getProgramInfoLog(p));
    const u = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const info = gl.getActiveUniform(p, i);
      const name = info.name.replace(/\[0\]$/, "");
      u[name] = gl.getUniformLocation(p, info.name);
    }
    return { p, u };
  }
  _init() {
    const gl = this.gl;
    const BA = ["a_pos", "a_uv", "a_col", "a_tex", "a_rect"];
    this.pb = this._prog(VS_BATCH, FS_BATCH, BA);
    this.pg = this._prog(VS_GRAD, FS_GRAD, ["a_pos", "a_loc", "a_shp", "a_rect"]);
    this.px = this._prog(VS_BATCH, FS_BLEND, BA);
    // the batch's buffers
    this.vdata = new Float32Array(MAXQ * 4 * VF);
    this.nq = 0;
    this.vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.vdata.byteLength, gl.DYNAMIC_DRAW);
    const idx = new Uint16Array(MAXQ * 6);
    for (let i = 0; i < MAXQ; i++) idx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
    this.ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo);
    const B = VF * 4;
    [[0, 2, 0], [1, 2, 2], [2, 4, 4], [3, 1, 8], [4, 4, 9]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, B, o * 4); });
    // the gradient draws' own small buffer: 4 vertices of pos, loc, shp, rect (10 floats)
    this.gvdata = new Float32Array(4 * 10);
    this.gvbo = gl.createBuffer();
    this.gvao = gl.createVertexArray();
    gl.bindVertexArray(this.gvao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.gvbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.gvdata.byteLength, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo);
    [[0, 2, 0], [1, 2, 2], [2, 2, 4], [3, 4, 6]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o * 4); });
    gl.bindVertexArray(null);
    // samplers: nearest / linear, clamped
    const smp = (f) => { const s = gl.createSampler(); gl.samplerParameteri(s, gl.TEXTURE_MIN_FILTER, f); gl.samplerParameteri(s, gl.TEXTURE_MAG_FILTER, f);
      gl.samplerParameteri(s, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.samplerParameteri(s, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return s; };
    this.smpN = smp(gl.NEAREST); this.smpL = smp(gl.LINEAR);
    gl.useProgram(this.pb.p);
    for (let i = 0; i < TEX_SLOTS; i++) gl.uniform1i(this.pb.u["u_t" + i], i);
    gl.useProgram(this.px.p);
    gl.uniform1i(this.px.u.u_src, 0); gl.uniform1i(this.px.u.u_dst, 1);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    // batch state
    this.slots = [];          // texture entries bound for the batch
    this.bBlend = "source-over"; this.bSmooth = false; this.bSc = null;
    this.dstTex = null; this.dstW = 0; this.dstH = 0;
    this.stage = new Map();   // "wxh" -> { cv, cx, e, used } for handing scratch rectangles over
    this.stageBytes = 0;
    this.scratch = null; this.sx = null;
    this.vw = 0; this.vh = 0;
  }

  // ---------------------------------------------------------------- the frame
  beginFrame() {
    const gl = this.gl, cv = this._canvas;
    if (gl.isContextLost()) { this.ok = false; return; }
    if (cv.width !== this.vw || cv.height !== this.vh) {
      this.vw = cv.width; this.vh = cv.height;
      gl.viewport(0, 0, this.vw, this.vh);
    }
    this.frame++;
    this.st = freshState(); this.stack.length = 0; this.path = []; this.pbox = null;
    // the scratch canvas is clean between frames: each piece is cleared as it is handed over, and a frame that
    // stopped short (a painter threw) leaves its pieces in `pend`, cleared here
    if (this.scratch && (this.scratch.width !== this.vw || this.scratch.height !== this.vh)) { this.scratch.width = this.vw; this.scratch.height = this.vh; }
    else if (this.scratch && this.pend) for (const r of this.pend.rects) this.sx.clearRect(r[0], r[1], r[2] - r[0], r[3] - r[1]);
    this.pend = null;
    this.nq = 0; this.slots.length = 0; this.batchSerial++;
    gl.disable(gl.SCISSOR_TEST); this.bSc = null;
    for (const k in GLSTATS) GLSTATS[k] = 0;
    GLSTATS.frame = this.frame;
  }
  present() {
    if (!this.ok) return;
    this.flushAll();
    if (this.frame % SWEEP_EVERY === 0 || this.texBytes > TEX_BUDGET) this._sweep();
    GLSTATS.textures = this.texList.length;
    GLSTATS.texMB = +((this.texBytes + this.stageBytes + (this.dstTex ? this.dstW * this.dstH * 4 : 0)) / 1048576).toFixed(1);
    GLSTATS.uploadMB = +GLSTATS.uploadMB.toFixed(2);
  }
  flushAll() { if (this.pend) this.finalize(); this.flush(); }

  // ---------------------------------------------------------------- textures
  _entry(src) {
    const w = src.naturalWidth || src.videoWidth || src.width | 0, h = src.naturalHeight || src.videoHeight || src.height | 0;
    if (!w || !h) return null;
    if (src.complete === false) return null;
    const gl = this.gl;
    let e = this.tex.get(src);
    const ver = src.__glv | 0;
    if (!e) {
      e = { tex: null, w: 0, h: 0, ver: -1, frame: 0, bytes: 0, ref: new WeakRef(src), batch: 0 };
      this.tex.set(src, e); this.texList.push(e);
    }
    if (!e.tex || e.ver !== ver || e.w !== w || e.h !== h) {
      if (w > this.maxTex || h > this.maxTex) return null;
      if (e.batch === this.batchSerial) this.flush();
      if (!e.tex) e.tex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, e.tex);
      if (e.w === w && e.h === h && e.ver !== -1) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, src);
      else {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
        this.texBytes += w * h * 4 - e.bytes; e.bytes = w * h * 4;
      }
      e.w = w; e.h = h; e.ver = ver;
      GLSTATS.uploads++; GLSTATS.uploadMB += (w * h * 4) / 1048576;
    }
    e.frame = this.frame;
    return e;
  }
  dropTex(cv) {
    const e = this.tex.get(cv);
    if (!e || !e.tex) return;
    if (e.batch === this.batchSerial) return;   // still in a queued draw this frame: the sweep takes it
    this.gl.deleteTexture(e.tex); e.tex = null; this.texBytes -= e.bytes; e.bytes = 0; e.ver = -1; e.w = e.h = 0;
  }
  _sweep() {
    const gl = this.gl, old = this.frame - SWEEP_IDLE;
    const keep = [];
    for (const e of this.texList) {
      const src = e.ref.deref();
      if (!src || (e.frame < old && e.batch !== this.batchSerial)) {
        if (e.tex) { gl.deleteTexture(e.tex); this.texBytes -= e.bytes; }
        if (src) this.tex.delete(src);
        continue;
      }
      keep.push(e);
    }
    this.texList = keep;
    if (this.texBytes > TEX_BUDGET) {   // the least recently drawn go first (never one drawn this frame)
      keep.sort((a, b) => a.frame - b.frame);
      for (const e of keep) {
        if (this.texBytes <= TEX_BUDGET * 0.8) break;
        if (e.frame >= this.frame - 1 || !e.tex) continue;
        gl.deleteTexture(e.tex); this.texBytes -= e.bytes; e.tex = null; e.bytes = 0; e.ver = -1; e.w = e.h = 0;
      }
    }
  }

  // ---------------------------------------------------------------- the batch
  _scissorOf() {
    const s = this.st.scissor;
    if (!s) return null;
    const x0 = Math.max(0, Math.round(s[0])), y0 = Math.max(0, Math.round(s[1]));
    const x1 = Math.min(this.vw, Math.round(s[2])), y1 = Math.min(this.vh, Math.round(s[3]));
    return [x0, y0, Math.max(x0, x1), Math.max(y0, y1)];
  }
  _setScissor(sc) {
    const gl = this.gl;
    if (!sc) gl.disable(gl.SCISSOR_TEST);
    else { gl.enable(gl.SCISSOR_TEST); gl.scissor(sc[0], this.vh - sc[3], sc[2] - sc[0], sc[3] - sc[1]); }
  }
  _sameSc(a, b) { return a === b || (a && b && a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3]); }
  // make room in the batch for a quad with this blend, smoothing and texture
  // the scratch canvas's pieces go over first if this draw lands on any of them (draws elsewhere may go ahead of
  // them: pixels that don't overlap don't care about order)
  _cover(x0, y0, x1, y1) {
    const p = this.pend;
    if (!p) return;
    for (const r of p.rects) if (x0 < r[2] && x1 > r[0] && y0 < r[3] && y1 > r[1]) { this.finalize(); return; }
  }
  _coverPts(pos) {
    if (!this.pend) return;
    this._cover(Math.min(pos[0], pos[2], pos[4], pos[6]), Math.min(pos[1], pos[3], pos[5], pos[7]), Math.max(pos[0], pos[2], pos[4], pos[6]), Math.max(pos[1], pos[3], pos[5], pos[7]));
  }
  _ready(blend, smooth, entry) {
    const sc = this._scissorOf();
    if (this.nq) {
      const smoothClash = entry && this.slots.length && smooth !== this.bSmooth;
      const full = entry && this.slots.length >= TEX_SLOTS && this.slots.indexOf(entry) < 0;
      if (blend !== this.bBlend || !this._sameSc(sc, this.bSc) || this.nq >= MAXQ || smoothClash || full) this.flush();
    }
    if (!this.nq) { this.bBlend = blend; this.bSc = sc; }
    let slot = -1;
    if (entry) {
      if (!this.slots.length) this.bSmooth = smooth;
      slot = this.slots.indexOf(entry);
      if (slot < 0) { slot = this.slots.length; this.slots.push(entry); }
      entry.batch = this.batchSerial;
    }
    return slot;
  }
  _quad(p, uv, col, tex, rect) {
    const v = this.vdata;
    let o = this.nq * 4 * VF;
    for (let i = 0; i < 4; i++) {
      v[o] = p[i * 2]; v[o + 1] = p[i * 2 + 1];
      v[o + 2] = uv ? uv[i * 2] : 0; v[o + 3] = uv ? uv[i * 2 + 1] : 0;
      v[o + 4] = col[0]; v[o + 5] = col[1]; v[o + 6] = col[2]; v[o + 7] = col[3];
      v[o + 8] = tex;
      v[o + 9] = rect[0]; v[o + 10] = rect[1]; v[o + 11] = rect[2]; v[o + 12] = rect[3];
      o += VF;
    }
    this.nq++;
    GLSTATS.quads++;
  }
  flush() {
    if (!this.nq) return;
    const gl = this.gl;
    gl.useProgram(this.pb.p);
    gl.uniform2f(this.pb.u.u_size, this.vw, this.vh);
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.vdata, gl.STREAM_DRAW, 0, this.nq * 4 * VF);   // fresh storage each batch (no stall on a buffer still in use)
    for (let i = 0; i < this.slots.length; i++) {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, this.slots[i].tex);
      gl.bindSampler(i, this.bSmooth ? this.smpL : this.smpN);
    }
    const bf = BATCH_BLEND[this.bBlend] || BATCH_BLEND["source-over"];
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(bf[0], bf[1], bf[2], bf[3]);
    this._setScissor(this.bSc);
    gl.drawElements(gl.TRIANGLES, this.nq * 6, gl.UNSIGNED_SHORT, 0);
    GLSTATS.draws++;
    this.nq = 0; this.slots.length = 0; this.batchSerial++;
  }

  // ---------------------------------------------------------------- the scratch canvas (the real Canvas 2D)
  _scratch() {
    if (!this.scratch) {
      this.scratch = document.createElement("canvas");
      this.scratch.width = this.vw; this.scratch.height = this.vh;
      // kept in memory, not on the GPU: every hand-over reads it back for the upload (iOS: no GPU round trip)
      this.sx = this.scratch.getContext("2d", { willReadFrequently: true });
    }
    return this.sx;
  }
  _style(s, sc) { return s instanceof GLGradient || s instanceof GLPattern ? s.real(sc) || "#000" : s; }
  // paint one call on the scratch canvas with this context's state; bbox in device pixels (null: all of it)
  _fb(bbox, fn, op = this.st.op) {
    const st = this.st;
    let [x0, y0, x1, y1] = bbox || [0, 0, this.vw, this.vh];
    if (st.shadowColor && (st.shadowBlur || st.shadowOffsetX || st.shadowOffsetY) && parseColour(st.shadowColor)[3] > 0) {
      const p = st.shadowBlur * 2 + 2;
      x0 = Math.min(x0, x0 + st.shadowOffsetX) - p; x1 = Math.max(x1, x1 + st.shadowOffsetX) + p;
      y0 = Math.min(y0, y0 + st.shadowOffsetY) - p; y1 = Math.max(y1, y1 + st.shadowOffsetY) + p;
    }
    if (st.filter && st.filter !== "none") { x0 = 0; y0 = 0; x1 = this.vw; y1 = this.vh; }
    x0 = Math.max(0, Math.floor(x0) - 1); y0 = Math.max(0, Math.floor(y0) - 1);
    x1 = Math.min(this.vw, Math.ceil(x1) + 1); y1 = Math.min(this.vh, Math.ceil(y1) + 1);
    const sc = st.scissor;
    if (sc) { x0 = Math.max(x0, Math.floor(sc[0])); y0 = Math.max(y0, Math.floor(sc[1])); x1 = Math.min(x1, Math.ceil(sc[2])); y1 = Math.min(y1, Math.ceil(sc[3])); }
    if (x1 <= x0 || y1 <= y0) return;
    if (this.pend && (this.pend.op !== op || op !== "source-over")) this.finalize();
    else if (this.pend && this.pend.rects.length >= 24) this.finalize();
    const c = this._scratch();
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip();   // only the claimed piece is handed over (and cleared)
    if (st.clips) for (const cl of st.clips) { this._replay(c, cl.path); c.clip(cl.rule); }
    else if (sc) { c.beginPath(); c.rect(sc[0], sc[1], sc[2] - sc[0], sc[3] - sc[1]); c.clip(); }
    const m = st.m;
    c.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]);
    c.globalAlpha = st.alpha; c.globalCompositeOperation = "source-over";
    c.fillStyle = this._style(st.fill, c); c.strokeStyle = this._style(st.stroke, c);
    c.lineWidth = st.lineWidth; c.lineCap = st.lineCap; c.lineJoin = st.lineJoin; c.miterLimit = st.miterLimit;
    c.setLineDash(st.dash); c.lineDashOffset = st.dashOffset;
    c.font = st.font; c.textAlign = st.textAlign; c.textBaseline = st.textBaseline; c.direction = st.direction;
    if ("letterSpacing" in c) c.letterSpacing = st.letterSpacing;
    c.imageSmoothingEnabled = st.smooth; c.imageSmoothingQuality = st.smoothQ;
    c.shadowBlur = st.shadowBlur; c.shadowColor = st.shadowColor; c.shadowOffsetX = st.shadowOffsetX; c.shadowOffsetY = st.shadowOffsetY;
    c.filter = st.filter;
    fn(c);
    c.restore();
    const p = this.pend;
    if (!p) this.pend = { op, rects: [[x0, y0, x1, y1]] };
    else {
      // one piece grows over any it touches
      let r = [x0, y0, x1, y1];
      for (let i = p.rects.length - 1; i >= 0; i--) {
        const q = p.rects[i];
        if (r[0] <= q[2] && r[2] >= q[0] && r[1] <= q[3] && r[3] >= q[1]) { r = [Math.min(r[0], q[0]), Math.min(r[1], q[1]), Math.max(r[2], q[2]), Math.max(r[3], q[3])]; p.rects.splice(i, 1); }
      }
      p.rects.push(r);
    }
    GLSTATS.fallbacks++;
    if (globalThis.__glLog) globalThis.__glLog.push(`fb ${op} ${x1 - x0}x${y1 - y0} @${x0},${y0} ${new Error().stack.split("\n").slice(3, 5).map((l) => l.trim().replace(/https?:\/\/[^/]+/, "").replace(/\?t=\d+/, "")).join(" < ")}`);
  }
  // hand the scratch canvas's painted pieces to the GPU, in their place in the frame: packed side by side on one
  // staging canvas, one upload, a quad each
  finalize() {
    const p = this.pend;
    if (!p) return;
    this.pend = null;
    this.flush();
    const gl = this.gl;
    // shelf packing, rows up to SHELF wide
    const SHELF = Math.min(2048, this.maxTex);
    const rects = p.rects.slice().sort((a, b) => (b[3] - b[1]) - (a[3] - a[1]));
    let cx = 0, cy = 0, rowH = 0, wMax = 0;
    const at = [];
    for (const r of rects) {
      const w = r[2] - r[0], h = r[3] - r[1];
      if (cx + w > SHELF && cx > 0) { cy += rowH; cx = 0; rowH = 0; }
      at.push([cx, cy]); cx += w; rowH = Math.max(rowH, h); wMax = Math.max(wMax, cx);
    }
    const hTot = cy + rowH;
    if (hTot > this.maxTex) {   // too much to pack (never seen): hand over one piece at a time
      for (const r of p.rects) { this.pend = { op: p.op, rects: [r] }; this.finalize(); }
      return;
    }
    const bw = Math.max(32, 1 << Math.ceil(Math.log2(wMax))), bh = Math.max(32, 1 << Math.ceil(Math.log2(hTot)));
    const key = bw + "x" + bh;
    let s = this.stage.get(key);
    if (!s) {
      if (this.stage.size >= STAGES) {   // at most STAGES sizes kept: the least recently used goes
        let oldK = null, old = null;
        for (const [k, v] of this.stage) if (!old || v.used < old.used) { old = v; oldK = k; }
        gl.deleteTexture(old.e.tex); old.cv.width = 1; old.cv.height = 1;
        this.stageBytes -= old.e.bytes; this.stage.delete(oldK);
      }
      const cv = document.createElement("canvas"); cv.width = bw; cv.height = bh;
      s = { cv, cx: cv.getContext("2d", { willReadFrequently: true }), used: 0,
        e: { tex: gl.createTexture(), w: bw, h: bh, ver: 0, frame: 0, bytes: bw * bh * 4, batch: 0, stage: true } };
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, s.e.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, bw, bh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      this.stage.set(key, s); this.stageBytes += s.e.bytes;
    }
    s.used = this.frame;
    // (cleared, then laid source-over: a "copy" draw would wipe the pieces already laid)
    s.cx.clearRect(0, 0, Math.min(bw, wMax + 1), Math.min(bh, hTot + 1));
    rects.forEach((r, i) => s.cx.drawImage(this.scratch, r[0], r[1], r[2] - r[0], r[3] - r[1], at[i][0], at[i][1], r[2] - r[0], r[3] - r[1]));
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, s.e.tex);
    // only the part the pieces fill (WebGL2's sub-rectangle upload); the whole canvas if that form is refused
    const uw = Math.min(bw, wMax), uh = Math.min(bh, hTot);
    let up = uw * uh;
    if (this.subUp !== false) {
      try { gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, uw, uh, gl.RGBA, gl.UNSIGNED_BYTE, s.cv); this.subUp = true; }
      catch (err) { this.subUp = false; }
    }
    if (this.subUp === false) { gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, s.cv); up = bw * bh; }
    GLSTATS.uploads++; GLSTATS.uploadMB += (up * 4) / 1048576; GLSTATS.finalizes++;
    // the scissor was already applied on the scratch canvas: draw them unclipped
    const keepSc = this.st.scissor; this.st.scissor = null;
    rects.forEach((r, i) => {
      const w = r[2] - r[0], h = r[3] - r[1], u0 = at[i][0] / bw, v0 = at[i][1] / bh, u1 = (at[i][0] + w) / bw, v1 = (at[i][1] + h) / bh;
      this.sx.clearRect(r[0], r[1], w, h);
      const pos = [r[0], r[1], r[2], r[1], r[2], r[3], r[0], r[3]];
      const uv = [u0, v0, u1, v0, u1, v1, u0, v1], uvr = [u0, v0, u1 - 1e-6, v1 - 1e-6];
      if (SHADER_BLEND[p.op]) this._shaderDraw(p.op, pos, uv, s.e, 1, false, uvr);
      else { const slot = this._ready(p.op, false, s.e); this._quad(pos, uv, [1, 1, 1, 1], slot, uvr); }
    });
    this.flush();   // the stage texture is written again by the next hand-over
    this.st.scissor = keepSc;
  }

  // ---------------------------------------------------------------- shader blends (soft-light & co)
  _shaderDraw(op, pos, uv, entry, alpha, smooth, uvr, solid, rect) {
    this._coverPts(pos);
    this.flush();
    const gl = this.gl;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let i = 0; i < 4; i++) { x0 = Math.min(x0, pos[i * 2]); x1 = Math.max(x1, pos[i * 2]); y0 = Math.min(y0, pos[i * 2 + 1]); y1 = Math.max(y1, pos[i * 2 + 1]); }
    const sc = this._scissorOf();
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(this.vw, Math.ceil(x1)); y1 = Math.min(this.vh, Math.ceil(y1));
    if (sc) { x0 = Math.max(x0, sc[0]); y0 = Math.max(y0, sc[1]); x1 = Math.min(x1, sc[2]); y1 = Math.min(y1, sc[3]); }
    if (x1 <= x0 || y1 <= y0) return;
    if (!this.dstTex || this.dstW !== this.vw || this.dstH !== this.vh) {
      if (this.dstTex) gl.deleteTexture(this.dstTex);
      this.dstTex = gl.createTexture(); this.dstW = this.vw; this.dstH = this.vh;
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.dstTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, this.vw, this.vh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    }
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.dstTex); gl.bindSampler(1, null);
    gl.disable(gl.SCISSOR_TEST);
    gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, x0, this.vh - y1, x0, this.vh - y1, x1 - x0, y1 - y0);
    gl.useProgram(this.px.p);
    gl.uniform2f(this.px.u.u_size, this.vw, this.vh);
    gl.uniform1i(this.px.u.u_mode, SHADER_BLEND[op]);
    gl.uniform1f(this.px.u.u_alpha, alpha);
    gl.uniform1i(this.px.u.u_useTex, entry ? 1 : 0);
    gl.uniform4fv(this.px.u.u_solid, solid || [0, 0, 0, 0]);
    gl.uniform4fv(this.px.u.u_uvr, uvr || [0, 0, 1, 1]);
    gl.activeTexture(gl.TEXTURE0);
    if (entry) { gl.bindTexture(gl.TEXTURE_2D, entry.tex); gl.bindSampler(0, smooth ? this.smpL : this.smpN); }
    gl.disable(gl.BLEND);
    gl.enable(gl.SCISSOR_TEST); gl.scissor(x0, this.vh - y1, x1 - x0, y1 - y0);
    // one quad through the batch's vertex layout
    this.nq = 0;
    this._quad(pos, uv, [alpha, alpha, alpha, alpha], 0, rect || uvr || [0, 0, 1, 1]);
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.vdata, gl.STREAM_DRAW, 0, 4 * VF);
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    this.nq = 0; this.batchSerial++;
    gl.enable(gl.BLEND);
    this.bSc = undefined;   // force the next batch to set its own scissor
    GLSTATS.draws++; GLSTATS.shaderBlends++;
  }

  // ---------------------------------------------------------------- state
  save() { this.stack.push(copyState(this.st)); }
  restore() { if (this.stack.length) this.st = this.stack.pop(); }
  reset() { this.st = freshState(); this.stack.length = 0; this.path = []; this.pbox = null; this.clearRect(0, 0, this.vw, this.vh); }
  get canvas() { return this._canvas; }
  getContextAttributes() { return { alpha: true }; }
  isContextLost() { return !this.ok; }

  get globalAlpha() { return this.st.alpha; }
  set globalAlpha(v) { if (Number.isFinite(v) && v >= 0 && v <= 1) this.st.alpha = v; }
  get globalCompositeOperation() { return this.st.op; }
  set globalCompositeOperation(v) { if (BATCH_BLEND[v] || SHADER_BLEND[v]) this.st.op = v; }
  get fillStyle() { return this.st.fill; }
  set fillStyle(v) { if (v != null && (typeof v !== "string" || isColour(v))) this.st.fill = v; }   // a string that isn't a colour is ignored, as the canvas does
  get strokeStyle() { return this.st.stroke; }
  set strokeStyle(v) { if (v != null && (typeof v !== "string" || isColour(v))) this.st.stroke = v; }   // a string that isn't a colour is ignored, as the canvas does
  get lineWidth() { return this.st.lineWidth; }
  set lineWidth(v) { if (v > 0 && Number.isFinite(v)) this.st.lineWidth = v; }
  get lineCap() { return this.st.lineCap; }
  set lineCap(v) { this.st.lineCap = v; }
  get lineJoin() { return this.st.lineJoin; }
  set lineJoin(v) { this.st.lineJoin = v; }
  get miterLimit() { return this.st.miterLimit; }
  set miterLimit(v) { if (v > 0) this.st.miterLimit = v; }
  get lineDashOffset() { return this.st.dashOffset; }
  set lineDashOffset(v) { if (Number.isFinite(v)) this.st.dashOffset = v; }
  setLineDash(a) { this.st.dash = Array.isArray(a) && a.every((x) => Number.isFinite(x) && x >= 0) ? (a.length % 2 ? a.concat(a) : a.slice()) : this.st.dash; }
  getLineDash() { return this.st.dash.slice(); }
  get font() { return this.st.font; }
  set font(v) { this.st.font = v; }
  get textAlign() { return this.st.textAlign; }
  set textAlign(v) { this.st.textAlign = v; }
  get textBaseline() { return this.st.textBaseline; }
  set textBaseline(v) { this.st.textBaseline = v; }
  get direction() { return this.st.direction; }
  set direction(v) { this.st.direction = v; }
  get letterSpacing() { return this.st.letterSpacing; }
  set letterSpacing(v) { this.st.letterSpacing = v; }
  get imageSmoothingEnabled() { return this.st.smooth; }
  set imageSmoothingEnabled(v) { this.st.smooth = !!v; }
  get imageSmoothingQuality() { return this.st.smoothQ; }
  set imageSmoothingQuality(v) { this.st.smoothQ = v; }
  get shadowBlur() { return this.st.shadowBlur; }
  set shadowBlur(v) { if (v >= 0) this.st.shadowBlur = v; }
  get shadowColor() { return this.st.shadowColor; }
  set shadowColor(v) { this.st.shadowColor = v; }
  get shadowOffsetX() { return this.st.shadowOffsetX; }
  set shadowOffsetX(v) { if (Number.isFinite(v)) this.st.shadowOffsetX = v; }
  get shadowOffsetY() { return this.st.shadowOffsetY; }
  set shadowOffsetY(v) { if (Number.isFinite(v)) this.st.shadowOffsetY = v; }
  get filter() { return this.st.filter; }
  set filter(v) { this.st.filter = v || "none"; }

  // transforms
  setTransform(a, b, c, d, e, f) {
    if (typeof a === "object" && a) { const M = a; this.st.m = [M.a ?? M.m11 ?? 1, M.b ?? M.m12 ?? 0, M.c ?? M.m21 ?? 0, M.d ?? M.m22 ?? 1, M.e ?? M.m41 ?? 0, M.f ?? M.m42 ?? 0]; return; }
    if (a === undefined) { this.st.m = [1, 0, 0, 1, 0, 0]; return; }
    if (fin(a, b, c, d, e, f)) this.st.m = [a, b, c, d, e, f];
  }
  resetTransform() { this.st.m = [1, 0, 0, 1, 0, 0]; }
  getTransform() { const m = this.st.m; return new DOMMatrix([m[0], m[1], m[2], m[3], m[4], m[5]]); }
  translate(x, y) { if (!fin(x, y)) return; const m = this.st.m; m[4] += m[0] * x + m[2] * y; m[5] += m[1] * x + m[3] * y; }
  scale(x, y) { if (!fin(x, y)) return; const m = this.st.m; m[0] *= x; m[1] *= x; m[2] *= y; m[3] *= y; }
  rotate(t) {
    if (!Number.isFinite(t)) return;
    const m = this.st.m, c = Math.cos(t), s = Math.sin(t);
    const a = m[0] * c + m[2] * s, b = m[1] * c + m[3] * s, cc = -m[0] * s + m[2] * c, d = -m[1] * s + m[3] * c;
    m[0] = a; m[1] = b; m[2] = cc; m[3] = d;
  }
  transform(A, B, C, D, E, F) {
    if (!fin(A, B, C, D, E, F)) return;
    const m = this.st.m;
    this.st.m = [m[0] * A + m[2] * B, m[1] * A + m[3] * B, m[0] * C + m[2] * D, m[1] * C + m[3] * D, m[0] * E + m[2] * F + m[4], m[1] * E + m[3] * F + m[5]];
  }

  createLinearGradient(x0, y0, x1, y1) { return new GLGradient("linear", [x0, y0, x1, y1]); }
  createRadialGradient(x0, y0, r0, x1, y1, r1) {
    if (r0 < 0 || r1 < 0) throw new DOMException("negative radius", "IndexSizeError");
    return new GLGradient("radial", [x0, y0, r0, x1, y1, r1]);
  }
  createConicGradient(a, x, y) { return new GLGradient("conic", [a, x, y]); }
  createPattern(src, rep) { return new GLPattern(src, rep); }
  createImageData(w, h) { return typeof w === "object" ? new ImageData(w.width, w.height) : new ImageData(Math.abs(w), Math.abs(h)); }
  measureText(t) { const c = this._scratch(); c.save(); c.font = this.st.font; c.textAlign = this.st.textAlign; c.textBaseline = this.st.textBaseline; const r = c.measureText(t); c.restore(); return r; }

  // ---------------------------------------------------------------- paths (recorded, with their device box)
  _grow(x, y) {
    const b = this.pbox;
    if (!b) { this.pbox = [x, y, x, y]; return; }
    if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y;
  }
  _pt(x, y) { const p = apply(this.st.m, x, y); this._grow(p[0], p[1]); }
  _boxPts(x0, y0, x1, y1) { this._pt(x0, y0); this._pt(x1, y0); this._pt(x1, y1); this._pt(x0, y1); }
  _cmd(t, a) { this.path.push({ t, a, m: this.st.m.slice() }); }
  beginPath() { this.path = []; this.pbox = null; }
  closePath() { this._cmd("Z", []); }
  moveTo(x, y) { if (!fin(x, y)) return; this._cmd("M", [x, y]); this._pt(x, y); }
  lineTo(x, y) { if (!fin(x, y)) return; this._cmd("L", [x, y]); this._pt(x, y); }
  quadraticCurveTo(cx, cy, x, y) { if (!fin(cx, cy, x, y)) return; this._cmd("Q", [cx, cy, x, y]); this._pt(cx, cy); this._pt(x, y); }
  bezierCurveTo(a, b, c, d, x, y) { if (!fin(a, b, c, d, x, y)) return; this._cmd("C", [a, b, c, d, x, y]); this._pt(a, b); this._pt(c, d); this._pt(x, y); }
  arcTo(x1, y1, x2, y2, r) { if (!fin(x1, y1, x2, y2, r)) return; this._cmd("T", [x1, y1, x2, y2, r]); this._pt(x1, y1); this._pt(x2, y2); this._boxPts(x1 - r, y1 - r, x1 + r, y1 + r); }
  rect(x, y, w, h) { if (!fin(x, y, w, h)) return; this._cmd("R", [x, y, w, h]); this._boxPts(x, y, x + w, y + h); }
  roundRect(x, y, w, h, r) { if (!fin(x, y, w, h)) return; this._cmd("RR", [x, y, w, h, r]); this._boxPts(x, y, x + w, y + h); }
  arc(x, y, r, a0, a1, ccw) {
    if (!fin(x, y, r, a0, a1)) return;
    if (r < 0) throw new DOMException("negative radius", "IndexSizeError");
    this._cmd("A", [x, y, r, a0, a1, !!ccw]); this._boxPts(x - r, y - r, x + r, y + r);
  }
  ellipse(x, y, rx, ry, rot, a0, a1, ccw) {
    if (!fin(x, y, rx, ry, rot, a0, a1)) return;
    if (rx < 0 || ry < 0) throw new DOMException("negative radius", "IndexSizeError");
    this._cmd("E", [x, y, rx, ry, rot, a0, a1, !!ccw]); const R = Math.max(rx, ry); this._boxPts(x - R, y - R, x + R, y + R);
  }
  _replay(c, path) {
    c.beginPath();
    for (const k of path) {
      const m = k.m, a = k.a;
      c.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]);
      switch (k.t) {
        case "M": c.moveTo(a[0], a[1]); break;
        case "L": c.lineTo(a[0], a[1]); break;
        case "Q": c.quadraticCurveTo(a[0], a[1], a[2], a[3]); break;
        case "C": c.bezierCurveTo(a[0], a[1], a[2], a[3], a[4], a[5]); break;
        case "T": c.arcTo(a[0], a[1], a[2], a[3], a[4]); break;
        case "R": c.rect(a[0], a[1], a[2], a[3]); break;
        case "RR": c.roundRect(a[0], a[1], a[2], a[3], a[4]); break;
        case "A": c.arc(a[0], a[1], a[2], a[3], a[4], a[5]); break;
        case "E": c.ellipse(a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7]); break;
        case "Z": c.closePath(); break;
      }
    }
  }
  _strokePad() {
    const m = this.st.m, s = Math.max(Math.hypot(m[0], m[1]), Math.hypot(m[2], m[3]));
    return (this.st.lineWidth * Math.max(1, this.st.lineJoin === "miter" ? this.st.miterLimit : 1)) / 2 * s + 2;
  }

  // ---------------------------------------------------------------- clipping
  clip(a, b) {
    if (a && typeof a === "object") { this._clipComplex({ p2d: a }, b || "nonzero"); return; }
    const rule = a || "nonzero";
    const path = this.path.slice();
    const st = this.st;
    // one rectangle under a transform without turns: a scissor
    if (!st.complex && path.length >= 1 && path.length <= 2 && path[0].t === "R" && (path.length === 1 || path[1].t === "Z") && axisAligned(path[0].m)) {
      const r = path[0].a, m = path[0].m;
      const p0 = apply(m, r[0], r[1]), p1 = apply(m, r[0] + r[2], r[1] + r[3]);
      let box = [Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1])];
      const sc = st.scissor;
      if (sc) box = [Math.max(box[0], sc[0]), Math.max(box[1], sc[1]), Math.min(box[2], sc[2]), Math.min(box[3], sc[3])];
      st.scissor = box;
      st.clips = (st.clips || []).concat([{ path, rule }]);
      return;
    }
    this._clipComplex({ path }, rule);
  }
  _clipComplex(c, rule) {
    const st = this.st;
    if (c.p2d) {
      // a Path2D: its outline can't be read; replay it under the transform of the moment
      const m = st.m.slice();
      c.path = [{ t: "P2", a: [c.p2d], m }];
    } else if (this.pbox) {
      const b = this.pbox, sc = st.scissor;
      st.scissor = sc ? [Math.max(b[0], sc[0]), Math.max(b[1], sc[1]), Math.min(b[2], sc[2]), Math.min(b[3], sc[3])] : b.slice();
    }
    st.clips = (st.clips || []).concat([{ path: c.path, rule }]);
    st.complex = true;
  }

  // ---------------------------------------------------------------- drawing
  _effects() { const s = this.st; return (s.filter && s.filter !== "none") || (s.shadowColor && (s.shadowBlur || s.shadowOffsetX || s.shadowOffsetY) && parseColour(s.shadowColor)[3] > 0); }

  drawImage(src, a1, a2, a3, a4, a5, a6, a7, a8) {
    if (!this.ok || !src) return;
    const n = arguments.length;
    const iw = src.naturalWidth || src.videoWidth || src.width || 0, ih = src.naturalHeight || src.videoHeight || src.height || 0;
    if (!iw || !ih) return;
    let sx = 0, sy = 0, sw = iw, sh = ih, dx, dy, dw, dh;
    if (n >= 9) { sx = a1; sy = a2; sw = a3; sh = a4; dx = a5; dy = a6; dw = a7; dh = a8; }
    else if (n >= 5) { dx = a1; dy = a2; dw = a3; dh = a4; }
    else { dx = a1; dy = a2; dw = iw; dh = ih; }
    if (!fin(sx, sy, sw, sh, dx, dy, dw, dh) || !sw || !sh || !dw || !dh) return;
    // normalise negative sizes (no mirroring, as the canvas does)
    if (sw < 0) { sx += sw; sw = -sw; } if (sh < 0) { sy += sh; sh = -sh; }
    if (dw < 0) { dx += dw; dw = -dw; } if (dh < 0) { dy += dh; dh = -dh; }
    // a source rectangle past the image is cut to it, the destination with it
    if (sx < 0) { dx -= (sx * dw) / sw; dw += (sx * dw) / sw; sw += sx; sx = 0; }
    if (sy < 0) { dy -= (sy * dh) / sh; dh += (sy * dh) / sh; sh += sy; sy = 0; }
    if (sx + sw > iw) { dw *= (iw - sx) / sw; sw = iw - sx; }
    if (sy + sh > ih) { dh *= (ih - sy) / sh; sh = ih - sy; }
    if (sw <= 0 || sh <= 0 || dw <= 0 || dh <= 0) return;
    const st = this.st;
    if (st.complex || this._effects() || src === this._canvas) {
      if (src === this._canvas) this.flushAll();
      const m = st.m, c = [apply(m, dx, dy), apply(m, dx + dw, dy), apply(m, dx + dw, dy + dh), apply(m, dx, dy + dh)];
      this._fb([Math.min(c[0][0], c[1][0], c[2][0], c[3][0]), Math.min(c[0][1], c[1][1], c[2][1], c[3][1]), Math.max(c[0][0], c[1][0], c[2][0], c[3][0]), Math.max(c[0][1], c[1][1], c[2][1], c[3][1])],
        (c2) => c2.drawImage(src, sx, sy, sw, sh, dx, dy, dw, dh));
      return;
    }
    const e = this._entry(src);
    if (!e) {
      // bigger than the GPU takes (never seen): the scratch canvas draws it
      if (src.complete !== false && (iw > this.maxTex || ih > this.maxTex)) {
        const m = st.m, c = [apply(m, dx, dy), apply(m, dx + dw, dy), apply(m, dx + dw, dy + dh), apply(m, dx, dy + dh)];
        this._fb([Math.min(c[0][0], c[1][0], c[2][0], c[3][0]), Math.min(c[0][1], c[1][1], c[2][1], c[3][1]), Math.max(c[0][0], c[1][0], c[2][0], c[3][0]), Math.max(c[0][1], c[1][1], c[2][1], c[3][1])],
          (c2) => c2.drawImage(src, sx, sy, sw, sh, dx, dy, dw, dh));
      }
      return;
    }
    const m = st.m;
    // An image drawn without smoothing, square to the screen and a whole number of pixels big, has its position
    // rounded to whole pixels first, as Chrome's Canvas 2D does; without it a sprite on an exact half pixel
    // lands one pixel over (the GPU breaks that tie the other way).
    // (a mirrored image: Chrome rounds its edges but samples it unmoved: the texels follow the true mapping)
    let ex = m[4], ey = m[5], dux = 0, dvy = 0;
    const u0 = sx / iw, v0 = sy / ih, u1 = (sx + sw) / iw, v1 = (sy + sh) / ih;
    // only when the stamp is a whole number of pixels on screen: at a fractional zoom two touching stamps
    // shifted by different amounts would open a one-pixel gap
    const dW = Math.abs(m[0] * dw), dH = Math.abs(m[3] * dh);
    if (!st.smooth && Math.abs(m[1]) < 1e-9 && Math.abs(m[2]) < 1e-9 && Math.abs(dW - Math.round(dW)) < 1e-3 && Math.abs(dH - Math.round(dH)) < 1e-3) {
      const X0 = Math.min(m[0] * dx, m[0] * (dx + dw)) + m[4], Y0 = Math.min(m[3] * dy, m[3] * (dy + dh)) + m[5];
      const sX = Math.floor(X0 + 0.5) - X0, sY = Math.floor(Y0 + 0.5) - Y0;
      ex += sX; ey += sY;
      // (and a texel boundary at a pixel's centre goes to the lower texel)
      if (m[0] < 0 || m[3] < 0) { dux = (sX * (u1 - u0)) / (m[0] * dw) - (m[0] < 0 ? 1e-3 / iw : 0); dvy = (sY * (v1 - v0)) / (m[3] * dh) - (m[3] < 0 ? 1e-3 / ih : 0); }
    }
    const pos = [m[0] * dx + m[2] * dy + ex, m[1] * dx + m[3] * dy + ey,
      m[0] * (dx + dw) + m[2] * dy + ex, m[1] * (dx + dw) + m[3] * dy + ey,
      m[0] * (dx + dw) + m[2] * (dy + dh) + ex, m[1] * (dx + dw) + m[3] * (dy + dh) + ey,
      m[0] * dx + m[2] * (dy + dh) + ex, m[1] * dx + m[3] * (dy + dh) + ey];
    const uv = [u0 + dux, v0 + dvy, u1 + dux, v0 + dvy, u1 + dux, v1 + dvy, u0 + dux, v1 + dvy];
    const smooth = st.smooth;
    const hx = smooth ? 0.5 / iw : 1e-4 / iw, hy = smooth ? 0.5 / ih : 1e-4 / ih;
    const uvr = [u0 + (smooth ? hx : 0), v0 + (smooth ? hy : 0), u1 - hx, v1 - hy];
    if (SHADER_BLEND[st.op]) { this._shaderDraw(st.op, pos, uv, e, st.alpha, smooth, uvr); return; }
    this._coverPts(pos);
    const slot = this._ready(st.op, smooth, e);
    const a = st.alpha;
    this._quad(pos, uv, [a, a, a, a], slot, uvr);
  }

  _solidRect(x, y, w, h, col, op) {
    const m = this.st.m;
    if (axisAligned(m)) {
      let X0 = m[0] * x + m[4], Y0 = m[3] * y + m[5], X1 = m[0] * (x + w) + m[4], Y1 = m[3] * (y + h) + m[5];
      if (X0 > X1) [X0, X1] = [X1, X0];
      if (Y0 > Y1) [Y0, Y1] = [Y1, Y0];
      const qx0 = Math.floor(X0), qy0 = Math.floor(Y0), qx1 = Math.ceil(X1), qy1 = Math.ceil(Y1);
      if (qx1 <= qx0 || qy1 <= qy0) return;
      const pos = [qx0, qy0, qx1, qy0, qx1, qy1, qx0, qy1];
      if (SHADER_BLEND[op]) { this._shaderDraw(op, pos, null, null, 1, false, null, col, [X0, Y0, X1, Y1]); return; }
      this._cover(qx0, qy0, qx1, qy1);
      this._ready(op, this.bSmooth, null);
      this._quad(pos, null, col, -1, [X0, Y0, X1, Y1]);
      return;
    }
    const pos = [...apply(m, x, y), ...apply(m, x + w, y), ...apply(m, x + w, y + h), ...apply(m, x, y + h)];
    const big = [-1e7, -1e7, 1e7, 1e7];
    if (SHADER_BLEND[op]) { this._shaderDraw(op, pos, null, null, 1, false, null, col, big); return; }
    this._coverPts(pos);
    this._ready(op, this.bSmooth, null);
    this._quad(pos, null, col, -1, big);
  }

  fillRect(x, y, w, h) {
    if (!this.ok || !fin(x, y, w, h) || !w || !h) return;
    const st = this.st, f = st.fill;
    if (st.complex || this._effects() || !(typeof f === "string" || f instanceof GLGradient) || (f instanceof GLGradient && f.kind === "conic")) {
      const m = st.m, c = [apply(m, x, y), apply(m, x + w, y), apply(m, x + w, y + h), apply(m, x, y + h)];
      this._fb([Math.min(c[0][0], c[1][0], c[2][0], c[3][0]), Math.min(c[0][1], c[1][1], c[2][1], c[3][1]), Math.max(c[0][0], c[1][0], c[2][0], c[3][0]), Math.max(c[0][1], c[1][1], c[2][1], c[3][1])],
        (c2) => c2.fillRect(x, y, w, h));
      return;
    }
    if (typeof f === "string") {
      const c = parseColour(f), a = c[3] * st.alpha;
      if (a <= 0 && (st.op === "source-over" || st.op === "lighter")) return;
      this._solidRect(x, y, w, h, [(c[0] / 255) * a, (c[1] / 255) * a, (c[2] / 255) * a, a], st.op);
      return;
    }
    // a gradient over a rectangle
    const m = st.m;
    const loc = [x, y, x + w, y, x + w, y + h, x, y + h];
    if (this._gradDraw(f, loc, m, null, axisAligned(m)) === false) {
      const c = [apply(m, x, y), apply(m, x + w, y), apply(m, x + w, y + h), apply(m, x, y + h)];
      this._fb([Math.min(c[0][0], c[1][0], c[2][0], c[3][0]), Math.min(c[0][1], c[1][1], c[2][1], c[3][1]), Math.max(c[0][0], c[1][0], c[2][0], c[3][0]), Math.max(c[0][1], c[1][1], c[2][1], c[3][1])],
        (c2) => c2.fillRect(x, y, w, h));
    }
  }

  clearRect(x, y, w, h) {
    if (!this.ok || !fin(x, y, w, h) || !w || !h) return;
    const st = this.st, m = st.m;
    if (!st.complex && !st.scissor && axisAligned(m) && !this.nq && !this.pend) {
      const X0 = Math.min(m[4] + m[0] * x, m[4] + m[0] * (x + w)), X1 = Math.max(m[4] + m[0] * x, m[4] + m[0] * (x + w));
      const Y0 = Math.min(m[5] + m[3] * y, m[5] + m[3] * (y + h)), Y1 = Math.max(m[5] + m[3] * y, m[5] + m[3] * (y + h));
      if (X0 <= 0 && Y0 <= 0 && X1 >= this.vw && Y1 >= this.vh) {
        const gl = this.gl;
        gl.disable(gl.SCISSOR_TEST); this.bSc = undefined;
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        return;
      }
    }
    if (st.complex) {
      const c = [apply(m, x, y), apply(m, x + w, y + h)];
      // the scratch canvas can't clear the GPU picture: clear what the clip lets through by drawing it opaque, destination-out
      this._fb([Math.min(c[0][0], c[1][0]), Math.min(c[0][1], c[1][1]), Math.max(c[0][0], c[1][0]), Math.max(c[0][1], c[1][1])],
        (c2) => { c2.globalAlpha = 1; c2.fillStyle = "#000"; c2.fillRect(x, y, w, h); }, "destination-out");
      return;
    }
    this._solidRect(x, y, w, h, [0, 0, 0, 1], "__clear");
  }

  strokeRect(x, y, w, h) {
    if (!this.ok || !fin(x, y, w, h)) return;
    const m = this.st.m, pad = this._strokePad(), c = [apply(m, x, y), apply(m, x + w, y), apply(m, x + w, y + h), apply(m, x, y + h)];
    this._fb([Math.min(c[0][0], c[1][0], c[2][0], c[3][0]) - pad, Math.min(c[0][1], c[1][1], c[2][1], c[3][1]) - pad, Math.max(c[0][0], c[1][0], c[2][0], c[3][0]) + pad, Math.max(c[0][1], c[1][1], c[2][1], c[3][1]) + pad],
      (c2) => c2.strokeRect(x, y, w, h));
  }

  // the gradient program: loc = the quad's corners in the space of `cm` (the shape's), gradient read at fill time
  _gradDraw(f, loc, cm, shp, box, disc = false) {
    const st = this.st, gl = this.gl;
    if (f instanceof GLGradient && !f.stops.length) return;
    if (f instanceof GLGradient && f.stops.length > MAX_STOPS) return false;   // more than the shader holds: the scratch canvas
    const inv = invert(st.m);
    if (!inv) return;
    const v = this.gvdata;
    let X0 = Infinity, Y0 = Infinity, X1 = -Infinity, Y1 = -Infinity;
    for (let i = 0; i < 4; i++) {
      const p = apply(cm, loc[i * 2], loc[i * 2 + 1]);
      const g = apply(inv, p[0], p[1]);
      v[i * 10] = p[0]; v[i * 10 + 1] = p[1]; v[i * 10 + 2] = g[0]; v[i * 10 + 3] = g[1];
      v[i * 10 + 4] = shp ? shp[i * 2] : 0; v[i * 10 + 5] = shp ? shp[i * 2 + 1] : 0;
      X0 = Math.min(X0, p[0]); Y0 = Math.min(Y0, p[1]); X1 = Math.max(X1, p[0]); Y1 = Math.max(Y1, p[1]);
    }
    if (box) {
      // a rectangle: grow the quad to whole pixels and antialias its edges in the shader
      const qx0 = Math.floor(X0), qy0 = Math.floor(Y0), qx1 = Math.ceil(X1), qy1 = Math.ceil(Y1);
      const ix = invert(cm);
      const corners = [[qx0, qy0], [qx1, qy0], [qx1, qy1], [qx0, qy1]];
      for (let i = 0; i < 4; i++) {
        const [px, py] = corners[i], g = apply(inv, px, py);
        v[i * 10] = px; v[i * 10 + 1] = py; v[i * 10 + 2] = g[0]; v[i * 10 + 3] = g[1];
        if (ix && shp) { const s = apply(ix, px, py); v[i * 10 + 4] = s[0]; v[i * 10 + 5] = s[1]; }
      }
    }
    for (let i = 0; i < 4; i++) { v[i * 10 + 6] = X0; v[i * 10 + 7] = Y0; v[i * 10 + 8] = X1; v[i * 10 + 9] = Y1; }
    const op = st.op;
    if (SHADER_BLEND[op]) return false;   // rare: the scratch canvas paints it and hands it over through the blend shader
    this._cover(Math.floor(X0), Math.floor(Y0), Math.ceil(X1), Math.ceil(Y1));
    this.flush();
    gl.useProgram(this.pg.p);
    const u = this.pg.u;
    gl.uniform2f(u.u_size, this.vw, this.vh);
    gl.uniform1f(u.u_alpha, st.alpha);
    gl.uniform1i(u.u_disc, disc ? 1 : 0);
    gl.uniform1i(u.u_box, box ? 1 : 0);
    if (typeof f === "string") {
      const c = parseColour(f);
      gl.uniform1i(u.u_kind, 0); gl.uniform1i(u.u_n, 1);
      gl.uniform4f(u.u_col, c[0] / 255, c[1] / 255, c[2] / 255, c[3]);
    } else {
      const a = f.args;
      if (f.kind === "linear") { gl.uniform1i(u.u_kind, 1); gl.uniform4f(u.u_g0, a[0], a[1], a[2], a[3]); }
      else { gl.uniform1i(u.u_kind, 2); gl.uniform4f(u.u_g0, a[0], a[1], a[2], 0); gl.uniform4f(u.u_g1, a[3], a[4], a[5], 0); }
      const n = f.stops.length;
      if (!f._u) {   // the stops as uniform arrays, made once a gradient (painters often reuse one)
        const off = new Float32Array(MAX_STOPS), col = new Float32Array(MAX_STOPS * 4);
        for (let i = 0; i < n; i++) { const s = f.stops[i]; off[i] = s[0]; col[i * 4] = s[1]; col[i * 4 + 1] = s[2]; col[i * 4 + 2] = s[3]; col[i * 4 + 3] = s[4]; }
        f._u = { off, col };
      }
      gl.uniform1i(u.u_n, n); gl.uniform1fv(u.u_off, f._u.off); gl.uniform4fv(u.u_col, f._u.col);
    }
    const bf = BATCH_BLEND[op] || BATCH_BLEND["source-over"];
    gl.enable(gl.BLEND); gl.blendFuncSeparate(bf[0], bf[1], bf[2], bf[3]);
    const sc = this._scissorOf();
    this._setScissor(sc); this.bSc = undefined;
    gl.bindVertexArray(this.gvao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.gvbo);
    gl.bufferData(gl.ARRAY_BUFFER, v, gl.STREAM_DRAW);   // fresh storage (a tiled GPU would copy a buffer still in use)
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    GLSTATS.draws++; GLSTATS.grads++;
    return true;
  }

  // one full disc (arc or ellipse, 2 pi or more), maybe closed: its centre, radii, turn and the matrix it was made under
  _disc() {
    const P = this.path;
    let k = P;
    if (k.length === 2 && k[1].t === "Z") k = [k[0]];
    if (k.length !== 1) return null;
    const c = k[0];
    if (c.t === "A") { const a = c.a; if (Math.abs(a[4] - a[3]) < Math.PI * 2 - 1e-9 || a[2] <= 0) return null; return { x: a[0], y: a[1], rx: a[2], ry: a[2], rot: 0, m: c.m }; }
    if (c.t === "E") { const a = c.a; if (Math.abs(a[6] - a[5]) < Math.PI * 2 - 1e-9 || a[2] <= 0 || a[3] <= 0) return null; return { x: a[0], y: a[1], rx: a[2], ry: a[3], rot: a[4], m: c.m }; }
    return null;
  }

  fill(a, b) {
    if (!this.ok) return;
    const st = this.st, f = st.fill;
    if (a && typeof a === "object") {   // a Path2D: the scratch canvas does it whole
      const p2 = a, rule = b;
      this._fb(null, (c) => c.fill(p2, rule));
      return;
    }
    const rule = a;
    if (!this.path.length || !this.pbox) return;
    const plain = !st.complex && !this._effects() && !SHADER_BLEND[st.op];
    if (plain && (typeof f === "string" || (f instanceof GLGradient && f.kind !== "conic"))) {
      const d = this._disc();
      if (d) {
        // the disc's space: unit circle at the centre, turned by rot, under the matrix it was made with
        const cr = Math.cos(d.rot), sr = Math.sin(d.rot);
        const dm = [d.m[0] * cr + d.m[2] * sr, d.m[1] * cr + d.m[3] * sr, -d.m[0] * sr + d.m[2] * cr, -d.m[1] * sr + d.m[3] * cr, 0, 0];
        dm[4] = d.m[0] * d.x + d.m[2] * d.y + d.m[4]; dm[5] = d.m[1] * d.x + d.m[3] * d.y + d.m[5];
        const um = [dm[0] * d.rx, dm[1] * d.rx, dm[2] * d.ry, dm[3] * d.ry, dm[4], dm[5]];   // unit circle -> device
        // pad the quad by ~2 device pixels for the antialiased edge
        const px = 2 / Math.max(1e-6, Math.hypot(um[0], um[1])), py = 2 / Math.max(1e-6, Math.hypot(um[2], um[3]));
        const X = 1 + px, Y = 1 + py;
        const loc = [-X, -Y, X, -Y, X, Y, -X, Y];
        if (this._gradDraw(f, loc, um, loc, false, true) !== false) return;
      }
      // a path of whole-pixel rectangles in one opaque colour: quads
      if (typeof f === "string" && this.path.every((k) => k.t === "R" || k.t === "Z")) {
        const c = parseColour(f), al = c[3] * st.alpha;
        // whole-pixel rectangles that don't overlap (or an opaque colour, where overlaps don't show) are quads
        const boxes = [];
        let ok = this.path.length <= 400 && this.path.every((k) => {
          if (k.t === "Z") return true;
          if (!axisAligned(k.m)) return false;
          const r = k.a, p0 = apply(k.m, r[0], r[1]), p1 = apply(k.m, r[0] + r[2], r[1] + r[3]);
          if (![p0[0], p0[1], p1[0], p1[1]].every((v) => Math.abs(v - Math.round(v)) < 1e-3)) return false;
          boxes.push([Math.round(Math.min(p0[0], p1[0])), Math.round(Math.min(p0[1], p1[1])), Math.round(Math.max(p0[0], p1[0])), Math.round(Math.max(p0[1], p1[1]))]);
          return true;
        });
        // overlaps change nothing only for an opaque colour, the nonzero rule and rectangles all wound one way
        const sameWay = (rule || "nonzero") === "nonzero" && this.path.every((k) => k.t !== "R" || (k.a[2] > 0 && k.a[3] > 0));
        if (ok && (al < 1 || !sameWay)) {
          boxes.sort((a, b) => a[0] - b[0]);
          for (let i = 0; i < boxes.length && ok; i++) for (let j = i + 1; j < boxes.length && boxes[j][0] < boxes[i][2]; j++) {
            const A = boxes[i], B = boxes[j];
            if (A[1] < B[3] && B[1] < A[3] && A[2] > A[0] && B[2] > B[0] && A[3] > A[1] && B[3] > B[1]) { ok = false; break; }
          }
        }
        if (ok && al > 0) {
          const keep = st.m;
          const col = [(c[0] / 255) * al, (c[1] / 255) * al, (c[2] / 255) * al, al];
          for (const k of this.path) if (k.t === "R") { st.m = k.m; this._solidRect(k.a[0], k.a[1], k.a[2], k.a[3], col, st.op); }
          st.m = keep;
          return;
        }
        if (ok && (st.op === "source-over" || st.op === "lighter")) return;   // fully transparent
      }
    }
    const path = this.path, box = this.pbox;
    this._fb(box, (c) => { const m = c.getTransform(); this._replay(c, path); c.setTransform(m); c.fill(rule || "nonzero"); });
  }

  stroke(a) {
    if (!this.ok) return;
    if (a && typeof a === "object") { const p2 = a; this._fb(null, (c) => c.stroke(p2)); return; }
    if (!this.path.length || !this.pbox) return;
    const path = this.path, pad = this._strokePad(), b = this.pbox;
    this._fb([b[0] - pad, b[1] - pad, b[2] + pad, b[3] + pad], (c) => { const m = c.getTransform(); this._replay(c, path); c.setTransform(m); c.stroke(); });
  }

  _textBox(t, x, y, mw, pad) {
    const r = this.measureText(t);
    let l = r.actualBoundingBoxLeft ?? 0, ri = r.actualBoundingBoxRight ?? r.width, as = r.actualBoundingBoxAscent ?? 20, de = r.actualBoundingBoxDescent ?? 8;
    if (mw != null && r.width > mw && r.width > 0) { const k = mw / r.width; l *= k; ri *= k; }
    const m = this.st.m, c = [apply(m, x - l - pad, y - as - pad), apply(m, x + ri + pad, y - as - pad), apply(m, x + ri + pad, y + de + pad), apply(m, x - l - pad, y + de + pad)];
    return [Math.min(c[0][0], c[1][0], c[2][0], c[3][0]), Math.min(c[0][1], c[1][1], c[2][1], c[3][1]), Math.max(c[0][0], c[1][0], c[2][0], c[3][0]), Math.max(c[0][1], c[1][1], c[2][1], c[3][1])];
  }
  fillText(t, x, y, mw) {
    if (!this.ok || !fin(x, y)) return;
    const s = String(t);
    this._fb(this._textBox(s, x, y, mw, 3), (c) => (mw != null ? c.fillText(s, x, y, mw) : c.fillText(s, x, y)));
  }
  strokeText(t, x, y, mw) {
    if (!this.ok || !fin(x, y)) return;
    const s = String(t);
    this._fb(this._textBox(s, x, y, mw, 3 + this.st.lineWidth), (c) => (mw != null ? c.strokeText(s, x, y, mw) : c.strokeText(s, x, y)));
  }

  isPointInPath(a, b, c) {
    const sc = this._scratch(); sc.save();
    let r;
    if (a && typeof a === "object") { sc.setTransform(...this.st.m); r = sc.isPointInPath(a, b, c, arguments[3]); }
    else { this._replay(sc, this.path); sc.setTransform(1, 0, 0, 1, 0, 0); r = sc.isPointInPath(a, b, c); }
    sc.restore(); return r;
  }
  isPointInStroke(a, b, c) {
    const sc = this._scratch(); sc.save(); sc.lineWidth = this.st.lineWidth;
    let r;
    if (a && typeof a === "object") { sc.setTransform(...this.st.m); r = sc.isPointInStroke(a, b, c); }
    else { this._replay(sc, this.path); sc.setTransform(...this.st.m); r = sc.isPointInStroke(a, b); }
    sc.restore(); return r;
  }

  getImageData(x, y, w, h) {
    this.flushAll();
    const gl = this.gl, out = new Uint8ClampedArray(w * h * 4), buf = new Uint8Array(w * h * 4);
    gl.readPixels(x, this.vh - y - h, w, h, gl.RGBA, gl.UNSIGNED_BYTE, buf);
    for (let row = 0; row < h; row++) {
      const src = (h - 1 - row) * w * 4, dst = row * w * 4;
      for (let i = 0; i < w * 4; i += 4) {
        const al = buf[src + i + 3];
        if (al) for (let k = 0; k < 3; k++) out[dst + i + k] = Math.round((buf[src + i + k] * 255) / al);
        out[dst + i + 3] = al;
      }
    }
    return new ImageData(out, w, h);
  }
  putImageData(img, dx, dy, sx = 0, sy = 0, sw = img.width, sh = img.height) {
    if (!this.ok) return;
    // raw pixels, ignoring transform, alpha and composite (as the canvas does): a temporary canvas, copied in place
    const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
    c.getContext("2d").putImageData(img, 0, 0);
    const keep = copyState(this.st);
    this.st.m = [1, 0, 0, 1, 0, 0]; this.st.alpha = 1; this.st.op = "copy"; this.st.smooth = false;
    this.drawImage(c, sx, sy, sw, sh, dx + sx, dy + sy, sw, sh);
    this.st = keep;
  }
  drawFocusIfNeeded() {}
}
