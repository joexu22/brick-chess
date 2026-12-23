import { test, expect } from 'bun:test';
import { start, legal, make, unmake, replay, from, to, promo, QUEEN, PAWN } from '../../rules.js';
import { think } from '../../brain.js';

const sq = (file, rank) => file.charCodeAt(0) - 97 + 8 * (Number(rank) - 1);
function move(state, uci) {
  const id = legal(state).find(m =>
    from(m) === sq(uci[0], uci[1]) && to(m) === sq(uci[2], uci[3]) &&
    promo(m) === (uci[4] === 'q' ? QUEEN : 0));
  if (id === undefined) throw new Error('Illegal move ' + uci);
  return id;
}

function play(text) {
  const state = start(), moves = [];
  for (const uci of text.split(' ')) {
    const id = move(state, uci);
    moves.push(id);
    make(state, id);
  }
  return replay(moves, moves.length);
}

function perft(state, depth) {
  if (depth === 0) return 1;
  let count = 0;
  for (const m of legal(state)) {
    make(state, m);
    count += perft(state, depth - 1);
    unmake(state);
  }
  return count;
}

test('starting position move counts through depth 3 and complete undo', () => {
  const state = start();
  expect([1, 2, 3].map(d => perft(state, d))).toEqual([20, 400, 8902]);
  expect(state).toEqual(start());
});
test('checkmate and replay', () => {
  const result = play('f2f3 e7e5 g2g4 d8h4');
  expect(result.over).toBe('checkmate');
  expect(result.winner).toBe(-1);
  expect(result.played).toBe(4);
});
test('en passant removes the captured pawn', () => {
  const {s} = play('e2e4 a7a6 e4e5 d7d5 e5d6');
  expect(s.b[sq('d',6)]).toBe(PAWN);
  expect(s.b[sq('d',5)]).toBe(0);
});
test('castling moves both king and rook', () => {
  const {s} = play('e2e4 e7e5 g1f3 b8c6 f1e2 g8f6 e1g1');
  expect([...s.b.slice(4,8)]).toEqual([0,4,6,0]);
});
test('threefold repetition', () => {
  const cycle = 'g1f3 g8f6 f3g1 f6g8';
  expect(play(cycle + ' ' + cycle).over).toBe('threefold repetition');
});
test('the computer returns a legal move and leaves the position intact', () => {
  const s = start();
  const search = think(s, 1, () => 0, () => 0);
  let step = search.next();
  while (!step.done) step = search.next();
  expect(legal(start())).toContain(step.value);
  expect(s).toEqual(start());
});
