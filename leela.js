// Leela's thread. In: { kernel, net } once, then { id, moves }. Out: { ready } or { failed }, then { id, best: [{ move, win }], nodes, done }.
import { network } from "./leela-net.js";
import { search } from "./leela-search.js";
const NODES = 160, SECONDS = 2; // the count ends a search; the clock may only end it sooner
let look = null, asked = null, running = false;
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
globalThis.onmessage = async (e) => {
  if (e.data.net) { try { look = await network(e.data.kernel, e.data.net); postMessage({ ready: true }); } catch (x) { postMessage({ failed: String(x) }); } } else asked = e.data;
  run();
};
