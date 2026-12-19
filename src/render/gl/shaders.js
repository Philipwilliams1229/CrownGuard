// The WebGL renderer's shaders (render/gl/glctx.js). Everything is premultiplied alpha, as a 2D canvas keeps it.
// Device pixels: x right, y down, the canvas's own pixel grid (the vertex shader turns them into clip space).

// ---- the batch: textured quads (drawImage) and solid rectangles (fillRect), up to 8 textures a draw ----
export const VS_BATCH = `#version 300 es
in vec2 a_pos; in vec2 a_uv; in vec4 a_col; in float a_tex; in vec4 a_rect;
uniform vec2 u_size;
out vec2 v_uv; out vec4 v_col; out float v_tex; out vec4 v_rect; out vec2 v_pos;
void main() {
  v_uv = a_uv; v_col = a_col; v_tex = a_tex; v_rect = a_rect; v_pos = a_pos;
  gl_Position = vec4(a_pos.x / u_size.x * 2.0 - 1.0, 1.0 - a_pos.y / u_size.y * 2.0, 0.0, 1.0);
}`;

const pick = (n) => {
  let s = "";
  for (let i = 0; i < n; i++) s += `${i ? "else " : ""}if (i == ${i}) return texture(u_t${i}, uv);\n`;
  return s + "return vec4(0.0);";
};
export const TEX_SLOTS = 8;
export const FS_BATCH = `#version 300 es
precision highp float;
${Array.from({ length: TEX_SLOTS }, (_, i) => `uniform sampler2D u_t${i};`).join(" ")}
in vec2 v_uv; in vec4 v_col; in float v_tex; in vec4 v_rect; in vec2 v_pos;
out vec4 o;
vec4 tex(int i, vec2 uv) {
${pick(TEX_SLOTS)}
}
void main() {
  if (v_tex < -0.5) {
    // a solid rectangle: the share of this pixel's square inside the rectangle (the canvas's antialiasing)
    float cx = clamp(min(v_pos.x + 0.5, v_rect.z) - max(v_pos.x - 0.5, v_rect.x), 0.0, 1.0);
    float cy = clamp(min(v_pos.y + 0.5, v_rect.w) - max(v_pos.y - 0.5, v_rect.y), 0.0, 1.0);
    o = v_col * (cx * cy);
  } else {
    // an image: sampled inside its own source rectangle only (no bleed from the texels beside it)
    vec2 uv = clamp(v_uv, v_rect.xy, v_rect.zw);
    o = tex(int(v_tex + 0.5), uv) * v_col.a;
  }
}`;

// ---- gradients and discs: a radial / linear gradient or a flat colour, over a quad or inside an ellipse ----
// a_loc: the point in the gradient's own space (the user space at fill time); a_shp: the point in the disc's
// space (the unit circle) when u_disc is on.
export const VS_GRAD = `#version 300 es
in vec2 a_pos; in vec2 a_loc; in vec2 a_shp; in vec4 a_rect;
uniform vec2 u_size;
out vec2 v_loc; out vec2 v_shp; out vec4 v_rect; out vec2 v_pos;
void main() {
  v_loc = a_loc; v_shp = a_shp; v_rect = a_rect; v_pos = a_pos;
  gl_Position = vec4(a_pos.x / u_size.x * 2.0 - 1.0, 1.0 - a_pos.y / u_size.y * 2.0, 0.0, 1.0);
}`;
export const MAX_STOPS = 16;
export const FS_GRAD = `#version 300 es
precision highp float;
uniform int u_kind;          // 0 flat colour, 1 linear, 2 radial (two circles, the canvas's own rule)
uniform vec4 u_g0;           // linear: x0 y0 x1 y1   radial: x0 y0 r0 -
uniform vec4 u_g1;           // radial: x1 y1 r1 -
uniform int u_n;
uniform float u_off[${MAX_STOPS}];
uniform vec4 u_col[${MAX_STOPS}];   // straight (not premultiplied) 0..1, as the canvas blends its stops
uniform float u_alpha;
uniform int u_disc;          // 1: only inside the unit circle of a_shp, edge antialiased
uniform int u_box;           // 1: antialias against v_rect (a device-space rectangle)
in vec2 v_loc; in vec2 v_shp; in vec4 v_rect; in vec2 v_pos;
out vec4 o;
vec4 stopAt(float t) {
  if (t <= u_off[0]) return u_col[0];
  for (int i = 1; i < ${MAX_STOPS}; i++) {
    if (i >= u_n) break;
    if (t < u_off[i]) {
      float span = u_off[i] - u_off[i - 1];
      float k = span > 0.0 ? (t - u_off[i - 1]) / span : 1.0;
      return mix(u_col[i - 1], u_col[i], k);
    }
  }
  return u_col[u_n - 1];
}
void main() {
  float cov = 1.0;
  if (u_disc == 1) {
    float r = length(v_shp);
    float fw = max(fwidth(r), 1e-5);
    cov = clamp((1.0 - r) / fw + 0.5, 0.0, 1.0);
    if (cov <= 0.0) discard;
  }
  if (u_box == 1) {
    float cx = clamp(min(v_pos.x + 0.5, v_rect.z) - max(v_pos.x - 0.5, v_rect.x), 0.0, 1.0);
    float cy = clamp(min(v_pos.y + 0.5, v_rect.w) - max(v_pos.y - 0.5, v_rect.y), 0.0, 1.0);
    cov *= cx * cy;
  }
  vec4 c;
  if (u_kind == 0) c = u_col[0];
  else if (u_kind == 1) {
    vec2 d = u_g0.zw - u_g0.xy;
    float dd = dot(d, d);
    if (dd <= 0.0) discard;
    c = stopAt(dot(v_loc - u_g0.xy, d) / dd);
  } else {
    vec2 c0 = u_g0.xy, cd = u_g1.xy - u_g0.xy, pd = v_loc - c0;
    float r0 = u_g0.z, dr = u_g1.z - u_g0.z;
    float a = dot(cd, cd) - dr * dr, b = dot(pd, cd) + r0 * dr, cc = dot(pd, pd) - r0 * r0;
    float w = -1e9;
    if (abs(a) < 1e-6) {
      if (abs(b) > 1e-9) { float x = cc / (2.0 * b); if (r0 + x * dr >= 0.0) w = x; }
    } else {
      float disc = b * b - a * cc;
      if (disc >= 0.0) {
        float sq = sqrt(disc), w1 = (b + sq) / a, w2 = (b - sq) / a;
        float hi = max(w1, w2), lo = min(w1, w2);
        if (r0 + hi * dr >= 0.0) w = hi; else if (r0 + lo * dr >= 0.0) w = lo;
      }
    }
    if (w < -1e8) discard;
    c = stopAt(w);
  }
  float a = c.a * u_alpha * cov;
  o = vec4(c.rgb * a, a);
}`;

// ---- a blend the GPU's fixed blending can't do (soft-light, overlay, ...): read the picture under it ----
// u_dst holds a copy of the framebuffer (same pixel grid, GL's bottom-up rows), the result is written whole.
export const FS_BLEND = `#version 300 es
precision highp float;
uniform sampler2D u_src; uniform sampler2D u_dst;
uniform int u_mode; uniform float u_alpha; uniform int u_useTex; uniform vec4 u_solid; uniform vec4 u_uvr;
in vec2 v_uv; in vec4 v_col; in float v_tex; in vec4 v_rect; in vec2 v_pos;
out vec4 o;
float lum(vec3 c) { return dot(c, vec3(0.3, 0.59, 0.11)); }
vec3 clipC(vec3 c) { float l = lum(c), n = min(min(c.r, c.g), c.b), x = max(max(c.r, c.g), c.b);
  if (n < 0.0) c = l + (c - l) * l / (l - n); if (x > 1.0) c = l + (c - l) * (1.0 - l) / (x - l); return c; }
vec3 setLum(vec3 c, float l) { return clipC(c + (l - lum(c))); }
float sat(vec3 c) { return max(max(c.r, c.g), c.b) - min(min(c.r, c.g), c.b); }
vec3 setSat(vec3 c, float s) {
  float mx = max(max(c.r, c.g), c.b), mn = min(min(c.r, c.g), c.b);
  return mx > mn ? (c - mn) * s / (mx - mn) : vec3(0.0);
}
float softD(float b) { return b <= 0.25 ? ((16.0 * b - 12.0) * b + 4.0) * b : sqrt(b); }
float sep(int m, float b, float s) {
  if (m == 1) return b * s;                                                     // multiply
  if (m == 2) return b + s - b * s;                                             // screen
  if (m == 3) return b <= 0.5 ? 2.0 * b * s : 1.0 - 2.0 * (1.0 - b) * (1.0 - s);   // overlay
  if (m == 4) return min(b, s);                                                 // darken
  if (m == 5) return max(b, s);                                                 // lighten
  if (m == 6) return b == 0.0 ? 0.0 : s >= 1.0 ? 1.0 : min(1.0, b / (1.0 - s)); // color-dodge
  if (m == 7) return b >= 1.0 ? 1.0 : s <= 0.0 ? 0.0 : 1.0 - min(1.0, (1.0 - b) / s);   // color-burn
  if (m == 8) return s <= 0.5 ? 2.0 * b * s : 1.0 - 2.0 * (1.0 - b) * (1.0 - s);   // hard-light
  if (m == 9) return s <= 0.5 ? b - (1.0 - 2.0 * s) * b * (1.0 - b) : b + (2.0 * s - 1.0) * (softD(b) - b);   // soft-light
  if (m == 10) return abs(b - s);                                               // difference
  if (m == 11) return b + s - 2.0 * b * s;                                      // exclusion
  return s;
}
void main() {
  vec4 s;
  if (u_useTex == 1) s = texture(u_src, clamp(v_uv, u_uvr.xy, u_uvr.zw)) * u_alpha;
  else {
    float cx = clamp(min(v_pos.x + 0.5, v_rect.z) - max(v_pos.x - 0.5, v_rect.x), 0.0, 1.0);
    float cy = clamp(min(v_pos.y + 0.5, v_rect.w) - max(v_pos.y - 0.5, v_rect.y), 0.0, 1.0);
    s = u_solid * (cx * cy);
  }
  vec4 d = texelFetch(u_dst, ivec2(gl_FragCoord.xy), 0);
  vec3 Cs = s.a > 0.0 ? s.rgb / s.a : vec3(0.0), Cb = d.a > 0.0 ? d.rgb / d.a : vec3(0.0);
  vec3 B;
  if (u_mode == 12) B = setLum(setSat(Cs, sat(Cb)), lum(Cb));        // hue
  else if (u_mode == 13) B = setLum(setSat(Cb, sat(Cs)), lum(Cb));   // saturation
  else if (u_mode == 14) B = setLum(Cs, lum(Cb));                    // color
  else if (u_mode == 15) B = setLum(Cb, lum(Cs));                    // luminosity
  else B = vec3(sep(u_mode, Cb.r, Cs.r), sep(u_mode, Cb.g, Cs.g), sep(u_mode, Cb.b, Cs.b));
  vec3 co = s.rgb * (1.0 - d.a) + d.rgb * (1.0 - s.a) + s.a * d.a * clamp(B, 0.0, 1.0);
  o = vec4(co, s.a + d.a * (1.0 - s.a));
}`;
