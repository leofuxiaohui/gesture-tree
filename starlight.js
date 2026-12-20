import {scene} from "./starlight-scene.js";
import {music, SONGS} from "./starlight-music.js";
import {handControls} from "./starlight-hands.js";
import {boxes} from "./starlight-boxes.js";
import {THEMES, SHAPES, FIREWORKS, season, greetingFor, clean, saved, keep, fromLink, link, picture} from "./starlight-mine.js";

const $ = id => document.getElementById(id);
const state = {angle:0, theme:"pine", paused:matchMedia("(prefers-reduced-motion: reduce)").matches,
               hold:false, scattered:false, zoom:100, spin:18, density:8000, count:6, fireworks:25, turn:0,
               shape:"classic", flakes:0, snowfall:0};   // the snow: the card maker's Small and Steady (starlight-snow.js)
// Gifts 1 to 6 hold the pictures made for the Gesture Tree (off the site since 2026-12-20) in its box colors
// (captions as in workshop/starlight.GIFTS). Gifts 7 to 12, added with the Gifts slider, hold this tree's own.
const fromGestureTree = [
  ["#c8343b", "Cocoa by a frosty window"],
  ["#2f7d4a", "A gingerbread house"],
  ["#d9a62e", "Sled day"],
  ["#3a6fb0", "A wreath on the door"],
  ["#a24a8f", "Stockings by the fire"],
  ["#efe6d2", "A cabin in the snow"],
].map(([color, caption], i) => [color, caption, caption, "./tree/gift-" + (i+1) + ".webp"]);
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
  choose("flakes", 0);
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
// The code of the photos this browser sends with its link (PUT /api/tree/share, workshop/starlight.py), kept with the
// settings; null while they stay here.
let sending = /^[\w-]{16}$/.test(saved().photos || "") ? saved().photos : null;
function myTree() {
  const tree = {theme: state.theme, shape: state.shape, flakes: state.flakes, snowfall: state.snowfall, words: state.words,
                photos: sending || undefined};
  for (const id of RANGES) tree[id] = $(id).valueAsNumber;
  tree.tune = Number($("tune").value);
  return tree;
}
// Any change is kept; a tree opened from someone's link becomes the visitor's own from then on.
function persist() {
  if (restoring) return;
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
openTree({...saved(), ...fromLink()});
addEventListener("hashchange", () => {
  if (!location.hash) return;
  openTree({theme: "pine", shape: "classic", count: 6, fireworks: FIREWORKS, ...fromLink()});
  receive(fromLink().photos);
});

// The tree as a picture: the phone's share sheet takes the file, a laptop downloads it.
async function savePicture() {
  try {
    const blob = await picture($("night"), $("lights"), $("words"));
    const file = new File([blob], "gesture-tree.png", {type: "image/png"});
    if (window.Share?.sys() && navigator.canShare?.({files: [file]})) {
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
// One Share button: Send my photos too (when you have some), Save picture, then the link (Copy link and the posts on a
// laptop, the sheet on a phone).
const PHOTO_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 8"/></svg>';
let saveItem;
function shareOptions() {
  const mine = photos.filter(Boolean).length, more = [saveItem];
  if (service?.on && mine) more.unshift(sending
    ? {label: "Stop sending my photos", run: stopSending, icon: PHOTO_ICON}
    : {label: mine === 1 ? "Send my photo too" : `Send my ${mine} photos too`, run: sendPhotos, icon: PHOTO_ICON});
  // Short, as a sent Christmas card says it: the title, and the tree's own greeting (the owner, 2026-12-20).
  return {url: link(myTree()), title: "A Christmas tree for you 🎄", more, text: $("words").textContent};
}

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
let current = 0;
function showPhoto(message) {
  const pic = $("picture"), sent = received[current], photo = !sent && photos[current];
  pic.replaceChildren();
  const [, , description, src] = surprises[current], sheet = current - fromGestureTree.length;
  pic.style.backgroundPosition = (sheet%3)*50 + "% " + Math.floor(sheet/3)*100 + "%";
  pic.classList.toggle("sheet", !photo && !sent && !src);
  pic.setAttribute("aria-label", photo ? "Your photo" : sent ? "A photo sent with this tree" : description);
  if (photo || sent || src) {
    const img = new Image();
    img.alt = "";
    img.src = photo || sent?.src || src;
    pic.append(img);
  }
  $("report").hidden = !sent;
  $("report").disabled = false;
  $("report").textContent = "Report this photo";
  const words = $("greeting");
  words.textContent = photo ? captions[current] || FOR_PHOTO : sent ? sent.caption || FOR_PHOTO : surprises[current][1];
  words.contentEditable = photo ? "plaintext-only" : "false";
  if (photo && words.contentEditable !== "plaintext-only") words.contentEditable = "true";   // an older browser
  words.toggleAttribute("data-yours", !!photo);
  if (photo) {
    words.setAttribute("role", "textbox");
    words.setAttribute("aria-label", "Your caption");
    words.title = "Write your own caption";
  } else for (const name of ["role", "aria-label", "title"]) words.removeAttribute(name);
  $("photo").textContent = photo ? "Change photo" : "Add my photo";
  $("photo").hidden = !!sent;
  $("remove").hidden = !photo;
  $("photoStatus").textContent = message || "Gift " + (current+1) + " of " + giftCount() +
    (photo ? " · Tap the words to write your own." : sent ? " · Sent with this tree." : " · Photos stay in this browser.");
}
function keepCaption(i, words) {
  const before = captions[i];
  captions[i] = words && words !== FOR_PHOTO ? words : null;
  if (captions[i] !== before) resend();
  try {
    if (captions[i]) localStorage.setItem(captionKey(i), captions[i]);
    else localStorage.removeItem(captionKey(i));
  } catch { /* lasts until a reload */ }
}
// Enter keeps the words, Escape puts the last ones back, and a caption is at most 40 letters, like the greeting.
const mine = () => !received[current] && photos[current];
$("greeting").addEventListener("keydown", event => {
  if (!mine()) return;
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
  if (!mine()) return;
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
  resend();
  if (photo && !service) photoService();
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

// Your photos can go with the link (the owner, 2026-12-20: "if user A log in our website, can we store these uploaded
// pics so that user B can see them?"). Signed in, Send my photos too keeps a small copy of each, with its words, on
// the site under a random code the link carries (workshop/starlight.py); a change goes out again, and Stop sending
// takes them all away. Whoever opens the link sees them, with no account, and can report one.
// Only the site can keep them: the Gesture Tree's own repo, which plays from plain files, has these blank and no Send.
const PHOTO_API = "", SIGN_IN = "";
let service = null, received = {}, receivedFrom = null, resendTimer;
async function photoService() {
  if (!PHOTO_API) return service = {on: false};
  try {
    const r = await fetch(PHOTO_API + "share");
    service = r.ok ? await r.json() : {on: false};
  } catch { service = {on: false}; }
  return service;
}
if (photos.some(Boolean) || sending) photoService();
const sendable = () => photos.map((jpeg, gift) => jpeg && {gift, jpeg, caption: captions[gift] || ""}).filter(Boolean);
async function put() {
  const r = await fetch(PHOTO_API + "share", {method: "PUT", headers: {"Content-Type": "application/json"},
                                             body: JSON.stringify({photos: sendable()})});
  if (!r.ok) throw Error(r.status);
  return (await r.json()).code;
}
async function signIn() {
  if (!window.SignInBox) await new Promise((done, failed) => {
    const s = document.createElement("script");
    s.src = SIGN_IN;
    s.onload = done; s.onerror = failed;
    document.head.append(s);
  });
  // Back here signed in, the photos go at once (?send=photos, below).
  SignInBox.open({next: location.pathname + "?send=photos", email: !!service?.email,
                  title: "Sign in to send your photos", back: "Send my photos"});
}
async function sendPhotos() {
  if (service?.signin && !service.signed_in) return signIn().catch(() => say("Sign-in didn’t open. Try again."));
  const n = sendable().length;
  say(n === 1 ? "Sending your photo…" : `Sending your ${n} photos…`);
  try {
    sending = await put();
    persist();
    say(n === 1 ? "Your photo goes with the link now." : "Your photos go with the link now.");
    if (window.Share) Share.press($("share"), shareOptions());
  } catch (e) {
    if (e.message === "401") { service.signed_in = false; return signIn(); }
    say("Your photos didn’t send. Try again.");
  }
}
async function stopSending(quiet) {
  clearTimeout(resendTimer);
  try {
    const r = await fetch(PHOTO_API + "share", {method: "DELETE"});
    if (!r.ok && r.status !== 401) throw Error();
    sending = null;
    persist();
    if (quiet !== true) say("Your photos aren’t sent anymore: links show the tree’s own gifts.");
  } catch { say("That didn’t go through. Try again."); }
}
// A new photo, a removed one or new words go out a moment later, so the link always shows what you see.
function resend() {
  if (!sending) return;
  clearTimeout(resendTimer);
  resendTimer = setTimeout(async () => {
    if (!sendable().length) return stopSending(true);
    try { sending = await put(); }
    catch { say("Your change didn’t reach the photos you sent. Try again."); }
  }, 800);
}
// Back from signing in to send them.
if (new URLSearchParams(location.search).get("send") === "photos") {
  history.replaceState(null, "", location.pathname + location.hash);
  photoService().then(s => s.signed_in && sendable().length && sendPhotos());
}

// The photos sent with the link you opened.
async function receive(code) {
  received = {};
  receivedFrom = code;
  if (!code || code === sending || !PHOTO_API) return;
  try {
    const r = await fetch(PHOTO_API + "photos/" + code);
    if (r.status === 404) return say("The photos sent with this tree aren’t shared anymore.");
    if (!r.ok) return;
    for (const g of (await r.json()).gifts) received[g.gift] = g;
    if (present.open) showPhoto();
  } catch { /* the tree's own gifts show */ }
}
receive(fromLink().photos);
$("report").onclick = async () => {
  const code = receivedFrom;
  $("report").disabled = true;
  try {
    const r = await fetch(`${PHOTO_API}photos/${code}/report`, {method: "POST"});
    if (!r.ok) throw Error();
    $("report").textContent = "Reported. Thank you.";
  } catch {
    $("report").disabled = false;
    $("photoStatus").textContent = "The report didn’t go through. Try again.";
  }
};

// Set up once the photos are read, since the menu counts them.
if (window.Share) {
  saveItem = {label: "Save picture", run: savePicture,
                icon: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11m-4-4 4 4 4-4M5 19h14"/></svg>'};
  Share.button($("share"), shareOptions);
  // In full screen only the tree shows, so the menu goes into it
  $("share").addEventListener("click", () => {
    const pop = document.querySelector(".sh-pop");
    if (document.fullscreenElement && pop) document.fullscreenElement.append(pop);
  });
} else {
  label($("share"), "Save a picture of your tree");
  $("share").onclick = savePicture;
}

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
