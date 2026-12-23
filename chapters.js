// The story: what Old Barnaby says, and the games it leads to. set as in sets.js, side 1 white or -1 black, level as in brain.js.
// say: a line's words. voice: its recording in Spawn's store.
const line = (say, voice = "") => ({ say, voice });
export const INTRO = [
  line("Well now. Come closer to the fire, friend. These old bones don't shout like they used to."),
  line("Barnaby's my name. I've been a cabin boy, a deckhand, a cook, and once, for eleven minutes, a captain."),
  line("I've seen navies and pirates, sheriffs and chiefs. All of them ready for a fight, and every one of them too proud to back down."),
  line("But I carried this little chessboard with me. And I'll tell you a secret: a quarrel settled on a board is a quarrel nobody gets buried for."),
  line("So sit down. Pick a tale, and I'll tell you how it went. Or better yet, you show me."),
];
export const CHAPTERS = [
  { title: "The Harbor Wager", set: 0, side: 1, level: 1, tell: line("I was twelve years old when the pirates sailed right into our harbor. The admiral was asleep. So they sent me out, with a chessboard under my arm."), won: line("Ha! You should have seen their faces. Beaten by a boy who still had jam on his collar!") },
  { title: "Turncoat Tide", set: 0, side: -1, level: 1, tell: line("Next spring the pirates caught me, fair and square. But they weren't so bad. They gave me a red cap, and asked me to play for their side."), won: line("The navy lost a ship that day, and the pirates threw me a party. I don't remember much about the party.") },
  { title: "The Admiral's Duel", set: 0, side: 1, level: 2, tell: line("Then came the great storm. Two fleets, one safe harbor, and neither would give way. The pirate king himself sat down across from me."), won: line("He tipped over his king, took off his hat, and shared the harbor. Best sailor I ever knew.") },
  { title: "Dust Creek", set: 1, side: 1, level: 2, tell: line("After that I'd had my fill of salt water. I walked west until nobody knew what an anchor was. In Dust Creek, two camps wanted the same river."), won: line("And so the cowhands watered their horses that evening. But I noticed the warriors were smiling. They had been going easy on me.") },
  { title: "The Chief's Lesson", set: 1, side: -1, level: 3, tell: line("The chief invited me to sit on his side of the board. He said: you play like a man in a hurry. Watch the whole river, not just the fish."), won: line("From then on the river belonged to everyone. He kept my bishop as a souvenir. I never asked for it back.") },
  { title: "Barnaby's Last Game", set: 1, side: 1, level: 3, tell: line("Now there's only one tale left, and it hasn't happened yet. It's you and me, friend. And I warn you, I have been practicing."), won: line("Well, I'll be. Sixty years, and that's the finest game I ever lost. The board is yours now. Take good care of it.") },
];
export const LOST = line("Don't you fret. I lost that one the first time too. I just don't usually mention it. Set them up again.");
