// The tree and the galaxy share one point cloud. Rotate in 3D and project onto
// the canvas, using the same projection for the focusable gift buttons (6 to 12).
import {TOP} from "./starlight-boxes.js";
import {snowfall, bigFlakes, petals} from "./starlight-snow.js";
import {effects} from "./starlight-extras.js";
import {KINDS, LOOK, cell, share, many, hang} from "./starlight-trims.js";
import {gpuLights} from "./starlight-gpu.js";
import {grow, solids, rope, NEEDLES, BRANCHES} from "./starlight-fir.js";

const tau = Math.PI * 2;
// A color part of the way to another, as #rrggbb.
const shade = (from, to, k) => "#" + [1, 3, 5].map(i => {
  const a = parseInt(from.slice(i, i+2), 16), b = parseInt(to.slice(i, i+2), 16);
  return Math.round(a + (b - a)*k).toString(16).padStart(2, "0");
}).join("");
export const palettes = {
  pine:  ["#138c76", "#21df9a", "#6effd4", "#e0fff3", "#ffdc85", "#ef2344"],
  berry: ["#a92762", "#ed4173", "#ff99b0", "#ffe1db", "#ffd881", "#df133f"],
  ice:   ["#355bcc", "#6b98ff", "#96ebff", "#e9fbff", "#e6d7ff", "#9042dc"],
  // More colors (the owner, 2026-12-20: "more diverse tree styles"), after the card maker's looks.
  gold:  ["#b56b12", "#f1a93a", "#ffd47c", "#fff4d6", "#ffe39a", "#d8323a"],
  candy: ["#e01b34", "#fff3ef", "#ff4a5c", "#ffffff", "#ffe2a0", "#2fbf74"],   // red and white lights, half and half
  midnight: ["#4a35b8", "#8a6cff", "#c2b4ff", "#f3efff", "#dfe7ff", "#5fc8ff"],
  snow:  ["#7d9cc6", "#cfe1f7", "#f4f9ff", "#ffffff", "#fff0c8", "#c9302f"],
  plum:  ["#c0428f", "#ff7fc4", "#ffc0e3", "#fff1f8", "#ffd9a8", "#9c6bff"],
};
// Tree shapes (Tree settings): how wide the tree is at each height t (0 top, 1 bottom), as a share of the classic
// cone there. Spiral keeps the cone but winds every light along the garland, with the gifts on it.
const SHAPE_WIDTH = {
  classic: () => 1,
  tiered: t => { const local = t*3 - Math.min(2, Math.floor(t*3)); return .36 + .64*local**.85; },   // three layers
  slim: t => .52 + .1*Math.sin(Math.PI*t),
  spiral: () => 1,
  // Four more (the owner, 2026-12-20: "add a few more tree shapes", then "all four"): a full fir, three clipped balls,
  // a stack of four stars, and a tree that bends.
  round: t => Math.sin(Math.PI*.62*t) / Math.sin(Math.PI*.62) / (t + .028),
  topiary: t => {
    for (const [mid, half] of [[.12, .11], [.39, .14], [.77, .21]]) {
      if (Math.abs(t - mid) <= half) return (half*.95*Math.sqrt(1 - ((t - mid)/half)**2) + .008) / (.39*(t + .028));
    }
    return .012 / (.39*(t + .028));
  },
  star: t => { const local = t*4 - Math.min(3, Math.floor(t*4)); return 1.3*(.22 + .78*local**.8); },   // four stacked stars
  wonky: t => .9 + .1*Math.sin(t*9),
};
// A star tree's five points, each of its four layers turned a tenth of a turn from the one above, so its edge zigzags
// as it spins; a wonky tree's lean, as a share of its height: none at the foot, a good bend at the top (t 0).
const RIDGES = {star: (angle, t) => .22 + .78*Math.abs(Math.cos(2.5*angle + Math.PI/2*Math.min(3, Math.floor(t*4))))**2};
const LEAN = {wonky: t => .24*(1 - t)**2.2 - .05*Math.sin((1 - t)*Math.PI)};
export const SHAPES = Object.keys(SHAPE_WIDTH);
const TURNS = 4.3;   // the garland's turns, top to bottom; a spiral tree's lights follow them
const smooth = k => k <= 0 ? 0 : k >= 1 ? 1 : k*k*(3 - 2*k);

// The galaxy styles (Snow & sky, Style; the owner, 2026-12-21: "your new styles are feels very cheap. we need to be more
// tasteful. can we make it more like galaxy?"): a near-black sky of fine stars and a few out-of-focus ones, and a
// spiral galaxy of dust on the ground round the tree, its inner stars turning faster. Each style has its five dusts.
const GALAXIES = {
  // the Galaxy (Rose and Violet were cut, 2026-12-21): a warm heart, blue arms, a little rose, white
  1: ["#ffd48a", "#ffb48c", "#8fb0ff", "#d48fe0", "#fff6e8"],
  // Cherry blossom (the owner, 2026-12-21, of WrapPlay's 紫樱星河; "Violet night"): a violet disc, bluer further out.
  4: ["#c9a8ff", "#a77cff", "#6f7cff", "#8f63f5", "#efe6ff"],
};
const VILLAGE = 0, BLOSSOM = 4;
// The big soft lights among the scattered stars, as in WrapPlay's: gold, white, rose and ice blue; violet and pink over
// the cherry blossom.
const FLOATS = ["#ffd58a", "#fff6e4", "#ff7d92", "#a9d8ff"], PETAL_FLOATS = ["#c9a6ff", "#fff4ff", "#ff9ed8", "#9f92ff"];
const REST = .3;   // the Galaxy is seen from a little above at rest (about 17 degrees): level, a disc is only a thin line
const LOW = .1;    // the Village's, a little, so its presents stand on the snow and not on a line
const seeded = seed => () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
// The galaxy's dust, a full disc (the owner, 2026-12-21, of a galaxy tree: "why ours don't look like [it] in term of how
// dense the galaxy is?"; two bare arms before): twelve soft rings, dust between them, two faint arms, and one point in
// twenty-five a bigger star that glows, a few with a sparkle. 3,000 on the canvas, 47,000 on the graphics card; the first
// 3,000 are the same either way.
const grounds = {};
// Its colors run as a real galaxy's do (the owner, 2026-12-21: "how can we make glaxiy more pretty and real?"): old gold
// stars in the middle, young blue ones out in the arms, a little rose where stars are born, white all over.
const tintAt = (d, k, spread) => {
  if (k < .12) return 4;
  const cool = smooth((d + spread - .3)/.75);
  return k < .12 + .88*(1 - cool) ? (k*97 % 1 < .62 ? 0 : 1) : (k*97 % 1 < .8 ? 2 : 3);
};
const ground = n => grounds[n] ||= (rand => Array.from({length: n}, () => {
  const kind = rand(), star = rand() < .04, bell = (rand() + rand() + rand())/1.5 - 1;
  let d, a = rand()*tau;
  if (kind < .36) {   // the rings, wavering a little, wider and fuller further out
    const k = Math.floor(rand()**.62*12), at = .2 + .052*k + .0062*k*k;
    d = at + .009*Math.sin(3*a + k) + .005*Math.sin(7*a - k) + bell*(.016 + .0032*k);
  } else if (kind < .68) d = Math.sqrt(.002 + 3*rand());
  else {
    d = .16 + 1.4*rand();
    a = (rand() < .5 ? Math.PI : 0) + 2.1*Math.log(d/.1) + bell*.5;
  }
  return {d, a, y: bell*.008 - (star ? rand()**2*.05 : 0), tint: tintAt(d, rand(), (rand() - .5)*.5),
          s: star ? .008 + rand()**3*.013 : .0033 + rand()**4*.0072, tw: rand()*tau,
          star: star ? rand() < .06 ? 2 : 1 : 0};
}))(seeded(77));
// The mist between them: big, soft, very faint clouds of light along the arms.
const MIST = (rand => Array.from({length: 150}, () => {
  const d = .1 + 1.5*rand()**.9, arm = (rand() < .5 ? Math.PI : 0) + 2.1*Math.log(d/.1);
  return {d, a: arm + (rand() + rand() - 1)*1.5, tint: [0, 1, 2, 3, 2][Math.min(4, Math.floor(d*2.4 + rand()*1.3))], s: .13 + .16*rand() + .08*d,
          tw: rand()*tau};
}))(seeded(9));
// The far stars: 420 on the canvas, 3,000 with the graphics card; one in five of the first 420 twinkles. As in a real
// sky, most are tiny and a few bright, and half of them lie along the Milky Way in the sky's picture, from the lower
// left to the upper right (scripts/make_galaxy_sky.py).
const BAND = {left: .60, right: .06, wide: .13};
const FIELD = (rand => Array.from({length: 3000}, () => {
  const x = rand(), band = rand() < .5, off = (rand() + rand() + rand() - 1.5)*BAND.wide*1.5;
  return {x, y: band ? BAND.left + (BAND.right - BAND.left)*x + off : rand(), tint: [4, 4, 4, 2, 2, 0, 1][Math.floor(rand()*7)],
          s: Math.min(2.9, .42*(1 - rand())**-.42), tw: rand()*tau, sp: .4 + rand()*1.4};
}))(seeded(31));
// How many points a device draws on its graphics card: a phone fewer (the owner, 2026-12-21: "87k+ atoms at 60 FPS").
const BUDGET = {laptop: {trees: 56000, grounds: 47000, field: 3000}, phone: {trees: 20000, grounds: 16000, field: 1500}};
const BOKEH = (rand => Array.from({length: 9}, () => ({x: rand(), y: rand()*.8, r: .018 + rand()*.03, tint: Math.floor(rand()*5),
                                                        tw: rand()*tau})))(seeded(5));
// The tree builds itself when it opens (the owner, 2026-12-21, after a galaxy tree: "when you open this page, you can
// see how the tree is assembled. i want the similar effect"), in seconds from the first frame: the lights turn as a
// galaxy on the ground, seen from above; from 0.7 s they rise, the foot first, coiling round as they climb, while the
// view comes down; the garland, the ornaments and the gifts follow them up; at 3.9 s the star lands and a band
// of light runs down the tree. With less motion, or in a test (unless it asks), the tree is simply there.
const INTRO = 4.6;

// Cache the soft falloff of each point. Bright cores stay sharp at phone resolution.
function sprite(color, type) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  const ball = type === "ball";
  const gradient = g.createRadialGradient(ball ? 23 : 32, ball ? 20 : 32, 0, 32, 32, 32);
  const stops = ball
    ? [[0,"#fff"],[.17,"#ffffffa3"],[.33,color],[.64,color],[.94,"#280718b0"],[1,"#ffe6b1"]]
    : type === "halo" ? [[0,color],[.2,color+"88"],[.5,color+"28"],[1,color+"00"]]
    : type === "bokeh" ? [[0,color+"30"],[.72,color+"3a"],[.86,color+"20"],[1,color+"00"]]
    : [[0,color],[.19,color+"ee"],[.32,color+"77"],[.55,color+"23"],[1,color+"00"]];
  for (const [n, col] of stops) gradient.addColorStop(n, col);
  if (ball) {
    g.fillStyle = color;
    g.beginPath(); g.arc(32,32,32,0,tau); g.fill();
    g.clip();
  }
  g.fillStyle = gradient;
  g.fillRect(0,0,64,64);
  return c;
}

const clouds = {};
// full: the cherry blossom's spiral, with one light in six loose between its turns, as WrapPlay's has.
function cloud(shape, total = 12000, full = false) {
  const key = shape + "/" + total + full;
  if (clouds[key]) return clouds[key];
  const wide = SHAPE_WIDTH[shape], spiral = shape === "spiral";
  let seed = 1219;
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const points = [];
  // Where each light flies when scattered, from its own numbers so the tree stays as it was: a drum of stars that
  // fills the whole screen and turns with the tree (the owner, 2026-12-20, from a clip of a car's Christmas tree).
  let far = 2512;
  const away = () => (far = (Math.imul(far, 1664525) + 1013904223) >>> 0) / 4294967296;
  // Rings of drooping branches. Their tips have smaller sprays of lights.
  for (let i = 0; i < total; i++) {
    const branch = i % 184;
    const t = Math.sqrt((branch + .6) / 184);
    const reach = Math.sqrt(rand());
    const spread = rand() - .5;
    const y = t * (.895 + .095 * reach ** 2) + (rand() - .5) * (.02 + .046*t);
    const loose = full && spiral && i % 6 === 1;
    const angle = spiral && !loose ? y * TURNS * tau + spread * 1.05 : branch * 2.39996 + spread * .43;
    const r = (.39 * t + .011) * wide(t) * (spiral && !loose ? .8 + .2 * reach : reach) * (RIDGES[shape]?.(angle, t) ?? 1);
    const light = rand();
    const tint = light < .38 ? 0 : light < .7 ? 1 : light < .88 ? 2 : light < .955 ? 3 : 4;
    // Spiral arms with a dusting of outlying stars.
    const d = Math.pow(rand(), .8);
    const az = d * 4.4 + (i % 3) * tau/3 + (rand()-.5) * (rand() < .78 ? .5 : 5);
    const ga = away()*tau, gr = away()**.5, gy = away()*2 - 1;
    points.push({
      sx: Math.sin(ga)*gr, sz: Math.cos(ga)*gr, sy: Math.sign(gy)*Math.abs(gy)**.85,
      x: Math.sin(angle)*r, z: Math.cos(angle)*r, y, lean: LEAN[shape]?.(y) ?? 0,
      u: d*Math.cos(az), v: d*Math.sin(az), w: (rand()-.5)*(rand()**2+.08),
      tint, phase: rand()*tau, size: (.003 + rand()**3 * .012) * (tint >= 3 ? 1.3 : 1) * (loose ? 2.3 : 1),
    });
  }
  return clouds[key] = points;
}

// Where each gift hangs: its height down the tree (0 top, 1 bottom) and its angle around it.
// Twelve spots down a golden-angle spiral, top to bottom, so neighbors sit far apart around the tree. Gifts 1 to 6
// take every other spot and gifts 7 to 12 the ones between, so six or twelve spread over the whole tree.
const PLACES = Array.from({length: 12}, (_, i) => {
  const k = i < 6 ? i * 2 : (i - 6) * 2 + 1;
  return [.27 + k * .052, k * 2.4 + .5];
});
// Where each gift flies when the stars scatter, in the scattered drum's units (across, down, toward you): spread
// around it and up and down, and picked by a search so that no two bunch up on the page at any turn: 1 to 6 keep at
// least 114 px apart, on a laptop and on a phone, and all twelve 53.
const FLIGHT = [[-.12, -.08, .44], [-.56, .44, -.42], [.38, -.5, .67], [.48, .44, .48], [-.7, -.48, -.29], [.49, -.5, -.52],
                [.45, .46, -.39], [.39, .12, -.4], [-.35, .46, .39], [-.1, -.47, -.76], [-.65, -.48, .38], [.75, -.5, .22]];

// paint, when set, draws the boxes for each frame's gift places (starlight-boxes.js) and says where each one is.
// starButton, when set, is kept over the star: pressing it sets state.wave, and a band of light runs down the tree.
export function scene(canvas, gifts, state, paint, starButton) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ctx = canvas.getContext("2d");
  const snow = snowfall(), big = bigFlakes(), petal = petals(), sky = effects(calm);
  let hung = null, painted = null, asked = false;   // the decorations: where each hangs, and their picture, loaded with the first one on
  let points, shape, full = false, wide, spiral, lean = () => 0;
  // Celebrate (starlight-show.js): state.form is {key, pts}, the points of a number or the greeting, and the stars fly
  // from where they are (or from the shape before) into it; formMix is how far they are from their usual place.
  let formMix = 0, formFrom = null, formTo = null, formT = 1, formKey = null, bulb;
  let width, height, span, center, laid, giftSize, theme, lights, halos, ratio = 1;
  let elapsed = 0, mix = 0, last = 0, pending = 0;
  const white = sprite("#fffefa"), gold = sprite("#ffbc45","halo"), lilac = sprite("#a98bff","halo"), ember = sprite("#ff9450","halo"), cream = sprite("#ffd3a8","halo");
  let age = calm || (navigator.webdriver && !window.__intro) ? INTRO : .25, waved = false;
  let galaxy = null, dusts, bokehs, hearts, field, fieldKey, floats = FLOATS.map(c => sprite(c));
  // The lights on the graphics card where it can (?draw=canvas, or a browser without WebGL: the canvas, as before).
  const phone = matchMedia("(pointer: coarse)").matches || Math.min(screen.width, screen.height) < 600;
  const budget = BUDGET[phone ? "phone" : "laptop"];
  let gpu = null, waiting = !/[?&]draw=canvas\b/.test(location.search);   // waiting: not asked for its drawing yet
  let planted = null, spots = [], smoothed = false;   // the Village's fir: the shape it has now, where its presents stand, and whether the card is set up for it
  let plain = false;   // a device too slow for the fir keeps the Village's tree of lights
  const wantsFir = () => state.backdrop === VILLAGE && !plain;
  function useCard() {
    waiting = false;
    gpu?.free();
    planted = null;
    gpu = gpuLights(budget, smoothed = wantsFir());   // the fir's needles need smooth edges; the galaxies go without
    if (smoothed && gpu?.soft) {   // no graphics card: the fir would take over a second a frame
      plain = true;
      gpu.free();
      gpu = gpuLights(budget, smoothed = false);
    }
    gpu?.ground(ground(budget.grounds));
    if (painted) gpu?.trims(painted);
    gpu?.size(width, height, ratio);
    theme = shape = galaxy = null;   // the next frame sends it the colors, the points and the dusts
    invalidate();
  }
  const FLOOR = ground(3000), fog = document.createElement("canvas");
  let timed = 0, frames = 0, late = 0, revealed = false;

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    ratio = Math.min(devicePixelRatio, 2, Math.sqrt(3200000 / (width * height)));
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    gpu?.size(width, height, ratio);
    // The tree has the middle, from the top of the screen (the owner, 2026-12-21: "more space to showcase the tree in the
    // middle"), under any button or greeting that reaches it, as on a phone; full screen has neither. The Galaxy keeps
    // the foot of the screen for its disc ("move the position of tree and everything a bit higher so we can show more
    // glaxy"); the Village's tree stands low, on its snow.
    const at = canvas.getBoundingClientRect(), night = document.querySelector("#night"), alone = night.matches(":fullscreen, .only");
    const galaxy = Boolean(GALAXIES[laid = state.backdrop]);
    const over = [...night.querySelectorAll(".top > *, #words, #countdown")].map(e => e.getBoundingClientRect())
      .filter(r => r.width && r.right - at.left > width*.42 && r.left - at.left < width*.58);
    const top = Math.max(16, height*.035, ...(alone ? [] : over.map(r => r.bottom - at.top + 8)));
    const bottom = height - (galaxy ? height*.14 : Math.max(22, height*.045));
    // The Village's presents stand in front of the tree's foot, so its tree is a little smaller and higher.
    span = Math.min((bottom - top) * (galaxy ? .79 : .755), width * (galaxy ? 1.03 : .98));
    // A narrow screen leaves room the tree can't use: for the Galaxy it goes to the disc, for the Village most
    // of it goes above the star.
    center = (top + bottom) / 2 + Math.max(0, (bottom - top) - span/.79)*(galaxy ? -.12 : .22) - (galaxy ? 0 : span*.055);
    giftSize = Math.max(44, Math.min(80, span * .144));
    canvas.parentElement.style.setProperty("--size", giftSize + "px");
    invalidate();
  }

  function glow(image, x, y, r, strength = 1, h = r) {
    ctx.globalAlpha = Math.min(1, Math.max(0, strength));
    ctx.drawImage(image, x-r, y-h, r*2, h*2);
  }

  function sparkle(x,y,r,alpha) {
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(x-r,y); ctx.lineTo(x-r*.12,y-r*.12); ctx.lineTo(x,y-r*1.4);
    ctx.lineTo(x+r*.12,y-r*.12); ctx.lineTo(x+r,y); ctx.lineTo(x+r*.12,y+r*.12);
    ctx.lineTo(x,y+r*1.4); ctx.lineTo(x-r*.12,y+r*.12);
    ctx.fillStyle = "#fff9cf";
    ctx.fill();
  }

  // The star on top: gold, five points, thick, each point folded along its middle, turning about its own height (the owner,
  // 2026-12-22, of WrapPlay's: "the star on the top has rotation too. also, no need ... to have beams"). Its faces, each
  // three or four corners as (across, down, toward you).
  const FACES = [];
  {
    const rim = Array.from({length: 10}, (_, i) => { const a = i*tau/10, len = i % 2 ? .47 : 1.06; return [Math.sin(a)*len, -Math.cos(a)*len]; });
    for (let i = 0; i < 10; i++) {
      const [ax, ay] = rim[i], [bx, by] = rim[(i + 1) % 10];
      FACES.push([[0, 0, .4], [ax, ay, .1], [bx, by, .1]], [[0, 0, -.4], [bx, by, -.1], [ax, ay, -.1]], [[ax, ay, .1], [ax, ay, -.1], [bx, by, -.1], [bx, by, .1]]);
    }
  }
  const GOLD = [[178, 106, 22], [246, 188, 76], [255, 243, 200]], LILAC = [[104, 78, 178], [196, 172, 250], [255, 252, 255]];
  function star(x, y, r, phase, alpha = 1) {
    if (alpha <= 0) return;
    ctx.globalCompositeOperation = "lighter";
    const violet = state.backdrop === BLOSSOM, haze = violet ? lilac : gold, metal = violet ? LILAC : GOLD;
    glow(haze, x, y, r*3, (violet ? .5 : .24)*alpha);   // soft since 2026-12-21 ("can we make the star less bright?")
    const turn = calm ? .45 : phase*.8, s = Math.sin(turn), c = Math.cos(turn), seen = [];   // once round in about 8 s
    for (const face of FACES) {
      const p = face.map(([X, Y, Z]) => [X*c + Z*s, Y, Z*c - X*s]);
      const u = p[1].map((v, i) => v - p[0][i]), v = p[2].map((w, i) => w - p[0][i]);
      let n = [u[1]*v[2] - u[2]*v[1], u[2]*v[0] - u[0]*v[2], u[0]*v[1] - u[1]*v[0]];
      const long = Math.hypot(...n), out = n[0]*(p[0][0] + p[1][0] + p[2][0]) + n[1]*(p[0][1] + p[1][1] + p[2][1]) + n[2]*(p[0][2] + p[1][2] + p[2][2]) < 0 ? -1 : 1;
      n = n.map(q => q/long*out);
      if (n[2] <= 0) continue;   // it faces away
      const light = Math.max(0, n[0]*-.46 + n[1]*-.56 + n[2]*.69), k = Math.min(1, .12 + .62*light + .5*light**5)*2;
      const [from, to] = k < 1 ? [metal[0], metal[1]] : [metal[1], metal[2]], q = k < 1 ? k : k - 1;
      seen.push([p.reduce((t, w) => t + w[2], 0)/p.length, p, from.map((w, i) => Math.round(w + (to[i] - w)*q)).join()]);
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = alpha;
    ctx.lineJoin = "round";
    ctx.lineWidth = Math.max(.6, r*.035);   // each face runs under its neighbors, so no gap shows between them
    for (const [, p, color] of seen.sort((a, b) => a[0] - b[0])) {
      ctx.beginPath();
      p.forEach(([X, Y], i) => ctx[i ? "lineTo" : "moveTo"](x + X*r, y + Y*r));
      ctx.closePath();
      ctx.fillStyle = ctx.strokeStyle = `rgb(${color})`;
      ctx.stroke(); ctx.fill();
    }
    ctx.globalCompositeOperation = "lighter";
    glow(haze, x, y, r*1.5, .2*alpha);
  }

  // Fireworks (Tree settings): a rocket climbs from the snow and bursts into sparks in the tree's colors that
  // drift down and fade, behind the tree. With less motion a burst is a soft bloom that swells and fades in place.
  // Few (25, the start) goes off only where the sky is tapped; Some, More and Many also go off on their own.
  const shells = [];
  let nextShell = 0;
  // big: the New Year's, wider and fuller, in every color there is.
  let party = null;
  function launch(x, y, big) {
    if (shells.length > (big ? 14 : 8)) shells.shift();
    if (big) party ||= ["#ff5d73", "#ffd35c", "#6fe3ff", "#c78bff", "#7dffb0", "#ff9ad5"].map(c => [sprite(c), sprite(c, "halo")]);
    const floor = center + .502*span;
    const tint = [1, 2, 3, 4, 5][Math.floor(Math.random()*5)];
    const sparks = Array.from({length: big ? 104 : 72}, (_, i, n = big ? 104 : 72) => {
      const a = (i + Math.random()*.6) / n * tau;
      return {dx: Math.cos(a), dy: Math.sin(a), v: .3 + .7*Math.sqrt(Math.random()), alt: Math.random() < .25};
    });
    const [spark, bloom] = big ? party[Math.floor(Math.random()*party.length)] : [];
    shells.push({spark, bloom, x, y: Math.min(y, floor - 40), from: Math.min(height*.94, floor + 20), t: 0, tint, sparks,
                 reach: Math.min(width, height) * (.16 + .08*Math.random()) * (big ? 1.7 : 1)});
  }
  function fireworks(dt, moving) {
    if (moving && state.fireworks > 25 && elapsed >= nextShell) {
      const rate = (state.fireworks - 25) / 75 * 1.1 * (calm ? .5 : 1);   // bursts a second: .37 at Some, 1.1 at Many
      if (nextShell) {
        let x = width * (.08 + .84*Math.random());
        if (Math.abs(x - width/2) < span*.3) x += Math.sign(x - width/2 || 1) * span*.3;   // beside the tree, not behind its middle
        launch(x, height * (.1 + .3*Math.random()));
      }
      nextShell = elapsed + (.5 + Math.random()) / rate;
    }
    if (state.fireworks <= 25) nextShell = 0;
    for (let i = shells.length - 1; i >= 0; i--) {
      const s = shells[i];
      s.t += dt;
      if (calm) {
        const k = s.t / 2.2;
        if (k >= 1) { shells.splice(i, 1); continue; }
        glow(s.bloom || halos[s.tint], s.x, s.y, s.reach*.6, Math.sin(Math.PI*k)*.45);
        continue;
      }
      const rise = .85, t = s.t - rise;
      if (t < 0) {   // the rocket: fast off the ground, slowing as it nears the top
        const k = 1 - (1 - s.t/rise)**2;
        const y = s.from + (s.y - s.from)*k;
        for (let j = 0; j < 5; j++) glow(lights[4], s.x, y + j*7*(1-k*.6), 2.6 - j*.4, .8 - j*.15);
        continue;
      }
      const life = 1.8;
      if (t > life) { shells.splice(i, 1); continue; }
      if (t < .35) glow(s.bloom || halos[s.tint], s.x, s.y, s.reach*.7, .4*(1 - t/.35));
      const fade = (1 - t/life)**1.4;
      // Each spark draws its last 0.12 s as a fading streak: drag slows it, gravity bends it down.
      const at = u => [1 - Math.exp(-3.2*u), 26*u*u];
      for (const p of s.sparks) {
        const flicker = p.alt ? .5 + .5*Math.sin(t*38 + p.v*20) : 1;
        for (let k = 0; k < 4; k++) {
          const u = Math.max(0, t - k*.04), [out, fall] = at(u);
          const x = s.x + p.dx*p.v*s.reach*out, y = s.y + p.dy*p.v*s.reach*out + fall;
          glow(p.alt ? lights[4] : s.spark || lights[s.tint], x, y, (5.2 - k*.8)*(1 - .35*t/life), fade*flicker*(1 - k*.2));
          if (!k) glow(lights[3], x, y, 2.4, fade);
        }
      }
    }
  }

  function draw(now) {
    pending = 0;
    const took = last ? (now - last)/1000 : 0;
    const dt = Math.min(took, .06);
    const wall = Math.min(took, .25);   // the effects keep to the clock on a slow phone
    last = now;
    if (gpu?.ok && smoothed !== wantsFir()) useCard();   // to the fir's drawing, or from it
    if (laid !== state.backdrop) resize();
    const moving = !state.paused && !document.hidden;
    if (moving) {
      elapsed += dt;
      if (!state.hold) state.angle += dt * state.spin / 100;
    }
    if (state.turn) state.angle += state.turn * dt;   // two fingers up turn the tree (starlight.js)
    if (state.coast) {   // and when they let go it slows to a stop in about a second
      state.turn *= Math.exp(-wall*3.5);   // by the clock, so a slow phone's frames don't drag it out
      if (Math.abs(state.turn) < .02) state.turn = 0, state.coast = false;
    }
    // A tipped tree stays as it was left (the owner, 2026-12-21: "make the rotation more flexible like wrapplay");
    // a double tap on the sky, or Home, sets state.level and it eases back level.
    if (state.level) {
      state.tilt *= Math.exp(-wall*(calm ? 14 : 6));
      if (Math.abs(state.tilt) < .002) state.tilt = 0, state.level = false;
    }
    // The lights leave at once and slow as they land (most of the way in 0.9 s). Reversing partway through the
    // flight keeps every light on its own arc.
    const target = state.scattered ? 1 : 0;
    mix = moving ? mix + (target-mix)*(1-Math.exp(-dt*4.2)) : target;
    if (Math.abs(target-mix) < .002) mix = target;
    const tree = 1-mix;
    // The wave from the star: a band of light from top to bottom in 1.4 s; with less motion the tree glows at once.
    const w = state.wave ? (now - state.wave)/1400 : 2;
    if (w > 1.2) state.wave = 0;
    const front = w*1.3 - .15;
    const lit = h => w > 1.2 ? 0 : calm ? Math.max(0, 1-w)*.9 : Math.exp(-(((h-front)/.08)**2));
    const size = span;
    const cx = width/2, cy = center;
    const sin = Math.sin(state.angle), cos = Math.cos(state.angle);
    // The build starts once the graphics card is ready, and keeps its own clock: while the page is stopped (the gifts'
    // boxes are made as the galaxy fades in, starlight-boxes.js) the clock stops too, so no part of it is skipped.
    if (age < INTRO && !waiting) age += Math.min(wall, .1)*1.12;
    if (waiting === true) {   // the far stars are on screen before its shaders are built, which stops the page
      waiting = "asked";
      requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(useCard)));
    }
    const building = age < INTRO;
    // The words and the buttons wait for the tree: they come as the star lands (starlight.js fades them in).
    if (!revealed && (!building || age > 3.9)) { revealed = true; invalidate.built?.(); }
    // A device that can't keep up (most frames later than 1/40 s) draws fewer lights, again each 1.5 s by the clock, down
    // to what the canvas drew. Where even the fewest needles run under 12 frames a second, the fir gives way to the lights.
    if (gpu?.ok && moving && !building && took) {
      frames++; timed += took; late += took > 1/40;
      if (timed > 1.5 && frames > 2) {
        if (late > frames/2) {
          if (gpu.fir && gpu.least() && timed/frames > 1/12) plain = true;
          else gpu.fewer(timed/frames > .1 ? 4 : 1);
        }
        timed = frames = late = 0;
      }
    }
    // Seen from above the galaxy at first, the view comes down as the tree rises, and rests a little above the Galaxy;
    // state.tilt is how far you tipped it from there.
    const above = building ? .7*(1 - smooth(age/3.8)) : 0;
    const rest = GALAXIES[state.backdrop] ? REST : gpu?.fir ? LOW : 0;
    const tilt = Math.min(1.25, (state.tilt || 0) + rest + above);
    const ts = Math.sin(tilt), tc = Math.cos(tilt);
    // How far a part of the tree at height t (0 top, 1 foot) has come in, lag seconds behind the lights.
    const rise = (t, lag) => building ? smooth((age - 1.5 - lag - (1 - t)*2)/.5) : 1;
    // Tip a point of the tree (across, down from its middle and toward you, in the tree's units, already turned with
    // it) by the tilt, then project it: sets vx and vy from the middle and vz, its depth, and returns its perspective.
    // Level, it's the projection the tree always had.
    let vx = 0, vy = 0, vz = 0;
    const view = (x, y, z) => {
      vz = z*tc - y*ts;
      const d = 1/(1 - vz*.37);
      vx = x*d;
      vy = (y*tc + z*ts + vz*.025)*d;
      return d;
    };
    // Each scattered star keeps moving (the owner, 2026-12-22: "wrapplay are rotating and moving so feel more real"): it
    // circles at its own speed, the inner ones faster, and rises, sinks and breathes. p is its own number (its phase);
    // the graphics card's lights move by the same rule (starlight-gpu.js).
    // The gifts and the decorations circle together (pace), so they never bunch up.
    const drift = (x, y, z, p, pace) => {
      const f = p*3.7 % 1, turn = elapsed*(pace || (.05 + .1*f)*(1.35 - .7*Math.min(1, Math.hypot(x, z)))), s = Math.sin(turn), c = Math.cos(turn);
      const swell = 1 + .06*Math.sin(elapsed*.4 + p*2);
      return [(x*c + z*s)*swell, y + .05*Math.sin(elapsed*(.25 + .35*f) + p), (z*c - x*s)*swell];
    };
    // The scattered stars and gifts fill the screen: a drum as wide as the screen and as tall, turned and tipped
    // as the tree is, with a deeper perspective so the near ones are bigger.
    const sw = width*.56, sh = height*.54, scy = height/2;
    let fx = 0, fy = 0, fz = 0;
    const fly = (x, y, z) => {
      const ax = x*cos + z*sin, az = z*cos - x*sin;
      fz = az*tc - y*ts;
      const d = 1/(1 - fz*.42);
      fx = cx + ax*d*sw;
      fy = scy + (y*tc + az*ts)*d*sh;
      return d;
    };
    // The colors: the theme's, or your own (Tree settings, Ornaments; WrapPlay's 主色 and 辅色): the main color makes the
    // tree's four shades of light, from deep to near white, and the accent the garland's bulbs and the gold glints.
    const look = state.theme + (state.lightMain || "") + (state.lightAccent || "");
    if (look !== theme) {
      theme = look;
      const colors = palettes[state.theme] || palettes.pine;
      const main = state.lightMain && [shade(state.lightMain, "#000000", .35), state.lightMain, shade(state.lightMain, "#ffffff", .45), shade(state.lightMain, "#ffffff", .85)];
      const mine = colors.map((c, i) => i < 4 && main ? main[i] : i === 4 && state.lightAccent ? state.lightAccent : c);
      lights = mine.map(c => sprite(c));
      halos = mine.map(c => sprite(c,"halo"));
      bulb = state.lightAccent ? sprite(state.lightAccent,"halo") : gold;
      gpu?.colors(mine);
    }
    // Celebrate's shapes: a new one starts a 0.9 s flight from the last (none: from the stars' own places).
    const formKeyNow = state.form?.key ?? null;
    if (formKeyNow !== formKey) {
      formKey = formKeyNow;
      if (state.form) { formFrom = formMix > .01 ? formTo : null; formTo = state.form.pts; formT = calm ? 1 : 0; gpu?.form(formFrom, formTo); }
    }
    formT = Math.min(1, formT + dt/.9);
    formMix = calm ? (state.form ? 1 : 0) : formMix + ((state.form ? 1 : 0) - formMix)*(1 - Math.exp(-dt*5));
    if (Math.abs(formMix - (state.form ? 1 : 0)) < .003) formMix = state.form ? 1 : 0;
    const ease = formT < 1 ? 1 - (1 - formT)**3 : 1;
    const bx = width*.05, by = height*.12, bw = width*.9, bh = height*.68;   // the box a shape is drawn into
    const shapeAt = (pts, i) => { const j = i % (pts.length/2); return [bx + pts[2*j]*bw, by + pts[2*j+1]*bh]; };
    if (state.shape !== shape || full !== (state.backdrop === BLOSSOM)) {
      full = state.backdrop === BLOSSOM;
      floats = (full ? PETAL_FLOATS : FLOATS).map(c => sprite(c));
      gpu?.floats(full ? PETAL_FLOATS : FLOATS);
      shape = SHAPE_WIDTH[state.shape] ? state.shape : "classic";
      points = cloud(shape, waiting || gpu ? Math.max(12000, budget.trees) : 12000, full);
      gpu?.shape(points);
      if (formTo) gpu?.form(formFrom, formTo);
      wide = SHAPE_WIDTH[shape];
      spiral = shape === "spiral";
      lean = LEAN[shape] || (() => 0);
      hung = null;
    }
    // The fir takes the tree's shape: its tips reach as far as the lights do, and a spiral tree's branches are longer
    // along the garland.
    const fir = state.backdrop === VILLAGE && !waiting && Boolean(gpu?.ok && gpu.fir);
    if (fir && planted !== shape) {
      planted = shape;
      const size = phone ? "phone" : "laptop";
      const outline = (a, t) => (.39*t + .011)*wide(t)*(RIDGES[shape]?.(a, t) ?? 1)*(spiral ? .52 + .5*(.5 + .5*Math.cos(a - t*3*tau))**1.4 : 1);
      const around = (a, t) => (.39*t + .011)*wide(t)*(shape === "star" ? .8 : 1);   // the rope runs round, over a star's points
      const made = solids({outline, lean, presents: phone ? 9 : 12, near: phone ? .9 : 1});
      spots = made.spots;
      gpu.plant({needles: grow({needles: NEEDLES[size], branches: BRANCHES[size], outline, lean}), solids: made.data,
                 rope: rope({outline: around, lean})});
    }
    // The decorations, from the first one switched on: their picture, and where each hangs on this shape.
    const reach = (a, t) => (.39*t + .011)*wide(t)*(RIDGES[shape]?.(a, t) ?? 1);
    if (KINDS.some(kind => state[kind] > 0)) {
      if (!asked) {
        asked = true;
        const sheet = new Image();
        sheet.src = state.painted();
        sheet.decode().then(() => { painted = sheet; gpu?.trims(sheet); invalidate(); }, () => setTimeout(() => asked = false, 5000));   // offline: try again
      }
      if (painted && !hung) hung = hang({reach, garland: spiral ? t => t*TURNS*tau : null, gifts: PLACES.map(([h, at]) => [h, spiral ? h*TURNS*tau : at])});
    }
    // The mist, all of it in a small picture stretched over the page: as soft, for a fraction of the pixels.
    const mist = strength => {
      const w = Math.ceil(width/6), h = Math.ceil(height/6), g = fog.getContext("2d");
      if (fog.width !== w || fog.height !== h) { fog.width = w; fog.height = h; }
      g.globalCompositeOperation = "source-over";
      g.clearRect(0, 0, w, h);
      g.globalCompositeOperation = "lighter";
      for (const m of MIST) {
        const a = m.a + state.angle + elapsed*.04*(.4/(m.d + .25)), d = Math.min(2, view(Math.sin(a)*m.d, .502, Math.cos(a)*m.d));
        const x = (cx + vx*size)/6, y = (cy + vy*size)/6, r = m.s*size*d/6;
        g.globalAlpha = strength*(1 - .6*smooth((m.d - .9)/.85))*(.15 + .03*Math.sin(elapsed + m.tw));
        g.drawImage(hearts[m.tint], x - r, y - r, r*2, r*2);
      }
      ctx.globalAlpha = 1;
      ctx.drawImage(fog, 0, 0, w*6, h*6);
    };
    ctx.clearRect(0,0,width,height);
    // What the graphics card needs to place the lights this frame, as the canvas loop below works them out.
    const useGpu = waiting || Boolean(gpu?.ok);
    let groundFade = 0, sheet = null;
    const masks = [];   // each gift's shape and depth, for the graphics card
    const u = {angle: state.angle, ts, tc, cx, cy, size, mix, swirl: Math.sin(mix*Math.PI), elapsed, age, building, w, front,
               calm, sw, sh, scy, formMix: formTo ? formMix : 0, ease, hasFrom: Boolean(formFrom), hasTo: Boolean(formTo),
               box: [bx, by, bw, bh]};
    if (galaxy !== (GALAXIES[state.backdrop] ? state.backdrop : 0)) {
      galaxy = GALAXIES[state.backdrop] ? state.backdrop : 0;
      dusts = galaxy && GALAXIES[galaxy].map(c => sprite(c));
      bokehs = galaxy && GALAXIES[galaxy].map(c => sprite(c, "bokeh"));
      hearts = galaxy && GALAXIES[galaxy].map(c => sprite(c, "halo"));
      if (galaxy) gpu?.dusts(GALAXIES[galaxy]);
    }
    const shown = building ? smooth(age/1.6) : 1;
    if (galaxy) {   // the far stars, twinkling, and a few soft out-of-focus ones drifting
      ctx.globalCompositeOperation = "lighter";
      const unit = Math.min(width, height);
      for (const b of BOKEH) glow(bokehs[b.tint], ((b.x + elapsed*.004) % 1.1 - .05)*width, b.y*height, b.r*unit, .55 + .3*Math.sin(elapsed*.5 + b.tw));
      // Most far stars are drawn once into their own layer, at a steady glow; one in five twinkles on top.
      if (fieldKey !== galaxy + "/" + width + "x" + height + useGpu) {
        fieldKey = galaxy + "/" + width + "x" + height + useGpu;
        field = Object.assign(document.createElement("canvas"), {width: Math.ceil(width*ratio), height: Math.ceil(height*ratio)});
        const g = field.getContext("2d");
        g.setTransform(ratio, 0, 0, ratio, 0, 0);
        g.globalCompositeOperation = "lighter";
        FIELD.slice(0, useGpu ? budget.field : 420).forEach((f, i) => { if (i % 5 || i >= 420) { g.globalAlpha = .5; const r = f.s*1.9; g.drawImage(dusts[f.tint], f.x*width - r, f.y*height - r, r*2, r*2); } });
      }
      ctx.globalAlpha = 1;
      ctx.drawImage(field, 0, 0, width, height);
      for (let i = 0; i < 420; i += 5) {
        const f = FIELD[i];
        const beat = (.25 + .75*Math.sin(elapsed*f.sp + f.tw)**2)*.9;
        glow(dusts[f.tint], f.x*width, f.y*height, f.s*2.1, beat);
        if (f.s > 1.5) sparkle(f.x*width, f.y*height, f.s*3.2, beat*.8);
      }
      ctx.globalCompositeOperation = "source-over";
    }
    const blossom = state.backdrop === BLOSSOM, heavy = !blossom && state.snowfall === 3;
    if (blossom) petal(ctx, width, height, elapsed, state.snowfall, false);
    else snow(ctx, width, height, elapsed, state.flakes, state.snowfall);
    if (heavy) big(ctx, width, height, elapsed, false);
    const over = () => {   // the nearest petals and big flakes pass in front of the tree
      if (blossom) petal(ctx, width, height, elapsed, state.snowfall, true);
      sky.near(ctx, glow, gold, sparkle);
      if (heavy) big(ctx, width, height, elapsed, true);
    };
    ctx.globalCompositeOperation = "lighter";
    fireworks(dt, moving);
    sky.draw(ctx, wall, elapsed, width, height, !!state.meteors && moving, glow, lights[3], gold, sparkle);
    ctx.globalCompositeOperation = "lighter";
    view(0, .502, 0);
    const floor = cy + vy*size, flat = 1 + 3.5*Math.abs(ts);   // seen from above or below, the glow on the snow is rounder
    if (galaxy) {   // the galaxy's own heart, old gold stars too many to see one by one
      const heart = (.4 + .6*tree)*shown*(1 - .9*formMix);
      const soft = blossom ? .6 : 1;   // the cherry blossom's is quieter, so its violet shows
      mist(heart);
      glow(hearts[1],cx,floor,size*1.05,.34*heart*soft,size*.17*flat);
      glow(hearts[0],cx,floor,size*.5,.52*heart*soft,size*.085*flat);
    } else if (fir) {   // the tree's warm light on the snow, and a soft shadow under it and each present
      const warm = tree*rise(.9, 0);
      glow(ember,cx,floor + size*.06,size*1.3,.46*warm,size*.34);
      glow(ember,cx,floor + size*.05,size*.8,.4*warm,size*.21);
      glow(cream,cx,floor + size*.05,size*.5,.34*warm,size*.12);
      ctx.globalCompositeOperation = "source-over";
      const shadow = (x, z, r, strength) => {
        const d = view(x*cos + z*sin, .502, z*cos - x*sin), R = r*size*d;
        ctx.save();
        ctx.translate(cx + vx*size, cy + vy*size); ctx.scale(1, .3);
        const soft = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
        soft.addColorStop(0, "rgba(4,8,24," + strength*warm + ")"); soft.addColorStop(.55, "rgba(4,8,24," + strength*.6*warm + ")"); soft.addColorStop(1, "rgba(4,8,24,0)");
        ctx.globalAlpha = 1; ctx.fillStyle = soft; ctx.fillRect(-R, -R, R*2, R*2);
        ctx.restore();
      };
      shadow(0, 0, .34, .5);
      for (const s of spots) shadow(s.x, s.z, s.r*1.25, .6);
      ctx.globalCompositeOperation = "lighter";
    } else {
      glow(halos[1],cx,floor,size*.62,.53*tree*shown,size*.11*flat);
      glow(halos[2],cx,floor,size*.38,.38*tree*shown,size*.05*flat);
    }
    if (!fir) glow(halos[0],cx,cy+size*.2,size*.45,.38*tree*rise(.5, 0),size*.6);
    glow(halos[1],cx,cy,size*.94,.56*mix*(1-formMix),size*.52);
    // The galaxy on the ground, turning with the tree and on its own, the inner stars faster.
    if (galaxy) {
      const fade = shown*(1 - .92*formMix)*(.35 + .65*tree);
      if (useGpu) groundFade = fade;   // drawn with the tree, below
      else for (const q of FLOOR) {
        const a = q.a + state.angle + elapsed*.04*(.4/(q.d + .25));
        const d = view(Math.sin(a)*q.d, .502 + q.y, Math.cos(a)*q.d);
        const x = cx + vx*size, y = cy + vy*size;
        if (x < -9 || x > width + 9 || y < -9 || y > height + 9) continue;
        const edge = 1 - .75*smooth((q.d - .8)/.9);
        glow(dusts[q.tint], x, y, Math.max(1.2, q.s*size*d), fade*edge*(.62 + .38*Math.sin(elapsed*1.2 + q.tw)));
      }
    }
    const swirl = Math.sin(mix*Math.PI);
    // Everything on the tree is drawn in layers between the gifts' depths: a gift covers what's behind it and the
    // lights in front of it glow over it. Lights, garland and baubles share the tree's units for depth (z).
    const layer = (lo, hi) => {
    if (!useGpu) for (let i = 0; i < state.density; i++) {
      const p = points[i];
      let X = p.x*cos + p.z*sin, Y = p.y - .507, Z = p.z*cos - p.x*sin, bend = p.lean, come = 1;
      if (building && tree) {
        // On the ground in the galaxy's arms until its turn, then up round the tree to its place.
        const d = Math.hypot(p.u, p.v), start = .7 + (1 - p.y)*2 + p.phase/tau*.35, turn = .5 + .3/(d + .2);
        come = smooth((age - start)/1.2);
        if (come < 1) {
          const from = Math.atan2(p.v, p.u) + Math.min(age, start)*turn, to = Math.atan2(p.x, p.z);
          const a = from + (((to - from) % tau + tau) % tau + tau)*come + state.angle, r = d*1.05*(1 - come) + Math.hypot(p.x, p.z)*come;
          X = Math.sin(a)*r; Z = Math.cos(a)*r; Y = .502 + (p.y - 1.009)*come; bend *= come;
        }
      }
      const perspective = tree ? view(X, Y, Z) : 1;
      const deep = mix ? fly(...drift(p.sx, p.sy, p.sz, p.phase)) : 1;
      const z = tree*vz + mix*.4*fz;
      if (z <= lo || z > hi) continue;
      const near = Math.max(.1, Math.min(1,.58 + vz*2.25))*come + .85*(1 - come);   // on the ground, all of the galaxy shows
      let px = tree*(cx + size*(vx + bend)) + mix*fx + size*swirl*p.w*.46;
      let py = tree*(cy + size*vy) + mix*fy + size*.35*swirl*(p.u-.5*p.v);
      const flicker = .78 + .22 * Math.sin(elapsed*2.5+p.phase);
      const boost = lit(p.y)*tree;
      let alpha = (tree*near*(.55 + .45*come) + mix*(.62 + .38*Math.min(1, deep))) * flicker;
      let r = Math.max(1.1, p.size * size * (tree*perspective*(.7 + .3*come) + mix*1.75*deep));
      if (formMix && formTo) {   // flying into Celebrate's shape, with a little shimmer
        let [tx, ty] = shapeAt(formTo, i);
        if (formFrom && ease < 1) { const [ox, oy] = shapeAt(formFrom, i); tx = ox + (tx - ox)*ease; ty = oy + (ty - oy)*ease; }
        tx += Math.sin(elapsed*3 + p.phase)*1.2; ty += Math.cos(elapsed*2.6 + p.phase)*1.2;
        px += (tx - px)*formMix; py += (ty - py)*formMix;
        r += (Math.max(1.3, Math.min(p.size*size*.85, Math.min(width, height)*.0055)) - r)*formMix;   // small enough to read on a phone
        alpha += (Math.min(1, 1.15*flicker) - alpha)*formMix;
      }
      const big = i % 28 === 9 ? mix*(1 - formMix) : 0;   // one in 28 is a big soft light while they're scattered
      if (big) { const g = i*.618034 % 1; r += (Math.min(width, height)*(.006 + .02*(p.phase*91.7 % 1)**3)*deep - r)*big; glow(floats[g < .5 ? 0 : g < .72 ? 1 : g < .88 ? 2 : 3], px, py, r*2.2, .3*big*flicker); }
      glow(big > .5 ? floats[1] : lights[p.tint], px, py, r, alpha);
      if (boost > .1) glow(lights[4], px, py, r*1.25, boost*.5);   // the band of light from the star: the lights turn gold
      if (i%83===0) sparkle(px,py,r*1.54,alpha * flicker**4);
    }

    if (tree > 0) {
      // A thin strand with bulbs winding around the outer branches.
      if (!fir) for (let i=0; i<=700; i++) {   // the fir's rope is drawn with it (starlight-fir.js)
        const t = .055+.91*i/700;
        const a = state.angle + t*TURNS*tau;
        const z = Math.cos(a);
        const r = t*.373*wide(t)+.012;
        view(Math.sin(a)*r, t-.512, z*r);
        if (vz <= lo || vz > hi) continue;
        const x = cx + (vx + lean(t))*size;
        const y = cy + vy*size;
        const bright = ((.09 + .88*Math.max(0,z+.14))*tree*Math.min(1,t*3.8) + lit(t)*tree)*rise(t, .7);
        glow(lights[4],x,y,size*.008,bright*.78);
        if (i%7===0) {
          glow(bulb,x,y,size*.043,bright*.84);
          glow(white,x,y,size*.014,bright);
          if (i%35===0) sparkle(x,y,size*.02,Math.min(1,bright));
        }
      }
    }
    // The decorations (starlight-trims.js): each hangs from a gold thread and sways a little, narrower as it turns to
    // the side, and flies out among the stars when they scatter.
    if (hung && painted) for (const kind of KINDS) {
      const n = many(kind, state[kind]), crowd = Math.min(1, Math.sqrt(26/Math.max(1, n)));
      for (const s of hung[kind].slice(0, n)) {
        const a = state.angle + s.a, facing = Math.cos(a), seen = tree*smooth((facing + .06)/.34)*rise(s.t, .9) + mix*(1 - formMix);
        if (seen < .02) continue;
        const far = reach(s.a, s.t)*(fir ? 1.08 : .95);
        const near = view(Math.sin(a)*far, s.t - .507, Math.cos(a)*far), x0 = cx + (vx + lean(s.t))*size, y0 = cy + vy*size, z0 = vz;
        const deep = mix ? fly(...drift(...s.fly, s.phase, .07)) : 1, z = tree*z0 + mix*.4*fz;
        if (z <= lo || z > hi) continue;
        const x = tree*x0 + mix*fx, y = tree*y0 + mix*fy, h = size*LOOK[kind].tall*s.size*crowd*(tree*(spiral ? .8 : 1)*near*(.72 + .34*s.t) + mix*1.1*deep);
        const swing = Math.sin(elapsed*1.3 + s.phase)*.09*tree + mix*Math.sin(elapsed*.5 + s.phase)*.7;
        const wide = kind === "baubles" ? h : h*(tree*(.5 + .5*Math.max(0, facing)) + mix), top = y - h*.5 - h*.16*tree;
        glow(gold, x, y, h*.85, .13*seen);
        ctx.globalCompositeOperation = "source-over";
        ctx.save();
        ctx.translate(x, top);
        ctx.rotate(swing);
        if (tree > .5) { ctx.globalAlpha = .75*seen*tree; ctx.fillStyle = "#f3d38a"; ctx.fillRect(-.5, 0, 1, h*.2); }
        ctx.globalAlpha = Math.min(1, seen);
        const [sx, sy, side] = cell(s.pic);
        ctx.drawImage(painted, sx, sy, side, side, -wide/2, h*.16*tree, wide, h);
        ctx.restore();
        if (useGpu && seen > .6) masks.push({x: x - wide/2, y: top + h*.16*tree, w: wide, h, z, trim: true, spin: [swing, x, top], uv: share(s.pic)});
        ctx.globalCompositeOperation = "lighter";
      }
    }
    };

    // Each gift hangs inside the outer branches at its height, projected exactly as a light there would be: smaller
    // near the narrow top, as real ornaments are, and far enough in that its sides stay within the tree.
    // Gifts 7 to 12 sit across the tree from the first six; only the first state.count show.
    const few = state.count > 8 ? .88 : 1;
    const places = gifts.map((button,i) => {
      const shown = i < state.count;
      button.hidden = !shown;
      if (!shown) return {shown};
      let [h, at] = PLACES[i];
      let a = state.angle + (spiral ? h*TURNS*tau : at);
      let grow = .62 + .45*h;
      const half = giftSize*.56*grow*few*.6/size;
      let r = Math.max(.015, (.394*h + .011)*wide(h)*.92 - half);
      if (fir) r = (.39*h + .011)*wide(h) + .035;   // a photo hangs in front of the needles
      // Circling the tree (Tree settings, Photos; WrapPlay's 漂浮环绕): an even ring round its middle, bobbing a little.
      if (state.ring) {
        h = .5 + .07*Math.sin(i*2.1 + elapsed*.8);
        a = state.angle*1.0 + i*tau/state.count + .3;
        r = .52;
        grow = .95;
      }
      const perspective = view(Math.sin(a)*r, h-.507, Math.cos(a)*r);
      const limit = cx - giftSize*.62;
      const tx = cx + Math.min(limit, Math.max(-limit, vx*size)) + lean(h)*size, ty = cy + vy*size, tz = vz;
      // Scattered, the gifts fly out with the stars, bigger, and tumble as they go (the owner, 2026-12-20).
      const deep = mix ? fly(...drift(...FLIGHT[i], i*1.7 + .4, .07)) : 1;
      const x = tree*tx + mix*fx, y = tree*ty + mix*fy, z = tree*tz + mix*.4*fz;
      const g = rise(h, 1), pop = g*(1 + .3*Math.sin(g*Math.PI));   // each gift pops in as the lights reach it
      const scale = (tree*perspective*grow*pop + mix*1.2*deep) * few * (1 - formMix);
      const tumble = calm ? 0 : mix;
      const lift = button.matches(":hover,:focus-visible,.aim") ? 1.22 : 1;
      button.style.transform = 'translate('+x+'px,'+y+'px) translate(-50%,-50%) scale('+scale+') rotate('+(Math.sin(a)*9 + tumble*Math.sin(elapsed*.7 + i)*40)+'deg)';
      button.style.zIndex = Math.round(50 + z*100);
      return {shown, x, y, z, scale, lift, size: giftSize*.56, turn: a + tumble*(elapsed*(.6 + .12*(i%4)) + i),
              swing: Math.sin(elapsed*1.6 + i*1.7)*.07*tree, tip: tumble*Math.sin(elapsed*.8 + i*2.1)*.9 + tree*((state.tilt || 0) + rest)*.8,
              roll: tumble*Math.sin(elapsed*.6 + i*1.3)*.7, loose: mix > .3 || !!state.ring,
              shade: tree*(.5 + .5*Math.max(0, Math.min(1, .5 + tz/r*.6))) + mix*(.55 + .45*Math.max(0, Math.min(1, .5 + fz*.5)))};
    });
    // Polaroid frames (Tree settings, Photos): each gift's picture on a white card facing you, in place of its box.
    // The Village always hangs photos, with the presents on the snow (the owner, 2026-12-21: "Photos up, presents down").
    const cards = (state.frame === 1 || state.backdrop === VILLAGE) && state.frames;
    const tiles = cards ? places.map(p => p.shown && p.scale > .01 ? {} : null) : paint?.(places, ratio);
    const order = tiles ? places.map((_,i) => i).filter(i => tiles[i]).sort((a,b) => places[a].z - places[b].z) : [];
    let lo = -Infinity;
    for (const i of [...order, -1]) {
      const hi = i < 0 ? Infinity : places[i].z;
      layer(lo, hi);
      lo = hi;
      if (i < 0) continue;
      const t = tiles[i], p = places[i];
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      if (cards) {
        card(state.frames[i], p);
        const cw = p.size*p.scale*p.lift*1.55;
        masks.push({x: p.x - cw/2, y: p.y - cw*1.18*.42, w: cw, h: cw*1.18, z: p.z, spin: [cardTurn(p), p.x, p.y]});
      } else {
        ctx.drawImage(t.canvas, t.sx, t.sy, t.s, t.s, p.x - t.d/2, p.y - t.d*TOP, t.d, t.d);
        sheet = t.canvas;
        masks.push({x: p.x - t.d/2, y: p.y - t.d*TOP, w: t.d, h: t.d, z: p.z,
                    uv: [t.sx/sheet.width, t.sy/sheet.height, (t.sx + t.s)/sheet.width, (t.sy + t.s)/sheet.height]});
      }
      ctx.globalCompositeOperation = "lighter";
    }
    // The fir and its presents, solid, over what the canvas has; then the lights glow over them.
    const stood = fir && gpu.stand(u, masks);
    if (stood) {
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.drawImage(gpu.canvas, 0, 0, width, height);
    }
    // The graphics card's lights, over all of it at once; a gift's mask hides those behind it.
    if (useGpu && gpu?.draw(u, groundFade, masks, sheet, stood)) {
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 1;
      ctx.drawImage(gpu.canvas, 0, 0, width, height);
    }
    ctx.globalCompositeOperation = "source-over";
    if (formMix > .5) {   // in Celebrate's shapes the star makes way
      if (starButton) starButton.hidden = true;
      over();
      if (moving || building || state.wave || state.turn || state.level || shells.length || sky.busy() || formMix < 1 || formT < 1) invalidate();
      return;
    }
    view(0, fir ? -.542 : -.524, 0);
    // The star lands last, from a little above, and sends the band of light down the tree.
    const land = building ? smooth((age - 3.9)/.55) : 1;
    if (building && !waved && age > 4.3) { waved = true; state.wave = performance.now(); }
    const starY = cy + size*(vy*tree - .2*(1 - land)), starR = Math.max(15,size*.063), starX = cx + lean(0)*size*tree;
    if (w < .3) glow(gold, starX, starY, starR*(3.4 + 4*(.3-w)), (.3-w)*3);
    star(starX, starY, starR*(1 + .5*(1 - land)), elapsed, land);
    over();
    if (starButton) {
      starButton.hidden = tree < .5 || land < .5;
      starButton.style.transform = 'translate('+starX+'px,'+starY+'px) translate(-50%,-50%)';
      starButton.style.width = starButton.style.height = Math.max(44, starR*2.6) + 'px';
    }
    if (moving || building || state.wave || state.turn || state.level || shells.length || sky.busy() || (formMix > 0 && formMix < 1)) invalidate();
  }

  const cardTurn = p => p.swing*1.4 + Math.sin(p.turn)*.08 + (p.tip || 0)*.15;
  // A gift as a polaroid: its picture on a white card, the card's size the box's, turned a little as it swings.
  function card(pic, p) {
    if (!pic || (pic.complete === false) || !(pic.naturalWidth || pic.width)) return;
    const w = p.size*p.scale*p.lift*1.55, h = w*1.18;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(cardTurn(p));
    ctx.shadowColor = "#000a"; ctx.shadowBlur = w*.12; ctx.shadowOffsetY = w*.05;
    ctx.fillStyle = "#fbf7ec";
    ctx.fillRect(-w/2, -h*.42, w, h);
    ctx.shadowColor = "transparent";
    const inset = w*.07, side = w - inset*2;
    const sw = pic.naturalWidth || pic.width, sh = pic.naturalHeight || pic.height, crop = Math.min(sw, sh);
    ctx.drawImage(pic, (sw-crop)/2, (sh-crop)/2, crop, crop, -w/2 + inset, -h*.42 + inset, side, side);
    ctx.globalAlpha = .18*(1 - p.shade);
    ctx.fillStyle = "#000";
    ctx.fillRect(-w/2, -h*.42, w, h);
    ctx.restore();
  }

  function invalidate() {
    if (!pending) pending = requestAnimationFrame(draw);
  }
  new ResizeObserver(resize).observe(canvas);
  resize();
  if (waiting && age >= INTRO) useCard();   // no opening to play: the whole tree in the first frame
  invalidate.measure = resize;
  invalidate.launch = (x, y, big) => { launch(x, y, big); invalidate(); };
  invalidate.sleigh = url => sky.sleigh(url).then(invalidate);          // Extras, Effects
  invalidate.shower = () => { sky.shower(width, height); invalidate(); };
  invalidate.size = () => [width, height];
  // Where the tree stands, in shares of the page: its foot, and how tall it is (scripts/uat/tree_real_galaxy.py).
  invalidate.place = () => ({foot: (center + .502*span)/height, tall: span/height});
  invalidate.busy = () => Boolean(sky.busy());
  // How many points this device draws, and where (scripts/uat/tree_galaxy87k.py reads it).
  invalidate.points = () => gpu?.ok ? {gpu: true, ...gpu.count(), field: budget.field}
                                    : {gpu: false, trees: state.density, grounds: 3000, field: 420};   // an effect is in the sky (scripts/uat/gesture_tree_wrapplay.py reads it)
  return invalidate;
}
