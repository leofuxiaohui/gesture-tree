// The tree's lights and the galaxy on the ground, drawn on the graphics card (the owner, 2026-12-21, of a galaxy tree:
// "has 87k+ atoms at 60 FPS to make it feels really smooth and real for a glaxy. how many atoms we have?"). The canvas
// drew 12,000 points one by one at about 40 frames a second; WebGL draws 103,000 on a laptop and 36,000 on a phone, and
// starlight-scene.js adds 3,000 far stars. Each point's place is worked out here as the scene's own loop works it
// out (that loop still draws the tree where WebGL is missing): the build, the turn and the tilt, the scatter, the band
// of light from the star and Celebrate's shapes. Each gift's shape is first drawn into a depth mask, at the gift's
// depth, so a light behind a gift is hidden and one in front glows over it; then all of it is laid over the scene's
// canvas at once (a layer per gift cost a third of the frame).

// The Village's fir (starlight-fir.js) goes first, solid and with its depth, and the lights glow over it.
import {FIR, SOLID, MATTE, ROPE, GLOW} from "./starlight-fir.js";

const FALLOFF = `
  // The canvas sprite's soft edge (starlight-scene.js, sprite()): full at the middle, gone at the rim.
  float falloff(float d) {
    if (d >= 1.) return 0.;
    if (d < .19) return mix(1., .933, d/.19);
    if (d < .32) return mix(.933, .467, (d - .19)/.13);
    if (d < .55) return mix(.467, .137, (d - .32)/.23);
    return mix(.137, 0., (d - .55)/.45);
  }`;

const VIEW = `
  uniform vec2 u_tilt;       // sin and cos of the tilt
  uniform vec2 u_center;     // the tree's middle, in CSS pixels
  uniform vec2 u_screen;     // the page's width and height
  uniform float u_size;      // the tree's height in pixels
  uniform float u_ratio;     // device pixels to a CSS pixel
  uniform float u_maxsize;
  float vx, vy, vz;
  // Tip a point by the tilt and project it, as view() does in the scene; returns its perspective.
  float view(float x, float y, float z) {
    vz = z*u_tilt.y - y*u_tilt.x;
    float d = 1./(1. - vz*.37);
    vx = x*d;
    vy = (y*u_tilt.y + z*u_tilt.x + vz*.025)*d;
    return d;
  }
  // A point's place on the page and its depth, nearer smaller, as the gifts' mask has it.
  vec4 at(float px, float py, float z) { return vec4(px/u_screen.x*2. - 1., 1. - py/u_screen.y*2., clamp(-z*.4, -.999, .999), 1.); }`;

const TREE = `
  const float TAU = 6.2831853;
  attribute vec3 a_pos;      // its place on the tree
  attribute vec4 a_more;     // lean, tint, phase, size
  attribute vec3 a_scat;     // where it flies when the stars scatter
  attribute vec4 a_ground;   // its place in the galaxy it rises from (u, v), its swirl (w), and 1 for a sparkle
  attribute vec4 a_form;     // Celebrate: where it was and where it goes in the shape's box, 0 to 1
  uniform vec3 u_turn;       // the tree's angle, its sin and cos
  uniform float u_mix, u_swirl, u_time, u_age, u_building, u_minwh;
  uniform vec3 u_lit;        // the band of light: how far down (w), its front, and 1 with less motion
  uniform vec3 u_fly;        // the scattered drum: its width, height and middle
  uniform vec4 u_form;       // how far into the shape, the flight's ease, 1 if it flies from another shape, 1 if any
  uniform vec4 u_box;        // the box a shape is drawn into
  uniform float u_fir;       // 1 on the Village's fir: a few of the lights twinkle in it, all of them when they fly
  uniform vec3 u_k;          // the size and the strength of each point, for how many there are, and the smallest
  uniform vec3 u_colors[5];
  varying vec3 v_color;
  varying float v_alpha, v_boost, v_spark, v_R, v_px, v_halo, v_sharp;
  uniform vec3 u_floats[4];  // the big soft lights' colors while scattered
  ${VIEW}
  float smoothk(float k) { k = clamp(k, 0., 1.); return k*k*(3. - 2.*k); }
  float lit(float h) {
    if (u_lit.x > 1.2) return 0.;
    if (u_lit.z > .5) return max(0., 1. - u_lit.x)*.9;
    float k = (h - u_lit.y)/.08;
    return exp(-k*k);
  }
  void main() {
    float tree = 1. - u_mix, s = u_turn.y, c = u_turn.z;
    float X = a_pos.x*c + a_pos.z*s, Y = a_pos.y - .507, Z = a_pos.z*c - a_pos.x*s, bend = a_more.x, come = 1.;
    if (u_building > .5 && tree > 0.) {
      // On the ground in the galaxy's arms until its turn, then up round the tree to its place.
      float d = length(a_ground.xy), start = .7 + (1. - a_pos.y)*2. + a_more.z/TAU*.35, turn = .5 + .3/(d + .2);
      come = smoothk((u_age - start)/1.2);
      if (come < 1.) {
        float from = atan(a_ground.y, a_ground.x) + min(u_age, start)*turn, to = atan(a_pos.x, a_pos.z);
        float a = from + (mod(to - from, TAU) + TAU)*come + u_turn.x;
        float r = d*1.05*(1. - come) + length(a_pos.xz)*come;
        X = sin(a)*r; Z = cos(a)*r; Y = .502 + (a_pos.y - 1.009)*come; bend *= come;
      }
    }
    float perspective = view(X, Y, Z);
    float deep = 1., fx = 0., fy = 0., fz = 0.;
    if (u_mix > 0.) {
      // Each circles at its own speed, the inner ones faster, and rises, sinks and breathes (the scene's drift()).
      float f = fract(a_more.z*3.7), turn = u_time*(.05 + .1*f)*(1.35 - .7*min(1., length(a_scat.xz)));
      float ds = sin(turn), dc = cos(turn), swell = 1. + .06*sin(u_time*.4 + a_more.z*2.);
      vec3 q = vec3((a_scat.x*dc + a_scat.z*ds)*swell, a_scat.y + .05*sin(u_time*(.25 + .35*f) + a_more.z), (a_scat.z*dc - a_scat.x*ds)*swell);
      float ax = q.x*c + q.z*s, az = q.z*c - q.x*s;
      fz = az*u_tilt.y - q.y*u_tilt.x;
      deep = 1./(1. - fz*.42);
      fx = u_center.x + ax*deep*u_fly.x;
      fy = u_fly.z + (q.y*u_tilt.y + az*u_tilt.x)*deep*u_fly.y;
    }
    float z = tree*vz + u_mix*.4*fz;
    float near = clamp(.58 + vz*2.25, .1, 1.)*come + .85*(1. - come);   // on the ground, all of the galaxy shows
    float px = tree*(u_center.x + u_size*(vx + bend)) + u_mix*fx + u_size*u_swirl*a_ground.z*.46;
    float py = tree*(u_center.y + u_size*vy) + u_mix*fy + u_size*.35*u_swirl*(a_ground.x - .5*a_ground.y);
    float flicker = .78 + .22*sin(u_time*2.5 + a_more.z);
    float boost = lit(a_pos.y)*tree;
    float alpha = (tree*near*(.55 + .45*come) + u_mix*(.62 + .38*min(1., deep)))*flicker;
    float r = max(1.1, a_more.w*u_size*(tree*perspective*(.7 + .3*come) + u_mix*1.75*deep));
    if (u_form.x > 0. && u_form.w > .5) {   // flying into Celebrate's shape, with a little shimmer
      vec2 t = u_form.z > .5 && u_form.y < 1. ? mix(a_form.xy, a_form.zw, u_form.y) : a_form.zw;
      vec2 to = u_box.xy + t*u_box.zw + vec2(sin(u_time*3. + a_more.z), cos(u_time*2.6 + a_more.z))*1.2;
      px += (to.x - px)*u_form.x;
      py += (to.y - py)*u_form.x;
      r += (max(1.3, min(a_more.w*u_size*.85, u_minwh*.0055)) - r)*u_form.x;
      alpha += (min(1., 1.15*flicker) - alpha)*u_form.x;
    }
    // Which lights the fir keeps: one in thirty, bigger and steady; the rest come out as the stars scatter.
    float all = clamp(max(max(u_mix*1.6, u_form.x), 1. - come), 0., 1.), few = step(fract(a_more.z*7.7731), .033);
    float r0 = r;
    r = max(u_k.z, r*u_k.x)*(u_fir > .5 ? mix(1. + .5*few, 1., all) : 1.);
    if (u_fir > .5) z += .05*few*(1. - all);
    // Clear, not dusty (the owner, 2026-12-22: "a bit blurry"): one light in seven is a bright, sharp star, the rest finer.
    float bright = step(fract(a_more.z*5.171), .15)*(1. - u_form.x);
    r = max(u_k.z, min(r*mix(.72, 1.15, bright), u_size*mix(.0024, .0046, bright)*mix(1., deep, u_mix)));
    r = u_form.x > 0. ? mix(r, max(u_k.z, r0*u_k.x), u_form.x) : r;
    // Scattered, one in 28 is a big soft light, now and then close by.
    float big = step(fract(a_more.z*13.37), .036)*u_mix*(1. - u_form.x), own = fract(a_more.z*91.7);
    r = mix(r, u_minwh*(.0045 + .016*own*own*own)*deep, big);
    float R = r*max(1. + 1.6*big, a_ground.w > .5 ? 2.16 : boost > .1 ? 1.25 : 1.);
    gl_PointSize = min(u_maxsize, 2.*R*u_ratio);
    gl_Position = at(px, py, z);
    v_sharp = (1. - big)*(1. - u_form.x);   // soft in a number or a greeting, as they were
    v_R = gl_PointSize/(2.*u_ratio)/r;
    v_px = r*u_ratio;
    int tint = int(a_more.y + .5);
    v_color = u_colors[0];
    for (int i = 1; i < 5; i++) if (i == tint) v_color = u_colors[i];
    v_alpha = clamp(alpha*mix(u_k.y, max(u_k.y, .7), u_form.x)*mix(mix(.72, 2.7, bright), 1., u_form.x), 0., 1.);   // brighter in a number or a greeting, to read
    if (u_fir > .5) {
      float hue = fract(a_more.z*3.317);
      v_color = mix(hue < .62 ? vec3(1., .80, .45) : hue < .8 ? vec3(1., .32, .30) : hue < .92 ? vec3(.62, .82, 1.) : vec3(1.), v_color, all);
      v_alpha = mix(few*clamp(near*flicker*1.15, 0., 1.), v_alpha, all);
    }
    v_boost = u_fir > .5 && all < .5 && few < .5 ? 0. : boost > .1 ? clamp(boost*.5, 0., 1.)*u_k.y : 0.;
    if (big > 0.) {
      float hue = fract(a_more.z*29.31);
      v_color = mix(v_color, hue < .5 ? u_floats[0] : hue < .72 ? u_floats[1] : hue < .88 ? u_floats[2] : u_floats[3], big);
      v_alpha = mix(v_alpha, (.5 + .35*own)*flicker, big);
    }
    v_halo = big*.3*flicker;
    v_spark = a_ground.w > .5 ? clamp(alpha*pow(flicker, 4.), 0., 1.)*(u_fir > .5 ? max(all, few) : 1.) : 0.;
  }`;

const GROUND = `
  attribute vec4 a_dust;     // its distance from the middle, its angle, its height and its twinkle
  attribute vec3 a_tint;     // its color, its size, and 1 for a star that glows, 2 for one that sparkles
  uniform vec3 u_turn;       // the tree's angle, the time, and how strong the galaxy shows
  uniform vec3 u_k;
  uniform vec3 u_colors[5];
  varying vec3 v_color;
  varying float v_alpha, v_boost, v_spark, v_R, v_px, v_halo, v_sharp;
  ${VIEW}
  void main() {
    v_sharp = 0.;
    // The galaxy on the ground, turning with the tree and on its own, the inner stars faster.
    float a = a_dust.y + u_turn.x + u_turn.y*.04*(.4/(a_dust.x + .25));
    float d = view(sin(a)*a_dust.x, .502 + a_dust.z, cos(a)*a_dust.x);
    float star = step(.5, a_tint.z), beat = .5 + .5*sin(u_turn.y*(1. + .4*sin(a_dust.w*7.)) + a_dust.w);
    float r = max(u_k.z, max(1.2, a_tint.y*u_size*min(d, 2.))*mix(u_k.x, max(.62, u_k.x), star));
    float R = r*(1. + star*1.6);   // room for a star's glow, and its rays
    gl_PointSize = min(u_maxsize, 2.*R*u_ratio);
    gl_Position = at(u_center.x + vx*u_size, u_center.y + vy*u_size, vz);
    v_R = gl_PointSize/(2.*u_ratio)/r;
    v_px = r*u_ratio;
    int tint = int(a_tint.x + .5);
    v_color = u_colors[0];
    for (int i = 1; i < 5; i++) if (i == tint) v_color = u_colors[i];
    // Thinner toward the rim, so the disc has no edge.
    float edge = 1. - .6*smoothstep(.9, 1.75, a_dust.x);
    v_alpha = clamp(u_turn.z*edge*mix(.45 + .55*beat, .45 + .4*beat, star), 0., 1.)*mix(u_k.y, 1., star);
    v_boost = 0.;
    v_halo = star*.16*v_alpha;
    v_spark = a_tint.z > 1.5 ? v_alpha*beat*beat*beat : 0.;
  }`;

const PAINT = `
  precision mediump float;
  uniform vec3 u_accent;
  varying vec3 v_color;
  varying float v_alpha, v_boost, v_spark, v_R, v_px, v_halo, v_sharp;
  ${FALLOFF}
  void main() {
    vec2 q = (gl_PointCoord*2. - 1.)*v_R;   // in the light's own radius
    float d = length(q), a = v_alpha*mix(falloff(d), 1. - smoothstep(.2, .95, d), v_sharp);   // a sharp light has an edge
    vec3 color = v_color*a;
    float sum = a;
    if (v_boost > 0.) {   // the band of light from the star: the lights turn gold
      float b = v_boost*falloff(d/1.25);
      color += u_accent*b;
      sum += b;
    }
    if (v_halo > 0.) {   // a star's soft glow, and a paler heart
      float h = max(0., 1. - d/2.6);
      color += v_color*v_halo*h*h + vec3(1., .97, .9)*v_alpha*.35*falloff(d*2.);
      sum += v_halo*h*h;
    }
    if (v_spark > 0.) {   // a four-point sparkle, as the scene's sparkle() draws it
      vec2 k = abs(q)/1.54;
      float edge = k.x >= k.y ? .136*(1. - k.x) - k.y : .09375*(1.4 - k.y) - k.x;
      float s = v_spark*clamp(edge*v_px*1.54 + .5, 0., 1.);
      color += vec3(1., .976, .812)*s;
      sum += s;
    }
    gl_FragColor = vec4(color, min(1., sum));
  }`;

// A gift's shape, at its depth: its tile of the boxes' picture where it is opaque, or a polaroid's whole card; a
// bauble's or an ornament's, a round.
const MASK = `
  attribute vec2 a_corner;
  uniform vec4 u_rect, u_uv;   // the gift's place on the page in CSS pixels, and its tile in the boxes' picture
  uniform vec3 u_spin;         // how far it's turned, and round where
  uniform vec2 u_screen;
  uniform float u_z;
  varying vec2 v_uv;
  void main() {
    vec2 p = u_rect.xy + a_corner*u_rect.zw - u_spin.yz;
    p = u_spin.yz + vec2(p.x*cos(u_spin.x) - p.y*sin(u_spin.x), p.x*sin(u_spin.x) + p.y*cos(u_spin.x));
    v_uv = mix(u_uv.xy, u_uv.zw, a_corner);
    gl_Position = vec4(p.x/u_screen.x*2. - 1., 1. - p.y/u_screen.y*2., clamp(-u_z*.4, -.999, .999), 1.);
  }`;
const HOLE = `
  precision mediump float;
  uniform sampler2D u_atlas;
  uniform float u_card;
  varying vec2 v_uv;
  void main() {
    if (u_card < .5 && texture2D(u_atlas, v_uv).a < .45) discard;
    if (u_card > 1.5 && length(v_uv*2. - 1.) > 1.) discard;
    gl_FragColor = vec4(0.);
  }`;

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);

// Make the drawing, or null where WebGL is missing or a shader won't build; the scene then draws on its canvas.
// trees and grounds are how many points of each to send: a laptop's or a phone's.
// smooth: soft edges for the fir's needles; the lights are soft already, so the Galaxy goes without.
export function gpuLights({trees, grounds}, smooth = false) {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", {alpha: true, premultipliedAlpha: true, antialias: smooth, depth: true, stencil: false});
  if (!gl) return null;
  const program = (vertex, fragment) => {
    const p = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, text);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(p)); return null; }
    const where = {};
    for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) {
      const name = gl.getActiveUniform(p, i).name.replace("[0]", "");
      where[name] = gl.getUniformLocation(p, name);
    }
    return {p, where, attr: name => gl.getAttribLocation(p, name)};
  };
  const high = "precision highp float;";
  const tree = program(high + TREE, PAINT), ground = program(high + GROUND, PAINT), mask = program(high + MASK, HOLE);
  if (!tree || !ground || !mask) return null;
  // The fir's own programs, built only where it stands.
  const more = gl.getExtension("ANGLE_instanced_arrays");
  const needle = smooth && more && program(high + FIR(VIEW), MATTE), solid = needle && program(high + SOLID(VIEW), MATTE);
  const wire = solid && program(high + ROPE(VIEW), GLOW);
  const maker = gl.getExtension("WEBGL_debug_renderer_info");
  let fir = null;
  let lost = false;
  canvas.addEventListener("webglcontextlost", event => { event.preventDefault(); lost = true; });
  const maxsize = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1];
  const treeBuffer = gl.createBuffer(), formBuffer = gl.createBuffer(), groundBuffer = gl.createBuffer();
  const cornerBuffer = gl.createBuffer(), atlas = gl.createTexture(), trims = gl.createTexture();
  gl.bindBuffer(gl.ARRAY_BUFFER, cornerBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  for (const picture of [atlas, trims]) {
    gl.bindTexture(gl.TEXTURE_2D, picture);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
                          [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  }
  let treeCount = 0, groundCount = 0, colors = new Float32Array(15), dusts = new Float32Array(15), accent = [1, 1, 1], floats = new Float32Array(12);
  let width = 1, height = 1, ratio = 1;
  // Fewer points if this device can't keep up (the scene measures its frames); never fewer than the canvas drew.
  const shown = {trees, grounds};
  let enabled = [];

  function bind(prog, buffer, layout) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    const stride = layout.reduce((n, [, size]) => n + size, 0) * 4;
    let offset = 0;
    for (const [name, size] of layout) {
      const at = prog.attr(name);
      if (at >= 0) {
        gl.enableVertexAttribArray(at);
        gl.vertexAttribPointer(at, size, gl.FLOAT, false, stride, offset);
        enabled.push(at);
      }
      offset += size * 4;
    }
  }
  function unbind() {
    for (const at of enabled) gl.disableVertexAttribArray(at);
    enabled = [];
  }
  function common(prog, u) {
    const w = prog.where;
    gl.useProgram(prog.p);
    gl.uniform2f(w.u_tilt, u.ts, u.tc);
    gl.uniform2f(w.u_center, u.cx, u.cy);
    gl.uniform2f(w.u_screen, width, height);
    gl.uniform1f(w.u_size, u.size);
    gl.uniform1f(w.u_ratio, ratio);
    gl.uniform1f(w.u_maxsize, maxsize);
    gl.uniform3fv(w.u_accent, accent);
  }
  function start(gifts, sheet) {   // a clear page, and each gift's shape in it at the gift's depth
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clearDepth(1);
    gl.depthMask(true);   // or the clear leaves the gifts' last shapes in: each gift cut a dark trail as it turned
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LESS);
    if (!gifts.length) return;
    gl.disable(gl.BLEND);
    gl.colorMask(false, false, false, false);
    gl.useProgram(mask.p);
    const w = mask.where;
    gl.uniform2f(w.u_screen, width, height);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, atlas);
    if (sheet) gl.texImage2D(gl.TEXTURE_2D, 0, gl.ALPHA, gl.ALPHA, gl.UNSIGNED_BYTE, sheet);
    gl.uniform1i(w.u_atlas, 0);
    bind(mask, cornerBuffer, [["a_corner", 2]]);
    for (const g of gifts) {
      gl.bindTexture(gl.TEXTURE_2D, g.trim ? trims : atlas);
      gl.uniform4f(w.u_rect, g.x, g.y, g.w, g.h);
      gl.uniform4fv(w.u_uv, g.uv || [0, 0, 1, 1]);
      gl.uniform3fv(w.u_spin, g.spin || [0, 0, 0]);
      gl.uniform1f(w.u_card, g.round ? 2 : g.trim || (g.uv && sheet) ? 0 : 1);
      gl.uniform1f(w.u_z, g.z);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    unbind();
    gl.colorMask(true, true, true, true);
  }
  function grown(prog, u) {
    common(prog, u);
    const w = prog.where;
    gl.uniform3f(w.u_turn, u.angle, Math.sin(u.angle), Math.cos(u.angle));
    gl.uniform4f(w.u_grown, u.mix, u.age, u.building ? 1 : 0, u.elapsed);
    gl.uniform3f(w.u_lit, u.w, u.front, u.calm ? 1 : 0);
  }

  return {
    canvas,
    get ok() { return !lost; },
    fir: Boolean(wire),
    soft: /swiftshader|llvmpipe|softpipe|basic render/i.test(maker ? gl.getParameter(maker.UNMASKED_RENDERER_WEBGL) : ""),   // drawn without a graphics card
    count: () => ({trees: Math.min(shown.trees, treeCount), grounds: Math.min(shown.grounds, groundCount), needles: fir ? fir.shown : 0}),
    free() { gl.getExtension("WEBGL_lose_context")?.loseContext(); },
    // The fir, as starlight-fir.js grows it.
    plant({needles, solids, rope}) {
      fir ||= {needles: gl.createBuffer(), solids: gl.createBuffer(), rope: gl.createBuffer(), corners: gl.createBuffer()};
      const fill = (buffer, data) => { gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); };
      fill(fir.needles, needles); fill(fir.solids, solids); fill(fir.rope, rope);
      fill(fir.corners, new Float32Array([-1, 0, 1, 0, 0, 1]));
      Object.assign(fir, {count: needles.length/10, shown: needles.length/10, corner: solids.length/12, bulbs: rope.length/6});
    },
    // The decorations' picture (starlight-trims.js): their shapes hide the lights and the needles behind them.
    trims(sheet) {
      gl.bindTexture(gl.TEXTURE_2D, trims);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.ALPHA, gl.ALPHA, gl.UNSIGNED_BYTE, sheet);
    },
    // The fir and its presents, solid: the scene lays them over its canvas, then the lights (draw, with kept) over both.
    // The masks are holes in it, where a photo or a bauble on the canvas is nearer.
    stand(u, masks) {
      if (lost || !fir) return false;
      start(masks, null);
      if (u.mix >= 1) return true;
      gl.disable(gl.BLEND);
      grown(solid, u);
      bind(solid, fir.solids, [["a_middle", 3], ["a_out", 3], ["a_normal", 3], ["a_color", 3]]);
      gl.drawArrays(gl.TRIANGLES, 0, fir.corner);
      unbind();
      grown(needle, u);
      bind(needle, fir.needles, [["a_foot", 3], ["a_way", 3], ["a_look", 4]]);
      const each = ["a_foot", "a_way", "a_look"].map(needle.attr);
      for (const at of each) more.vertexAttribDivisorANGLE(at, 1);
      bind(needle, fir.corners, [["a_corner", 2]]);
      more.drawArraysInstancedANGLE(gl.TRIANGLES, 0, 3, fir.shown);
      for (const at of each) more.vertexAttribDivisorANGLE(at, 0);
      unbind();
      return true;
    },
    fewer(times = 1) {   // a slow device: a third fewer, down to what the canvas drew; a very slow one, more at once
      shown.trees = Math.max(8000, Math.round(shown.trees*.67**times));
      shown.grounds = Math.max(3000, Math.round(shown.grounds*.67**times));
      if (fir) fir.shown = Math.max(Math.min(24000, fir.count), Math.round(fir.shown*.7**times));
    },
    least: () => Boolean(fir) && fir.shown <= 24000,
    size(w, h, r) {
      width = w; height = h; ratio = r;
      canvas.width = Math.ceil(w*r);
      canvas.height = Math.ceil(h*r);
    },
    colors(list) {
      colors = new Float32Array(list.slice(0, 5).flatMap(rgb));
      accent = rgb(list[4]);
    },
    floats(list) { floats = new Float32Array(list.flatMap(rgb)); },
    dusts(list) { dusts = new Float32Array(list.slice(0, 5).flatMap(rgb)); },
    // The tree's points, in the scene's own order: the first 8,000 are the canvas's, so a prefix is an even spread.
    shape(points) {
      treeCount = Math.min(trees, points.length);
      const data = new Float32Array(treeCount*14);
      for (let i = 0; i < treeCount; i++) {
        const p = points[i], o = i*14;
        data.set([p.x, p.y, p.z, p.lean, p.tint, p.phase, p.size, p.sx, p.sy, p.sz, p.u, p.v, p.w,
                  i % 83 === 0 && i < 12000 ? 1 : 0], o);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, treeBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      this.form(null, null);
    },
    // Celebrate's shapes: each point's spot in the shape it leaves (or the new one) and in the one it goes to.
    form(from, to) {
      const data = new Float32Array(Math.max(1, treeCount)*4);
      if (to) for (let i = 0; i < treeCount; i++) {
        const j = i % (to.length/2), k = from ? i % (from.length/2) : j, a = from || to;
        data.set([a[2*k], a[2*k + 1], to[2*j], to[2*j + 1]], i*4);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, formBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    },
    ground(points) {
      groundCount = Math.min(grounds, points.length);
      const data = new Float32Array(groundCount*7);
      for (let i = 0; i < groundCount; i++) {
        const q = points[i];
        data.set([q.d, q.a, q.y, q.tw, q.tint, q.s, q.star], i*7);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, groundBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    },
    // Draw the frame: the gifts' mask, the galaxy on the ground (when fade > 0) and the tree. gifts are
    // {x, y, w, h, z} in CSS pixels, with uv, their tile in the boxes' picture (sheet), none for a polaroid, or round.
    // kept: the fir stands there already (stand), so its depth and the gifts' stay.
    draw(u, fade, gifts, sheet, kept) {
      if (lost) return false;
      if (kept) gl.clear(gl.COLOR_BUFFER_BIT); else start(gifts, sheet);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);   // light adds to light, as the canvas's "lighter"
      const g = Math.min(shown.grounds, groundCount);
      if (fade > 0 && g) {
        common(ground, u);
        const w = ground.where;
        gl.uniform3f(w.u_turn, u.angle, u.elapsed, fade);
        // Finer the more there are, and as bright: a full disc, not one light spread thinner.
        gl.uniform3f(w.u_k, Math.min(1, Math.max(.45, Math.sqrt(9000/g))), 1.15, .7);
        gl.uniform3fv(w.u_colors, dusts);
        bind(ground, groundBuffer, [["a_dust", 4], ["a_tint", 3]]);
        gl.drawArrays(gl.POINTS, 0, g);
        unbind();
      }
      const n = Math.min(shown.trees, treeCount);
      if (n) {
        common(tree, u);
        const w = tree.where;
        gl.uniform3f(w.u_turn, u.angle, Math.sin(u.angle), Math.cos(u.angle));
        gl.uniform1f(w.u_mix, u.mix);
        gl.uniform1f(w.u_swirl, u.swirl);
        gl.uniform1f(w.u_time, u.elapsed);
        gl.uniform1f(w.u_age, u.age);
        gl.uniform1f(w.u_building, u.building ? 1 : 0);
        gl.uniform1f(w.u_minwh, Math.min(width, height));
        gl.uniform3f(w.u_lit, u.w, u.front, u.calm ? 1 : 0);
        gl.uniform3f(w.u_fly, u.sw, u.sh, u.scy);
        gl.uniform4f(w.u_form, u.formMix, u.ease, u.hasFrom ? 1 : 0, u.hasTo ? 1 : 0);
        gl.uniform4f(w.u_box, ...u.box);
        gl.uniform1f(w.u_fir, kept ? 1 : 0);
        // Many smaller, fainter points in place of the canvas's 8,000: about as bright in all, but fine as dust.
        const k = Math.min(1, Math.max(.5, Math.sqrt(8000/n)*1.3));
        gl.uniform3f(w.u_k, k, Math.min(1, 4800/(n*k*k)), .75);
        gl.uniform3fv(w.u_colors, colors);
        gl.uniform3fv(w.u_floats, floats);
        bind(tree, treeBuffer, [["a_pos", 3], ["a_more", 4], ["a_scat", 3], ["a_ground", 4]]);
        bind(tree, formBuffer, [["a_form", 4]]);
        gl.drawArrays(gl.POINTS, 0, n);
        unbind();
      }
      if (kept && u.mix < 1) {
        grown(wire, u);
        bind(wire, fir.rope, [["a_place", 4], ["a_bulb", 2]]);
        gl.drawArrays(gl.POINTS, 0, fir.bulbs);
        unbind();
      }
      gl.disable(gl.DEPTH_TEST);
      return true;
    },
  };
}
