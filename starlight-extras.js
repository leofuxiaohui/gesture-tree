// The Gesture Tree's extras (the owner, 2026-12-21, from WrapPlay's tree: "build all 8 ... can we add some special
// effects? ... i like these different style with background and themes"): the ornaments beside the baubles, the
// effects in the sky (shooting stars, Santa's sleigh, a shower of stars) and the shapes the stars fly into for
// Celebrate. starlight-scene.js draws them on the tree's canvas.

const tau = Math.PI * 2;

function canvas(w, h = w) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return [c, c.getContext("2d")];
}

// Ornaments, each drawn once at 96 px and then painted at its size: a candy cane, a stocking, a gingerbread man and a
// snowflake, in flat colors with a soft shine, so they read at 14 px on a phone.
export const ORNAMENTS = ["canes", "stockings", "ginger", "snowflakes"];
export function ornamentSprites() {
  const out = {};
  {
    const [c, g] = canvas(96);
    g.lineCap = "round";
    const cane = () => { g.beginPath(); g.moveTo(54, 88); g.lineTo(54, 34); g.arc(40, 34, 14, 0, Math.PI, true); g.lineTo(26, 42); };
    g.lineWidth = 15; g.strokeStyle = "#fff8ee"; cane(); g.stroke();
    g.setLineDash([7, 8]); g.lineWidth = 15; g.strokeStyle = "#e0263a"; cane(); g.stroke();
    g.setLineDash([]); g.lineWidth = 3; g.strokeStyle = "#ffffff99"; g.beginPath(); g.moveTo(50, 84); g.lineTo(50, 36); g.stroke();
    out.canes = c;
  }
  {
    const [c, g] = canvas(96);
    g.fillStyle = "#d42a3c";
    g.beginPath(); g.moveTo(30, 20); g.lineTo(58, 20); g.lineTo(58, 58); g.quadraticCurveTo(80, 60, 78, 74);
    g.quadraticCurveTo(76, 88, 56, 86); g.lineTo(40, 84); g.quadraticCurveTo(28, 82, 30, 66); g.closePath(); g.fill();
    g.fillStyle = "#2f9a5e"; g.beginPath(); g.arc(68, 77, 9, 0, tau); g.fill();
    g.fillStyle = "#fff8ee"; g.beginPath(); g.roundRect(25, 12, 38, 16, 7); g.fill();
    g.fillStyle = "#f2c75c"; g.fillRect(40, 40, 6, 6);
    out.stockings = c;
  }
  {
    const [c, g] = canvas(96);
    g.fillStyle = "#c98243"; g.strokeStyle = "#c98243"; g.lineCap = "round";
    g.beginPath(); g.arc(48, 24, 15, 0, tau); g.fill();
    g.lineWidth = 15;
    for (const [x1, y1, x2, y2] of [[48, 40, 48, 62], [48, 46, 24, 54], [48, 46, 72, 54], [46, 62, 32, 84], [50, 62, 64, 84]]) {
      g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    }
    g.lineWidth = 2.5; g.strokeStyle = "#fff8ee";
    g.beginPath(); g.arc(48, 27, 7, .2, Math.PI - .2); g.stroke();
    g.fillStyle = "#fff8ee"; for (const [x, y] of [[43, 20], [53, 20]]) { g.beginPath(); g.arc(x, y, 2.2, 0, tau); g.fill(); }
    g.fillStyle = "#e0263a"; for (const y of [48, 57]) { g.beginPath(); g.arc(48, y, 3, 0, tau); g.fill(); }
    g.strokeStyle = "#fff8ee"; g.lineWidth = 2;
    for (const [x, y] of [[24, 54], [72, 54]]) { g.beginPath(); g.moveTo(x - 4, y - 4); g.lineTo(x + 4, y + 4); g.stroke(); }
    out.ginger = c;
  }
  {
    const [c, g] = canvas(96);
    g.translate(48, 48); g.lineCap = "round";
    for (const [w, color] of [[9, "#3d8fe0"], [4, "#e9f6ff"]]) {
      g.lineWidth = w; g.strokeStyle = color;
      for (let i = 0; i < 6; i++) {
        g.rotate(tau / 6);
        g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -38);
        g.moveTo(0, -22); g.lineTo(-10, -32); g.moveTo(0, -22); g.lineTo(10, -32); g.stroke();
      }
    }
    out.snowflakes = c;
  }
  return out;
}

// Santa's sleigh and two leaping reindeer in gold (the owner, 2026-12-21: "the santa's sleigh looks too bad - need
// to make it more tasteful and pretty"): soft gold silhouettes with a fine bright edge, and a star at each tip, like
// a constellation. Drawn once, 620 by 170, facing right.
const REINDEER = "M8 50C14 46 20 45 28 46C46 42 66 41 84 44C90 40 94 34 97 28C99 24 103 22 107 23C112 24 118 27 " +
  "124 29C127 30 127 34 123 34C117 35 111 35 106 36C102 41 101 47 101 52C106 54 112 54 118 51L121 54C115 59 107 61 " +
  "99 60C104 64 110 68 113 74L109 76C104 70 97 66 90 63C76 64 60 64 48 62C40 66 28 72 14 78L11 75C22 68 30 63 36 59" +
  "C28 61 18 61 6 62L6 58C14 56 22 54 26 52C18 53 12 53 8 50Z";
const ANTLERS = "M104 24C100 16 94 10 86 6M97 15L93 5M91 10L82 11M108 23C108 14 111 8 117 3M109 13L116 11";
const SLEIGH = "M24 54C16 48 18 38 26 38C33 38 35 47 30 53C33 67 38 78 50 84L140 84C157 84 167 73 171 58" +
  "C150 61 120 63 92 62Z";
const SACK = "M54 62C46 44 54 27 72 22C90 27 98 44 92 62Z";
const SANTA = "M98 62C97 47 104 39 116 39C128 39 136 47 137 62Z";
const HAT = "M107 27C109 15 121 9 133 11C141 13 145 19 147 25L141 23C136 19 128 20 124 27Z";
export function sleighSprite() {
  const [c, g] = canvas(620, 170);
  g.lineCap = "round"; g.lineJoin = "round";
  const stars = [];
  // one shape: a soft gold fill, then a fine bright edge with a little glow
  const shape = (d, at, fill = true) => {
    const path = new Path2D(d);
    g.save(); g.translate(...at);
    if (fill) {
      const body = g.createLinearGradient(0, 0, 0, 100);
      body.addColorStop(0, "#ffdf9a5c"); body.addColorStop(1, "#e7a94a33");
      g.fillStyle = body; g.fill(path);
    }
    g.shadowColor = "#ffc35c"; g.shadowBlur = 6;
    g.strokeStyle = "#ffe7b0"; g.lineWidth = fill ? 1.4 : 1.6; g.stroke(path);
    g.restore();
  };
  const line = (d, at, width = 1.6) => { g.save(); g.translate(...at); g.shadowColor = "#ffc35c"; g.shadowBlur = 6;
    g.strokeStyle = "#ffe7b0"; g.lineWidth = width; g.stroke(new Path2D(d)); g.restore(); };
  // the sleigh: a curled runner, a scrolled body, Santa with his hat falling back, his sack of presents
  const s = [12, 32];
  line("M10 100H160C180 100 188 92 186 82C184 74 174 74 174 82M50 84L44 100M132 84L138 100", s, 1.8);
  shape(SACK, s); shape(SANTA, s); shape(HAT, s);
  g.save(); g.translate(...s); g.shadowColor = "#ffc35c"; g.shadowBlur = 6; g.strokeStyle = "#ffe7b0"; g.lineWidth = 1.4;
  g.fillStyle = "#ffdf9a5c"; g.beginPath(); g.arc(116, 31, 8, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore();
  shape(SLEIGH, s);
  line("M132 50C146 48 158 48 170 48", s, 1.4);   // his arm, out to the reins
  stars.push([s[0] + 147, s[1] + 26, 2.8], [s[0] + 72, s[1] + 21, 2.2], [s[0] + 26, s[1] + 42, 2.2], [s[0] + 180, s[1] + 79, 2.2],
             [s[0] + 10, s[1] + 100, 1.6]);
  // the reins, fine and a little slack
  g.save(); g.globalAlpha = .6; line("M182 80C240 96 290 92 334 82M434 80C460 88 482 86 504 78", [0, 0], 1); g.restore();
  // two reindeer, the second a little ahead and higher
  for (const [x, y] of [[300, 30], [462, 20]]) {
    shape(REINDEER, [x, y]);
    line(ANTLERS, [x, y], 1.4);
    stars.push([x + 86, y + 6, 1.8], [x + 93, y + 5, 1.5], [x + 117, y + 3, 1.8], [x + 82, y + 11, 1.4], [x + 126, y + 32, x < 400 ? 2.6 : 1.4]);
  }
  // the stars: a soft gold glow and a bright point
  for (const [x, y, r] of stars) {
    const glow = g.createRadialGradient(x, y, 0, x, y, r * 3.4);
    glow.addColorStop(0, "#fff7e0"); glow.addColorStop(.3, "#ffd27a88"); glow.addColorStop(1, "#ffc35c00");
    g.fillStyle = glow; g.beginPath(); g.arc(x, y, r * 3.4, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#fffdf6"; g.beginPath(); g.arc(x, y, r * .55, 0, Math.PI * 2); g.fill();
  }
  return c;
}

// The effects in the sky. Shooting stars go now and then while switched on; the sleigh and the star shower play once
// when pressed. Each draws with "lighter" so it glows; with less motion the sleigh glides slower and nothing streaks.
export function effects(calm) {
  const sleigh = sleighSprite();
  const meteors = [], drops = [];
  let nextMeteor = 0, ride = null;
  return {
    sleigh() {
      ride = {t: 0, dir: Math.random() < .5 ? 1 : -1, gifts: []};
    },
    shower(width) {
      for (let i = 0; i < 160; i++) drops.push({x: Math.random() * width, y: -Math.random() * 500 - 20, v: 120 + Math.random() * 260,
                                                r: 1.5 + Math.random() * 3, t: 0, life: 3 + Math.random() * 2.5, sparkle: Math.random() < .2});
    },
    busy: () => meteors.length || drops.length || ride,
    draw(ctx, dt, elapsed, width, height, on, glow, light, gold, sparkle) {
      // shooting stars: one every 1.2 to 3 s, from the upper sky down and to the left or right
      if (on && !calm && elapsed > nextMeteor) {
        const dir = Math.random() < .5 ? -1 : 1;
        meteors.push({x: width * (.15 + .7 * Math.random()), y: height * (.03 + .25 * Math.random()), dir, t: 0,
                      len: 90 + Math.random() * 160, life: .8 + Math.random() * .5, v: 520 + Math.random() * 380});
        nextMeteor = elapsed + 1.2 + Math.random() * 1.8;
      }
      if (!on) nextMeteor = elapsed + .5;
      ctx.globalCompositeOperation = "lighter";
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.t += dt;
        if (m.t > m.life) { meteors.splice(i, 1); continue; }
        const fade = Math.sin(Math.PI * m.t / m.life), dx = m.dir * .82, dy = .57;
        const hx = m.x + dx * m.v * m.t, hy = m.y + dy * m.v * m.t;
        const tail = ctx.createLinearGradient(hx, hy, hx - dx * m.len, hy - dy * m.len);
        tail.addColorStop(0, `rgba(255,250,230,${.95 * fade})`); tail.addColorStop(1, "rgba(255,250,230,0)");
        ctx.globalAlpha = 1; ctx.strokeStyle = tail; ctx.lineWidth = 2.2; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx - dx * m.len, hy - dy * m.len); ctx.stroke();
        glow(light, hx, hy, 6, fade);
      }
      // a shower of stars from the top of the sky
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.t += dt; d.y += d.v * dt * (calm ? .4 : 1);
        if (d.t > d.life || d.y > height + 10) { drops.splice(i, 1); continue; }
        const fade = Math.min(1, (d.life - d.t) / .8) * Math.min(1, d.t / .3);
        glow(gold, d.x, d.y, d.r * 4, .8 * fade);
        glow(light, d.x, d.y, d.r * 1.4, fade);
        if (d.sparkle) sparkle(d.x, d.y, d.r * 2.4, fade * (.6 + .4 * Math.sin(d.t * 18)));
      }
      // Santa's sleigh: across the sky in 7 s (14 with less motion), dropping glowing gifts that fall and fade
      if (ride) {
        const span = calm ? 14 : 7;
        ride.t += dt;
        const k = ride.t / span;
        if (k > 1.25) ride = null;
        else {
          const w = Math.min(560, width * .55), h = w * sleigh.height / sleigh.width;
          const x = ride.dir > 0 ? -w + (width + w * 2) * k : width + w - (width + w * 2) * k;
          const y = height * (.2 - .08 * Math.sin(Math.PI * k)) + Math.sin(ride.t * 3) * 4;
          if (k < 1) {
            ctx.save();
            ctx.globalCompositeOperation = "lighter";
            ctx.globalAlpha = .92;
            ctx.translate(x, y);
            if (ride.dir < 0) ctx.scale(-1, 1);
            ctx.drawImage(sleigh, -w / 2, -h / 2, w, h);
            ctx.restore();
            for (let j = 0; j < 3; j++) glow(light, x - ride.dir * (w * .5 + j * 14), y + h * .3 + j * 3, 3, .7 - j * .2);
            if (Math.random() < dt * 3.2) ride.gifts.push({x: x - ride.dir * w * .3, y: y + h * .2, vx: -ride.dir * 30, vy: 20, t: 0,
                                                            hue: [0, 2, 4][Math.floor(Math.random() * 3)]});
          }
          for (let j = ride.gifts.length - 1; j >= 0; j--) {
            const g = ride.gifts[j];
            g.t += dt; g.vy += 90 * dt; g.x += g.vx * dt; g.y += g.vy * dt;
            if (g.t > 2.6) { ride.gifts.splice(j, 1); continue; }
            const fade = 1 - g.t / 2.6;
            glow(gold, g.x, g.y, 14, .55 * fade);
            ctx.globalCompositeOperation = "source-over";
            ctx.globalAlpha = fade;
            ctx.fillStyle = ["#e0263a", "#2f9a5e", "#f2c75c", "#3d8fe0", "#ffffff"][g.hue];
            ctx.fillRect(g.x - 5, g.y - 5, 10, 10);
            ctx.fillStyle = "#ffe39a";
            ctx.fillRect(g.x - 1, g.y - 5, 2, 10); ctx.fillRect(g.x - 5, g.y - 1, 10, 2);
            ctx.globalCompositeOperation = "lighter";
          }
        }
      }
    },
  };
}

// The shape a line of words or a number makes, as points for the stars to fly to: draw it big on a small canvas and
// keep a point wherever it's inked, on a grid, in a fixed shuffled order. x and y are shares of the box (0 to 1).
export function shapeOf(text, font, width, height) {
  const scale = Math.min(1, 520 / width);
  const w = Math.max(60, Math.round(width * scale)), h = Math.max(40, Math.round(height * scale));
  const [c, g] = canvas(w, h);
  g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle";
  const lines = String(text).split("\n");
  let size = h / lines.length * .82;
  g.font = font(size);
  const widest = Math.max(...lines.map(line => g.measureText(line).width));
  if (widest > w * .92) { size *= w * .92 / widest; g.font = font(size); }
  lines.forEach((line, i) => g.fillText(line, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.05));
  const data = g.getImageData(0, 0, w, h).data, pts = [];
  const step = Math.max(1, Math.round(Math.sqrt(w * h / 20000)));
  for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) if (data[(y * w + x) * 4 + 3] > 120) pts.push(x / w, y / h);
  // shuffle, the same way each time, so the stars spread over the whole shape however many there are
  let seed = 7;
  for (let i = pts.length / 2 - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [pts[2 * i], pts[2 * j]] = [pts[2 * j], pts[2 * i]];
    [pts[2 * i + 1], pts[2 * j + 1]] = [pts[2 * j + 1], pts[2 * i + 1]];
  }
  return new Float32Array(pts);
}
