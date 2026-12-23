// The computer's player. think() is a generator: it hands the frame back every few hundred positions, so the game never stops to wait for it.
import { pseudo, make, unmake, inCheck, legal, from, to, promo } from "./rules.js";
const WORTH = [0, 100, 320, 330, 500, 900, 0], MATE = 30000;
// How deep each level looks, how many centipawns its choice may stray, and the seconds it may take.
export const LEVELS = [null, { name: "Easy", depth: 1, stray: 90, seconds: 1 }, { name: "Medium", depth: 3, stray: 18, seconds: 2 }, { name: "Hard", depth: 6, stray: 0, seconds: 4 }];
const middle = (q) => 3.5 - Math.max(Math.abs((q & 7) - 3.5), Math.abs((q >> 3) - 3.5));

export function worth(s) {
  let sum = 0, heavy = 0; const b = s.b;
  for (let q = 0; q < 64; q++) { const k = Math.abs(b[q]); if (k > 1 && k < 6) heavy += WORTH[k]; }
  const ending = heavy < 2600;
  for (let q = 0; q < 64; q++) {
    const p = b[q]; if (!p) continue;
    const side = p > 0 ? 1 : -1, k = p * side, rank = side > 0 ? q >> 3 : 7 - (q >> 3), file = q & 7, mid = middle(q);
    let v = WORTH[k];
    if (k === 1) { v += ending ? rank * rank * 3 : rank * 4; if (file > 1 && file < 6) v += rank * 5; if (file > 2 && file < 5 && rank === 1) v -= 18; }
    else if (k === 2) v += mid * 13 - (rank === 0 ? 14 : 0);
    else if (k === 3) v += mid * 8 - (rank === 0 ? 12 : 0);
    else if (k === 4) v += (rank === 6 ? 22 : 0) + (file > 2 && file < 5 ? 8 : 0);
    else if (k === 5) v += mid * 3;
    else v += ending ? mid * 14 : (rank === 0 && (file > 5 || file < 3) ? 34 : -rank * 18);
    sum += v * side;
  }
  return sum * s.turn;
}
const order = (s, moves, first) => {
  const score = (m) => m === first ? 1e6 : (s.b[to(m)] ? 1000 + WORTH[Math.abs(s.b[to(m)])] * 10 - WORTH[Math.abs(s.b[from(m)])] : 0) + promo(m) * 900;
  return moves.map((m) => [score(m), m]).sort((x, y) => y[0] - x[0]).map((x) => x[1]);
};

export function* think(s, level, now, random = Math.random) {
  const how = LEVELS[level], end = now() + how.seconds * 1000;
  let nodes = 0, stop = false;
  function* quiet(low, high, ply) {
    if (++nodes % 256 === 0) { yield; if (now() > end) stop = true; }
    const still = worth(s); if (still >= high || ply > 24 || stop) return still;
    if (still > low) low = still;
    for (const m of order(s, pseudo(s, true), 0)) {
      make(s, m); if (inCheck(s, -s.turn)) { unmake(s); continue; }
      const v = -(yield* quiet(-high, -low, ply + 1)); unmake(s);
      if (v >= high) return v; if (v > low) low = v;
    }
    return low;
  }
  function* search(depth, low, high, ply) {
    if (s.half >= 100) return 0;
    const check = inCheck(s); if (check && ply < 12) depth++;
    if (depth <= 0) return yield* quiet(low, high, ply);
    if (++nodes % 256 === 0) { yield; if (now() > end) stop = true; }
    if (stop) return 0;
    let any = false;
    for (const m of order(s, pseudo(s), 0)) {
      make(s, m); if (inCheck(s, -s.turn)) { unmake(s); continue; }
      any = true;
      const v = -(yield* search(depth - 1, -high, -low, ply + 1)); unmake(s);
      if (stop) return 0;
      if (v >= high) return v; if (v > low) low = v;
    }
    return any ? low : check ? ply - MATE : 0;
  }
  let moves = legal(s), best = moves[0];
  if (moves.length < 2) return best;
  for (let depth = 1; depth <= how.depth && !stop; depth++) {
    const found = []; let low = -MATE;
    for (const m of order(s, moves, best)) {
      // the window stays open by the stray, so near-equal moves keep true scores to choose among
      make(s, m); const v = -(yield* search(depth - 1, -MATE, -(low - how.stray - 1), 1)); unmake(s);
      if (stop) break;
      found.push([v, m]); if (v > low) low = v;
    }
    if (stop && depth > 1) break;
    if (!found.length) break;
    const near = found.filter((x) => x[0] >= low - how.stray && (how.stray || x[0] === low));
    best = near[Math.floor(random() * near.length)][1];
    if (Math.abs(low) > MATE - 100) break;
  }
  return best;
}
