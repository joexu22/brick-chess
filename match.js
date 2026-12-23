// chapter: the story's, from 1, or 0 for a plain game. set: which figures and place, as in sets.js. moves: the first `count` are the game so far. level: 0 two people, 1 to 3 the computer. round: goes up with each new game.
export const schema = { moves: "u16[600]", count: "u16", round: "u16", level: "u8", white: "player", black: "player", resigned: "i8", set: "u8", chapter: "u8" };
export const starts = { level: 2 };
