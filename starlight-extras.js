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

// Ornaments, each drawn once at 96 px and then painted at its size: a stocking and a gingerbread man, in flat colors
// with a soft shine, so they read at 14 px on a phone. (Candy canes and snowflakes came off the tree on 2026-12-21, the
// owner: "remove snowflake and candy canes"; the cane still falls from the sleigh.)
function ornamentSprites() {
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
  return out;
}

// What Santa throws out (the owner, 2026-12-21: "make santa throw out more stuff related to christmas"): sixteen things,
// each drawn once at 96 px: presents, a candy cane, a stocking, a gingerbread man, a bell, baubles, a star, a wrapped
// sweet, a teddy bear, holly, a mitten, a letter and a snowman.
export function treats() {
  const {canes, stockings, ginger} = ornamentSprites(), out = [];
  const make = paint => { const [c, g] = canvas(96); g.lineCap = g.lineJoin = "round"; paint(g); out.push(c); };
  const disc = (g, x, y, r, color) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, tau); g.fill(); };
  const oval = (g, x, y, rx, ry, turn, color) => { g.fillStyle = color; g.beginPath(); g.ellipse(x, y, rx, ry, turn, 0, tau); g.fill(); };
  for (const [box, lid, ribbon] of [["#c81f33", "#e8394c", "#ffe39a"], ["#23804c", "#35a566", "#ffe39a"], ["#f3ead6", "#fffaf0", "#d8323a"]]) make(g => {
    g.fillStyle = box; g.beginPath(); g.roundRect(16, 38, 64, 50, 5); g.fill();
    g.fillStyle = lid; g.beginPath(); g.roundRect(11, 28, 74, 18, 5); g.fill();
    g.fillStyle = ribbon; g.fillRect(42, 28, 12, 60);
    oval(g, 34, 20, 15, 9, .5, ribbon); oval(g, 62, 20, 15, 9, -.5, ribbon); disc(g, 48, 25, 6, "#fff3c4");
  });
  out.push(canes, stockings, ginger);
  make(g => {   // a bell with a red bow
    const gold = g.createLinearGradient(20, 0, 76, 0);
    gold.addColorStop(0, "#c98518"); gold.addColorStop(.4, "#ffe59a"); gold.addColorStop(1, "#d99423");
    disc(g, 48, 82, 8, "#b87412");
    g.fillStyle = gold; g.beginPath(); g.moveTo(48, 20); g.bezierCurveTo(74, 22, 68, 58, 82, 74); g.lineTo(14, 74); g.bezierCurveTo(28, 58, 22, 22, 48, 20); g.fill();
    g.fillStyle = "#fff0b8"; g.beginPath(); g.roundRect(12, 70, 72, 8, 4); g.fill();
    oval(g, 35, 17, 14, 8, .45, "#d8263a"); oval(g, 61, 17, 14, 8, -.45, "#d8263a"); disc(g, 48, 20, 6, "#ff5c6c");
  });
  for (const [deep, light] of [["#a5142a", "#ff6a78"], ["#1d5fae", "#8fd0ff"]]) make(g => {   // a bauble with a gold band
    const ball = g.createRadialGradient(36, 42, 3, 48, 54, 36);
    ball.addColorStop(0, "#fff"); ball.addColorStop(.2, light); ball.addColorStop(1, deep);
    g.fillStyle = "#ffd977"; g.fillRect(40, 12, 16, 12);
    g.strokeStyle = "#ffd977"; g.lineWidth = 3; g.beginPath(); g.arc(48, 9, 5, 0, tau); g.stroke();
    disc(g, 48, 54, 34, ball);
    g.strokeStyle = "#ffe39a"; g.lineWidth = 5; g.beginPath(); g.ellipse(48, 55, 33, 8, 0, 0, Math.PI); g.stroke();
  });
  make(g => {   // a gold star
    g.fillStyle = "#ffd75e"; g.strokeStyle = "#ffd75e"; g.lineWidth = 8;
    g.beginPath(); for (let i = 0; i < 10; i++) { const a = i*tau/10, r = i % 2 ? 17 : 37; g.lineTo(48 + Math.sin(a)*r, 50 - Math.cos(a)*r); } g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#fff3c4"; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i*tau/10, r = i % 2 ? 9 : 20; g.lineTo(48 + Math.sin(a)*r, 50 - Math.cos(a)*r); } g.closePath(); g.fill();
  });
  make(g => {   // a wrapped sweet
    g.fillStyle = "#ff8d9c"; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(48 + s*20, 48); g.lineTo(48 + s*44, 28); g.lineTo(48 + s*38, 48); g.lineTo(48 + s*44, 68); g.closePath(); g.fill(); }
    disc(g, 48, 48, 24, "#fff8ee");
    g.fillStyle = "#e0263a"; for (let i = 0; i < 5; i++) { const a = i*tau/5; g.beginPath(); g.moveTo(48, 48); g.arc(48, 48, 24, a, a + tau/10); g.closePath(); g.fill(); }
  });
  make(g => {   // a teddy bear with a red bow
    const fur = "#b9793f", pale = "#ecc58f";
    for (const s of [-1, 1]) { disc(g, 48 + s*17, 16, 9, fur); disc(g, 48 + s*17, 16, 4.5, pale); oval(g, 48 + s*24, 58, 9, 14, s*-.5, fur); oval(g, 48 + s*15, 84, 12, 9, 0, fur); }
    oval(g, 48, 64, 22, 23, 0, fur); oval(g, 48, 66, 13, 15, 0, pale); disc(g, 48, 29, 21, fur); oval(g, 48, 35, 10, 8, 0, pale);
    disc(g, 40, 26, 2.8, "#2a1a10"); disc(g, 56, 26, 2.8, "#2a1a10"); oval(g, 48, 32, 3.6, 2.6, 0, "#2a1a10");
    oval(g, 39, 50, 9, 5.5, .3, "#e0263a"); oval(g, 57, 50, 9, 5.5, -.3, "#e0263a"); disc(g, 48, 50, 4, "#ff6a78");
  });
  make(g => {   // holly: two leaves and three berries
    for (const s of [-1, 1]) {
      g.save(); g.translate(48, 56); g.rotate(s*1.05);
      g.fillStyle = s < 0 ? "#1f8a4c" : "#2ea35e"; g.beginPath(); g.moveTo(0, 0);
      for (const [x, y] of [[13, -10], [9, -18], [15, -28], [7, -36], [0, -50], [-7, -36], [-15, -28], [-9, -18], [-13, -10]]) g.lineTo(x, y);
      g.closePath(); g.fill();
      g.strokeStyle = "#a9e6be"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -4); g.lineTo(0, -42); g.stroke(); g.restore();
    }
    for (const [x, y] of [[40, 58], [56, 58], [48, 70]]) { disc(g, x, y, 9, "#d8202f"); disc(g, x - 3, y - 3, 2.6, "#ffb3b8"); }
  });
  make(g => {   // a mitten
    g.fillStyle = "#2f79c4"; g.beginPath(); g.roundRect(26, 14, 38, 58, 19); g.fill(); oval(g, 70, 50, 9, 17, .55, "#2f79c4");
    g.fillStyle = "#fff8ee"; g.beginPath(); g.roundRect(21, 66, 48, 18, 8); g.fill();
    g.strokeStyle = "#fff8ee"; g.lineWidth = 3; for (let i = 0; i < 3; i++) { const a = i*Math.PI/3; g.beginPath(); g.moveTo(45 - Math.cos(a)*12, 40 - Math.sin(a)*12); g.lineTo(45 + Math.cos(a)*12, 40 + Math.sin(a)*12); g.stroke(); }
  });
  make(g => {   // a letter to Santa, sealed with a heart
    g.fillStyle = "#fffaf0"; g.beginPath(); g.roundRect(8, 24, 80, 54, 5); g.fill();
    g.strokeStyle = "#d9c7a4"; g.lineWidth = 3; g.beginPath(); g.moveTo(11, 28); g.lineTo(48, 56); g.lineTo(85, 28); g.stroke();
    g.fillStyle = "#e0263a"; g.beginPath(); g.moveTo(48, 68); g.bezierCurveTo(28, 54, 38, 40, 48, 50); g.bezierCurveTo(58, 40, 68, 54, 48, 68); g.fill();
  });
  make(g => {   // a snowman
    disc(g, 48, 68, 23, "#f4f9ff"); disc(g, 48, 36, 16, "#ffffff");
    g.strokeStyle = "#d8263a"; g.lineWidth = 7; g.beginPath(); g.moveTo(35, 49); g.quadraticCurveTo(48, 55, 61, 49); g.lineTo(65, 63); g.stroke();
    g.fillStyle = "#25304a"; g.fillRect(36, 4, 24, 16); g.beginPath(); g.roundRect(29, 18, 38, 5, 2); g.fill();
    disc(g, 42, 34, 2.4, "#25304a"); disc(g, 54, 34, 2.4, "#25304a"); disc(g, 48, 66, 2.6, "#25304a"); disc(g, 48, 77, 2.6, "#25304a");
    g.fillStyle = "#ff8a2a"; g.beginPath(); g.moveTo(47, 37); g.lineTo(62, 41); g.lineTo(47, 42); g.fill();
  });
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

// A falling star, once sharp and once soft (close to you, out of focus): five rounded points, folded along each, in gold.
function fallingStars() {
  const draw = blur => {
    const [c, g] = canvas(96), p = Array.from({length: 10}, (_, i) => { const a = i*tau/10, r = i % 2 ? 14.5 : 31; return [48 + Math.sin(a)*r, 48 - Math.cos(a)*r]; });
    if (blur) g.filter = "blur(3px)";
    g.lineJoin = "round"; g.lineWidth = 5; g.strokeStyle = "#f6bd4e";
    g.beginPath(); p.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x, y)); g.closePath(); g.stroke();
    p.forEach(([x, y], i) => {
      const [x2, y2] = p[(i + 1) % 10];
      g.fillStyle = g.strokeStyle = i % 2 ? "#ffe9b0" : "#eda83a"; g.lineWidth = .8;
      g.beginPath(); g.moveTo(48, 48); g.lineTo(x, y); g.lineTo(x2, y2); g.closePath(); g.fill(); g.stroke();
    });
    return c;
  };
  return [draw(false), draw(true)];
}

// The effects in the sky. Shooting stars go now and then while switched on; the sleigh and the star shower play once
// when pressed. The lights draw with "lighter" so they glow; with less motion the sleigh glides slower, its reindeer
// still, and nothing streaks.
export function effects(calm) {
  let team = null, bag = null;
  const meteors = [], drops = [], glitter = [];
  let stars = null;
  function falling(ctx, d, glow, gold, sparkle) {
    if (d.t < 0) return;
    ctx.globalCompositeOperation = "lighter";
    if (d.landed) {   // a soft light spreads where it came down
      const k = d.landed/1.1;
      glow(gold, d.x, d.y, d.r*(2 + 5*k), .7*(1 - k)**2, d.r*(.8 + 1.4*k));
      return;
    }
    const fade = Math.min(1, d.t/.7)*(calm ? Math.max(0, Math.min(1, 7 - d.t)) : 1), beat = .72 + .28*Math.sin(d.t*(d.five ? 2.4 : 7) + d.sway);
    glow(gold, d.x, d.y, d.r*3.4, .42*fade*beat);
    if (!d.five) { sparkle(d.x, d.y, d.r*1.5, fade*beat); return; }
    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = fade*(d.soft ? .62 : .7 + .3*d.near);
    ctx.translate(d.x, d.y);
    ctx.rotate(Math.sin(d.turn)*.7);
    ctx.scale(calm ? 1 : .35 + .65*Math.abs(Math.cos(d.turn*1.3)), 1);   // it turns over as it falls
    ctx.drawImage(d.soft ? stars[1] : stars[0], -d.r*1.5, -d.r*1.5, d.r*3, d.r*3);
    ctx.restore();
    ctx.globalCompositeOperation = "lighter";
  }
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
      bag ||= treats();
      ride = {t: 0, dir: Math.random() < .5 ? 1 : -1, gifts: [], dust: [], owed: 0, toss: 0, next: Math.floor(Math.random()*bag.length)};
    },
    // Golden stars drift down for about 12 seconds (the owner, 2026-12-22: "make star shower nicer"; "Gentle golden
    // rain"): five-pointed ones that turn as they fall and small ones that twinkle, each leaving glitter behind it, the
    // near ones bigger, softer and faster, with a glow where each lands.
    shower(width, height) {
      if (drops.length > 160) return;
      stars ||= fallingStars();
      for (let i = Math.round(Math.min(84, Math.max(40, width*height/12500))); i--;) {
        const near = Math.random()**1.5;
        drops.push({near, x: Math.random()*width, y: -30, t: -Math.random()*6.2, v: height*(.125 + .1*near)*(calm ? .35 : 1),
                    r: (4 + 15*near)*Math.min(1.1, Math.max(.72, width/1100)), sway: Math.random()*tau, turn: Math.random()*tau, spin: (Math.random() - .5)*1.6,
                    floor: height*(.8 + .15*near), five: near > .16, soft: near > .86, owed: 0, landed: 0, top: calm ? Math.random()*height*.7 : 0});
      }
    },
    // The stars nearest you, in front of the tree.
    near(ctx, glow, gold, sparkle) { for (const d of drops) if (d.near > .62) falling(ctx, d, glow, gold, sparkle); },
    busy: () => meteors.length || drops.length || glitter.length || ride,
    draw(ctx, dt, elapsed, width, height, on, glow, light, gold, sparkle) {
      // shooting stars: one every 2.5 to 5 s, slow enough to follow (the owner, 2026-12-22: "make shooting stars slower")
      if (on && !calm && elapsed > nextMeteor) {
        const dir = Math.random() < .5 ? -1 : 1;
        meteors.push({x: width * (.15 + .7 * Math.random()), y: height * (.03 + .25 * Math.random()), dir, t: 0,
                      len: 130 + Math.random() * 150, life: 2.2 + Math.random() * 1.1, v: 170 + Math.random() * 130});
        nextMeteor = elapsed + 2.5 + Math.random() * 2.5;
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
      // the star shower: each star falls, sways and leaves glitter, and the far ones are drawn here, behind the tree
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.t += dt;
        if (d.t < 0) continue;
        if (d.top) { d.y = d.top; d.top = 0; }
        if (d.landed) { if ((d.landed += dt) > 1.1) drops.splice(i, 1); continue; }
        if (calm && d.t > 7) { drops.splice(i, 1); continue; }
        d.y += d.v*dt; d.x += Math.cos(d.t*.9 + d.sway)*(8 + 16*d.near)*dt; d.turn += d.spin*dt;
        if (d.y > d.floor) { d.landed = .001; continue; }
        if (!calm) for (d.owed += dt*(5 + 9*d.near); d.owed > 1; d.owed--)
          glitter.push({x: d.x + (Math.random() - .5)*d.r, y: d.y - d.r*Math.random(), t: 0, life: .8 + Math.random()*1.1, r: .7 + Math.random()*1.1*(.6 + d.near), beat: Math.random()*tau});
      }
      for (let i = glitter.length - 1; i >= 0; i--) {
        const g = glitter[i];
        g.t += dt; g.y += 9*dt;
        if (g.t > g.life) { glitter.splice(i, 1); continue; }
        const fade = (1 - g.t/g.life)*(.55 + .45*Math.sin(g.t*13 + g.beat));
        glow(gold, g.x, g.y, g.r*3.4, .5*fade); glow(light, g.x, g.y, g.r*1.2, fade);
      }
      for (const d of drops) if (d.near <= .62) falling(ctx, d, glow, gold, sparkle);
      // Santa's sleigh: over the sky in 8 s (15 with less motion), stardust streaming from its
      // runners and the hooves, dropping presents that fall and fade
      if (ride) {
        const span = calm ? 15 : 8;
        ride.t += dt;
        const k = ride.t / span;
        if (k > 1 && !ride.gifts.length && !ride.dust.length) ride = null;
        else {
          // Smaller since 2026-12-21 (the owner: "make santa sleigh smaller"): it was .6 of the page, 430 to 860.
          const w = Math.min(500, Math.max(236, width * .36)), size = w / LONG;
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
            // He throws them out all the way over the sky, up and behind him, one of each before any comes again.
            if (k > .06 && k < .97) for (ride.toss += dt * (calm ? 2.2 : 6.5); ride.toss > 1; ride.toss--) {
              const [gx, gy] = place(-600 + Math.random()*300, -90 + Math.random()*110);
              ride.gifts.push({x: gx, y: gy, vx: ride.dir * (60 - Math.random()*190), vy: calm ? 0 : -50 - Math.random()*110, t: 0,
                               kind: ride.next++ % bag.length, r: (15 + Math.random()*8)*Math.min(1.15, Math.max(.85, width/1100)),
                               turn: Math.random()*6, spin: calm ? 0 : (Math.random() - .5)*3.4});
            }
          }
          for (let j = ride.gifts.length - 1; j >= 0; j--) {
            const g = ride.gifts[j];
            g.t += dt; g.vy = Math.min(230, g.vy + 170 * dt); g.vx *= Math.exp(-dt * .7);
            g.x += g.vx * dt; g.y += g.vy * dt; g.turn += g.spin * dt;
            const fade = Math.min(1, g.t * 6, (height * .97 - g.y) / (height * .12));   // they fall to the ground and fade as they land
            if (g.y > height * .97) { ride.gifts.splice(j, 1); continue; }
            glow(gold, g.x, g.y, g.r * 1.9, .38 * fade);
            ctx.globalCompositeOperation = "source-over";
            ctx.globalAlpha = Math.max(0, fade);
            ctx.save();
            ctx.translate(g.x, g.y); ctx.rotate(Math.sin(g.turn) * .6);
            ctx.drawImage(bag[g.kind], -g.r, -g.r, g.r * 2, g.r * 2);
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
  for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) if (data[(y * w + x) * 4 + 3] > 120)
    pts.push((x + (Math.abs(Math.sin(x*12.9 + y*78.2)*43758.5) % 1 - .5)*step*1.1) / w, (y + (Math.abs(Math.sin(x*39.3 + y*11.1)*24634.6) % 1 - .5)*step*1.1) / h);   // off the grid, as stars are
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
