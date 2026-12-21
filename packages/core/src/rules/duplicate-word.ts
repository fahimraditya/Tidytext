import type { Edit, Rule } from "../types.js";

const ID = "word/duplicate-word";

const SAFE_WORDS = new Set([
  "the", "a", "an", "and", "or", "but", "in", "on", "to", "of", "for", "is", "are", "that",
  "yang", "di", "ke", "dan",
]);

export const duplicateWordRule: Rule = {
  id: ID,
  description: "Remove a repeated word when two identical safe words sit side by side.",
  category: "wording",
  mode: "safe",
  check(text: string): Edit[] {
    const edits: Edit[] = [];
    const tokens = [...text.matchAll(/[\p{L}]+/gu)].map((match) => ({
      word: match[0].toLowerCase(),
      start: match.index ?? 0,
      end: (match.index ?? 0) + match[0].length,
    }));

    for (let i = 1; i < tokens.length; i += 1) {
      const prev = tokens[i - 1]!;
      const current = tokens[i]!;
      if (current.word !== prev.word) continue;
      if (!SAFE_WORDS.has(current.word)) continue;
      if (current.word === "that") continue; // legitimate: "that that"
      if (!/^\s+$/.test(text.slice(prev.end, current.start))) continue;

      edits.push({
        start: prev.end,
        end: current.end,
        replacement: "",
        ruleId: ID,
        mode: "safe",
      });
    }

    return edits;
  },
};
