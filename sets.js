// The two sets a game can be played with, by match.set. White's side is 1 and black's -1, as in rules.js.
import * as sea from "./figures.js";
import * as west from "./west.js";
export const SETS = [
  { title: "Navy & Pirates", short: "Sea", names: { 1: "Navy", [-1]: "Pirates" }, one: { 1: "navy", [-1]: "pirate" }, figure: sea.figure, colors: sea.COLORS,
    round: [[1, 14, -1.2, -17, -.5], [2, -19, -1.2, 14, 2.6], [3, -17, -1.2, -17, -.5], [3, 17, -1.2, 17, 2.7]] },
  { title: "Cowboys & Warriors", short: "Western", names: { 1: "Cowboys", [-1]: "Warriors" }, one: { 1: "cowboy", [-1]: "warrior" }, figure: west.figure, colors: west.COLORS,
    // [kind in isle.js, x, y, z, turn]
    round: [[5, 15, -1.25, -15, -.6], [6, -15, -1.25, -14, .5], [5, -17, -1.25, 17, 2.5], [6, 16, -1.25, 16, 3.7], [7, -10, -1.25, -10, 0], [7, 11, -1.25, 9, 2], [7, -12, -1.25, 7, 4], [7, 9.5, -1.25, -10, 1], [4, -34, -1.25, -58, .3], [4, 26, -1.25, -66, 1.4], [4, 62, -1.25, -34, 2.2], [4, -64, -1.25, -14, .9], [4, 38, -1.25, 58, 3], [4, -36, -1.25, 60, 4]] },
];
