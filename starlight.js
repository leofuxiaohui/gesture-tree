import {scene, palettes} from "./starlight-scene.js";
import {show} from "./starlight-show.js";
import {music, SONGS} from "./starlight-music.js";
import {handControls} from "./starlight-hands.js";
import {boxes} from "./starlight-boxes.js";
import {THEMES, SHAPES, USUAL, greetingFor, occasionOf, newYear, clean, saved, keep, fromLink, link, picture, shorten, shortNow, hex} from "./starlight-mine.js";

const $ = id => document.getElementById(id);
// A playable tree file (Save playable tree, starlight-keep.js) carries the tree, its maker's photos and their words,
// and every file it needs by name.
const KEPT = window.TreeKept || null;
const file = path => window.TreeFiles?.[path] || path;
const state = {angle:0, theme:"pine", paused:matchMedia("(prefers-reduced-motion: reduce)").matches,
               hold:false, scattered:false, spin:8, density:8000, count:6, fireworks:25, turn:0, tilt:0,
               shape:"classic", flakes:1, snowfall:1,   // the snow: the card maker's Medium flakes, falling Light
               // From WrapPlay's tree (the owner, 2026-12-21): the ornaments (0 to 100; baubles 50 is the usual 68; none to
               // start since "by default, these decorations are off"), what it celebrates (0 by the date), the
               // background (Galaxy to start: "make galaxy as the default one"), the photos circling and their frames,
               // shooting stars, the countdown, and the light colors (the background's own to start).
               baubles:0, stockings:0, ginger:0, occasion:0, backdrop:1, ring:0, frame:0, meteors:0, countdown:1,
               lightMain:"#7fcf95", lightAccent:"#ffc966", form:null, level:false};
// Gifts 1 to 6 hold the pictures made for the Gesture Tree (off the site since 2026-12-20) in its box colors
// (captions as in workshop/starlight.GIFTS). Gifts 7 to 12, added with the Gifts slider, hold this tree's own.
const fromGestureTree = [
  ["#c8343b", "Cocoa by a frosty window"],
  ["#2f7d4a", "A gingerbread house"],
  ["#d9a62e", "Sled day"],
  ["#3a6fb0", "A wreath on the door"],
  ["#a24a8f", "Stockings by the fire"],
  ["#efe6d2", "A cabin in the snow"],
].map(([color, caption], i) => [color, caption, caption, file("./tree/gift-" + (i+1) + ".webp")]);
const starlight = [
  ["#e72f42", "A long winter nap", "A kitten asleep on presents"],
  ["#159b8c", "A little world of snow", "A village in a snow globe"],
  ["#ec9627", "Make a wish", "A fox looking up at a star"],
  ["#e22237", "A song for you", "A robin perched on holly"],
  ["#188aac", "Something warm", "Hot chocolate and gingerbread"],
  ["#d9224c", "Northern lights", "A polar bear beneath the aurora"],
];
const surprises = [...fromGestureTree, ...starlight];
const gifts = surprises.map(([color], i) => {
  const el = document.createElement("button");
  el.className = "gift";
  el.setAttribute("aria-haspopup","dialog");
  el.style.color = color;
  el.innerHTML = '<svg viewBox="0 0 80 86" aria-hidden="true"><use href="#parcel"/></svg>';
  el.onclick = () => openGift(i);
  $("gifts").append(el);
  return el;
});
let drawBoxes;
const redraw = scene($("lights"), gifts, state, (places, ratio) => drawBoxes?.(places, ratio), $("star"));
window.__tree = {state, redraw};   // for the UATs (scripts/uat/gesture_tree_wrapplay.py)
// The opening (the owner, 2026-12-21: "can we first show the tree formation, then show other texts like merry christmas
// and function buttons?"): the tree builds alone, and as its star lands the greeting writes itself in and the buttons
// fade in (starlight.css). A tap, a key or a move of the mouse brings them at once; with less motion they're there.
function opened() {
  if (!$("night").classList.contains("opening")) return;
  $("night").classList.replace("opening", "opened");
  wake();
}
if (matchMedia("(prefers-reduced-motion: reduce)").matches || (navigator.webdriver && !window.__intro)) $("night").classList.remove("opening");
else {
  redraw.built = opened;
  for (const type of ["pointerdown", "keydown", "pointermove"]) addEventListener(type, opened, {passive: true});
  setTimeout(opened, 8000);   // whatever happens to the drawing
}
const giftCount = () => state.count;
function countGifts() {
  gifts.forEach((el,i) => el.setAttribute("aria-label","Open gift " + (i+1) + " of " + giftCount()));
  $("gifts").setAttribute("aria-label", giftCount() + " gifts");
  $("countShown").value = giftCount();
}
countGifts();
for (const el of gifts) el.onpointerenter = el.onpointerleave = el.onfocus = el.onblur = () => redraw();
// The boxes take a moment to load; the flat parcels show only if they can't.
boxes(surprises.map(([color]) => color)).then(draw => {
  drawBoxes = draw;
  $("gifts").classList.add("boxed");
  $("gifts").classList.remove("flat");
  redraw();
}).catch(() => $("gifts").classList.add("flat"));
setTimeout(() => drawBoxes || $("gifts").classList.add("flat"), 4000);
const stage = $("scene");
const present = $("present");
const pointers = new Map();
let messageTimer;
function say(text) {
  clearTimeout(messageTimer);
  $("notice").textContent = text;
  messageTimer = setTimeout(() => $("notice").textContent = "", 5000);
}
// The countdown on the left (Extras, Countdown): to Christmas from 1 December, then to the New Year from Christmas Day,
// or all December on a tree that celebrates the New Year; it hides on 1 January and the rest of the year. Days, hours,
// minutes and seconds, each second. In the year's last ten seconds a New Year tree left open counts them down in stars
// (the owner, 2026-12-21), whether or not the countdown shows.
let countTimer, rung = 0;
function tick() {
  clearTimeout(countTimer);
  countTimer = setTimeout(tick, 1000 - new Date().getMilliseconds() + 5);
  const now = new Date(), y = now.getFullYear(), m = now.getMonth(), eve = new Date(y + 1, 0, 1), ny = occasionOf(state.occasion, now) === "newyear";
  if (dated !== occasionOf(state.occasion, now)) occasion(state.occasion);   // the date turned while the page was open
  if (ny && eve - now <= 11500 && eve - now > 9000 && rung !== y && !document.hidden && !document.querySelector("#night dialog[open]")) {
    rung = y;
    celebration.play(Math.max(0, eve - now - 10000));
  }
  const to = m !== 11 ? null : now < new Date(y, 11, 25) && !ny ? [new Date(y, 11, 25), "Christmas in"] : [eve, "New Year in"];
  $("countdown").hidden = !to || !state.countdown;
  if (!to || !state.countdown) return;
  const left = Math.max(0, Math.floor((to[0] - now)/1000));
  const [d, h, min, sec] = [Math.floor(left/86400), Math.floor(left/3600)%24, Math.floor(left/60)%60, left%60];
  const two = n => String(n).padStart(2, "0");
  $("countTo").textContent = to[1];
  $("cdDays").textContent = d; $("cdHours").textContent = two(h); $("cdMinutes").textContent = two(min); $("cdSeconds").textContent = two(sec);
  $("cdShort").textContent = d + "d " + two(h) + ":" + two(min) + ":" + two(sec);
  $("countdown").setAttribute("aria-label", to[1] + " " + d + " days, " + h + " hours and " + min + " minutes");
}
// What the tree celebrates (Extras): its greeting, its countdown and its Celebrate. By the date until you pick one.
let dated = "";
function occasion(value) {
  state.occasion = value;
  dated = occasionOf(value);
  for (const button of $("occasions").children) button.setAttribute("aria-pressed", occasionOf(Number(button.dataset.occasion)) === dated);
  setWords(state.words);
}
for (const button of $("occasions").children) button.onclick = () => {
  const pick = Number(button.dataset.occasion);
  occasion(occasionOf(pick) === occasionOf(0) ? 0 : pick);   // what the date says anyway stays by the date
  tick();
  persist();
};
// Polaroid frames (Ornaments, Frame) need each gift's picture, made once the photos are read.
let framesReady = false;
function label(button, text) {
  button.title = text;
  button.setAttribute("aria-label", text);
}
function scatter(out) {
  if (state.scattered === out) return;
  state.scattered = out;
  if (out) {
    pointer.hidden = true;
    aim(null);
    if (!pointers.size) state.hold = false;
  }
  // Scattered, the gifts fly with the stars and still open: tap one, or pinch, and pinch again for the next (the owner,
  // 2026-12-21, from WrapPlay: flip through the photos by hand while the stars are out).
  $("scatter").title = $("scatter").querySelector("span").textContent = out ? "Gather stars" : "Scatter stars";
  redraw();
}
$("scatter").onclick = () => scatter(!state.scattered);

function pause(value) {
  state.paused = value;
  $("pause").setAttribute("aria-pressed", value);
  label($("pause"), value ? "Resume motion" : "Pause motion");
  redraw();
}
pause(state.paused);
$("pause").onclick = () => pause(!state.paused);

for (const dialog of document.querySelectorAll("#night dialog")) {
  dialog.querySelector(".close").onclick = () => dialog.close();
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
}
$("settings").onclick = () => $("controls").showModal();
// The settings' three tabs: a press or the arrow keys pick one, and the panel opens on the one picked last.
const tabs = [...document.querySelectorAll('#controls [role="tab"]')];
function showTab(tab, focus) {
  for (const t of tabs) {
    const on = t === tab;
    t.setAttribute("aria-selected", on);
    t.tabIndex = on ? 0 : -1;
    $(t.getAttribute("aria-controls")).hidden = !on;
  }
  tab.closest("dialog").querySelector(".panes").scrollTop = 0;
  if (focus) tab.focus();
}
for (const tab of tabs) {
  tab.onclick = () => showTab(tab);
  tab.onkeydown = event => {
    const i = tabs.indexOf(tab), n = tabs.length;
    const next = {ArrowRight: i + 1, ArrowLeft: i - 1 + n, Home: 0, End: n - 1}[event.key];
    if (next === undefined) return;
    event.preventDefault();
    showTab(tabs[next % n], true);
  };
}
// Expand shows just the tree. A laptop goes full screen until the mouse moves or a key is pressed. A phone goes full
// screen where it can, and an iPhone, where a page can't, fills the page; either way the buttons stay gone until a
// tap on the sky (the owner, 2026-12-20: "expand button on mobile don't show full screen without function buttons").
const touch = matchMedia("(pointer: coarse)").matches;
let treeOnly = false;
function only(on) {
  treeOnly = on;
  $("night").classList.toggle("only", on);
  redraw.measure();
  if (!on) wake();
}
$("expand").hidden = !document.fullscreenEnabled && !touch;
$("expand").onclick = async () => {
  if (document.fullscreenElement) return document.exitFullscreen().catch(() => {});
  if (touch) {
    only(true);
    say("Tap the sky to bring back the buttons.");
  }
  try {
    if (document.fullscreenEnabled) await $("night").requestFullscreen();
  } catch { if (!touch) return say("Full screen isn’t available here."); }
  rest(true);
};
document.onfullscreenchange = () => {
  label($("expand"), document.fullscreenElement ? "Exit full screen" : "Full screen");
  if (!document.fullscreenElement && treeOnly) only(false);
  redraw.measure();   // the greeting steps aside, or comes back
};

// On a TV: after 5 s with no mouse, touch or key, the buttons, the hint and the cursor fade (starlight.css).
// A move of a few pixels counts, not the still pointer a browser reports when the page changes under it.
let idleTimer, quietUntil = 0, lastX, lastY;
function wake() {
  if (treeOnly) return;
  $("night").classList.remove("idle");
  clearTimeout(idleTimer);
  idleTimer = setTimeout(rest, 5000);
}
function rest(now) {
  const busy = document.querySelector("#night dialog[open], .sh-pop") || document.activeElement?.matches("input, select, textarea");
  if (busy && !now) return wake();
  if (now) quietUntil = performance.now() + 700;
  $("night").classList.add("idle");
}
addEventListener("pointermove", event => {
  const moved = lastX === undefined || Math.hypot(event.clientX - lastX, event.clientY - lastY) > 6;
  lastX = event.clientX; lastY = event.clientY;
  if (moved && performance.now() > quietUntil) wake();
}, {capture: true, passive: true});
for (const type of ["pointerdown", "keydown", "wheel"]) addEventListener(type, wake, {capture: true, passive: true});
wake();

// Pointer capture keeps a drag going beyond the canvas. A short stationary tap
// still follows the button's normal click path, including keyboard activation.
let dragged = false;
// Hold the sky still for 0.4 s and the stars scatter; let go and they gather (the owner, 2026-12-21, from WrapPlay:
// "build all 8"). A drag that starts before then turns the tree, as always; one that starts after spins the stars.
let holdTimer, heldOut = false, flick = 0, flickAt = 0;
const sky = target => target === $("lights") || target === $("gifts");
stage.onpointerdown = event => {
  if (event.button !== 0) return;
  event.target.setPointerCapture(event.pointerId);
  if (!pointers.size) dragged = false;
  pointers.set(event.pointerId, event);
  state.hold = true;
  state.coast = false;
  state.turn = 0;
  flick = 0;
  clearTimeout(holdTimer);
  if (pointers.size === 1 && sky(event.target) && !state.scattered && !celebration.on) {
    const x = event.clientX, y = event.clientY;
    holdTimer = setTimeout(() => {
      const now = pointers.get(event.pointerId);
      if (!now || dragged || Math.hypot(now.clientX - x, now.clientY - y) > 8) return;
      heldOut = dragged = true;
      scatter(true);
    }, 400);
  }
};
stage.onpointermove = event => {
  const old = pointers.get(event.pointerId);
  if (!old) return;
  // No zoom (the owner, 2026-12-21: "remove zoom in/out. just keep the drag"): a second finger does nothing.
  if (pointers.size === 2) {
    pointers.set(event.pointerId,event);
  } else {
    const dx = event.clientX-old.clientX, dy = event.clientY-old.clientY;
    if (!dragged && Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
    clearTimeout(holdTimer);
    const turn = dx * 5 / Math.min(stage.clientWidth,650), dt = Math.max(.008, (event.timeStamp - old.timeStamp)/1000);
    state.angle += turn;
    // Up and down tip the tree to show it from above or below (the owner, 2026-12-20: "users can rotate 360
    // degree"), from nearly overhead to a little below, and it stays where it's left, as WrapPlay's does (the owner,
    // 2026-12-21: "make the rotation to more flexible like wrapplay"); a double tap or Home sets it level.
    state.tilt = Math.max(-.45, Math.min(1.15, state.tilt + dy * 2.4 / Math.min(stage.clientHeight,650)));
    state.level = false;
    // the speed of the last moves, so a flick keeps the tree turning when let go
    flick = flick*.4 + Math.max(-12, Math.min(12, turn/dt))*.6;
    flickAt = event.timeStamp;
    pointers.set(event.pointerId,event);
    redraw();
  }
  dragged = true;
};
stage.onpointerup = stage.onpointercancel = event => {
  pointers.delete(event.pointerId);
  state.hold = pointers.size > 0;
  clearTimeout(holdTimer);
  if (heldOut && !pointers.size) { heldOut = false; scatter(false); }
  // A flick turns on and slows to a stop in about a second (starlight-scene.js); a drag that stopped first doesn't.
  if (!pointers.size && dragged && Math.abs(flick) > .6 && event.timeStamp - flickAt < 120) {
    state.turn = flick;
    state.coast = true;
    redraw();
  }
};
// A double tap or double click on the sky sets a tipped tree level again.
let lastTap = 0, tapX = 0, tapY = 0;
function level() {
  state.level = true;
  redraw();
}
stage.addEventListener("dblclick", event => { if (sky(event.target)) level(); });
stage.addEventListener("click", event => {
  if (event.detail && dragged) event.stopPropagation();
}, true);
// With fireworks on, a tap on the sky (not a gift or the star) sends one up to where it landed. With just the tree
// showing (Expand on a phone), it brings back the buttons instead.
stage.addEventListener("click", event => {
  const sky = event.target === $("lights") || event.target === $("gifts");
  if (sky) {
    if (event.timeStamp - lastTap < 350 && Math.hypot(event.clientX - tapX, event.clientY - tapY) < 40) level();
    lastTap = event.timeStamp; tapX = event.clientX; tapY = event.clientY;
  }
  if (treeOnly && sky) return only(false);
  if (!state.fireworks || (event.target !== $("lights") && event.target !== $("gifts"))) return;
  const r = $("lights").getBoundingClientRect();
  redraw.launch(event.clientX - r.left, event.clientY - r.top);
});
document.addEventListener("keydown", event => {
  if (treeOnly && event.key === "Escape") return only(false);
  if (event.ctrlKey || event.metaKey || event.altKey || document.querySelector("dialog[open]")) return;
  if (["ArrowLeft","ArrowRight"].includes(event.key)) {
    state.angle += event.key === "ArrowRight" ? .23 : -.23;
    redraw();
  } else if (["ArrowUp","ArrowDown"].includes(event.key)) {
    state.tilt = Math.max(-.45, Math.min(1.15, state.tilt + (event.key === "ArrowUp" ? .15 : -.15)));
    state.level = false;
    redraw();
  } else if (event.key === "Home") {
    level();
  } else return;
  event.preventDefault();
});

const sound = music((playing,error) => {
  label($("music"), playing ? "Pause music" : "Play music");
  $("music").setAttribute("aria-pressed", playing);
  if (error) {
    $("track").textContent = error;
    if (!$("controls").open) say(error);
  }
}, name => { if (!$("revert").hidden) return; $("track").textContent = "Music box: " + name; });
// The music box's carols: all of them in turn, or one again and again (kept with the other settings).
$("tune").innerHTML = '<option value="-1">All carols, in turn</option>' +
  SONGS.map((song, i) => `<option value="${i}">${song.name}</option>`).join("");
$("tune").onchange = () => {
  sound.choose(Number($("tune").value));
  if ($("revert").hidden) $("track").textContent = "Music box: " + SONGS[Math.max(0, Number($("tune").value))].name;
  persist();
};
$("music").onclick = sound.toggle;
$("song").onclick = () => $("audioFile").click();
function setSong(file) {
  $("track").textContent = file?.name || "Music box: " + SONGS[Math.max(0, Number($("tune").value))].name;
  $("tune").disabled = !!file;
  $("revert").hidden = !file;
  $("song").hidden = Boolean(file);
  $("audioFile").value = "";
  sound.setFile(file);
}
$("audioFile").onchange = event => setSong(event.target.files[0]);
$("revert").onclick = () => setSong(null);
for (const input of document.querySelectorAll("#controls input[type=range]")) {
  input.oninput = () => {
    state[input.id] = input.valueAsNumber;
    if (input.id === "count") countGifts();
    if (input.id === "fireworks") $("fireworksShown").value = ["Off", "Few", "Some", "More", "Many"][input.valueAsNumber/25];
    redraw();
    persist();
  };
}
// The palette under the lights: Pine (the 8 colors were cut, 2026-12-21); a link made before keeps its own.
function theme(value) {
  state.theme = $("night").dataset.theme = value;
  redraw();
  persist();
}
// The light colors: the background brings its own (the owner, 2026-12-21: "no need to show ... 8 different colors";
// then "simplfy some functions like light color", so the pickers went). A tree made with its own colors keeps them.
const BACKGROUNDS = {0: {main: "", accent: "", shape: "classic"}, 1: {main: "#7fcf95", accent: "#ffc966", shape: "classic"},
                     4: {main: "#6f45e0", accent: "#a883ff", shape: "spiral"}};   // Village, Galaxy, Cherry blossom
function backgroundColors() {
  const own = BACKGROUNDS[state.backdrop] || BACKGROUNDS[1];
  state.lightMain = own.main;
  state.lightAccent = own.accent;
}
// The decorations (Extras): each on or off, at an amount that looks right; a tree made before keeps its own amount.
const TRIMS = {baubles: 14, stockings: 50, ginger: 50};
function trim(key, amount) {
  state[key] = amount;
  $("trims").querySelector(`[data-trim="${key}"]`).setAttribute("aria-pressed", amount > 0);
  redraw();
  persist();
}
for (const button of $("trims").children) button.onclick = () => trim(button.dataset.trim, state[button.dataset.trim] > 0 ? 0 : TRIMS[button.dataset.trim]);
// Shape and snowfall: one of each. Then the background, the photos (on the tree or circling it), and their frames.
const CHOICES = {shapes: "shape", snowfall: "snowfall", backdrops: "backdrop", ringChoice: "ring",
                 frameChoice: "frame"};
function choose(group, value) {
  const key = CHOICES[group];
  state[key] = key === "shape" ? value : Number(value);
  for (const button of $(group).children) button.setAttribute("aria-pressed", button.dataset[key] === String(value));
  if (key === "backdrop") {
    $("night").dataset.backdrop = state.backdrop;
    $("snowLabel").textContent = state.backdrop === 4 ? "Petals" : "Snow";
    frames();   // the Village hangs photos
  }
  if (key === "frame") { $("gifts").classList.toggle("cards", state.frame === 1); frames(); }
  redraw();
  persist();
}
// The effects' two switches: shooting stars now and then, and the countdown.
const SWITCHES = {meteors: "meteors", countdownOn: "countdown"};
function flip(id, on) {
  state[SWITCHES[id]] = on ? 1 : 0;
  $(id).setAttribute("aria-pressed", Boolean(on));
  if (id === "countdownOn") tick();
  redraw();
  persist();
}
for (const id in SWITCHES) $(id).onclick = () => flip(id, !state[SWITCHES[id]]);
for (const group in CHOICES) for (const button of $(group).children) button.onclick = () => choose(group, button.dataset[CHOICES[group]]);
// The background: Galaxy or the snowy Village, each with its own light colors (the owner, 2026-12-21: "only showing
// two tree background ... make galaxy as the default one"), and Cherry blossom ("can we add a third theme"). Each has its
// own usual shape, classic but for the Cherry blossom's spiral (the owner, 2026-12-22); a shape you picked yourself stays.
for (const button of $("backdrops").children) button.onclick = () => {
  const usualShape = state.shape === BACKGROUNDS[state.backdrop].shape;
  choose("backdrops", button.dataset.backdrop);
  if (usualShape) choose("shapes", BACKGROUNDS[state.backdrop].shape);
  backgroundColors();
  redraw();
  persist();
};
// its picture is the one on its button (starlight.css), so nothing loads it before the panel shows it; so is the decorations'
state.painted = () => getComputedStyle($("trims").querySelector("i")).backgroundImage.match(/url\("?(.+?)"?\)/)[1];
$("sleigh").onclick = () => redraw.sleigh(getComputedStyle($("sleigh").querySelector("i")).backgroundImage.match(/url\("?(.+?)"?\)/)[1])
  .catch(() => say("The sleigh’s picture didn’t load. Try again."));
$("shower").onclick = () => redraw.shower();
$("reset").onclick = () => {
  theme("pine");
  choose("shapes", "classic");
  state.flakes = 1;
  choose("snowfall", 1);
  for (const [group, usual] of [["backdrops", 1], ["ringChoice", 0], ["frameChoice", 0]]) choose(group, usual);
  for (const key in TRIMS) trim(key, 0);
  occasion(0);
  flip("meteors", 0);
  flip("countdownOn", 1);
  backgroundColors();
  state.angle = 0;
  state.tilt = 0;
  for (const input of document.querySelectorAll("#controls input[type=range]")) {
    input.value = input.defaultValue;
    input.oninput();
  }
  $("tune").value = -1;
  sound.choose(-1);
  setSong(null);
  setWords("");
  persist();
};

// Your tree: its greeting, its settings kept on this device, a link that opens it, a picture of it, and the star.
const RANGES = ["count", "fireworks", "spin"];
const usual = () => greetingFor(occasionOf(state.occasion));
state.words = "";
let restoring = true;
function myTree() {
  const tree = {theme: state.theme, shape: state.shape, flakes: state.flakes, snowfall: state.snowfall, words: state.words,
                backdrop: state.backdrop, ring: state.ring, frame: state.frame, meteors: state.meteors, countdown: state.countdown, occasion: state.occasion,
                lightMain: state.lightMain, lightAccent: state.lightAccent};
  for (const id of RANGES) tree[id] = $(id).valueAsNumber;
  for (const key in TRIMS) tree[key] = state[key];
  tree.tune = Number($("tune").value);
  return tree;
}
// A tree you send stays what it is today: a Christmas tree opened on the 27th still says Merry Christmas.
function sending() {
  return {...myTree(), occasion: {christmas: 1, newyear: 2}[occasionOf(state.occasion)] ?? 0};
}
// Any change to your own tree is kept on this device; a tree sent to you is never kept over yours.
function persist() {
  if (restoring || visiting) return;
  keep(myTree());
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);
}
// A long greeting shrinks to fit the width, and the tree fits itself to the room left under it.
function fitTitle() {
  const h = document.querySelector("#night h1");
  h.style.fontSize = "";
  const room = h.clientWidth * .94;
  if (h.scrollWidth > room) h.style.fontSize = parseFloat(getComputedStyle(h).fontSize) * room / h.scrollWidth + "px";
  redraw.measure();
}
function setWords(words, typing) {
  state.words = clean(words);
  $("words").textContent = state.words || usual();
  fitTitle();
}
addEventListener("resize", fitTitle);
document.fonts?.ready.then(fitTitle);
$("words").onkeydown = event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); $("words").click(); } };
$("words").onclick = () => {
  if (visiting) return;
  $("greetText").value = state.words;
  $("greetText").placeholder = usual();
  $("greeting-box").showModal();
};
$("greetForm").addEventListener("submit", () => {
  setWords($("greetText").value);
  persist();
});
// Open a tree: this device's own, with a shared link's colors, gifts and greeting over it. A link pasted into this
// tab changes only the address's #, so it is opened the same way.
function openTree(tree) {
  restoring = true;
  if (THEMES.includes(tree.theme)) theme(tree.theme);
  if (SHAPES.includes(tree.shape)) choose("shapes", tree.shape);
  if ([0, 1, 2, 3, 4].includes(tree.flakes)) state.flakes = tree.flakes;
  // Snow is None, Light or Heavy since 2026-12-21: a tree made with Steady gets Light, and a Blizzard Heavy.
  if ([-1, 0, 1, 2, 3].includes(tree.snowfall)) choose("snowfall", {0: 1, 2: 3}[tree.snowfall] ?? tree.snowfall);
  if ([0, 1, 2, 3, 4].includes(tree.backdrop)) choose("backdrops", [2, 3].includes(tree.backdrop) ? 1 : tree.backdrop);   // 2 and 3: galaxies cut 2026-12-21
  for (const [group, key] of [["ringChoice", "ring"], ["frameChoice", "frame"]]) if ([0, 1].includes(tree[key])) choose(group, tree[key]);
  for (const id in SWITCHES) if ([0, 1].includes(tree[SWITCHES[id]])) flip(id, tree[SWITCHES[id]]);
  if ("lightMain" in tree || "lightAccent" in tree) {
    state.lightMain = hex(tree.lightMain);
    state.lightAccent = hex(tree.lightAccent);
  } else backgroundColors();   // a tree that never picked: its background's own
  for (const id of RANGES) if (Number.isFinite(tree[id])) { $(id).value = tree[id]; $(id).oninput(); }
  for (const key in TRIMS) if (Number.isFinite(tree[key]) && tree[key] >= 0 && tree[key] <= 100) trim(key, tree[key]);
  if (Number.isInteger(tree.tune) && tree.tune >= -1 && tree.tune < SONGS.length) { $("tune").value = tree.tune; sound.choose(tree.tune); }
  if ($("revert").hidden) $("track").textContent = "Music box: " + SONGS[Math.max(0, Number($("tune").value))].name;
  setWords(tree.words || "");
  occasion([1, 2].includes(tree.occasion) ? tree.occasion : 0);
  restoring = false;
}
// A tree sent to you (the owner, 2026-12-20): its link (/for-you#…, or an older link with the tree in its #) or a
// playable file shows that tree as its maker made it, with no Tree settings and no photo buttons, and one button, Edit
// my own (the owner, 2026-12-20). Your own tree, kept on this device, stays as it was.
const SENT = Boolean(KEPT) || /\/for-you\/?$/.test(location.pathname) || /^#(.*&)?c=/.test(location.hash);
let visiting = false;
function visit(on) {
  visiting = on;
  $("night").classList.toggle("visiting", on);
  $("night").classList.toggle("kept", Boolean(KEPT));
  $("makeOwn").hidden = !on;
  $("words").tabIndex = on ? -1 : 0;
  $("words").toggleAttribute("aria-haspopup", !on);
  if (on) for (const name of ["role", "title"]) $("words").removeAttribute(name);
  else { $("words").setAttribute("role", "button"); $("words").title = "Write your own greeting"; }
  if (present.open) showPhoto();
}
$("makeOwn").onclick = () => {
  location.assign(KEPT ? "https://agentclassroom.dev/art/gesture-tree" : "https://agentclassroom.dev/art/gesture-tree");
};
openTree(KEPT ? KEPT.tree || {} : SENT ? {...USUAL, ...fromLink()} : saved());
if (SENT) visit(true);
addEventListener("hashchange", () => {
  if (!location.hash) return;
  openTree({...USUAL, ...fromLink()});
  visit(true);
});

// The tree as a picture: the phone's share sheet takes the file, a laptop downloads it.
async function savePicture() {
  try {
    const blob = await picture($("night"), $("lights"), $("words"));
    const file = new File([blob], "gesture-tree.png", {type: "image/png"});
    if (touch && navigator.canShare?.({files: [file]})) {
      await navigator.share({files: [file], title: $("words").textContent});
      return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = file.name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    say("Saved gesture-tree.png");
  } catch (e) {
    if (e?.name !== "AbortError") say("The picture couldn’t be made in this browser.");
  }
}
// One Share button, as the card maker's (the owner, 2026-12-20): Share tree link, Save picture, Save playable tree
// (a laptop's: a phone's files app shows a web page file without playing it); See it as your friend went, since your
// tree is what the link shows (the owner, 2026-12-20). A tree sent to you offers only Save picture, so the button saves
// it at once. No posts to social sites.
const menu = $("shareMenu"), keepStatus = $("keepStatus");
const items = () => [...menu.querySelectorAll("[role=menuitem]")].filter(b => !b.hidden);
function closeMenu(focus) {
  if (menu.hidden) return;
  menu.hidden = true;
  $("share").setAttribute("aria-expanded", "false");
  if (focus) $("share").focus();
}
$("share").onclick = () => {
  $("shareLink").hidden = visiting;
  $("keepTree").hidden = visiting || touch;
  const shown = items();
  if (shown.length === 1) return shown[0].click();
  if (!menu.hidden) return closeMenu(true);
  keepStatus.textContent = "";
  if (!visiting) shorten(link(sending()));  // the short link, made while the menu is open
  menu.hidden = false;
  $("share").setAttribute("aria-expanded", "true");
  shown.find(b => !b.disabled)?.focus();
};
// Close before an item runs, so what it opens hands focus back to Share; the link and the file say how it went here.
menu.addEventListener("click", event => {
  const item = event.target.closest("[role=menuitem]");
  if (item && !["shareLink", "keepTree"].includes(item.id)) closeMenu(true);
}, true);
menu.addEventListener("keydown", event => {
  const all = items().filter(b => !b.disabled), at = all.indexOf(document.activeElement);
  const to = {ArrowDown: at+1, ArrowUp: at-1, Home: 0, End: all.length-1}[event.key];
  if (to === undefined) return;
  event.preventDefault();
  all[(to+all.length)%all.length]?.focus();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !menu.hidden) { event.preventDefault(); event.stopPropagation(); closeMenu(true); }
}, true);
document.addEventListener("pointerdown", event => { if (!menu.hidden && !event.target.closest(".share-hold")) closeMenu(false); });
addEventListener("resize", () => touch || closeMenu(false));
const hasPhotos = () => photos.slice(0, giftCount()).some(Boolean);
// Short, as a sent Christmas card says it: the title, and the tree's own greeting (the owner, 2026-12-20).
$("shareLink").onclick = async () => {
  const tree = sending(), long = link(tree);
  // The sheet needs the press itself, so it takes the short link only if it's back; Copy waits a moment for it.
  let url = shortNow(long);
  const data = {url, title: tree.occasion === 2 ? "A New Year tree for you 🎆" : "A Christmas tree for you 🎄", text: $("words").textContent};
  if (touch && navigator.share && (!navigator.canShare || navigator.canShare(data))) {
    closeMenu(true);
    try { await navigator.share(data); }
    catch (e) { if (e?.name !== "AbortError") say("Sharing didn’t open. Try Share tree link again."); }
    return;
  }
  try {
    url = await Promise.race([shorten(long), new Promise(go => setTimeout(() => go(shortNow(long)), 1500))]);
    await navigator.clipboard.writeText(url);
    keepStatus.textContent = "Link copied. Paste it in a message to a friend." +
      (hasPhotos() ? " Your photos stay here: Save playable tree carries them." : "");
  } catch {
    keepStatus.textContent = "Copy this link: " + url;
  }
};
$("savePic").onclick = savePicture;
// The playable tree: one web page file with the tree, your photos and their words, and all it needs, made here.
$("keepTree").onclick = async () => {
  const button = $("keepTree");
  button.disabled = true;
  keepStatus.textContent = "Making your playable tree…";
  try {
    const {playable} = await import("./starlight-keep.js");
    const n = giftCount(), mine = photos.slice(0, n);
    const blob = await playable({tree: myTree(), photos: mine, captions: captions.slice(0, n),
                                 files: [...fromGestureTree.map(gift => gift[3]), SHEET]});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "gesture-tree.html";
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    keepStatus.textContent = mine.some(Boolean)
      ? "Saved gesture-tree.html, with your photos. Send it to a friend to open in a browser."
      : "Saved gesture-tree.html. Send it to a friend to open in a browser.";
  } catch {
    keepStatus.textContent = "Check your connection and try again.";
  } finally {
    button.disabled = false;
  }
};

$("star").onclick = () => {
  state.wave = performance.now();
  sound.chime();
  redraw();
};

// Keep only a small, re-encoded copy of each photo, without its file metadata.
// If storage is disabled the current tab can still show the visitor's photo.
const photoKey = i => "starlight.photo." + i;
const photos = gifts.map((_,i) => {
  try {
    const src = localStorage.getItem(photoKey(i));
    if (src?.startsWith("data:image/jpeg;base64,")) return src;
  } catch { /* Private storage can be disabled. */ }
  return null;
});
// A gift holding your photo takes your own words under it too (the owner, 2026-12-20: "for user uploaded pics,
// should we allow them to edit the title?"), kept beside the photo. The gifts' own pictures keep their captions.
const captionKey = i => "starlight.caption." + i;
const FOR_PHOTO = "Merry Christmas";
const captions = gifts.map((_,i) => {
  try { return clean(localStorage.getItem(captionKey(i))) || null; } catch { return null; }
});
// A playable file's photos and words (its maker's), shown while visiting; a link carries none.
const JPEG = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;
const sent = gifts.map((_, i) => JPEG.test(KEPT?.photos?.[i] || "") ? KEPT.photos[i] : null);
const sentWords = gifts.map((_, i) => clean(KEPT?.captions?.[i] || "") || null);
let current = 0;
function showPhoto(message) {
  const pic = $("picture"), photo = visiting ? sent[current] : photos[current], mine = photo && !visiting;
  pic.replaceChildren();
  const [, , description, src] = surprises[current], sheet = current - fromGestureTree.length;
  pic.style.backgroundPosition = (sheet%3)*50 + "% " + Math.floor(sheet/3)*100 + "%";
  pic.classList.toggle("sheet", !photo && !src);
  pic.setAttribute("aria-label", photo ? "Your photo" : description);
  if (photo || src) {
    const img = new Image();
    img.alt = "";
    img.src = photo || src;
    pic.append(img);
  }
  const words = $("greeting");
  words.textContent = photo ? (visiting ? sentWords : captions)[current] || FOR_PHOTO : surprises[current][1];
  words.contentEditable = mine ? "plaintext-only" : "false";
  if (mine && words.contentEditable !== "plaintext-only") words.contentEditable = "true";   // an older browser
  words.toggleAttribute("data-yours", !!mine);
  if (mine) {
    words.setAttribute("role", "textbox");
    words.setAttribute("aria-label", "Your caption");
    words.title = "Write your own caption";
  } else for (const name of ["role", "aria-label", "title"]) words.removeAttribute(name);
  $("photo").textContent = photo ? "Change photo" : "Add my photo";
  $("remove").hidden = !mine;
  if ($("phoneDrop").hidden) $("fromPhone").hidden = !canDrop();
  $("photoStatus").textContent = message || "Gift " + (current+1) + " of " + giftCount() +
    (visiting ? "" : photo ? " · Tap the words to write your own." : " · Photos stay in this browser.");
}
function keepCaption(i, words) {
  captions[i] = words && words !== FOR_PHOTO ? words : null;
  try {
    if (captions[i]) localStorage.setItem(captionKey(i), captions[i]);
    else localStorage.removeItem(captionKey(i));
  } catch { /* lasts until a reload */ }
}
// Enter keeps the words, Escape puts the last ones back, and a caption is at most 40 letters, like the greeting.
$("greeting").addEventListener("keydown", event => {
  if (!photos[current] || visiting) return;
  if (event.key === "Enter") { event.preventDefault(); event.target.blur(); }
  if (event.key === "Escape") {
    event.preventDefault();
    event.target.textContent = captions[current] || FOR_PHOTO;
    event.target.blur();
  }
});
$("greeting").addEventListener("input", event => {
  const words = Array.from(event.target.textContent);
  if (words.length <= 40) return;
  event.target.textContent = words.slice(0, 40).join("");
  getSelection().selectAllChildren(event.target);
  getSelection().collapseToEnd();
});
$("greeting").addEventListener("blur", event => {
  if (!photos[current] || visiting) return;
  const words = clean(event.target.textContent);
  keepCaption(current, words);
  event.target.textContent = words || FOR_PHOTO;
});
function openGift(i) {
  current = (i+giftCount())%giftCount();
  showPhoto();
  sound.chime();
  if (present.open) return;
  present.showModal();
  // The polaroid rises out of the box it came from (as on the Gesture Tree): start the unwrap there.
  const box = gifts[current].getBoundingClientRect(), print = present.querySelector(".print"), at = print.getBoundingClientRect();
  if (!box.width) return;
  print.style.setProperty("--fx", (box.x + box.width/2 - at.x - at.width/2) + "px");
  print.style.setProperty("--fy", (box.y + box.height/2 - at.y - at.height/2) + "px");
  print.style.animation = "none"; void print.offsetWidth; print.style.animation = "";
}
$("prev").onclick = () => openGift(current-1);
$("next").onclick = () => openGift(current+1);
$("photo").onclick = () => $("photoFile").click();
function savePhoto(i, photo) {
  photos[i] = photo;
  frames();
  if (!photo) keepCaption(i, null);
  let note;
  try {
    if (photo) localStorage.setItem(photoKey(i),photo);
    else localStorage.removeItem(photoKey(i));
  } catch { note = "This change lasts only until you reload the page."; }
  if (i === current) showPhoto(note);
}
$("remove").onclick = () => savePhoto(current, null);
// Photos from your phone (the owner, 2026-12-21, from WrapPlay's 扫码上传): a code to scan opens a page on the phone
// (workshop/starlight_drop.py) that sends the photos it picks; this page picks them up every 2 seconds and puts each on
// a gift, the open one first, then the next ones with no photo. They wait on the site at most 10 minutes and are gone
// once picked up. The tree's own repo blanks DROP (scripts/art_export.py), and a playable file has no site to ask.
const DROP = "";
// (on a phone itself there's no other phone to scan with: it adds its photos with Add my photo)
const canDrop = () => Boolean(DROP) && !KEPT && !visiting && !touch && /^https?:$/.test(location.protocol);
let dropCode = null, dropTimer, dropUntil = 0, dropped = 0;
function stopDrop() {
  clearTimeout(dropTimer);
  dropCode = null;
  $("phoneDrop").hidden = true;
  $("fromPhone").hidden = !canDrop();
}
$("fromPhone").onclick = async () => {
  $("fromPhone").hidden = true;
  $("phoneDrop").hidden = false;
  $("qr").replaceChildren();
  $("dropStatus").textContent = "Making a code…";
  dropped = 0;
  try {
    const r = await fetch(DROP, {method: "POST", headers: {"content-type": "application/json"}, body: JSON.stringify({origin: location.origin})});
    if (!r.ok) throw Error(r.status);
    const made = await r.json();
    const parsed = document.createElement("template");
    parsed.innerHTML = made.qr;
    const svg = parsed.content.firstElementChild;
    if (svg?.localName !== "svg" || svg.querySelector("script, foreignObject")) throw Error("no code");
    $("qr").replaceChildren(svg);
    dropCode = made.code;
    dropUntil = Date.now() + made.minutes*60000;
    $("dropStatus").textContent = "Scan it with your phone’s camera and pick photos there. They land on the gifts here.";
    dropTimer = setTimeout(pickUp, 2000);
  } catch {
    $("dropStatus").textContent = "The code couldn’t be made. Check your connection and try again.";
    $("fromPhone").hidden = false;
  }
};
$("dropDone").onclick = stopDrop;
present.addEventListener("close", stopDrop);
async function pickUp() {
  const code = dropCode;
  if (!code) return;
  if (Date.now() > dropUntil) {
    stopDrop();
    return showPhoto("The code ran out. Press Add from my phone for a new one.");
  }
  try {
    const r = await fetch(DROP + "/" + code, {cache: "no-store"});
    if (r.ok) for (const photo of (await r.json()).photos) if (code === dropCode && JPEG.test(photo)) land(photo);
  } catch { /* try again in a moment */ }
  if (code === dropCode) dropTimer = setTimeout(pickUp, 2000);
}
function land(photo) {
  const n = giftCount();
  let at = [...Array(n).keys()].map(k => (current + k) % n).find(i => !photos[i]);
  if (at === undefined) at = dropped ? (current + 1) % n : current;
  dropped++;
  current = at;
  savePhoto(at, photo);
  showPhoto(dropped === 1 ? "Your photo is on gift " + (at+1) + "." : dropped + " photos from your phone. This one is on gift " + (at+1) + ".");
  $("fromPhone").hidden = true;
}
// Reading a big phone photo can take a moment (nothing is uploaded: it's read and shrunk here). Past 0.3 s the
// button says so and the polaroid shimmers, so it doesn't look stuck (the owner, 2026-12-20).
function adding(on) {
  $("photo").disabled = on;
  $("photo").setAttribute("aria-busy", on);
  $("picture").classList.toggle("loading", on);
  $("photo").textContent = on ? "Adding your photo…" : photos[current] ? "Change photo" : "Add my photo";
}
$("photoFile").onchange = async event => {
  const file = event.target.files[0], i = current;
  if (!file) return;
  event.target.value = "";
  const url = URL.createObjectURL(file), slow = setTimeout(adding, 300, true);
  try {
    if (!file.type.startsWith("image/") || file.type === "image/svg+xml") throw Error();
    const image = new Image();
    image.src = url;
    await image.decode();
    const c = document.createElement("canvas");
    const scale = Math.min(1, 720/Math.max(image.naturalWidth,image.naturalHeight));
    c.width = Math.max(1, image.naturalWidth*scale);
    c.height = Math.max(1, image.naturalHeight*scale);
    c.getContext("2d").drawImage(image,0,0,c.width,c.height);
    savePhoto(i,c.toDataURL("image/jpeg",.85));
  } catch {
    if (current === i) $("photoStatus").textContent = "That image didn’t open. Try a JPEG or PNG.";
  } finally {
    URL.revokeObjectURL(url);
    clearTimeout(slow);
    adding(false);
  }
};

// Apply stable poses only. A pinch acts once until the fingers separate.
const pointer = $("pointer");
let pose, since, latched, hovering, hoverStart, usingCamera = false, lastAim, lastAimTime, steerX, steerAt, vSeen = 0;
function aim(button) {
  if (hovering === button) return;
  hovering?.classList.remove("aim");
  hovering = button;
  button?.classList.add("aim");
  hoverStart = performance.now();
  redraw();
}
// How long a pose must last before it acts, in ms: scatter, gather and pinch wait out a one-frame misread; turning
// and pointing follow the hand at once. The camera answers about 20 times a second (starlight-hands.js).
const HOLD = {palm: 60, fist: 60, pinch: 90};
// The hand the camera sees, drawn over its preview as gold lines between the joints and a dot on each (the owner,
// 2026-12-20, from a clip of a car's Christmas tree: "show your hand gesture with digital lines"). Joints come
// mirrored from starlight-hands.js, as the video is.
const BONES = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],
               [15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
const bones = $("bones"), video = document.querySelector("#monitor video");
function drawHand(joints) {
  const w = video.clientWidth, h = video.clientHeight, ratio = Math.min(devicePixelRatio, 2);
  if (bones.width !== Math.round(w*ratio) || bones.height !== Math.round(h*ratio)) {
    bones.width = Math.round(w*ratio);
    bones.height = Math.round(h*ratio);
    bones.style.height = h + "px";
  }
  const g = bones.getContext("2d");
  g.setTransform(ratio, 0, 0, ratio, 0, 0);
  g.clearRect(0, 0, w, h);
  if (!joints?.length) return;
  const at = i => [joints[2*i]*w, joints[2*i+1]*h];
  g.lineCap = "round";
  g.shadowColor = "#ffbc45";
  g.shadowBlur = 6;
  g.strokeStyle = "#ffd47c";
  g.lineWidth = Math.max(1.5, w/90);
  g.beginPath();
  for (const [a, b] of BONES) { g.moveTo(...at(a)); g.lineTo(...at(b)); }
  g.stroke();
  g.fillStyle = "#fffefa";
  for (let i = 0; i < 21; i++) {
    g.beginPath();
    g.arc(...at(i), Math.max(1.6, w/70), 0, Math.PI*2);
    g.fill();
  }
}
function gesture(kind, x, y, joints) {
  drawHand(joints);
  $("tracking").dataset.on = kind !== "none";
  $("tracking").textContent = kind !== "none" ? "Tracking" : "No hand";
  if (celebration.on) return;
  const now = performance.now();
  // A V the camera loses for a frame or two keeps turning the tree.
  if (pose === "victory" && kind !== "victory" && now - vSeen < 220) return;
  if (pose !== kind) {
    // let go of a turn or a spin: the tree or the stars coast to a stop (starlight-scene.js)
    if (pose === "victory" || pose === "palm") state.coast = true;
    else state.turn = 0;
    pose = kind;
    since = now;
    steerX = undefined;
    pointer.hidden = true;
    aim(null);
    if (!pointers.size) state.hold = false;
  }
  if (now-since < (HOLD[kind] || 0) || $("controls").open || $("intro").open) return;
  const labels = {palm:"Scatter", fist:"Gather", none:"Show a hand", point:"Point", victory:"Turn", pinch:"Pinch"};
  $("pose").textContent = labels[kind];
  if (kind !== "pinch") latched = false;
  if (kind === "pinch" && !latched) {
    latched = true;
    // Scattered, a pinch opens a photo and the next pinch the next one, and an open palm puts it away (the owner,
    // 2026-12-21, from WrapPlay); on the tree a pinch opens the gift pointed at and closes it again.
    if (present.open && !state.scattered) present.close();
    else if (present.open) openGift(current + 1);
    else openGift(now-lastAimTime < 650 ? lastAim : current);
  }
  if (kind === "palm" && present.open && state.scattered) present.close();
  if (present.open || pointers.size) return;
  if (kind === "palm" || kind === "fist") scatter(kind === "palm");
  // Two fingers in a V turn the tree as the hand moves, like a drag (the owner, 2026-12-20: "the V hand gesture is
  // not very responsive"): the hand's speed becomes the tree's, drawn smoothly every frame between the camera's.
  // An open palm does the same to the scattered stars as it swipes (the owner, 2026-12-20: "when it's scattered, you
  // can use palm to spin the stars"), on top of their own slow spin, which a still palm doesn't stop.
  if (kind === "victory" || kind === "palm") {
    if (kind === "victory") state.hold = true, vSeen = now;
    state.coast = false;
    if (steerX !== undefined && now > steerAt) {
      const moved = Math.abs(x - steerX) < .004 ? 0 : x - steerX;   // a still hand's jitter doesn't turn it
      const speed = moved / ((now - steerAt) / 1000) * 7;
      state.turn = state.turn*.35 + Math.max(-12, Math.min(12, speed))*.65;
    }
    steerX = x;
    steerAt = now;
    redraw();
  }
  if (kind !== "point" || state.scattered) return;
  state.hold = true;
  const clamp = n => Math.min(.98,Math.max(.02,n));
  const px = clamp((x-.5)*1.45+.5)*stage.clientWidth;
  const py = clamp((y-.38)*1.4+.5)*stage.clientHeight;
  pointer.hidden = false;
  pointer.style.left = px+"px";
  pointer.style.top = py+"px";
  let best, nearest = Infinity;
  for (const gift of gifts) {
    if (gift.hidden) continue;
    const box = gift.getBoundingClientRect();
    const d = Math.hypot(px-box.x-box.width/2, py-box.y-box.height/2);
    if (d < nearest && d < box.width*.88) { nearest = d; best = gift; }
  }
  aim(best);
  if (best) {
    lastAim = gifts.indexOf(best);
    lastAimTime = now;
  }
  const dwell = best ? (now-hoverStart)/600 : 0;
  pointer.style.setProperty("--progress", 100*dwell+"%");
  if (dwell >= 1) {
    openGift(gifts.indexOf(best));
    aim(null);
    pointer.hidden = true;
  }
}

const hands = handControls(document.querySelector("#monitor video"),gesture,(status,message) => {
  usingCamera = status === "loading" || status === "active";
  $("monitor").hidden = !usingCamera;
  $("camera").setAttribute("aria-pressed", usingCamera);
  $("camera").title = $("camera").querySelector("span").textContent = usingCamera ? "Stop camera" : "Hand gestures";
  $("pose").textContent = message;
  if (status === "error") say(message);
});
$("camera").onclick = () => usingCamera ? hands.stop() : $("intro").showModal();
$("start").onclick = () => {
  $("intro").close();
  hands.start();
};
// Hide video (the owner, 2026-12-21, from WrapPlay's 隐藏视频): the preview goes dark and keeps the hand's lines.
const NOVIDEO = "starlight.novideo";
function hideVideo(on) {
  $("monitor").classList.toggle("novideo", on);
  $("hideVideo").setAttribute("aria-pressed", on);
  $("hideVideo").textContent = on ? "Show video" : "Hide video";
  try { on ? localStorage.setItem(NOVIDEO, "1") : localStorage.removeItem(NOVIDEO); } catch { /* private mode */ }
}
try { hideVideo(localStorage.getItem(NOVIDEO) === "1"); } catch { hideVideo(false); }
$("hideVideo").onclick = () => hideVideo(!$("monitor").classList.contains("novideo"));

// Each gift's picture, for the polaroid frames and Celebrate's ring: your photo, or its own picture, or its part of
// the sheet of six (gifts 7 to 12).
const SHEET = "./site/art/starlight-gifts.webp";
const sheet = new Image();
sheet.src = file(SHEET);
function picOf(i) {
  const photo = visiting ? sent[i] : photos[i];
  return photo || surprises[i][3] || null;
}
function frames() {
  if (!framesReady || (state.frame !== 1 && state.backdrop !== 0)) return;
  state.frames = gifts.map((_, i) => {
    const src = picOf(i);
    if (src) { const img = new Image(); img.src = src; img.onload = () => redraw(); return img; }
    const c = document.createElement("canvas"), k = i - fromGestureTree.length;
    c.width = c.height = 256;
    const draw = () => {
      const w = sheet.naturalWidth/3, h = sheet.naturalHeight/2;
      c.getContext("2d").drawImage(sheet, (k%3)*w, Math.floor(k/3)*h, w, h, 0, 0, 256, 256);
      redraw();
    };
    if (sheet.complete && sheet.naturalWidth) draw(); else sheet.addEventListener("load", draw, {once: true});
    return c;
  });
  redraw();
}
framesReady = true;
frames();

const celebration = show({night: $("night"), state, redraw, sound, scatter, calm: matchMedia("(prefers-reduced-motion: reduce)").matches,
  words: () => $("words").textContent,
  year: () => occasionOf(state.occasion) === "newyear" ? newYear() : 0,
  pictures: () => gifts.slice(0, giftCount()).map((_, i) => picOf(i)).filter(Boolean),
  ended: () => $("celebrate").focus({preventScroll: true})});
$("celebrate").onclick = () => {
  if (present.open) present.close();
  celebration.play();
};
tick();

function leave() {
  hands.stop();
  sound.pause();
}
window.addEventListener("pagehide",leave);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) leave();
  else redraw();
});
