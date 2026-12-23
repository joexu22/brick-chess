// A small tree search over Leela's network, of the kind lc0 does (PUCT).
import { start, make, unmake, inCheck, legal, bare } from "./rules.js";
const CPUCT = 1.75, FPU = .33, SOFT = 1 / 1.36, LEAST = 32; // looks taken even when the clock says time is up: a thread's clock here can stop or jump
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
  // her three best moves, most visited first, each with the share of the point it expects
  const answer = () => {
    if (!root.moves) return null; const lead = root.w / root.n;
    const best = root.moves.map((move, k) => { const c = root.kids[k]; return { move, looks: (c ? c.n : 0) + root.odds[k] * .5, win: Math.max(0, Math.min(1, (1 + (c ? -c.w / c.n : lead - .1)) / 2)) }; }).sort((x, y) => y.looks - x.looks).slice(0, 3);
    return { best, nodes: count };
  };
  return { step() { if (count >= nodes || (count >= LEAST && over()) || root.end !== null) return false; visit(root, 0); count++; return true; }, answer };
}
