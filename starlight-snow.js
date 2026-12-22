// The card maker's snow (web/tools/card-art.js and card.css), drawn on the tree's canvas so a saved picture keeps it
// (the owner, 2026-12-20: "leverage the snowfall size and amount from card maker"). The same crystals, powder,
// sizes, amounts and paces; tests/test_starlight.py checks they still match the card maker's. Only Blizzard brings
// the wind, so Medium and Steady, the start (the owner, 2026-12-20), fall nearly straight down.

// In the card maker's link order: Small, Medium, Large, Tiny, Huge and Steady, Light, Blizzard, Heavy.
export const SIZES = [.6,1.3,3,.3,7];
export const AMOUNTS = [1.5,.8,3.5,2.5];
export const PACE = [1,1.25,.34,.7];
export const SIZE_NAMES = ["Small", "Medium", "Large", "Tiny", "Huge"];
export const AMOUNT_NAMES = ["Steady", "Light", "Blizzard", "Heavy"];
export const NONE = -1;   // the tree's own: no snow (the card maker has a switch for it)

const repeat = (n, fn) => Array.from({length: n}, (_, i) => fn(i)).join("");
// One cut repeated six ways, with a fleck of gold foil in the middle (as card-art.js's snowCrystals).
const ARMS = [
  '<path d="M0-2V-18M-5-14L0-9 5-14M-3-8L0-5 3-8M0-6L5.2-3"/>',
  '<path d="M0-3V-16M-4-11L0-7 4-11"/><path fill="#fffdf6" d="M0-18L1.7-15 0-12-1.7-15Z"/>',
  '<path d="M0-2V-9L-2.5-12 0-18 2.5-12 0-9M0-5L5-8.66 4.33-2.5"/>',
  '<path d="M0-2V-13M-4-11L0-7 4-11"/><path fill="#fffdf6" stroke="none" d="M0-11C-9-17-2-20 0-17C2-20 9-17 0-11"/>',
];
export const CRYSTALS = ARMS.map(arm => `<g fill="none" stroke="#fffdf6" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
    ${repeat(6, i => `<g transform="rotate(${i*60})">${arm}</g>`)}
    <circle r="2.6" fill="#ffe7a5" stroke-width="1.2"/></g>`);

// Stable positions for reduced motion and saved pictures: three soft grains of powder per crystal, with nearer
// flakes falling faster and swaying farther (card-art.js's snowflake).
export function snowflake(i) {
  const seed = n => Math.abs(Math.sin((i+1)*16807.316 + n*73) * 20315.917) % 1;
  const crystal = i%4===0 ? (i/4)%CRYSTALS.length : -1;
  const depth = seed(1);
  return {
    crystal, x: (i*.5701+.069)%1, y: (i*.153+.196+.12*seed(2))%1,
    width: crystal>=0 ? (6+depth*8)*(i<48 ? 1 : .72) : 4+depth*5,
    opacity: crystal>=0 ? .65+depth*.35 : .54+depth*.45,
    fall: 24-depth*9+seed(3)*4, sway: 4+seed(4)*5, drift: 8+depth*20,
    spin: (seed(5)>.5 ? 1 : -1)*(24+seed(6)*26),
  };
}

// The card's stage holds 46 flakes at Steady; a bigger screen holds more, so the snow looks as thick.
const CARD_AREA = 300000;
const FLAKES = Array.from({length: 480}, (_, i) => snowflake(i));

function picture(svg, size) {
  const image = new Image(size, size);
  image.src = "data:image/svg+xml," + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -20 40 40" width="${size}" height="${size}">${svg}</svg>`);
  return image;
}

export function snowfall() {
  const crystals = CRYSTALS.map(svg => picture(svg, 96));
  const powder = document.createElement("canvas");
  powder.width = powder.height = 32;
  const p = powder.getContext("2d"), fade = p.createRadialGradient(16,16,0,16,16,16);
  fade.addColorStop(.12, "#fffdf6"); fade.addColorStop(.4, "#fffdf6b0"); fade.addColorStop(1, "#fffdf600");
  p.fillStyle = fade; p.fillRect(0,0,32,32);
  // Wind carries fine snow through the gaps (Blizzard only): one seamless tile, in two scales.
  let flurry;
  function tile(ctx) {
    if (flurry) return flurry;
    const c = document.createElement("canvas");
    c.width = c.height = 448;
    const g = c.getContext("2d");
    g.strokeStyle = "#fffdf6"; g.lineCap = "round";
    for (let i = 0; i < 148; i++) {
      const rand = n => Math.abs(Math.sin(i*43+n)*15731) % 1;
      const x = 2+Math.floor(440*rand(1)), y = 2+Math.floor(440*rand(2));
      const dx = Math.round(3*rand(3)**3), dy = dx+1;
      g.globalAlpha = .4+i%7*.09; g.lineWidth = 1+i%5*.5;
      g.beginPath(); g.moveTo(x,y); g.lineTo(x+dx,y+dy); g.stroke();
    }
    return flurry = ctx.createPattern(c, "repeat");
  }

  // t: seconds of motion so far (it stops while the tree is paused, so the flakes rest where they are).
  return function draw(ctx, width, height, t, size, amount) {
    if (amount < 0) return;
    const pace = PACE[amount], scale = SIZES[size], blizzard = amount === 2;
    const unit = Math.min(1, Math.max(.68, width*.0018)), swingUnit = Math.min(width*.0018, 1);
    const count = Math.min(FLAKES.length, Math.round(46*AMOUNTS[amount]*Math.min(4, Math.max(1, width*height/CARD_AREA))));
    const grain = Math.min(1.85, Math.sqrt(scale));
    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    const base = ctx.getTransform();
    for (let i = 0; i < count; i++) {
      const f = FLAKES[i], crystal = f.crystal >= 0;
      const d = crystal ? f.width*scale*unit : f.width*grain;
      const fall = f.fall*pace, local = t + f.y*fall;
      const k = (local/fall) % 1;
      const wind = !blizzard ? 0 : crystal ? Math.min(height*.1, width*.09) : Math.min(height*.22, width*.24);
      const half = f.sway/2*pace, sway = -Math.cos(Math.PI*local/half);
      let x = (blizzard && !crystal ? f.x*(width + 2*wind) - wind : f.x*width) + (2*k-1)*wind + sway*f.drift*swingUnit;
      const y = k*(height + d) - d/2;
      ctx.globalAlpha = f.opacity*(.85 + .15*sway);
      if (!crystal) { ctx.drawImage(powder, x-d/2, y-d/2, d, d); continue; }
      const image = crystals[f.crystal];
      if (!image.complete) continue;
      const turn = Math.sign(f.spin)*(local/(Math.abs(f.spin)*pace) % 1)*Math.PI*2;
      ctx.translate(x, y); ctx.rotate(turn);
      ctx.drawImage(image, -d/2, -d/2, d, d);
      ctx.setTransform(base);
    }
    if (blizzard) {
      const gust = (1 - Math.cos(Math.PI*t/2.4))/2;
      for (const [side, period, alpha] of [[448, 4.5, 1], [644, 3.1, .7]]) {
        const pattern = tile(ctx), shift = (t/period % 1)*side;
        pattern.setTransform(new DOMMatrix().translate(shift - 36 + 72*gust, shift).scale(side/448));
        ctx.globalAlpha = alpha*(.52 + .43*gust);
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, width, height);
      }
    }
    ctx.restore();
  };
}

// Heavy's big flakes (the owner, 2026-12-21, of a galaxy tree's: "for heavy snow, can we add bigger snowflake like pic
// 3?"): a few large silver crystals, each with its own fine branches, sinking slowly and turning, some behind the tree
// and some in front of it.
function crystal(kind) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  g.translate(128, 128);
  g.lineCap = g.lineJoin = "round";
  // [how far out, how long, how it leans] of each pair of side branches, longest in the middle, as a real one grows
  const pairs = [[[.24, .17], [.42, .27], [.6, .2], [.76, .12]], [[.3, .13], [.46, .3], [.68, .24], [.84, .1]],
                 [[.2, .2], [.36, .16], [.54, .28], [.72, .18], [.86, .09]]][kind];
  const arm = () => {
    g.beginPath();
    g.moveTo(0, 0); g.lineTo(0, -114);
    for (const [at, long] of pairs) for (const side of [-1, 1]) {
      const y = -118*at, dx = side*118*long*.8, dy = -118*long*.62;
      g.moveTo(0, y); g.lineTo(dx, y + dy);
      if (long > .15) { g.moveTo(dx*.55, y + dy*.55); g.lineTo(dx*.6, y + dy*.55 - 118*long*.36); }   // a twig on the branch
    }
    g.stroke();
  };
  for (const [width, color, blur] of [[7, "#7f93b455", 9], [4.6, "#a9b8d2cc", 0], [1.7, "#f4f8ff", 0]]) {
    g.lineWidth = width; g.strokeStyle = color; g.shadowColor = "#cfe0ff"; g.shadowBlur = blur;
    for (let i = 0; i < 6; i++) { g.rotate(Math.PI/3); arm(); }
    g.beginPath();   // the plate in the middle
    for (let i = 0; i < 6; i++) g.lineTo(Math.sin(i*Math.PI/3)*20, -Math.cos(i*Math.PI/3)*20);
    g.closePath(); g.stroke();
  }
  return c;
}
const spread = (i, n) => Math.abs(Math.sin((i + 1)*127.1 + n*311.7)*43758.5453) % 1;
export function bigFlakes() {
  let art;
  // front: the ones before the tree (every other one), or the ones behind it
  return function draw(ctx, width, height, t, front) {
    art ||= [0, 1, 2].map(crystal);
    const count = Math.round(Math.min(14, Math.max(8, width*height/80000))), unit = Math.min(1, Math.max(.62, width/1100));
    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    const base = ctx.getTransform();
    for (let i = front ? 1 : 0; i < count; i += 2) {
      const near = spread(i, 1), size = (46 + 66*near**1.4)*unit, fall = 44 - 18*near;
      const k = (t/fall + (i*.618034 + .13) % 1) % 1;
      const x = ((i*.381966 + .08 + .06*spread(i, 2)) % 1)*width + Math.sin(t*.22 + i*2)*26*unit;
      ctx.globalAlpha = (.42 + .34*near)*Math.min(1, k*9, (1 - k)*9);
      ctx.translate(x, k*(height + size) - size/2);
      ctx.rotate(i + t*(i % 4 < 2 ? .09 : -.07));
      ctx.scale(1, .8 + .2*Math.cos(t*.3 + i));   // it tips a little as it sinks
      ctx.drawImage(art[i % 3], -size/2, -size/2, size, size);
      ctx.setTransform(base);
    }
    ctx.restore();
  };
}

// Cherry blossom's petals, in place of snow (the owner, 2026-12-21, of WrapPlay's violet tree: "can we add a third theme
// for cherry bloom like pic 5"): notched lilac petals that tumble as they drift, and now and then a whole blossom.
const PETALS = Array.from({length: 150}, (_, i) => ({x: (i*.5701 + .031) % 1, y: (i*.618034) % 1, near: spread(i, 3), fall: 15 + 15*spread(i, 4),
  sway: spread(i, 5)*6.28, turn: (spread(i, 6) - .5)*1.3, flip: .5 + 1.3*spread(i, 7), whole: i % 8 === 3, front: i % 5 === 0}));
function petalPath(g, s) {   // one petal, its foot at 0,0 and its notched tip at -s
  g.beginPath();
  g.moveTo(0, 0);
  g.bezierCurveTo(-s*.52, -s*.22, -s*.5, -s*.82, -s*.15, -s);
  g.lineTo(0, -s*.86);
  g.lineTo(s*.15, -s);
  g.bezierCurveTo(s*.5, -s*.82, s*.52, -s*.22, 0, 0);
  g.closePath();
}
function petalArt() {
  const make = (size, paint) => {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const g = c.getContext("2d");
    g.translate(size/2, size/2);
    paint(g);
    return c;
  };
  const fill = (g, s) => {
    const shade = g.createLinearGradient(0, 0, 0, -s);
    shade.addColorStop(0, "#9a6fe0"); shade.addColorStop(.3, "#c6a6f6"); shade.addColorStop(1, "#f6ecff");
    return shade;
  };
  return {
    petal: make(96, g => {
      g.translate(0, 42);
      petalPath(g, 84); g.fillStyle = fill(g, 84); g.fill();
      g.strokeStyle = "#ffffff55"; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(0, -8); g.quadraticCurveTo(4, -40, 0, -66); g.stroke();
    }),
    blossom: make(160, g => {
      for (let i = 0; i < 5; i++) {
        petalPath(g, 74); g.fillStyle = fill(g, 74); g.fill();
        g.strokeStyle = "#7d58c855"; g.lineWidth = 1.5; g.stroke();
        g.rotate(Math.PI*2/5);
      }
      g.lineCap = "round";
      for (let i = 0; i < 10; i++) {   // the stamens, with a grain of gold on each
        g.rotate(Math.PI*2/10);
        const long = i % 2 ? 20 : 27;
        g.strokeStyle = "#fff3ffcc"; g.lineWidth = 1.6;
        g.beginPath(); g.moveTo(0, -4); g.lineTo(0, -long); g.stroke();
        g.fillStyle = "#ffe3a0"; g.beginPath(); g.arc(0, -long, 2.8, 0, 7); g.fill();
      }
    }),
  };
}
export function petals() {
  let art;
  return function draw(ctx, width, height, t, amount, front) {
    if (amount < 0) return;
    art ||= petalArt();
    const count = Math.min(PETALS.length, Math.round((amount === 3 ? 78 : 34)*Math.min(2, Math.max(.7, width*height/600000))));
    const unit = Math.min(1.1, Math.max(.75, width/1100));
    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    const base = ctx.getTransform();
    for (let i = 0; i < count; i++) {
      const p = PETALS[i];
      if (p.front !== front) continue;
      const k = (t/p.fall + p.y) % 1, size = (p.whole ? 22 + 34*p.near : 11 + 15*p.near)*unit;
      const across = (p.x + k*.22 + 1) % 1.1 - .05;   // the breeze carries them all a little to the right
      ctx.globalAlpha = (.5 + .45*p.near)*Math.min(1, k*12, (1 - k)*12);
      ctx.translate(across*width + Math.sin(t*.8 + p.sway)*18*unit, k*(height + size*2) - size);
      ctx.rotate(p.sway + t*p.turn);
      ctx.scale(1, p.whole ? .72 + .28*Math.cos(t*p.flip*.6 + p.sway) : .25 + .75*Math.abs(Math.cos(t*p.flip + p.sway)));   // it turns over as it falls
      ctx.drawImage(p.whole ? art.blossom : art.petal, -size/2, -size/2, size, size);
      ctx.setTransform(base);
    }
    ctx.restore();
  };
}
