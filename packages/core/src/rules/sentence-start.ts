import type { Edit, Rule } from "../types.js";

const ID = "cap/sentence-start";

// Tokens (lowercase, no trailing dot) whose period does not end a sentence.
const ABBREVIATIONS = new Set(["e.g", "i.e", "dr", "mr", "ms", "mrs", "vs", "al"]);

function isLetter(ch: string | undefined): boolean {
  return ch !== undefined && /[A-Za-z]/.test(ch);
}

function isDigit(ch: string | undefined): boolean {
  return ch !== undefined && /[0-9]/.test(ch);
}

// First letter at or after `from`, skipping whitespace and opening quotes/brackets.
function candidateAfter(text: string, from: number): number | undefined {
  let i = from;
  while (i < text.length && /[\s"'‘“([{]/.test(text[i] ?? "")) i += 1;
  return isLetter(text[i]) ? i : undefined;
}

function precedingToken(text: string, dotIndex: number): string {
  const match = /([A-Za-z]+(?:\.[A-Za-z]+)*)$/.exec(text.slice(0, dotIndex));
  return match?.[1]?.toLowerCase() ?? "";
}

export const sentenceStartRule: Rule = {
  id: ID,
  description: "Capitalize the first letter of each sentence and paragraph.",
  category: "capitalization",
  mode: "safe",
  check(text: string): Edit[] {
    const candidates = new Set<number>();

    const first = candidateAfter(text, 0);
    if (first !== undefined) candidates.add(first);

    for (const match of text.matchAll(/\n+/g)) {
      const at = candidateAfter(text, (match.index ?? 0) + match[0].length);
      if (at !== undefined) candidates.add(at);
    }

    for (const match of text.matchAll(/[.!?]+/g)) {
      const start = match.index ?? 0;
      const group = match[0];
      const after = start + group.length;

      if (group.includes(".")) {
        if (group.length > 1 && [...group].every((ch) => ch === ".")) continue; // ellipsis
        if (group === ".") {
          if (isDigit(text[start - 1]) && isDigit(text[after])) continue; // decimal, e.g. 3.14
          if (isLetter(text[start - 1]) && isLetter(text[after])) continue; // internal dot, e.g. e.g.
          if (ABBREVIATIONS.has(precedingToken(text, start))) continue;
        }
      }

      const at = candidateAfter(text, after);
      if (at !== undefined) candidates.add(at);
    }

    const edits: Edit[] = [];
    for (const index of [...candidates].sort((a, b) => a - b)) {
      const ch = text[index];
      if (ch === undefined || ch === ch.toUpperCase()) continue;
      edits.push({
        start: index,
        end: index + 1,
        replacement: ch.toUpperCase(),
        ruleId: ID,
        mode: "safe",
      });
    }

    return edits;
  },
};
