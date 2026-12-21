import type { Edit, Rule } from "../types.js";

const ID = "typo/space-after-punct";

// Tokens (lowercase, no trailing dot) whose period is not a sentence end.
const ABBREVIATIONS = new Set(["e.g", "i.e", "vs", "dr", "mr", "ms", "mrs", "etc", "al"]);

function isLetter(ch: string | undefined): boolean {
  return ch !== undefined && /\p{L}/u.test(ch);
}

function isDigit(ch: string | undefined): boolean {
  return ch !== undefined && /[0-9]/.test(ch);
}

function precedingToken(text: string, dotIndex: number): string {
  const match = /([A-Za-z]+(?:\.[A-Za-z]+)*)$/.exec(text.slice(0, dotIndex));
  return match?.[1]?.toLowerCase() ?? "";
}

export const spaceAfterPunctRule: Rule = {
  id: ID,
  description: "Add a space after , ; : ! ? and sentence-ending . when directly followed by a letter.",
  category: "typography",
  mode: "safe",
  check(text: string): Edit[] {
    const edits: Edit[] = [];

    for (const match of text.matchAll(/[,;:!?\.]/g)) {
      const index = match.index ?? 0;
      const punct = match[0];
      const next = text[index + 1];
      if (!isLetter(next)) continue;

      const prev = text[index - 1];
      if (punct === ".") {
        if (isDigit(prev)) continue; // decimal, e.g. 3.14
        if (isLetter(prev) && isLetter(next)) continue; // domain/abbreviation interior, e.g. github.com, e.g.
        if (ABBREVIATIONS.has(precedingToken(text, index))) continue; // e.g., i.e., vs.
      }
      if (punct === ":" && isDigit(prev)) continue; // time/ratio, e.g. 10:30

      edits.push({
        start: index + 1,
        end: index + 1,
        replacement: " ",
        ruleId: ID,
        mode: "safe",
      });
    }

    return edits;
  },
};
