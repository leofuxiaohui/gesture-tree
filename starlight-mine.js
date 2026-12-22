// The tree a visitor makes their own (the owner, 2026-12-20): the greeting and its season, the settings kept on this
// device, the link that shares the tree, and a picture of it. starlight.js wires these to the page.
export const THEMES = ["pine", "berry", "ice", "gold", "candy", "midnight", "snow", "plum"];
export const SHAPES = ["classic", "tiered", "spiral", "slim", "round", "topiary", "star", "wonky"];   // starlight-scene.js draws each
const KEY = "starlight.settings";
const MAX = 40;   // a greeting's length, so it fits on one line on a phone

// Christmas from 1 to 25 December, New Year from the 26th to 6 January (the owner, 2026-12-21: "can we add new year
// celebration and countdown as well?"), winter the rest of the year; ?season= overrides.
export function season(now = new Date(), asked = new URLSearchParams(location.search).get("season")) {
  if (["winter", "christmas", "newyear"].includes(asked)) return asked;
  const m = now.getMonth(), d = now.getDate();
  if (m === 11) return d > 25 ? "newyear" : "christmas";
  return m === 0 && d <= 6 ? "newyear" : "winter";
}
export const greetingFor = s => ({winter: "Let it snow", newyear: "Happy New Year"})[s] || "Merry Christmas";
// What a tree celebrates (Tree settings, Extras): 1 Christmas, 2 New Year, or 0, by the date.
export const occasionOf = (occasion, now) => occasion === 1 ? "christmas" : occasion === 2 ? "newyear" : season(now);
// The year being welcomed: this one until 6 January, then the next.
export const newYear = (now = new Date()) => now.getFullYear() + (now.getMonth() === 0 && now.getDate() <= 6 ? 0 : 1);

// A greeting is plain words on one line: no control characters, spaces squeezed, at most 40 characters.
export function clean(words) {
  return Array.from(String(words ?? "").replace(/[\u0000-\u001f\u007f-\u009f]/g, " ").replace(/\s+/g, " ").trim())
    .slice(0, MAX).join("").trim();
}

// Version 2 starts fireworks at Few (on a tap); a tree kept before it had Off only because Off was the start then.
// Version 3 starts on the Galaxy (2026-12-21): a tree kept before it had the Village, the classic shape, Steady
// snow, 50 baubles and a color theme because those were the start then, so they go and the new start shows.
// Version 4 (2026-12-21) starts with a slower turn and no decorations: a tree kept before it had 18 and 14 as the start.
// Version 5 (2026-12-22) starts the Galaxy on the classic shape: a tree kept on version 3 or 4 there had the spiral as the start.
const LOOK = ["theme", "backdrop", "lightMain", "lightAccent", "shape", "flakes", "snowfall", "baubles"];
export function saved() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (!s || typeof s !== "object") return {};
    if (![2, 3, 4, 5].includes(s.v)) delete s.fireworks;
    if (![3, 4, 5].includes(s.v)) for (const key of LOOK) delete s[key];
    if (s.v !== 5 && (s.backdrop ?? 1) === 1 && s.shape === "spiral") delete s.shape;
    if (s.v !== 4 && s.v !== 5) for (const [key, start] of [["spin", 18], ["baubles", 14]]) if (s[key] === start) delete s[key];
    return s;
  } catch { return {}; }
}
export function keep(tree) {
  try { localStorage.setItem(KEY, JSON.stringify({...tree, v: 5})); return true; } catch { return false; }
}
export function forget() {
  try { localStorage.removeItem(KEY); } catch { /* private mode */ }
}

// A shared tree travels in the address's #: colors, gifts and greeting, and whatever isn't the usual: the shape,
// fireworks, snowflakes, snowfall, music, lights and spin, so a friend sees the tree as you made it. Photos never
// do: they stay on your device (Save playable tree carries them in a file).
export const FIREWORKS = 25;
// Link letter, the tree's key, its usual value, and the values it may take.
const MORE = [["n", "flakes", 1, v => [0, 1, 2, 3, 4].includes(v)], ["w", "snowfall", 0, v => [-1, 0, 1, 2, 3].includes(v)],
              ["t", "tune", -1, v => Number.isInteger(v) && v >= -1 && v < 40],
              ["l", "density", 8000, v => v >= 2000 && v <= 12000 && v % 500 === 0],
              ["r", "spin", 18, v => Number.isInteger(v) && v >= 0 && v <= 100],
              // from WrapPlay's tree (the owner, 2026-12-21): the ornaments, the scene's style, the photos, the effects
              // (k and x were candy canes and snowflakes, cut 2026-12-21: a link that has them opens without)
              ...[["b", "baubles", 50], ["o", "stockings", 0], ["j", "ginger", 0]]
                .map(([k, key, usual]) => [k, key, usual, v => Number.isInteger(v) && v >= 0 && v <= 100]),
              ["d", "backdrop", 0, v => [0, 1, 2, 3, 4].includes(v)], ["h", "ring", 0, v => [0, 1].includes(v)],
              ["p", "frame", 0, v => [0, 1].includes(v)], ["e", "meteors", 0, v => [0, 1].includes(v)],
              ["y", "countdown", 1, v => [0, 1].includes(v)], ["z", "occasion", 0, v => [0, 1, 2].includes(v)]];
// Your own light colors, as six hex digits ("" is the colors' own).
const COLORS = [["a", "lightMain"], ["u", "lightAccent"]];
// What a link leaves out, it has as these (the start before 2026-12-21: a link never names the usual), so a sent tree
// opens as it was made, whatever this page starts with now.
export const USUAL = {theme: "pine", shape: "classic", count: 6, fireworks: FIREWORKS, lightMain: "", lightAccent: "",
                      ...Object.fromEntries(MORE.map(([, key, usual]) => [key, usual]))};
export const hex = v => /^#[0-9a-f]{6}$/.test(String(v)) ? String(v) : "";
export function fromLink(hash = location.hash) {
  const q = new URLSearchParams(hash.replace(/^#/, "")), out = {};
  if (THEMES.includes(q.get("c"))) out.theme = q.get("c");
  if (SHAPES.includes(q.get("s"))) out.shape = q.get("s");
  const g = Number(q.get("g"));
  if (Number.isInteger(g) && g >= 6 && g <= 12) out.count = g;
  const f = Number(q.get("f"));
  if (q.has("f") && [0, 25, 50, 75, 100].includes(f)) out.fireworks = f;
  const m = clean(q.get("m"));
  if (m) out.words = m;
  for (const [k, key, , ok] of MORE) if (q.has(k) && q.get(k) !== "" && ok(Number(q.get(k)))) out[key] = Number(q.get(k));
  for (const [k, key] of COLORS) if (hex("#" + q.get(k))) out[key] = "#" + q.get(k);
  return out;
}
export function link(tree) {
  const q = new URLSearchParams({c: tree.theme, g: String(tree.count)});
  if (tree.shape && tree.shape !== "classic") q.set("s", tree.shape);
  if (tree.fireworks !== undefined && tree.fireworks !== FIREWORKS) q.set("f", String(tree.fireworks));
  if (tree.words) q.set("m", tree.words);
  for (const [k, key, usual] of MORE) if (Number.isFinite(tree[key]) && tree[key] !== usual) q.set(k, String(tree[key]));
  for (const [k, key] of COLORS) if (hex(tree[key])) q.set(k, tree[key].slice(1));
  // A tree sent to someone opens at /for-you, so its preview in a chat says it's for them (workshop/starlight.py).
  // A New Year tree says so there too.
  return location.origin + location.pathname.replace(/\/for-you\/?$/, "") + "/for-you" + (tree.occasion === 2 ? "?new-year" : "") + "#" + q;
}

// Shared, the tree goes as a short link, /s/ and 8 letters on the site (workshop/links.py; the owner, 2026-12-20:
// "apply this rule for all the share links in our site"). The tree's own repo blanks SHORT (scripts/art_export.py), and a
// tree the site can't shorten goes as its long link. shorten() starts it; shortNow() is the short one if it's back.
const SHORT = "";
const made = new Map(), ready = new Map();
export function shorten(url) {
  if (!SHORT || !/^https?:$/.test(location.protocol)) return Promise.resolve(url);
  if (!made.has(url)) {
    const u = new URL(url);
    made.set(url, fetch(SHORT, {method: "POST", headers: {"content-type": "application/json"},
      body: JSON.stringify({url: u.pathname + u.search + u.hash})})
      .then(r => r.ok ? r.json() : Promise.reject(Error(r.status)))
      .then(j => { const s = location.origin + j.url; ready.set(url, s); return s; })
      .catch(() => url));
  }
  return made.get(url);
}
export const shortNow = url => ready.get(url) || url;

// The tree as a picture, as it looks now: the sky (in the tree's colors), the lights and boxes, and the greeting.
export async function picture(night, lights, title) {
  const r = night.getBoundingClientRect(), k = Math.max(1, Math.min(2, lights.width / lights.clientWidth));
  const c = document.createElement("canvas");
  c.width = Math.round(r.width * k); c.height = Math.round(r.height * k);
  const g = c.getContext("2d");
  g.scale(k, k);
  g.fillStyle = getComputedStyle(document.body).backgroundColor;
  g.fillRect(0, 0, r.width, r.height);
  const sky = getComputedStyle(night, "::before"), src = sky.backgroundImage.match(/url\("?([^")]+)"?\)/)?.[1];
  if (src) {
    const img = new Image(); img.src = src; await img.decode();
    let [w, h] = sky.backgroundSize.split(" ").map((v, i) => v.endsWith("%") ? parseFloat(v) / 100 * (i ? r.height : r.width) : r.width), x = 0, y = 0;
    if (sky.backgroundSize === "cover") {   // the Galaxy's sky fills the page and keeps its shape
      const fit = Math.max(r.width / img.naturalWidth, r.height / img.naturalHeight);
      w = img.naturalWidth * fit; h = img.naturalHeight * fit; x = (r.width - w) / 2; y = (r.height - h) / 2;
    }
    g.save();
    if (sky.filter && sky.filter !== "none") g.filter = sky.filter;
    g.drawImage(img, x, y, w, h || r.height);
    g.restore();
    if (h && h < r.height) {   // a phone's sky fades into the night from 83% to 91% down (its mask)
      const night = g.fillStyle, fade = g.createLinearGradient(0, r.height * .83, 0, r.height * .91);
      fade.addColorStop(0, "#020c1d00"); fade.addColorStop(1, night);
      g.fillStyle = fade; g.fillRect(0, r.height * .83, r.width, r.height * .08);
      g.fillStyle = night; g.fillRect(0, r.height * .91, r.width, r.height * .09);
    }
  }
  const shade = g.createLinearGradient(0, 0, 0, r.height);
  shade.addColorStop(0, "#010c202e"); shade.addColorStop(.23, "#010c2000"); shade.addColorStop(.75, "#010b1e00"); shade.addColorStop(1, "#010b1edb");
  g.fillStyle = shade; g.fillRect(0, 0, r.width, r.height);
  g.drawImage(lights, 0, 0, r.width, r.height);
  const t = title.getBoundingClientRect(), cs = getComputedStyle(title), font = `${cs.fontSize} ${cs.fontFamily}`;
  await document.fonts.load(font, title.textContent).catch(() => {});
  g.font = font; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = cs.color;
  for (const [blur, color] of [[43, "#f3b34873"], [12, "#ffc86485"], [0, "transparent"]]) {
    g.shadowBlur = blur; g.shadowColor = color;
    g.fillText(title.textContent, t.left - r.left + t.width / 2, t.top - r.top + t.height / 2);
  }
  g.shadowBlur = 0;   // no credit line: the picture is the visitor's own (the owner, 2026-12-20)
  return new Promise((done, fail) => c.toBlob(b => b ? done(b) : fail(new Error("no picture")), "image/png"));
}
