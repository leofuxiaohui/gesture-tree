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
