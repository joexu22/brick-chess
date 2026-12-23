// Records one line in a character's voice. Used only to make the story's recordings.
export const schema = { speaker: "text", words: "text", file: "text", done: "bool", error: "text" };
export const job = { voice: { speaker: "{speaker}", line: "{words}" } };
