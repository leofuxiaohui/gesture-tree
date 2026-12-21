// The Gesture Tree's extras (the owner, 2026-12-21, from WrapPlay's tree: "build all 8 ... can we add some special
// effects? ... i like these different style with background and themes"): the ornaments beside the baubles, the
// effects in the sky (shooting stars, Santa's sleigh, a shower of stars), petals and gold dust for the scene styles,
// and the shapes the stars fly into for Celebrate. starlight-scene.js draws them on the tree's canvas.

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

// Santa's sleigh and two reindeer as a white glowing outline, drawn once (WrapPlay's 圣诞老人撒礼物).
export function sleighSprite() {
  const [c, g] = canvas(420, 140);
  g.strokeStyle = "#fffaf0"; g.fillStyle = "#fffaf0"; g.lineCap = "round"; g.lineJoin = "round";
  g.shadowColor = "#fff2c4"; g.shadowBlur = 10;
  g.lineWidth = 5;
  // the sleigh: a curled body on a runner, Santa with his sack
  g.beginPath(); g.moveTo(20, 70); g.quadraticCurveTo(22, 104, 60, 104); g.lineTo(130, 104); g.quadraticCurveTo(150, 102, 150, 80);
  g.lineTo(150, 72); g.stroke();
  g.beginPath(); g.moveTo(10, 122); g.lineTo(140, 122); g.quadraticCurveTo(160, 122, 160, 108); g.stroke();
  g.beginPath(); g.moveTo(50, 104); g.lineTo(46, 122); g.moveTo(118, 104); g.lineTo(122, 122); g.stroke();
  g.beginPath(); g.ellipse(70, 60, 26, 22, 0, 0, tau); g.fill();                    // the sack
  g.beginPath(); g.ellipse(116, 62, 15, 20, 0, 0, tau); g.fill();                   // Santa
  g.beginPath(); g.arc(118, 36, 11, 0, tau); g.fill();
  g.beginPath(); g.moveTo(108, 30); g.lineTo(122, 12); g.lineTo(128, 30); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(130, 60); g.lineTo(160, 44); g.stroke();                  // his arm, waving
  // the reins and two reindeer
  g.lineWidth = 2.5; g.beginPath(); g.moveTo(150, 74); g.quadraticCurveTo(220, 92, 300, 76); g.stroke();
  for (const x of [250, 350]) {
    g.lineWidth = 5;
    g.beginPath(); g.ellipse(x, 78, 26, 11, 0, 0, tau); g.fill();
    g.beginPath(); g.moveTo(x + 20, 72); g.lineTo(x + 34, 52); g.stroke();             // neck
    g.beginPath(); g.ellipse(x + 38, 49, 9, 6, -.3, 0, tau); g.fill();              // head
    g.lineWidth = 3;
    g.beginPath(); g.moveTo(x + 34, 44); g.lineTo(x + 28, 28); g.moveTo(x + 30, 34); g.lineTo(x + 22, 30);
    g.moveTo(x + 40, 44); g.lineTo(x + 46, 28); g.moveTo(x + 44, 34); g.lineTo(x + 52, 30); g.stroke();
    g.lineWidth = 4;
    g.beginPath(); g.moveTo(x - 16, 86); g.lineTo(x - 26, 106); g.moveTo(x - 8, 88); g.lineTo(x - 4, 108);
    g.moveTo(x + 10, 88); g.lineTo(x + 20, 104); g.moveTo(x + 18, 86); g.lineTo(x + 30, 100); g.stroke();
  }
  return c;
}

// Petals (Violet nebula) in three tints, and a soft gold grain (Rose galaxy's dust).
export function petalSprites() {
  return ["#e8b6ff", "#c9a2ff", "#ffc4e6"].map(color => {
    const [c, g] = canvas(40);
    g.translate(20, 20);
    const fill = g.createLinearGradient(-14, 0, 14, 0);
    fill.addColorStop(0, color); fill.addColorStop(1, "#ffffffcc");
    g.fillStyle = fill;
    g.beginPath(); g.moveTo(0, -16); g.bezierCurveTo(14, -8, 12, 12, 0, 16); g.bezierCurveTo(-12, 12, -14, -8, 0, -16); g.fill();
    return c;
  });
}

// Falling petals in place of snow: the same amounts as the snow (starlight-snow.js), drifting and turning as they fall.
export function petalfall() {
  const tints = petalSprites();
  const flakes = Array.from({length: 220}, (_, i) => {
    const r = n => Math.abs(Math.sin((i + 1) * 9301.7 + n * 49.3) * 23413.1) % 1;
    return {x: r(1), y: r(2), size: 9 + r(3) * 13, fall: 9 + r(4) * 9, sway: 2 + r(5) * 3, drift: 12 + r(6) * 30,
            spin: (r(7) > .5 ? 1 : -1) * (2 + r(8) * 3), tint: i % 3, alpha: .55 + r(9) * .4};
  });
  return function draw(ctx, width, height, t, amount) {
    if (amount < 0) return;
    const count = Math.round([60, 34, 150, 100][amount] * Math.min(2.2, Math.max(.7, width * height / 700000)));
    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    const base = ctx.getTransform();
    for (let i = 0; i < Math.min(count, flakes.length); i++) {
      const f = flakes[i], local = t + f.y * f.fall, k = (local / f.fall) % 1;
      const x = f.x * width + Math.sin(local / f.sway * tau / 2) * f.drift - k * width * .12;
      const y = k * (height + 40) - 20;
      ctx.globalAlpha = f.alpha;
      ctx.translate(x, y); ctx.rotate(local * f.spin * .4); ctx.scale(1, .55 + .45 * Math.abs(Math.sin(local * 1.3 + i)));
      ctx.drawImage(tints[f.tint], -f.size / 2, -f.size / 2, f.size, f.size);
      ctx.setTransform(base);
    }
    ctx.restore();
  };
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
          const w = Math.min(380, width * .42), h = w / 3;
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
