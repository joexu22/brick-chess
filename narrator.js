// Records one line in the storyteller's voice. Used only to make the story's recordings.
export const schema = { words: "text", file: "text", done: "bool", error: "text" };
export const job = { voice: { speaker: "warm gravelly old man telling a slow campfire story", line: "{words}" } };
