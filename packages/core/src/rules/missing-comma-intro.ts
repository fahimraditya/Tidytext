import type { Edit, Rule } from "../types.js";

const ID = "punct/missing-comma-intro";

const TRANSITIONS = [
  "However", "Therefore", "Furthermore", "Moreover",
  "Nevertheless", "Meanwhile", "Additionally", "Consequently",
];

const pattern = new RegExp(`\\b(?:${TRANSITIONS.join("|")})\\b`, "gi");

// True when the word sits at the start of the text, a paragraph, or a sentence.
function isSentenceStart(text: string, index: number): boolean {
  const before = text.slice(0, index);
  if (before.trim() === "") return true;
  if (/[\n\r]\s*$/.test(before)) return true;
  return /[.!?]["'”’)]?\s+$/.test(before);
}

export const missingCommaIntroRule: Rule = {
  id: ID,
  description: "This opening transition word usually needs a comma after it.",
  category: "typography",
  mode: "suggest",
  check(text: string): Edit[] {
    const edits: Edit[] = [];
    pattern.lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = pattern.exec(text)) !== null) {
      const start = match.index;
      const end = start + match[0].length;
      if (!isSentenceStart(text, start)) continue;
      if (text[end] === ",") continue;
      if (!/^\s+\p{L}/u.test(text.slice(end))) continue;

      edits.push({ start: end, end, replacement: ",", ruleId: ID, mode: "suggest" });
    }

    return edits;
  },
};
