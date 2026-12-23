// The two engines behind the hints, each on a thread of this device. Nothing is loaded until one is asked for.
import { from, to, promo } from "./rules.js";
const name = (q) => "abcdefgh"[q & 7] + (1 + (q >> 3));
const uci = (m) => name(from(m)) + name(to(m)) + ["", "", "n", "b", "r", "q"][promo(m)];
const read = (t) => { const q = (i) => (t.charCodeAt(i + 1) - 49) * 8 + t.charCodeAt(i) - 97; return q(0) | q(2) << 6 | Math.max(0, " .nbrq".indexOf(t[4] || " ")) << 12; };
// The files in a zip, by name.
async function unzip(raw) {
  const u = raw instanceof ArrayBuffer ? new Uint8Array(raw) : new Uint8Array(raw.buffer, raw.byteOffset, raw.byteLength), d = new DataView(u.buffer, u.byteOffset, u.byteLength), out = {};
  let end = u.length - 22; while (end >= 0 && d.getUint32(end, true) !== 0x06054b50) end--;
  let at = d.getUint32(end + 16, true);
  for (let i = d.getUint16(end + 10, true); i > 0; i--) {
    const how = d.getUint16(at + 10, true), size = d.getUint32(at + 20, true), n = d.getUint16(at + 28, true), head = d.getUint32(at + 42, true), title = String.fromCharCode(...u.subarray(at + 46, at + 46 + n));
    const body = head + 30 + d.getUint16(head + 26, true) + d.getUint16(head + 28, true), part = u.slice(body, body + size);
    out[title] = how ? new Uint8Array(await new Response(new Blob([part]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer()) : part;
    at += 46 + n + d.getUint16(at + 30, true) + d.getUint16(at + 32, true);
  }
  return out;
}
// state: "" not asked for yet, "loading", "ready", "failed". tip: { id, best: [{ move, score }], done } for the position with that id.
// quiet: real seconds since a search began with no end to it. A thread that goes quiet is replaced.
const engine = (title) => ({ title, state: "", why: "", thread: null, tip: null, id: 0, asked: 0, busy: false, next: null, last: null, quiet: 0, falls: 0 });
export const fish = engine("Stockfish"), leela = engine("Leela");
const QUIET = 9, FALLS = 4;
const fail = (e, why) => { e.state = "failed"; e.why = String(why?.message || why); console.log(e.title + " could not start: " + e.why); };

async function wakeFish() {
  const e = fish; e.state = "loading";
  try {
    const parts = await unzip(await files.bytes("cdn/value.d007564837abee7106da71cffe01b2e8b377e5ded0b9bfa72e66557daff0d1b2.zip"));
    const w = e.thread = new Worker("stockfish.js"), wasm = parts["stockfish.wasm"].buffer; let best = [], whole = []; // whole: the last list it finished; a search may end part of the way through the next
    w.onerror = (x) => fall(e, x);
    w.onmessage = ({ data }) => {
      if (w !== e.thread) return;
      if (typeof data !== "string") return;
      if (data === "uciok") { w.postMessage("setoption name Hash value 16"); w.postMessage("setoption name MultiPV value 3"); w.postMessage("isready"); }
      else if (data === "readyok") { e.state = "ready"; go(e); }
      else if (data.startsWith("info ") && / pv /.test(data) && !/bound/.test(data)) {
        const mate = data.match(/score mate (-?\d+)/), cp = data.match(/score cp (-?\d+)/), depth = +data.match(/depth (\d+)/)[1];
        const rank = +(data.match(/multipv (\d+)/)?.[1] || 1) - 1; if (rank === 0) best = [];
        best[rank] = { move: read(data.match(/ pv (\S+)/)[1]), score: mate ? (mate[1] > 0 ? "Mate in " + mate[1] : "Mated in " + -mate[1]) : (cp[1] >= 0 ? "+" : "") + (cp[1] / 100).toFixed(2), win: mate ? (mate[1] > 0 ? 1 : 0) : 1 / (1 + Math.exp(-.00368 * cp[1])) };
        const full = best.filter(Boolean).length === best.length; // a line can be left out, and leaves a gap
        if (full && best.length >= whole.length) whole = [...best];
        if (full && depth > 7 && !e.next && best.length === 3) e.tip = { id: e.asked, best: whole, done: false };
      } else if (data.startsWith("bestmove")) { ended(e); const first = read(data.split(" ")[1]), at = whole.findIndex((b) => b.move === first);
        if (at > 0) whole = [whole[at], ...whole.filter((_, i) => i !== at)];
        if (!e.next && whole.length) e.tip = { id: e.asked, best: whole, done: true }; best = []; whole = []; go(e); }
    };
    w.postMessage({ wasm }, [wasm]); w.postMessage("uci");
  } catch (x) { fail(e, x); }
}
async function wakeLeela() {
  const e = leela; e.state = "loading";
  try {
    const parts = await unzip(await files.bytes("cdn/value.e498fc589ac7efb2f3975ba5329055503226a83475a1cb658e79a59fc04d0376.zip"));
    const w = e.thread = new Worker("leela.js", { type: "module" }), net = parts["leela.bin"], kernel = parts["kernel.wasm"];
    w.onerror = (x) => fall(e, x);
    w.onmessage = ({ data }) => {
      if (w !== e.thread) return;
      if (data.failed) return fail(e, data.failed);
      if (data.ready) { e.state = "ready"; go(e); } else if (data.id === e.asked) {
        if (data.done) ended(e);
        if (data.best) e.tip = { id: data.id, best: data.best.map((b) => ({ move: b.move, win: b.win })), done: !!data.done };
      }
    };
    w.postMessage({ net, kernel }, [net.buffer]);
  } catch (x) { fail(e, x); }
}
const ended = (e) => { e.busy = false; e.quiet = 0; e.falls = 0; };
function go(e) {
  // Stockfish hears nothing while it searches, so its next position waits; Leela drops the old one herself
  if (e.state !== "ready" || !e.next || (e.busy && e === fish)) return;
  const { id, moves } = e.last = e.next; e.next = null; e.asked = id; e.busy = true; e.quiet = 0;
  if (e === leela) e.thread.postMessage({ id, moves });
  // a count of positions, never a time: a thread's clock here can stand still, and a timed search would not end
  else { e.thread.postMessage("position startpos" + (moves.length ? " moves " + moves.map(uci).join(" ") : "")); e.thread.postMessage("go nodes 250000"); }
}
// Start an engine's thread anew with the position it was on.
function fall(e, why) {
  try { e.thread?.terminate(); } catch {}
  e.thread = null; e.busy = false; e.quiet = 0; e.next ??= e.last;
  if (++e.falls >= FALLS) return fail(e, why); (e === fish ? wakeFish : wakeLeela)();
}
// Real seconds, since a thread works in real time whatever the world's clock does; a page that was asleep counts for little.
let before = 0;
export function tend() {
  const at = Date.now(), dt = Math.min(.5, (at - before) / 1000); before = at;
  for (const e of [fish, leela]) if (e.busy && (e.quiet += dt) > QUIET) fall(e, "no answer");
}
// Ask an engine about a position, by an id of its own. Asking again for the same one costs nothing.
function ask(e, id, moves) {
  if (e.id !== id) { e.id = id; e.tip = null; e.next = { id, moves }; }
  if (e.state === "") (e === fish ? wakeFish : wakeLeela)(); else go(e);
}
const tip = (e, id) => e.tip && e.tip.id === id && e.tip.done ? e.tip.best : null;
// Both engines' advice as one list of three: { move, win, score }, best first. Null until it is ready, and then it stays as it is for that position.
// Stockfish is the stronger: a move only Leela likes ranks under all of its own. Leela is not waited for while she is still loading.
let held = { id: -1, best: null };
export function advise(id, moves) {
  if (held.id === id) return held.best;
  for (const e of [fish, leela]) if (e.id !== id || e.state === "") ask(e, id, moves());
  const a = tip(fish, id), b = tip(leela, id);
  if (!a && fish.state !== "failed" || !b && leela.state === "ready" || !a && !b) return null;
  held = { id, best: blend(a, b) }; return held.best;
}
export function blend(a, b) {
  const all = new Map((a || []).map((m) => [m.move, { ...m }])), least = a ? Math.min(...a.map((m) => m.win)) - .01 : 1;
  for (const m of b || []) { const o = all.get(m.move); if (!o) all.set(m.move, { move: m.move, win: Math.max(0, Math.min(least, m.win)) }); else if (!/^Mate/.test(o.score || "")) o.win = .7 * o.win + .3 * m.win; }
  return [...all.values()].sort((x, y) => y.win - x.win).slice(0, 3).map((m) => ({ move: m.move, win: m.win, score: /^Mate in/.test(m.score || "") ? m.score : Math.round(m.win * 100) + "%" }));
}
export const broken = () => fish.state === "failed" && leela.state === "failed";
export const waking = () => fish.state === "loading" && leela.state !== "ready";

// A move as players write it: Nf3, exd5, O-O, e8=Q.
export function written(s, can, m) {
  const a = from(m), t = to(m), k = Math.abs(s.b[a]), took = s.b[t] !== 0 || (k === 1 && (a & 7) !== (t & 7));
  if (k === 6 && Math.abs(t - a) === 2) return t > a ? "O-O" : "O-O-O";
  if (k === 1) return (took ? "abcdefgh"[a & 7] + "x" : "") + name(t) + (promo(m) ? "=" + " .NBRQ"[promo(m)] : "");
  const twins = can.filter((o) => to(o) === t && from(o) !== a && Math.abs(s.b[from(o)]) === k).map(from);
  const which = !twins.length ? "" : twins.every((q) => (q & 7) !== (a & 7)) ? name(a)[0] : twins.every((q) => q >> 3 !== a >> 3) ? name(a)[1] : name(a);
  return " .NBRQK"[k] + which + (took ? "x" : "") + name(t);
}
