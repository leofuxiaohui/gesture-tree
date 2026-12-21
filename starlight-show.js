// Celebrate (the owner, 2026-12-21, from WrapPlay's 庆祝模式: "build all 8"): the buttons step aside, the stars scatter,
// 3, 2 and 1 come up in stars with the photos going round them, then the greeting in stars with fireworks and a shower
// of stars, and the tree gathers again and lights up from the star. About 12 seconds; ✕ or Escape stops it at once.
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
export function show({night, state, redraw, sound, scatter, words, pictures, calm, ended}) {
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
  function play() {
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
    const beat = calm ? 1300 : 1000, start = 600, said = start + 3*beat;
    [3, 2, 1].forEach((n, k) => at(start + k*beat, () => { form("n" + n, String(n), NUMBER); sound.chime(); }));
    at(said, async () => {
      ring.classList.add("gone");
      await document.fonts?.load(SCRIPT(80)).catch(() => {});
      if (!on) return;
      form("words", lines(words()), SCRIPT);
      sound.chime();
      const [w, h] = redraw.size();
      for (let i = 0; i < (calm ? 2 : 7); i++) at(i*650, () => redraw.launch(w*(.12 + .76*Math.random()), h*(.1 + .3*Math.random())));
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
