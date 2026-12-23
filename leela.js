// A thread of its own: Leela Chess Zero's network with a small tree search of the kind lc0 does (PUCT).
// In: { kernel, net } once, then { id, moves }. Out: { ready } and { id, move, win, draw, loss, nodes, done }.
import { start, make, unmake, inCheck, legal, bare } from "./rules.js";
import { network } from "./leela-net.js";
const CPUCT = 1.75, FPU = .33, SOFT = 1 / 1.36, NODES = 400, SECONDS = 1.8;
let look = null, asked = null, running = false;
export function search(look, moves, nodes, over) {
  const s = start(), past = [];
  const push = () => { const b = s.b.slice(); let times = 0; for (const p of past) if (p.b.every((v, i) => v === b[i])) times++; past.unshift({ b, times }); };
  push(); for (const m of moves) { make(s, m); push(); }
  const node = () => ({ n: 0, w: 0, moves: null, odds: null, kids: null, end: null });
  const root = node(); let count = 0;
  // the worth of a position to the side about to move, and its move odds if the game goes on there
  function open(k, deep) {
    const can = legal(s);
    if (!can.length) return (k.end = inCheck(s) ? -1 : 0);
    if (deep && (past[0].times > 0 || s.half >= 100 || bare(s.b))) return (k.end = 0);
    const r = look(s, past); k.moves = r.moves; let sum = 0; k.odds = r.odds.map((o) => { const v = Math.pow(o, SOFT); sum += v; return v; }).map((v) => v / sum); k.kids = new Array(r.moves.length).fill(null); k.wdl = r;
    return r.win - r.loss;
  }
  function visit(k, deep) {
    let v;
    if (k.end !== null) v = k.end;
    else if (!k.moves) v = open(k, deep);
    else {
      const wide = CPUCT * Math.sqrt(Math.max(1, k.n - 1)); let seen = 0; k.kids.forEach((c, i) => { if (c) seen += k.odds[i]; });
      const fresh = k.w / k.n - FPU * Math.sqrt(seen); let best = -Infinity, at = 0;
      for (let i = 0; i < k.moves.length; i++) { const c = k.kids[i], u = (c ? -c.w / c.n : fresh) + wide * k.odds[i] / (1 + (c ? c.n : 0)); if (u > best) { best = u; at = i; } }
      const c = k.kids[at] ??= node(); make(s, k.moves[at]); push(); v = -visit(c, deep + 1); unmake(s); past.shift();
    }
    k.n++; k.w += v; return v;
  }
  const answer = () => {
    if (!root.moves) return null; let at = 0, most = -1;
    root.kids.forEach((c, i) => { const n = (c ? c.n : 0) + root.odds[i] * .5; if (n > most) { most = n; at = i; } });
    const c = root.kids[at], score = c ? -c.w / c.n : root.w / root.n, drawn = c?.end === -1 ? 0 : (c?.wdl ?? root.wdl).draw;
    return { move: root.moves[at], win: Math.max(0, Math.min(1, (1 + score) / 2)), draw: drawn, nodes: count };
  };
  return { step() { if (count >= nodes || over() || root.end !== null) return false; visit(root, 0); count++; return true; }, answer };
}
const clock = () => Date.now(), rest = () => new Promise((done) => setTimeout(done, 0));
async function run() {
  if (running || !look) return; running = true;
  while (asked) {
    const { id, moves } = asked; asked = null; const from = clock(), end = from + SECONDS * 1000; let told = from;
    const hunt = search(look, moves, NODES, () => clock() > end);
    let going = true;
    while (going && !asked) { const pause = clock() + 40; while ((going = hunt.step()) && clock() < pause); if (going && clock() - told > 300) { told = clock(); postMessage({ id, ...hunt.answer() }); } await rest(); }
    if (!asked) postMessage({ id, ...hunt.answer(), done: true });
  }
  running = false;
}
if (typeof document === "undefined" && typeof postMessage === "function" && !globalThis.Bun) globalThis.onmessage = async (e) => {
  if (e.data.net) { try { look = await network(e.data.kernel, e.data.net); postMessage({ ready: true }); } catch (x) { postMessage({ failed: String(x) }); } } else asked = e.data;
  run();
};
