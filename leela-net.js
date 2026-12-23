// Runs a Leela Chess Zero network (128 filters, 10 blocks, squeeze-excite) on the CPU: a position in, move odds and win/draw/loss out.
import { from, to, promo, legal } from "./rules.js";
const N = 128, BLOCKS = 10, SQ = 64;
// Where each kind of move lies among the policy's planes: eight ways by seven steps, eight knight leaps, then promotions.
const WAYS = [[0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1]], LEAPS = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
export function plane(df, dr, piece) { // piece: 0, or what a pawn becomes, a knight being the plain move
  if (piece === 5 || piece === 4 || piece === 3) return 64 + (df + 1) * 3 + (piece === 4 ? 0 : piece === 3 ? 1 : 2);
  const leap = LEAPS.findIndex(([f, r]) => f === df && r === dr); if (leap >= 0) return 56 + leap;
  const far = Math.max(Math.abs(df), Math.abs(dr)); return WAYS.findIndex(([f, r]) => f * far === df && r * far === dr) * 7 + far - 1;
}
export async function network(kernel, data) {
  const params = (n) => n * 4;
  const memory = new WebAssembly.Memory({ initial: 330 });
  const { instance } = await WebAssembly.instantiate(kernel, { env: { memory, abort() {} } });
  const conv3 = instance.exports.conv3; let top = 1024, at = 4;
  const take = (floats) => { const p = top; top += params(floats); top = (top + 15) & ~15; if (top > memory.buffer.byteLength) memory.grow(Math.ceil((top - memory.buffer.byteLength) / 65536) + 1); return p; };
  const raw = data.byteOffset % 4 ? data.slice() : data;
  function tensor(nout, per) {
    const scale = new Float32Array(raw.buffer, raw.byteOffset + at, nout), bias = new Float32Array(raw.buffer, raw.byteOffset + at + nout * 4, nout), w = new Int16Array(raw.buffer, raw.byteOffset + at + nout * 8, nout * per);
    at += nout * 8 + ((nout * per + 1) & ~1) * 2; return { scale, bias, w, nout, per };
  }
  const f32 = (p, n) => new Float32Array(memory.buffer, p, n);
  // [out][in][3][3] as stored to [out/32][tap][in][32] as the kernel reads it. nout is rounded up to a whole block.
  function conv(nin, nout) {
    const t = tensor(nout, nin * 9), wide = Math.ceil(nout / 32) * 32, W = take(wide * nin * 9), B = take(wide), w = f32(W, wide * nin * 9);
    f32(B, wide).set(t.bias);
    for (let o = 0; o < nout; o++) for (let i = 0; i < nin; i++) for (let k = 0; k < 9; k++) w[(o >> 5) * 9 * nin * 32 + (k * nin + i) * 32 + (o & 31)] = t.w[(o * nin + i) * 9 + k] * t.scale[o];
    return { W, B, nin, nout: wide };
  }
  function dense(nin, nout) { const t = tensor(nout, nin), w = new Float32Array(nin * nout); for (let o = 0; o < nout; o++) for (let i = 0; i < nin; i++) w[o * nin + i] = t.w[o * nin + i] * t.scale[o]; return { w, b: t.bias.slice(), nin, nout }; }
  const first = conv(112, N), blocks = [];
  for (let i = 0; i < BLOCKS; i++) blocks.push({ a: conv(N, N), b: conv(N, N), s: dense(N, 32), e: dense(32, 256) });
  const p1 = conv(N, N), p2 = conv(N, 80), v1 = dense(N, 32), v2 = dense(32 * SQ, 128), v3 = dense(128, 3);
  const input = take(100 * 112), x = take(100 * N), y = take(100 * N), z = take(100 * N), pol = take(100 * 96);
  const cell = (q) => ((q >> 3) + 1) * 10 + (q & 7) + 1, CELL = Array.from({ length: 64 }, (_, q) => cell(q));
  const run = (c, a, b) => conv3(a, c.nin, b, c.nout, c.W, c.B);
  const full = (d, v, relu) => { const o = new Float32Array(d.nout); for (let i = 0; i < d.nout; i++) { let s = d.b[i]; const k = i * d.nin; for (let j = 0; j < d.nin; j++) s += d.w[k + j] * v[j]; o[i] = relu && s < 0 ? 0 : s; } return o; };
  const relu = (p) => { const v = f32(p, 100 * N); for (let i = 0; i < v.length; i++) if (v[i] < 0) v[i] = 0; };

  // past: the boards so far, newest first, up to eight, as { b, times } with times how often each had stood before.
  return function look(s, past) {
    const v = f32(input, 100 * 112), me = s.turn, turn = me < 0 ? 56 : 0; v.fill(0);
    past.slice(0, 8).forEach(({ b, times }, h) => { for (let q = 0; q < 64; q++) { const p = b[q ^ turn] * me, at = CELL[q] * 112 + h * 13; if (p > 0) v[at + p - 1] = 1; else if (p < 0) v[at + 5 - p] = 1; if (times > 0) v[at + 12] = 1; } });
    const own = me > 0 ? s.rights : s.rights >> 2, their = me > 0 ? s.rights >> 2 : s.rights;
    for (const c of CELL) { const a = c * 112; if (own & 2) v[a + 104] = 1; if (own & 1) v[a + 105] = 1; if (their & 2) v[a + 106] = 1; if (their & 1) v[a + 107] = 1; if (me < 0) v[a + 108] = 1; v[a + 109] = s.half; v[a + 111] = 1; }
    run(first, input, x); relu(x);
    for (const k of blocks) {
      run(k.a, x, y); relu(y); run(k.b, y, z);
      const X = f32(x, 100 * N), Z = f32(z, 100 * N), mean = new Float32Array(N);
      for (const c of CELL) for (let i = 0; i < N; i++) mean[i] += Z[c * N + i] / 64;
      const g = full(k.e, full(k.s, mean, true), false); for (let i = 0; i < N; i++) g[i] = 1 / (1 + Math.exp(-g[i]));
      for (const c of CELL) for (let i = 0; i < N; i++) { const j = c * N + i, r = X[j] + Z[j] * g[i] + g[N + i]; X[j] = r > 0 ? r : 0; }
    }
    run(p1, x, y); relu(y); run(p2, y, pol);
    const P = f32(pol, 100 * 96), moves = legal(s); let odds = moves.map((m) => { const a = from(m) ^ turn; let t = to(m) ^ turn; if (Math.abs(s.b[from(m)]) === 6 && Math.abs(t - a) === 2) t = t > a ? a + 3 : a - 4; /* castling is said as king takes rook */ return P[CELL[a] * 96 + plane((t & 7) - (a & 7), (t >> 3) - (a >> 3), promo(m))]; });
    const most = Math.max(...odds); odds = odds.map((o) => Math.exp(o - most)); const sum = odds.reduce((a, b) => a + b, 0); odds = odds.map((o) => o / sum);
    const X = f32(x, 100 * N), flat = new Float32Array(32 * SQ);
    for (let q = 0; q < 64; q++) { const r = full(v1, X.subarray(CELL[q] * N, CELL[q] * N + N), true); for (let i = 0; i < 32; i++) flat[i * 64 + q] = r[i]; }
    const w = full(v3, full(v2, flat, true), false), big = Math.max(...w), e = Array.from(w, (o) => Math.exp(o - big)), all = e[0] + e[1] + e[2];
    return { moves, odds, win: e[0] / all, draw: e[1] / all, loss: e[2] / all };
  };
}
