// Celebrate (the owner, 2026-12-21, from WrapPlay's 庆祝模式: "build all 8"): the buttons step aside, the stars scatter,
// 3, 2 and 1 come up in stars with the photos going round them, then the greeting in stars with fireworks and a shower
// of stars, and the tree gathers again and lights up from the star. About 12 seconds; ✕ or Escape stops it at once.
// For the New Year (the owner, 2026-12-21: "can we add new year celerabration"): 10 to 1, then the year in stars with big
// fireworks, then the greeting, about 22 seconds; the page plays it by itself at midnight on 31 December.
// The stars fly into each shape in starlight-scene.js (state.form); with less motion they go there at once.
import {shapeOf} from "./starlight-extras.js";

const NUMBER = size => `700 ${size}px Georgia, "Times New Roman", serif`;
const SCRIPT = size => `${size}px GreatVibes, "Snell Roundhand", cursive`;
// Two words or more and over 10 letters go on two lines, so the letters are big enough to read in stars.
export function lines(words) {
  const text = String(words).trim();
  if (text.length <= 10 || !text.includes(" ")) return text;
  const middle = text.length / 2;
  let best = -1;
  for (let i = 0; i < text.length; i++) if (text[i] === " " && (best < 0 || Math.abs(i - middle) < Math.abs(best - middle))) best = i;
  return text.slice(0, best) + "\n" + text.slice(best + 1);
}

// pictures(): the gift pictures to send round (addresses); words(): the greeting; scatter(out): the page's own.
export function show({night, state, redraw, sound, scatter, words, year, pictures, calm, ended}) {
  const box = document.getElementById("show"), ring = document.getElementById("ring");
  let timers = [], on = false, before = false;
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  function form(key, text, font) {
    const [w, h] = redraw.size();
    state.form = {key, pts: shapeOf(text, font, w*.9, h*.68)};
    redraw();
  }
  function finish(gather) {
    if (!on) return;
    on = false;
    timers.forEach(clearTimeout);
    timers = [];
    night.classList.remove("showing");
    box.hidden = true;
    ring.replaceChildren();
    if (state.form) { state.form = null; if (gather) scatter(before); }
    redraw();
    ended?.();
  }
  // wait: at midnight, how long until the 10, so the year comes up as it turns.
  function play(wait) {
    if (on) return;
    on = true;
    before = state.scattered;
    night.classList.add("showing");
    box.hidden = false;
    const all = pictures().slice(0, 8);
    ring.replaceChildren(...all.map((src, i) => {
      const snap = document.createElement("div");
      snap.className = "snap";
      snap.style.setProperty("--a", i / all.length);
      const img = new Image();
      img.alt = "";
      img.src = src;
      snap.append(img);
      return snap;
    }));
    ring.classList.remove("gone");
    scatter(true);
    const next = year(), from = next ? 10 : 3, beat = calm && !next ? 1300 : 1000, start = wait ?? 600, zero = start + from*beat;
    for (let n = from; n; n--) at(start + (from - n)*beat, () => { form("n" + n, String(n), NUMBER); sound.chime(); });
    const said = next ? zero + 4500 : zero;
    const burst = (count, gap, big) => { for (let i = 0; i < count; i++) at(i*gap, () => { const [w, h] = redraw.size(); redraw.launch(w*(.08 + .84*Math.random()), h*(.08 + .34*Math.random()), big); }); };
    if (next) at(zero, () => {
      ring.classList.add("gone");
      form("y" + next, String(next), NUMBER);
      sound.chime();
      burst(calm ? 4 : 44, calm ? 1200 : 210, true);   // four or five in the sky at a time
      if (!calm) redraw.shower();
    });
    at(said, async () => {
      ring.classList.add("gone");
      await document.fonts?.load(SCRIPT(80)).catch(() => {});
      if (!on) return;
      form("words", lines(words()), SCRIPT);
      sound.chime();
      burst(calm ? 2 : next ? 18 : 7, next ? 330 : 650, Boolean(next));
      if (!calm) redraw.shower();
    });
    at(said + 6000, () => { state.form = null; scatter(before); redraw(); });
    at(said + 7000, () => { state.wave = performance.now(); sound.chime(); redraw(); });
    at(said + 8200, () => finish(false));
  }
  document.getElementById("stopShow").onclick = () => finish(true);
  document.addEventListener("keydown", event => {
    if (on && event.key === "Escape") { event.preventDefault(); event.stopImmediatePropagation(); finish(true); }
  }, true);
  return {play, stop: () => finish(true), get on() { return on; }};
}
