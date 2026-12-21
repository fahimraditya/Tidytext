import type { Edit, Rule } from "../types.js";

// Lowercase "i" standing alone or as i'm/i've/i'll/i'd; skips abbreviations like "i.e."
const PRONOUN_I = /\bi(?:['’](?:m|ve|ll|d)\b|(?![.'’\w]))/g;

export const pronounIRule: Rule = {
  id: "pronoun-i",
  description: 'Capitalize the pronoun "I" and its contractions.',
  mode: "safe",
  check(text: string): Edit[] {
    const edits: Edit[] = [];
    let match: RegExpExecArray | null;

    PRONOUN_I.lastIndex = 0;
    while ((match = PRONOUN_I.exec(text)) !== null) {
      edits.push({
        start: match.index,
        end: match.index + match[0].length,
        replacement: "I" + match[0].slice(1),
        ruleId: "pronoun-i",
        mode: "safe",
      });
    }

    return edits;
  },
};
