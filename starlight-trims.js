// The Gesture Tree's decorations (the owner, 2026-12-22: "can you make these decorations nicer and placed in more
// scattered places?"; "Painted, like the sleigh"): glass baubles, knitted stockings and iced gingerbread, painted
// pictures in one sheet (web/art/starlight-ornaments.webp), and where each one hangs. starlight-scene.js draws them.
const tau = Math.PI*2;
export const KINDS = ["baubles", "stockings", "ginger"];
const CELL = 192, COLUMNS = 6, ROWS = 2;
// Each kind's cells in the sheet, its height as a share of the tree's, and how many hang at an amount of 100.
export const LOOK = {
  baubles: {cells: [0, 1, 2, 3, 4, 5], tall: .086, most: 136},
  stockings: {cells: [6, 7, 8], tall: .104, most: 28},
  ginger: {cells: [9, 10, 11], tall: .092, most: 28},
};
export const cell = i => [(i % COLUMNS)*CELL, Math.floor(i/COLUMNS)*CELL, CELL];
export const share = i => [(i % COLUMNS)/COLUMNS, Math.floor(i/COLUMNS)/ROWS, (i % COLUMNS + 1)/COLUMNS, (Math.floor(i/COLUMNS) + 1)/ROWS];
export const many = (kind, amount) => Math.round(LOOK[kind].most*(amount || 0)/100);

// Where they hang: spread over the whole tree, each as far as it can be from every one before it and from the gifts,
// so none sit in a line or on top of each other; the narrow top counts a smaller gap as wide, so it fills too. The kinds take turns, so any mix of them is spread too. reach(a, t)
// is how far out the tree is at an angle and a height (0 top, 1 foot); garland(t) is the spiral's angle there, or none.
// Each: its height t, its angle a, its size and picture, and where it flies when the stars scatter.
export function hang({reach, garland, gifts}) {
  let seed = 7;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0)/4294967296;
  const at = (a, t) => { const r = reach(a, t); return [Math.sin(a)*r, t, Math.cos(a)*r]; };
  const taken = gifts.map(([t, a]) => [...at(a, t), .1]), out = Object.fromEntries(KINDS.map(kind => [kind, []]));
  const turns = ["baubles", "stockings", "baubles", "ginger"];
  for (let i = 0; KINDS.some(kind => out[kind].length < LOOK[kind].most); i++) {
    let kind = turns[i % turns.length];
    if (out[kind].length >= LOOK[kind].most) kind = "baubles";
    if (out[kind].length >= LOOK[kind].most) continue;
    let best = null, far = -Infinity;
    for (let k = 0; k < 28; k++) {
      const t = .16 + .78*Math.pow(rand(), .62), a = garland ? garland(t) + (rand() - .5)*3.6 : rand()*tau, p = at(a, t);
      const gap = Math.min(...taken.map(q => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) - (q[3] || 0)))/(.3 + .7*t);
      if (gap > far) { far = gap; best = {a, t, p}; }
    }
    taken.push(best.p);
    const n = out[kind].length, sa = taken.length*2.39996, sr = .45 + .5*Math.sqrt(rand());   // the golden angle: no two fly the same way
    out[kind].push({t: best.t, a: best.a, size: .8 + .42*rand(), pic: LOOK[kind].cells[(n*5 + Math.floor(n/6)) % LOOK[kind].cells.length],
                    phase: rand()*tau, fly: [Math.sin(sa)*sr, rand()*1.5 - .75, Math.cos(sa)*sr]});
  }
  return out;
}
