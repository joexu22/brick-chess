// The two engines that advise a player, each on a thread of this device. Nothing is loaded until one is asked for.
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
// state: "" not asked for yet, "loading", "ready", "failed". tip: { move, score, sure, done } for the position with that id.
const engine = (title) => ({ title, state: "", why: "", thread: null, tip: null, id: 0, busy: false, next: null });
export const fish = engine("Stockfish"), leela = engine("Leela");
const fail = (e, why) => { e.state = "failed"; e.why = String(why?.message || why); console.log(e.title + " could not start: " + e.why); };

async function wakeFish() {
  const e = fish; e.state = "loading";
  try {
    const parts = await unzip(await files.bytes("cdn/value.d007564837abee7106da71cffe01b2e8b377e5ded0b9bfa72e66557daff0d1b2.zip"));
    const w = e.thread = new Worker("stockfish.js"), wasm = parts["stockfish.wasm"].buffer; let best = null;
    w.onerror = (x) => fail(e, x);
    w.onmessage = ({ data }) => {
      if (typeof data !== "string") return;
      if (data === "uciok") { w.postMessage("setoption name Hash value 16"); w.postMessage("isready"); }
      else if (data === "readyok") { e.state = "ready"; go(e); }
      else if (data.startsWith("info ") && / pv /.test(data) && !/bound/.test(data)) {
        const mate = data.match(/score mate (-?\d+)/), cp = data.match(/score cp (-?\d+)/), depth = +data.match(/depth (\d+)/)[1];
        best = { move: read(data.match(/ pv (\S+)/)[1]), score: mate ? (mate[1] > 0 ? "Mate in " + mate[1] : "Mated in " + -mate[1]) : (cp[1] >= 0 ? "+" : "") + (cp[1] / 100).toFixed(2), sure: "depth " + depth, done: false };
        if (depth > 7 && !e.next) e.tip = { id: e.asked, ...best };
      } else if (data.startsWith("bestmove")) { e.busy = false; if (!e.next && best) e.tip = { id: e.asked, ...best, move: read(data.split(" ")[1]), done: true }; best = null; go(e); }
    };
    w.postMessage({ wasm }, [wasm]); w.postMessage("uci");
  } catch (x) { fail(e, x); }
}
async function wakeLeela() {
  const e = leela; e.state = "loading";
  try {
    const parts = await unzip(await files.bytes("cdn/value.e498fc589ac7efb2f3975ba5329055503226a83475a1cb658e79a59fc04d0376.zip"));
    const w = e.thread = new Worker("leela.js", { type: "module" }), net = parts["leela.bin"], kernel = parts["kernel.wasm"];
    w.onerror = (x) => fail(e, x);
    w.onmessage = ({ data }) => {
      if (data.failed) return fail(e, data.failed);
      if (data.ready) { e.state = "ready"; go(e); } else if (data.move !== undefined && data.id === e.asked) e.tip = { id: data.id, move: data.move, score: Math.round(data.win * 100) + "%", sure: data.nodes + " looks", done: !!data.done };
    };
    w.postMessage({ net, kernel }, [net.buffer]);
  } catch (x) { fail(e, x); }
}
function go(e) {
  if (e.state !== "ready" || !e.next || e.busy) return;
  const { id, moves } = e.next; e.next = null; e.asked = id;
  if (e === leela) e.thread.postMessage({ id, moves });
  else { e.busy = true; e.thread.postMessage("position startpos" + (moves.length ? " moves " + moves.map(uci).join(" ") : "")); e.thread.postMessage("go movetime 1500"); }
}
// Ask an engine about a position, by an id of its own. Asking again for the same one costs nothing.
export function ask(e, id, moves) {
  if (e.state === "") (e === fish ? wakeFish : wakeLeela)();
  if (e.id === id) return; e.id = id; e.tip = null; e.next = { id, moves }; go(e);
}
export const tip = (e, id) => e.tip && e.tip.id === id ? e.tip : null;

// A move as players write it: Nf3, exd5, O-O, e8=Q.
export function written(s, can, m) {
  const a = from(m), t = to(m), k = Math.abs(s.b[a]), took = s.b[t] !== 0 || (k === 1 && (a & 7) !== (t & 7));
  if (k === 6 && Math.abs(t - a) === 2) return t > a ? "O-O" : "O-O-O";
  if (k === 1) return (took ? "abcdefgh"[a & 7] + "x" : "") + name(t) + (promo(m) ? "=" + " .NBRQ"[promo(m)] : "");
  const twins = can.filter((o) => to(o) === t && from(o) !== a && Math.abs(s.b[from(o)]) === k).map(from);
  const which = !twins.length ? "" : twins.every((q) => (q & 7) !== (a & 7)) ? name(a)[0] : twins.every((q) => q >> 3 !== a >> 3) ? name(a)[1] : name(a);
  return " .NBRQK"[k] + which + (took ? "x" : "") + name(t);
}
