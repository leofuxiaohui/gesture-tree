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

// Santa's sleigh and his four reindeer (the owner, 2026-12-21, of the gold line drawing before it: "can we make santa
// sleigh looks more real?"): painted pictures, in one sheet (web/art/starlight-sleigh.webp): the sleigh with Santa, and
// a reindeer stretched out and gathered in, the two halves of its gallop. Places in the sheet are in its own pixels; a
// reindeer hangs from the middle of its harness, so it keeps its place in the team whichever way its legs are.
const SLEIGH = {at: [0, 0, 640, 415], hand: [600, 224], hitch: [548, 244]};
const REINDEER = [{at: [646, 70, 430, 279], strap: [244, 160]}, {at: [0, 421, 354, 258], strap: [141, 155]}];
const TEAM = [{x: 942, y: 196, far: true}, {x: 1262, y: 170, far: true}, {x: 890, y: 236}, {x: 1210, y: 210}];   // the far two first, behind
const LONG = 1400, DEER = .88;   // the whole team's length, and a reindeer's size beside the sleigh
function sleighTeam(sheet) {
  // night-lit: a little blue over the paint, more on the far pair
  const [near, far] = [.16, .46].map(k => {
    const [c, g] = canvas(sheet.naturalWidth, sheet.naturalHeight);
    g.drawImage(sheet, 0, 0);
    g.globalCompositeOperation = "source-atop";
    g.fillStyle = `rgba(16,20,58,${k})`; g.fillRect(0, 0, c.width, c.height);
    return c;
  });
  // Draw it with the middle of the team at 0,0, in the sheet's pixels, t seconds into its ride.
  return (g, t, calm) => {
    const deer = TEAM.map((d, i) => {
      const beat = t * 9.5 + i * 1.1, leap = calm ? 1 : Math.sin(beat);   // 1 stretched out, -1 gathered in
      return {...d, y: d.y - (calm ? 0 : 9 * Math.cos(beat)), lean: calm ? 0 : -.07 * Math.cos(beat), out: Math.min(1, Math.max(0, leap * 3 + .5))};
    });
    g.save();
    g.translate(-LONG / 2, -230);
    const strap = (from, to, sag, color, width) => {
      g.strokeStyle = color; g.lineWidth = width; g.lineCap = "round";
      g.beginPath(); g.moveTo(...from); g.quadraticCurveTo((from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + sag, ...to); g.stroke();
    };
    const run = d => {
      g.save(); g.translate(d.x, d.y); g.rotate(d.lean); g.scale(DEER, DEER);
      for (const [pose, k] of [[REINDEER[1], d.out < 1 ? 1 : 0], [REINDEER[0], d.out]]) if (k) {
        const [x, y, w, h] = pose.at;
        g.globalAlpha = k; g.drawImage(d.far ? far : near, x, y, w, h, -pose.strap[0], -pose.strap[1], w, h);
      }
      g.restore();
    };
    const pair = far => {
      const [back, front] = deer.filter(d => Boolean(d.far) === far);
      run(back); run(front);
      strap(SLEIGH.hitch, [back.x - 60, back.y + 18], 14, far ? "#5a2320" : "#8e2f28", 5);   // the traces, from the sleigh to each harness
      strap([back.x + 70, back.y + 6], [front.x - 60, front.y + 18], 10, far ? "#5a2320" : "#8e2f28", 5);
      strap(SLEIGH.hand, [front.x + 78, front.y - 34], 60, far ? "#4a2c1c" : "#7a4a2c", 3.5);   // the reins, from his hand to the front pair
    };
    pair(true);
    const [x, y, w, h] = SLEIGH.at;
    g.save(); g.translate(w / 2, h); g.rotate(calm ? 0 : .018 * Math.sin(t * 3.1)); g.drawImage(near, x, y, w, h, -w / 2, -h, w, h); g.restore();
    pair(false);
    g.restore();
  };
}

// The effects in the sky. Shooting stars go now and then while switched on; the sleigh and the star shower play once
// when pressed. The lights draw with "lighter" so they glow; with less motion the sleigh glides slower, its reindeer
// still, and nothing streaks.
export function effects(calm) {
  let team = null;
  const meteors = [], drops = [];
  let nextMeteor = 0, ride = null;
  return {
    // url: the sleigh's picture, loaded the first time it's asked for
    async sleigh(url) {
      if (!team) {
        const sheet = new Image();
        sheet.src = url;
        await sheet.decode();
        team = sleighTeam(sheet);
      }
      ride = {t: 0, dir: Math.random() < .5 ? 1 : -1, gifts: [], dust: [], owed: 0};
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
      // Santa's sleigh: over the sky in 8 s (15 with less motion), stardust streaming from its
      // runners and the hooves, dropping presents that fall and fade
      if (ride) {
        const span = calm ? 15 : 8;
        ride.t += dt;
        const k = ride.t / span;
        if (k > 1.3) ride = null;
        else {
          const w = Math.min(860, Math.max(430, width * .6)), size = w / LONG;
          // It rides along the Milky Way, low on the left (under the greeting) and high on the right, whichever way it goes.
          const drop = Math.min(height * .3, width * .24);
          const path = k => {
            const x = -w * .6 + (width + w * 1.2) * (ride.dir > 0 ? k : 1 - k);
            return [x, height * .18 + drop * (1 - Math.min(1, Math.max(-.2, x / width))) ** 1.3 + Math.sin(k * 11) * height * .01];
          };
          const [x, y] = path(k), [ax, ay] = path(k + .01), rise = Math.atan2(ay - y, Math.abs(ax - x));
          const place = (u, v) => {   // a point of the team (0 its middle) on the page
            const c = Math.cos(rise), s = Math.sin(rise);
            return [x + ride.dir * (u * c - v * s) * size, y + (u * s + v * c) * size];
          };
          for (let j = ride.dust.length - 1; j >= 0; j--) {
            const p = ride.dust[j];
            p.t += dt; p.x += p.vx * dt; p.y += (p.vy += 16 * dt) * dt;
            if (p.t > p.life) { ride.dust.splice(j, 1); continue; }
            const fade = (1 - p.t / p.life) ** 1.5;
            glow(gold, p.x, p.y, p.r * 4, .75 * fade);
            glow(light, p.x, p.y, p.r * 1.4, fade * (.55 + .45 * Math.sin(p.t * 14 + p.r * 9)));
            if (p.star) sparkle(p.x, p.y, p.r * 3, fade * Math.abs(Math.sin(p.t * 5 + p.r)));
          }
          if (k < 1) {
            glow(gold, x, y + 20 * size, w * .62, .2, w * .24);   // a warm light round the team, so it stands out from the sky
            for (ride.owed += dt * (calm ? 24 : 190); ride.owed > 1; ride.owed--) {
              const hoof = Math.random() < .3;
              const [px, py] = hoof ? place(90 + Math.random() * 560, 100) : place(-LONG / 2 + Math.random() * 540, 178);
              ride.dust.push({x: px, y: py, vx: ride.dir * (30 - Math.random() * 60), vy: -8 + Math.random() * 26, t: 0, life: .8 + Math.random() * 1.8,
                              r: (hoof ? .6 : .8) + Math.random() ** 3 * 2, star: Math.random() < .08});
            }
            ctx.save();
            ctx.globalCompositeOperation = "source-over";
            ctx.globalAlpha = 1;
            ctx.translate(x, y);
            ctx.scale(ride.dir * size, size);
            ctx.rotate(rise);
            team(ctx, ride.t, calm);
            ctx.restore();
            ctx.globalCompositeOperation = "lighter";
            if (Math.random() < dt * 1.6) { const [gx, gy] = place(-560, 40); ride.gifts.push({x: gx, y: gy, vx: -ride.dir * 30, vy: 10, t: 0,
                                                            hue: Math.floor(Math.random() * 3)}); }
          }
          for (let j = ride.gifts.length - 1; j >= 0; j--) {
            const g = ride.gifts[j];
            g.t += dt; g.vy += 90 * dt; g.x += g.vx * dt; g.y += g.vy * dt;
            if (g.t > 2.6) { ride.gifts.splice(j, 1); continue; }
            const fade = 1 - g.t / 2.6;
            glow(gold, g.x, g.y, 20, .5 * fade);
            ctx.globalCompositeOperation = "source-over";
            ctx.globalAlpha = fade;
            ctx.save();   // a small present, tumbling: the box, its lid, a ribbon and a bow
            ctx.translate(g.x, g.y); ctx.rotate(Math.sin(g.t * 2.6 + g.hue) * .5);
            const [box, lid, ribbon] = [["#c81f33", "#e8394c", "#ffe39a"], ["#23804c", "#35a566", "#ffe39a"], ["#f3ead6", "#fffaf0", "#d8323a"]][g.hue];
            ctx.fillStyle = box; ctx.beginPath(); ctx.roundRect(-8, -5, 16, 13, 1.5); ctx.fill();
            ctx.fillStyle = lid; ctx.beginPath(); ctx.roundRect(-9.5, -8, 19, 5, 1.5); ctx.fill();
            ctx.fillStyle = ribbon; ctx.fillRect(-1.5, -8, 3, 16);
            ctx.beginPath(); ctx.ellipse(-3.6, -10.4, 3.8, 2.3, .5, 0, tau); ctx.ellipse(3.6, -10.4, 3.8, 2.3, -.5, 0, tau); ctx.fill();
            ctx.restore();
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
