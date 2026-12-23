// The rules of chess, with no drawing in them. A square is rank * 8 + file: 0 is a1, 63 is h8.
// A piece is 1 pawn, 2 knight, 3 bishop, 4 rook, 5 queen, 6 king: positive for White, negative for Black.
// A move is one number: from | to << 6 | promotion << 12.
export const PAWN = 1, KNIGHT = 2, BISHOP = 3, ROOK = 4, QUEEN = 5, KING = 6;
export const from = (m) => m & 63, to = (m) => (m >> 6) & 63, promo = (m) => (m >> 12) & 7;
const BACK = [4, 2, 3, 5, 6, 3, 2, 4];
const STRAIGHT = [[1, 0], [-1, 0], [0, 1], [0, -1]], SLANT = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const ROUND = [...STRAIGHT, ...SLANT];
const LEAPS = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
// For every square: the squares a knight or king reaches, and the rays a slider runs along.
const reach = (ways) => Array.from({ length: 64 }, (_, s) => ways.map(([f, r]) => [(s & 7) + f, (s >> 3) + r]).filter(([f, r]) => f >= 0 && f < 8 && r >= 0 && r < 8).map(([f, r]) => r * 8 + f));
const rays = (ways) => Array.from({ length: 64 }, (_, s) => ways.map(([df, dr]) => {
  const ray = []; let f = (s & 7) + df, r = (s >> 3) + dr;
  while (f >= 0 && f < 8 && r >= 0 && r < 8) { ray.push(r * 8 + f); f += df; r += dr; }
  return ray;
}));
const HOPS = reach(LEAPS), STEPS = reach(ROUND), FILES = rays(STRAIGHT), DIAGONALS = rays(SLANT), ALL = rays(ROUND);
// What stays of the castling rights (1 K, 2 Q, 4 k, 8 q) once a square is left or taken.
const KEEP = new Uint8Array(64).fill(15);
KEEP[0] = 13; KEEP[4] = 12; KEEP[7] = 14; KEEP[56] = 7; KEEP[60] = 3; KEEP[63] = 11;

export function start() {
  const b = new Int8Array(64);
  for (let f = 0; f < 8; f++) { b[f] = BACK[f]; b[8 + f] = PAWN; b[48 + f] = -PAWN; b[56 + f] = -BACK[f]; }
  return { b, turn: 1, rights: 15, ep: -1, half: 0, kings: [4, 60], undo: [] };
}

export function attacked(s, sq, by) {
  const b = s.b, f = sq & 7, below = sq - 8 * by;
  if (below >= 0 && below < 64) { if (f > 0 && b[below - 1] === by) return true; if (f < 7 && b[below + 1] === by) return true; }
  for (const t of HOPS[sq]) if (b[t] === KNIGHT * by) return true;
  for (const t of STEPS[sq]) if (b[t] === KING * by) return true;
  for (const ray of FILES[sq]) for (const t of ray) { const p = b[t]; if (p === 0) continue; if (p === ROOK * by || p === QUEEN * by) return true; break; }
  for (const ray of DIAGONALS[sq]) for (const t of ray) { const p = b[t]; if (p === 0) continue; if (p === BISHOP * by || p === QUEEN * by) return true; break; }
  return false;
}
export const inCheck = (s, side = s.turn) => attacked(s, s.kings[side > 0 ? 0 : 1], -side);

// Moves by how the pieces go, which may leave the king attacked. loud: captures and promotions only.
export function pseudo(s, loud = false) {
  const out = [], { b, turn } = s;
  const pawnTo = (a, t) => { if (t >> 3 === (turn > 0 ? 7 : 0)) for (const p of [QUEEN, KNIGHT, ROOK, BISHOP]) out.push(a | t << 6 | p << 12); else out.push(a | t << 6); };
  for (let a = 0; a < 64; a++) {
    const p = b[a] * turn; if (p <= 0) continue;
    if (p === PAWN) {
      const one = a + 8 * turn, f = a & 7, last = one >> 3 === (turn > 0 ? 7 : 0);
      if (b[one] === 0 && (!loud || last)) { pawnTo(a, one); if (!loud && a >> 3 === (turn > 0 ? 1 : 6) && b[one + 8 * turn] === 0) out.push(a | (one + 8 * turn) << 6); }
      if (f > 0 && (b[one - 1] * turn < 0 || one - 1 === s.ep)) pawnTo(a, one - 1);
      if (f < 7 && (b[one + 1] * turn < 0 || one + 1 === s.ep)) pawnTo(a, one + 1);
    } else if (p === KNIGHT || p === KING) {
      for (const t of (p === KNIGHT ? HOPS : STEPS)[a]) { const q = b[t] * turn; if (q < 0 || (q === 0 && !loud)) out.push(a | t << 6); }
      if (p === KING && !loud) {
        const home = turn > 0 ? 4 : 60, short = turn > 0 ? 1 : 4, long = turn > 0 ? 2 : 8;
        if (a === home && s.rights & (short | long) && !attacked(s, a, -turn)) {
          if (s.rights & short && !b[a + 1] && !b[a + 2] && !attacked(s, a + 1, -turn)) out.push(a | (a + 2) << 6);
          if (s.rights & long && !b[a - 1] && !b[a - 2] && !b[a - 3] && !attacked(s, a - 1, -turn)) out.push(a | (a - 2) << 6);
        }
      }
    } else for (const ray of (p === ROOK ? FILES : p === BISHOP ? DIAGONALS : ALL)[a]) for (const t of ray) {
      const q = b[t] * turn; if (q > 0) break;
      if (q < 0 || !loud) out.push(a | t << 6);
      if (q < 0) break;
    }
  }
  return out;
}

export function make(s, m) {
  const b = s.b, a = from(m), t = to(m), p = b[a], kind = Math.abs(p), side = s.turn;
  let took = b[t], at = t;
  if (kind === PAWN && t === s.ep) { at = t - 8 * side; took = b[at]; b[at] = 0; }
  s.undo.push(m, took, at, s.rights, s.ep, s.half);
  b[a] = 0; b[t] = promo(m) ? promo(m) * side : p;
  if (kind === KING) {
    s.kings[side > 0 ? 0 : 1] = t;
    if (t - a === 2) { b[t - 1] = b[t + 1]; b[t + 1] = 0; } else if (a - t === 2) { b[t + 1] = b[t - 2]; b[t - 2] = 0; }
  }
  s.rights &= KEEP[a] & KEEP[t];
  s.ep = kind === PAWN && Math.abs(t - a) === 16 ? (a + t) / 2 : -1;
  s.half = kind === PAWN || took ? 0 : s.half + 1;
  s.turn = -side;
  return took;
}

export function unmake(s) {
  const b = s.b, u = s.undo, half = u.pop(), ep = u.pop(), rights = u.pop(), at = u.pop(), took = u.pop(), m = u.pop();
  const a = from(m), t = to(m), side = -s.turn, p = promo(m) ? PAWN * side : b[t];
  b[t] = 0; b[a] = p; if (took) b[at] = took;
  if (Math.abs(p) === KING) {
    s.kings[side > 0 ? 0 : 1] = a;
    if (t - a === 2) { b[t + 1] = b[t - 1]; b[t - 1] = 0; } else if (a - t === 2) { b[t - 2] = b[t + 1]; b[t + 1] = 0; }
  }
  s.turn = side; s.rights = rights; s.ep = ep; s.half = half;
}

export function legal(s) {
  return pseudo(s).filter((m) => { make(s, m); const ok = !inCheck(s, -s.turn); unmake(s); return ok; });
}

// One text for a position as the repetition rule compares them. A passing square counts only where a pawn can take on it.
function key(s) {
  let ep = -1;
  if (s.ep >= 0) for (const m of legal(s)) if (to(m) === s.ep && Math.abs(s.b[from(m)]) === PAWN) ep = s.ep;
  return s.b.join() + "|" + s.turn + "|" + s.rights + "|" + ep;
}
export function bare(b) {
  let minor = 0, knights = 0; const shades = new Set();
  for (let q = 0; q < 64; q++) {
    const k = Math.abs(b[q]);
    if (k === PAWN || k === ROOK || k === QUEEN) return false;
    if (k === KNIGHT) { minor++; knights++; }
    if (k === BISHOP) { minor++; shades.add((q + (q >> 3)) & 1); }
  }
  return minor < 2 || (knights === 0 && shades.size === 1);
}

// A whole game from its list of moves: the position, what each side took, and how it stands.
// A number that is no legal move ends the list there, so a bad write can never break the board.
export function replay(moves, count) {
  const s = start(), taken = { 1: [], [-1]: [] }, seen = new Map([[key(s), 1]]);
  let played = 0, times = 1;
  for (; played < count; played++) {
    const m = moves[played]; if (!legal(s).includes(m)) break;
    const took = make(s, m); if (took) taken[-s.turn].push(Math.abs(took));
    const k = key(s); times = (seen.get(k) || 0) + 1; seen.set(k, times);
  }
  const can = legal(s), check = inCheck(s);
  const over = can.length === 0 ? (check ? "checkmate" : "stalemate") : bare(s.b) ? "too few pieces" : times >= 3 ? "threefold repetition" : s.half >= 100 ? "fifty-move rule" : "";
  return { s, played, can, check, over, taken, last: played ? moves[played - 1] : 0, winner: over === "checkmate" ? -s.turn : 0 };
}
