// The Village's tree: a real fir (the owner, 2026-12-21, of WrapPlay's: "for village, how can we make it more like a tree"),
// grown here from the tree's shape: a trunk, branches that slope down from it, twigs along each branch and needles along
// each twig, wound with a rope of fairy lights, with wrapped presents on the snow round its foot. starlight-gpu.js
// draws them on the graphics card before the lights, with their depth, so a branch hides what's behind it and a photo
// hung in front hides the branch. Without a graphics card the Village keeps its tree of lights.
const tau = Math.PI*2;
const smooth = k => k <= 0 ? 0 : k >= 1 ? 1 : k*k*(3 - 2*k);
export const ROPE_TURNS = 7;
// How many needles and branches a device draws.
export const NEEDLES = {laptop: 150000, phone: 56000}, BRANCHES = {laptop: 420, phone: 260};

// Heights are the tree's own: 0 the top, 1 the foot, and down is more. outline(angle, t) is how far out the branch tips
// reach there, and lean(t) how far the trunk bends.
export function grow({needles, branches, outline, lean}) {
  let seed = 4021;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const twigs = [];
  let long = 0;
  const twig = (x, y, z, dx, dy, dz, len) => { long += len*(1 + 2.2*Math.exp(-7*Math.max(0, y))); twigs.push([x, y, z, dx, dy, dz, len, long]); };
  for (let b = 0; b < branches; b++) {
    const t = .045 + .915*((b + .5)/branches)**.56, a = b*2.39996 + rand()*.4;
    const R = outline(a, t)*(.86 + .22*rand()), lift = .36*R, sx = Math.sin(a), cz = Math.cos(a);
    // from the trunk down to its tip, sagging a little on the way and turning up at the end
    const y = s => t - lift*(1 - s) + .11*R*Math.sin(Math.PI*Math.min(1, s*1.15));
    for (let k = 0; k < 4; k++) {
      const s = .12 + .22*k, e = s + .22;
      twig(sx*R*s, y(s), cz*R*s, sx, (y(e) - y(s))/(.22*R), cz, R*.23);
    }
    const n = 5 + Math.round(R*52);
    for (let j = 0; j < n; j++) {
      const s = .2 + .78*(j + rand()*.8)/n, side = j % 2 ? 1 : -1, w = a + side*(.7 + .45*rand());
      twig(sx*R*s, y(s), cz*R*s, Math.sin(w), .1 + .28*rand(), Math.cos(w), (R*.44*(1 - .6*s) + .013)*(.75 + .4*rand()));
    }
  }
  for (let i = 0; i < 26; i++) twig(0, -.02 + i*.0045, 0, Math.sin(i*2.4)*.75, .62, Math.cos(i*2.4)*.75, .013 + i*.0014);   // the leader, under the star
  // The needles, along the twigs, in an order that spreads any first part of them over the whole tree. Each is its foot,
  // its way and length, how much light reaches it, how near the rope it is, a number of its own, and the lean there.
  const data = new Float32Array(needles*10);
  for (let i = 0; i < needles; i++) {
    const want = ((i*.6180339887) % 1)*long;
    let lo = 0, hi = twigs.length - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (twigs[mid][7] < want) lo = mid + 1; else hi = mid; }
    const [x, y, z, dx, dy, dz, len] = twigs[lo], f = rand();
    const px = x + dx*len*f, py = y + dy*len*f, pz = z + dz*len*f;
    let nx = dx*1.15 + (rand() - .5)*1.35, ny = dy*1.15 + (rand() - .5)*1.05, nz = dz*1.15 + (rand() - .5)*1.35;
    const size = (.0125 + .0085*rand())*(.72 + .38*py)/Math.hypot(nx, ny, nz);
    nx *= size; ny *= size; nz *= size;
    const a = Math.atan2(px, pz), far = Math.hypot(px, pz)/Math.max(.008, outline(a, Math.min(1, Math.max(.01, py))));
    const open = smooth((far - .3)/.75);
    const turn = (((py*ROPE_TURNS - a/tau) % 1) + 1) % 1, near = Math.min(turn, 1 - turn)/ROPE_TURNS;
    data.set([px, py, pz, nx, ny, nz, Math.min(1, .1 + .9*open*(.72 + .28*rand())), Math.exp(-((near/.017)**2))*open, rand(), lean(py)], i*10);
  }
  return data;
}

// The trunk, the dark heart that keeps the sky from showing through, and the presents: triangles, each corner with its
// middle (they grow from it), its way out from that, its normal and its color. The ground is at y .502, the tree's middle 0.
// The trunk and the heart are the tree's own: their middle is their lean, which bends across the page however the tree is
// turned, as the needles' does, and TREE.
const FLOOR = .502, TREE = -9;
const PAPERS = [["#b3202f", "#f4d58a"], ["#1f7a4a", "#f4d58a"], ["#efe7d6", "#c8283a"], ["#b3202f", "#fbf3e2"], ["#1f7a4a", "#fbf3e2"], ["#28518f", "#e8eef6"], ["#c99a3c", "#b3202f"]];
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)/255);
// near: how close round the tree they stand, less on a phone, whose page is narrow.
export function solids({outline, lean, presents, near = 1}) {
  const out = [];
  const corner = (c, p, n, color) => out.push(...c, ...p, ...n, ...color);
  const quad = (c, p, n, color) => { for (const i of [0, 1, 2, 0, 2, 3]) corner(c, p[i], n[n.length > 1 ? i : 0], color); };
  const round = (from, to, color, sides, radius) => {   // a tube round the trunk's line, from one height to another
    for (let i = 0; i < sides; i++) {
      const at = [i, i + 1].map(k => k/sides*tau), all = [[from, 0], [from, 1], [to, 1], [to, 0]].map(([t, k]) => {
        const r = radius(at[k], t);
        return [[lean(t), TREE, 0], [Math.sin(at[k])*r, t - .507, Math.cos(at[k])*r], [Math.sin(at[k]), -.2, Math.cos(at[k])], color];
      });
      for (const j of [0, 1, 2, 0, 2, 3]) corner(...all[j]);
    }
  };
  for (let k = 0; k < 20; k++) round(k*.05 + .01, k*.05 + .06, rgb(k < 8 ? "#123524" : "#4a2f1f"), 10, (a, t) => .003 + .021*t);   // green where it shows, under the star
  for (let k = 0; k < 28; k++) round(.1 + k*.0275, .1 + (k + 1)*.0275, rgb("#0a2418"), 16, (a, t) => outline(a, t)*.5*smooth((t - .08)/.34));
  // A box standing on y, turned by a: c its middle, w wide, h high, d deep.
  const spots = [];
  function box(c, w, h, d, a, color) {
    const s = Math.sin(a), k = Math.cos(a), turn = ([x, y, z]) => [x*k + z*s, y, z*k - x*s], W = w/2, H = h/2, D = d/2;
    for (const [n, p] of [[[0, 0, 1], [[-W, -H, D], [W, -H, D], [W, H, D], [-W, H, D]]], [[0, 0, -1], [[W, -H, -D], [-W, -H, -D], [-W, H, -D], [W, H, -D]]],
                          [[1, 0, 0], [[W, -H, D], [W, -H, -D], [W, H, -D], [W, H, D]]], [[-1, 0, 0], [[-W, -H, -D], [-W, -H, D], [-W, H, D], [-W, H, -D]]],
                          [[0, -1, 0], [[-W, -H, -D], [W, -H, -D], [W, -H, D], [-W, -H, D]]]]) quad(c.at, p.map(v => turn([v[0] + c.off[0], v[1] + c.off[1], v[2] + c.off[2]])), [turn(n)], color);
  }
  function present(x, z, w, h, d, a, k, on = 0) {
    const [paper, ribbon] = PAPERS[k % PAPERS.length].map(rgb), at = [x, FLOOR - on, z], put = (y, X = 0, Z = 0) => ({at, off: [X, y, Z]});
    const lid = Math.min(.018, h*.2), pale = paper.map(v => v + (1 - v)*.12), band = w*.17;
    box(put(-h/2), w, h, d, a, paper);
    box(put(-h - lid/2 + .004), w*1.07, lid, d*1.07, a, pale);
    box(put(-h/2 - .001), band, h + .001, d*1.012, a, ribbon); box(put(-h/2 - .001), w*1.012, h + .001, band, a, ribbon);
    box(put(-h - lid/2 + .003), band, lid + .003, d*1.085, a, ribbon); box(put(-h - lid/2 + .003), w*1.085, lid + .003, band, a, ribbon);
    // the bow: two loops of ribbon standing on the lid
    const top = -h - lid, r = Math.min(.021, w*.2), s = Math.sin(a), q = Math.cos(a);
    for (const side of [-1, 1]) for (let i = 0; i < 9; i++) {
      const edge = [i, i + 1].map(j => { const u = j/9*tau; return [side*(r*.95 - Math.cos(u)*r*.95), top - r*.5 - Math.sin(u)*r*.62]; });
      const p = [], n = [];
      for (const [j, W] of [[0, -1], [1, -1], [1, 1], [0, 1]]) { const [X, Y] = edge[j], Z = W*band*.42; p.push([X*q + Z*s, Y, Z*q - X*s]); n.push([side*.3*q, -.8, .5]); }
      quad(at, p, n, ribbon.map(v => v*(i > 2 && i < 7 ? 1 : .72)));
    }
    if (!on) spots.push({x, z, r: Math.max(w, d)*.8});
  }
  let seed = 90;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < presents; i++) {
    const a = i/presents*tau + (rand() - .5)*.25, r = (.43 + .1*rand())*near, w = .07 + .036*rand(), h = w*(.6 + .42*rand()), d = w*(.8 + .3*rand());
    present(Math.sin(a)*r, Math.cos(a)*r, w, h, d, a + rand(), i);
    if (i % 3 === 0) present(Math.sin(a)*r, Math.cos(a)*r, w*.66, w*.42, w*.62, a + 1 + rand(), i + 3, h + Math.min(.018, h*.2) - .004);
    if (i % 3 === 1) { const b = a + .19, q = r + .06; present(Math.sin(b)*q, Math.cos(b)*q, .058, .05, .055, b + rand()*2, i + 2); }
  }
  return {data: new Float32Array(out), spots};
}

// The rope: a thin gold wire just outside the branch tips, and a bulb every few steps, each its place, its lean, its
// kind (0 wire, 1 bulb, 2 bright bulb) and its own flicker.
export function rope({outline, lean}) {
  const n = 2600, data = new Float32Array(n*6);
  for (let i = 0; i < n; i++) {
    const t = .06 + .885*Math.sqrt(.003 + .997*i/(n - 1)), a = t*ROPE_TURNS*tau;
    const r = outline(a, t)*1.04 + .008;
    data.set([Math.sin(a)*r, t + .0028*Math.sin(a*9), Math.cos(a)*r, lean(t), i % 90 === 45 ? 2 : i % 9 === 0 ? 1 : 0, (i*2.39996) % tau], i*6);
  }
  return data;
}

// VIEW is starlight-gpu.js's: its view() and at() place a point as the lights are placed.
const TURN = `
  uniform vec3 u_turn;       // the tree's angle, its sin and cos
  uniform vec4 u_grown;      // how far scattered, the opening's clock, 1 while it plays, and the time
  uniform vec3 u_lit;        // the band of light from the star: how far down, its front, and 1 with less motion
  float smoothk(float k) { k = clamp(k, 0., 1.); return k*k*(3. - 2.*k); }
  float lit(float h) {
    if (u_lit.x > 1.2) return 0.;
    if (u_lit.z > .5) return max(0., 1. - u_lit.x)*.9;
    float k = (h - u_lit.y)/.08;
    return exp(-k*k);
  }
  vec3 turned(vec3 p) { return vec3(p.x*u_turn.z + p.z*u_turn.y, p.y, p.z*u_turn.z - p.x*u_turn.y); }`;
export const FIR = view => `
  attribute vec2 a_corner;   // which corner of the needle: its side, and 1 at the tip
  attribute vec3 a_foot, a_way;
  attribute vec4 a_look;     // the light that reaches it, how near the rope, its own number, and the lean
  varying vec3 v_color;
  ${view}
  ${TURN}
  void main() {
    // It grows from the trunk out, the foot of the tree first, and blows off as the stars scatter.
    float up = u_grown.z > .5 ? smoothk((u_grown.y - 1.3 - (1. - a_foot.y)*2.)/.9) : 1.;
    float gone = smoothk(u_grown.x*1.7 - a_look.z*.6), size = up*(1. - gone);
    if (size < .02) { gl_Position = vec4(2., 2., 2., 1.); return; }
    vec3 foot = a_foot;
    foot.xz *= mix(.2, 1., up)*(1. + gone*1.1);
    foot.y += gone*(a_look.z - .5)*.5 - .507;
    vec3 p = turned(foot), way = turned(a_way);
    float sway = sin(u_grown.w*.9 + a_foot.y*9. + a_foot.x*7.)*.0016*a_look.x;   // a breath of wind at the tips
    p.x += sway;
    vec3 tip = p + way*size;
    view(p.x, p.y, p.z);
    vec2 one = u_center + u_size*vec2(vx + a_look.w, vy);
    float z = vz, d = view(tip.x, tip.y, tip.z);
    vec2 two = u_center + u_size*vec2(vx + a_look.w, vy), along = two - one;
    float len = max(.001, length(along));
    vec2 side = vec2(-along.y, along.x)/len*max(.6, u_size*.00125*d)*size;
    vec2 at2 = mix(one, two, a_corner.y) + side*a_corner.x;
    gl_Position = at(at2.x, at2.y, mix(z, vz, a_corner.y));
    // Lit from the upper left and in front, dark in among the branches, warm by the rope, a little frost on the tips.
    vec3 n = normalize(vec3(p.x*2.2, -.12, p.z*2.2) + way*26.);
    float sun = max(0., dot(n, normalize(vec3(-.45, -.6, .66)))), open = a_look.x;
    vec3 color = mix(vec3(.016, .066, .046), vec3(.12, .35, .22), open);
    color += vec3(.24, .44, .25)*sun*open*(.35 + .65*a_corner.y);
    color += vec3(.03, .07, .13)*open*max(0., -n.y);
    color += vec3(.62, .36, .10)*a_look.y*(.62 + .1*sin(u_grown.w*2. + a_foot.y*40.));
    float frost = step(.87, fract(a_look.z*31.7))*smoothstep(.7, 1., open)*step(way.y, 0.);
    color = mix(color, vec3(.62, .76, .86)*(.45 + .6*sun), frost*.6*a_corner.y);
    v_color = color*(.8 + .4*fract(a_look.z*17.3)) + vec3(1., .72, .3)*lit(a_foot.y)*.6*open;
  }`;
export const SOLID = view => `
  attribute vec3 a_middle, a_out, a_normal, a_color;
  varying vec3 v_color;
  ${view}
  ${TURN}
  void main() {
    float tree = step(a_middle.y, -5.);
    // The trunk and the dark heart fill out with the needles at their height; the presents pop up as the tree is done.
    float up = u_grown.z > .5 ? smoothk((u_grown.y - (tree > .5 ? 1.7 + (.493 - a_out.y)*2. : 3. + a_middle.x*.8))/.8) : 1.;
    float size = up*(1. - smoothk(u_grown.x*2.2));
    vec3 grown = tree > .5 ? vec3(a_out.x*size, a_out.y, a_out.z*size) : a_out*size;
    vec3 p = turned(a_middle*(1. - tree) + grown);
    vec3 n = normalize(turned(a_normal));
    float d = view(p.x, p.y, p.z);
    gl_Position = size < .01 ? vec4(2., 2., 2., 1.) : at(u_center.x + u_size*(vx + a_middle.x*tree), u_center.y + u_size*vy, vz);
    // Moonlight from above, and the tree's own warm light on the sides that face it.
    vec3 from = turned(a_middle), home = normalize(vec3(-from.x, -.35, -from.z) + .0001);
    float front = max(0., dot(n, normalize(vec3(-.35, -.5, .8)))), warm = max(0., dot(n, home));
    v_color = a_color*(vec3(.30, .34, .44) + vec3(.62, .55, .44)*front + vec3(1.05, .68, .3)*warm*.75*(1. - tree));
  }`;
export const MATTE = `
  precision mediump float;
  varying vec3 v_color;
  void main() { gl_FragColor = vec4(v_color, 1.); }`;
export const ROPE = view => `
  attribute vec4 a_place;    // where it is, and its lean
  attribute vec2 a_bulb;
  varying vec3 v_color;
  varying float v_alpha, v_kind;
  ${view}
  ${TURN}
  void main() {
    vec3 p = turned(vec3(a_place.x, a_place.y - .507, a_place.z));
    float d = view(p.x, p.y, p.z), up = u_grown.z > .5 ? smoothk((u_grown.y - 2.2 - (1. - a_place.y)*2.)/.5) : 1.;
    float beat = .84 + .16*sin(u_grown.w*1.7 + a_bulb.y), big = step(1.5, a_bulb.x), bulb = step(.5, a_bulb.x);
    float r = u_size*d*(bulb > .5 ? .0125 + .0125*big : .0042);
    gl_PointSize = min(u_maxsize, max(1.6, 2.*r*u_ratio));
    gl_Position = at(u_center.x + u_size*(vx + a_place.w), u_center.y + u_size*vy, vz + .012);
    v_kind = bulb;
    v_color = vec3(1., .74, .36);
    v_alpha = up*(1. - smoothk(u_grown.x*1.6))*(bulb > .5 ? beat : .62)*(1. + lit(a_place.y));
  }`;
export const GLOW = `
  precision mediump float;
  varying vec3 v_color;
  varying float v_alpha, v_kind;
  void main() {
    float d = length(gl_PointCoord*2. - 1.);
    if (d >= 1.) discard;
    float soft = (1. - d)*(1. - d), core = v_kind > .5 ? smoothstep(.34, .12, d) : 0.;
    gl_FragColor = vec4((v_color*soft*(v_kind > .5 ? .8 : 1.) + vec3(1., .95, .8)*core)*v_alpha, 0.);
  }`;
