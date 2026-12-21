// Save playable tree (the owner, 2026-12-20): one web page file that plays your tree with no server, made here in the
// browser from the files this page already loads. It carries the page, its styles and font, the tree's code and
// three.js (each module as a data: address in an import map, its imports renamed to match), the gift pictures, the
// music box's notes, and your tree with your photos and their words (window.TreeKept), so a friend who opens it sees
// them. Nothing goes to the server. Hand gestures stay out: they need the camera page on the site.
import {noteNames} from "./starlight-band.js";
import {INSTRUMENTS} from "./starlight-music.js";

const here = path => new URL(path, import.meta.url).href;
// An import or export of another module by its path ("./x.js", "../vendor/x.js"), static or dynamic.
const IMPORT = /(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])([./][^"'\s]*\.js)\2/g;
const name = url => "@tree/" + new URL(url).pathname.split("/").pop();

async function get(url) {
  const r = await fetch(url, {cache: "force-cache"});
  if (!r.ok) throw Error("Missing " + url);
  return r;
}
const asData = blob => new Promise((done, failed) => {
  const reader = new FileReader();
  reader.onload = () => done(reader.result);
  reader.onerror = failed;
  reader.readAsDataURL(blob);
});
const dataOf = async url => asData(await (await get(url)).blob());
// Inside a <script>, "</" would end it early.
const safe = json => json.replaceAll("</", "<\\/");

// Every module the tree needs, from its first, with each import renamed to the name the import map gives it.
async function modules(entry) {
  const found = new Map();
  async function take(url) {
    if (found.has(url)) return;
    found.set(url, "");
    const deps = [];
    const code = (await (await get(url)).text()).replace(IMPORT, (all, start, quote, path) => {
      const dep = new URL(path, url).href;
      deps.push(dep);
      return start + quote + name(dep) + quote;
    });
    found.set(url, code);
    await Promise.all(deps.map(take));
  }
  await take(entry);
  return found;
}

// The stylesheet with its font and pictures inside it.
async function styles() {
  const url = here("./starlight.css");
  let css = await (await get(url)).text();
  const refs = [...new Set([...css.matchAll(/url\(\s*["']?(?!data:|#)([^"')]+)["']?\s*\)/g)].map(m => m[1]))];
  const inside = await Promise.all(refs.map(ref => dataOf(new URL(ref, url).href)));
  refs.forEach((ref, i) => { css = css.replaceAll(ref, inside[i]); });
  return css;
}

// The music box's notes, by the names starlight-music.js asks for in a playable file ("notes/music_box/C6.mp3").
async function notes() {
  const files = {};
  await Promise.all(INSTRUMENTS.flatMap(instrument => noteNames(instrument).map(async note => {
    try { files[`notes/${instrument}/${note}.mp3`] = await dataOf(here(`./starlight-notes/${instrument}/${note}.mp3`)); }
    catch { /* a note the bank doesn't have: the band uses the nearest */ }
  })));
  return files;
}

// kept: {tree, photos, captions, files}: files are the picture addresses the page uses, carried under the same names.
export async function playable(kept) {
  const [code, css, body, noteFiles, pictures] = await Promise.all([
    modules(here("./starlight.js")), styles(), get(new URL("./starlight.html", import.meta.url).href).then(r => r.text()), notes(),
    Promise.all(kept.files.map(path => dataOf(new URL(path, location.href).href))),
  ]);
  const imports = {};
  for (const [url, text] of code) imports[name(url)] = await asData(new Blob([text], {type: "text/javascript"}));
  const files = {...noteFiles};
  kept.files.forEach((path, i) => { files[path] = pictures[i]; });
  const tree = {tree: kept.tree, photos: kept.photos, captions: kept.captions};
  const page = body.replace(/<script type="module"[^>]*><\/script>/, `<script type="module">import "${name(here("./starlight.js"))}";</script>`);
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>A Christmas tree for you</title><style>${css}</style>
<script>window.TreeKept = ${safe(JSON.stringify(tree))};
window.TreeFiles = ${safe(JSON.stringify(files))};</script>
<script type="importmap">${safe(JSON.stringify({imports}))}</script>
</head>
${page}`;
  return new Blob([html], {type: "text/html;charset=utf-8"});
}
