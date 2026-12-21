import {scene} from "./starlight-scene.js";
import {music, SONGS} from "./starlight-music.js";
import {handControls} from "./starlight-hands.js";
import {boxes} from "./starlight-boxes.js";
import {THEMES, SHAPES, FIREWORKS, season, greetingFor, clean, saved, keep, fromLink, link, picture, shorten, shortNow} from "./starlight-mine.js";

const $ = id => document.getElementById(id);
// A playable tree file (Save playable tree, starlight-keep.js) carries the tree, its maker's photos and their words,
// and every file it needs by name.
const KEPT = window.TreeKept || null;
const file = path => window.TreeFiles?.[path] || path;
const state = {angle:0, theme:"pine", paused:matchMedia("(prefers-reduced-motion: reduce)").matches,
               hold:false, scattered:false, zoom:100, spin:18, density:8000, count:6, fireworks:25, turn:0,
               shape:"classic", flakes:1, snowfall:0};   // the snow: the card maker's Medium and Steady (starlight-snow.js)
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
  $("gifts").inert = out;
  $("scatter").querySelector("span").textContent = out ? "Gather stars" : "Scatter stars";
  $("hint").innerHTML = out ? "Drag to turn <span>✦</span> Gather to open gifts" : "Drag to turn <span>✦</span> Tap a gift to open it";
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

function zoom(value) {
  $("zoom").value = value;
  state.zoom = $("zoom").valueAsNumber;
  redraw();
}

// Pointer capture keeps a drag going beyond the canvas. A short stationary tap
// still follows the button's normal click path, including keyboard activation.
let dragged = false;
const distance = () => {
  const [a,b] = pointers.values();
  return Math.max(1, Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY));
};
stage.onpointerdown = event => {
  if (event.button !== 0) return;
  event.target.setPointerCapture(event.pointerId);
  if (!pointers.size) dragged = false;
  pointers.set(event.pointerId, event);
  state.hold = true;
};
stage.onpointermove = event => {
  const old = pointers.get(event.pointerId);
  if (!old) return;
  if (pointers.size === 2) {
    const before = distance();
    pointers.set(event.pointerId,event);
    zoom(state.zoom * distance() / before);
  } else {
    const dx = event.clientX-old.clientX;
    if (!dragged && Math.abs(dx) < 4) return;
    state.angle += dx * 5 / Math.min(stage.clientWidth,650);
    pointers.set(event.pointerId,event);
    redraw();
  }
  dragged = true;
};
stage.onpointerup = stage.onpointercancel = event => {
  pointers.delete(event.pointerId);
  state.hold = pointers.size > 0;
};
stage.addEventListener("click", event => {
  if (event.detail && dragged) event.stopPropagation();
}, true);
// With fireworks on, a tap on the sky (not a gift or the star) sends one up to where it landed. With just the tree
// showing (Expand on a phone), it brings back the buttons instead.
stage.addEventListener("click", event => {
  const sky = event.target === $("lights") || event.target === $("gifts");
  if (treeOnly && sky) return only(false);
  if (!state.fireworks || (event.target !== $("lights") && event.target !== $("gifts"))) return;
  const r = $("lights").getBoundingClientRect();
  redraw.launch(event.clientX - r.left, event.clientY - r.top);
});
stage.addEventListener("wheel", event => {
  if (event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  zoom(state.zoom - Math.sign(event.deltaY)*4);
}, {passive:false});
document.addEventListener("keydown", event => {
  if (treeOnly && event.key === "Escape") return only(false);
  if (event.ctrlKey || event.metaKey || event.altKey || document.querySelector("dialog[open]")) return;
  if (["ArrowLeft","ArrowRight"].includes(event.key)) {
    state.angle += event.key === "ArrowRight" ? .23 : -.23;
    redraw();
  } else if (["+", "=", "-"].includes(event.key)) {
    zoom(state.zoom + (event.key === "-" ? -5 : 5));
  } else return;
  event.preventDefault();
});

const sound = music((playing,error) => {
  label($("music"), playing ? "Pause music" : "Play music");
  $("music").setAttribute("aria-pressed", playing);
  $("play").textContent = playing ? "Pause" : "Play";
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
$("music").onclick = $("play").onclick = sound.toggle;
$("song").onclick = () => $("audioFile").click();
function setSong(file) {
  $("track").textContent = file?.name || "Music box: " + SONGS[Math.max(0, Number($("tune").value))].name;
  $("tune").disabled = !!file;
  $("revert").hidden = !file;
  $("audioFile").value = "";
  sound.setFile(file);
}
$("audioFile").onchange = event => setSong(event.target.files[0]);
$("revert").onclick = () => setSong(null);
for (const input of document.querySelectorAll("#controls input[type=range]")) {
  input.oninput = () => {
    if (input.id === "volume") sound.setVolume(input.valueAsNumber/100);
    else state[input.id] = input.valueAsNumber;
    if (input.id === "count") countGifts();
    if (input.id === "fireworks") $("fireworksShown").value = ["Off", "Few", "Some", "More", "Many"][input.valueAsNumber/25];
    redraw();
    persist();
  };
}
function theme(value) {
  state.theme = $("night").dataset.theme = value;
  for (const button of $("themes").children) button.setAttribute("aria-pressed", button.dataset.color === value);
  redraw();
  persist();
}
for (const button of $("themes").children) button.onclick = () => theme(button.dataset.color);
// Shape, snowflakes and snowfall: one of each, pressed like the colors.
const CHOICES = {shapes: "shape", flakes: "flakes", snowfall: "snowfall"};
function choose(group, value) {
  const key = CHOICES[group];
  state[key] = key === "shape" ? value : Number(value);
  for (const button of $(group).children) button.setAttribute("aria-pressed", button.dataset[key] === String(value));
  redraw();
  persist();
}
for (const group in CHOICES) for (const button of $(group).children) button.onclick = () => choose(group, button.dataset[CHOICES[group]]);
$("reset").onclick = () => {
  theme("pine");
  choose("shapes", "classic");
  choose("flakes", 1);
  choose("snowfall", 0);
  state.angle = 0;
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
const RANGES = ["count", "density", "fireworks", "spin", "zoom", "volume"];
const usual = greetingFor(season());
state.words = "";
let restoring = true;
function myTree() {
  const tree = {theme: state.theme, shape: state.shape, flakes: state.flakes, snowfall: state.snowfall, words: state.words};
  for (const id of RANGES) tree[id] = $(id).valueAsNumber;
  tree.tune = Number($("tune").value);
  return tree;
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
  $("words").textContent = state.words || usual;
  if (!typing) $("ownWords").value = state.words;
  fitTitle();
}
// The greeting can be written in Tree settings too, and the tree's title follows each letter.
$("ownWords").placeholder = usual;
$("ownWords").oninput = () => { setWords($("ownWords").value, true); persist(); };
$("ownWords").onkeydown = event => { if (event.key === "Enter") $("ownWords").blur(); };
addEventListener("resize", fitTitle);
document.fonts?.ready.then(fitTitle);
$("words").onkeydown = event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); $("words").click(); } };
$("words").onclick = () => {
  if (visiting) return;
  $("greetText").value = state.words;
  $("greetText").placeholder = usual;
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
  if ([0, 1, 2, 3, 4].includes(tree.flakes)) choose("flakes", tree.flakes);
  if ([-1, 0, 1, 2, 3].includes(tree.snowfall)) choose("snowfall", tree.snowfall);
  for (const id of RANGES) if (Number.isFinite(tree[id])) { $(id).value = tree[id]; $(id).oninput(); }
  if (Number.isInteger(tree.tune) && tree.tune >= -1 && tree.tune < SONGS.length) { $("tune").value = tree.tune; sound.choose(tree.tune); }
  if ($("revert").hidden) $("track").textContent = "Music box: " + SONGS[Math.max(0, Number($("tune").value))].name;
  setWords(tree.words || "");
  restoring = false;
}
// A tree sent to you (the owner, 2026-12-20): its link (/for-you#…, or an older link with the tree in its #) or a
// playable file shows that tree as its maker made it, with no Tree settings and no photo buttons, and Make your own
// tree. Your own tree, kept on this device, stays as it was. See it as your friend shows your tree that way, with Back.
const SENT = Boolean(KEPT) || /\/for-you\/?$/.test(location.pathname) || /^#(.*&)?c=/.test(location.hash);
let visiting = false, previewing = false;
function visit(on, preview = false) {
  visiting = on;
  previewing = on && preview;
  $("night").classList.toggle("visiting", on);
  $("night").classList.toggle("kept", Boolean(KEPT));
  $("makeOwn").hidden = !on;
  $("makeOwn").textContent = previewing ? "Back" : "Make your own tree";
  $("words").tabIndex = on ? -1 : 0;
  $("words").toggleAttribute("aria-haspopup", !on);
  if (on) for (const name of ["role", "title"]) $("words").removeAttribute(name);
  else { $("words").setAttribute("role", "button"); $("words").title = "Write your own greeting"; }
  if (present.open) showPhoto();
}
$("makeOwn").onclick = () => {
  if (previewing) {
    visit(false);
    return $("share").focus();
  }
  location.assign(KEPT ? "https://agentclassroom.dev/art/gesture-tree" : "https://agentclassroom.dev/art/gesture-tree");
};
openTree(KEPT ? KEPT.tree || {} : SENT ? fromLink() : saved());
if (SENT) visit(true);
addEventListener("hashchange", () => {
  if (!location.hash) return;
  openTree({theme: "pine", shape: "classic", count: 6, fireworks: FIREWORKS, ...fromLink()});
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
// (a laptop's: a phone's files app shows a web page file without playing it) and See it as your friend. A tree sent to
// you offers only Save picture, so the button saves it at once. No posts to social sites.
const menu = $("shareMenu"), keepStatus = $("keepStatus");
const items = () => [...menu.querySelectorAll("[role=menuitem]")].filter(b => !b.hidden);
function closeMenu(focus) {
  if (menu.hidden) return;
  menu.hidden = true;
  $("share").setAttribute("aria-expanded", "false");
  if (focus) $("share").focus();
}
$("share").onclick = () => {
  $("shareLink").hidden = $("seeFriend").hidden = visiting;
  $("keepTree").hidden = visiting || touch;
  const shown = items();
  if (shown.length === 1) return shown[0].click();
  if (!menu.hidden) return closeMenu(true);
  keepStatus.textContent = "";
  if (!visiting) shorten(link(myTree()));  // the short link, made while the menu is open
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
  const long = link(myTree());
  // The sheet needs the press itself, so it takes the short link only if it's back; Copy waits a moment for it.
  let url = shortNow(long);
  const data = {url, title: "A Christmas tree for you 🎄", text: $("words").textContent};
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
                                 files: fromGestureTree.map(gift => gift[3])});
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
$("seeFriend").onclick = () => {
  visit(true, true);
  say(hasPhotos() ? "This is what your link shows. Your photos stay on this device." : "This is what your link shows.");
};
document.addEventListener("keydown", event => {
  if (previewing && event.key === "Escape" && menu.hidden && !document.querySelector("dialog[open]")) $("makeOwn").click();
});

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
  if (state.scattered) return;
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
  if (!photo) keepCaption(i, null);
  let note;
  try {
    if (photo) localStorage.setItem(photoKey(i),photo);
    else localStorage.removeItem(photoKey(i));
  } catch { note = "This change lasts only until you reload the page."; }
  if (i === current) showPhoto(note);
}
$("remove").onclick = () => savePhoto(current, null);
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
function gesture(kind, x, y) {
  const now = performance.now();
  // A V the camera loses for a frame or two keeps turning the tree.
  if (pose === "victory" && kind !== "victory" && now - vSeen < 220) return;
  if (pose !== kind) {
    if (pose === "victory") state.coast = true;   // let go of a turn: the tree coasts to a stop (starlight-scene.js)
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
    if (present.open) present.close();
    else openGift(now-lastAimTime < 650 ? lastAim : current);
  }
  if (present.open || pointers.size) return;
  if (kind === "palm" || kind === "fist") scatter(kind === "palm");
  // Two fingers in a V turn the tree as the hand moves, like a drag (the owner, 2026-12-20: "the V hand gesture is
  // not very responsive"): the hand's speed becomes the tree's, drawn smoothly every frame between the camera's.
  if (kind === "victory") {
    state.hold = true;
    state.coast = false;
    vSeen = now;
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
  $("camera").querySelector("span").textContent = usingCamera ? "Stop camera" : "Hand gestures";
  $("pose").textContent = message;
  if (status === "error") say(message);
});
$("camera").onclick = () => usingCamera ? hands.stop() : $("intro").showModal();
$("start").onclick = () => {
  $("intro").close();
  hands.start();
};
function leave() {
  hands.stop();
  sound.pause();
}
window.addEventListener("pagehide",leave);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) leave();
  else redraw();
});
