import type { Edit, Rule } from "../types.js";

const ID = "typo/dash-normalize";

function isWordChar(ch: string | undefined): boolean {
  return ch !== undefined && /[\p{L}\p{N}]/u.test(ch);
}

function isDigit(ch: string | undefined): boolean {
  return ch !== undefined && /[0-9]/.test(ch);
}

function isInlineSpace(ch: string | undefined): boolean {
  return ch === " " || ch === "\t";
}

export const dashNormalizeRule: Rule = {
  id: ID,
  description: "Turn -- into an em dash and hyphens in number ranges into en dashes.",
  category: "typography",
  mode: "safe",
  check(text: string): Edit[] {
    const edits: Edit[] = [];

    // Double hyphen between words -> em dash (surrounding spaces removed).
    for (const match of text.matchAll(/-{2,}/g)) {
      const start = match.index ?? 0;
      const end = start + match[0].length;

      let left = start;
      while (left > 0 && isInlineSpace(text[left - 1])) left -= 1;
      let right = end;
      while (right < text.length && isInlineSpace(text[right])) right += 1;

      if (!isWordChar(text[left - 1]) || !isWordChar(text[right])) continue;
      if (left < start && right === end) continue; // e.g. CLI flag: run --flag

      edits.push({ start: left, end: right, replacement: "—", ruleId: ID, mode: "safe" });
    }

    // Hyphen between digits (number range) -> en dash.
    for (const match of text.matchAll(/-/g)) {
      const index = match.index ?? 0;
      if (text[index - 1] === "-" || text[index + 1] === "-") continue;
      if (isDigit(text[index - 1]) && isDigit(text[index + 1])) {
        edits.push({ start: index, end: index + 1, replacement: "–", ruleId: ID, mode: "safe" });
      }
    }

    return edits;
  },
};
