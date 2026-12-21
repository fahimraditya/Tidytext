import type { Edit, Rule } from "../types.js";

const ID = "cap/brand-dictionary";

// Longest first so multi-word entries win over their parts.
export const brandDictionary: ReadonlyArray<readonly [string, string]> = [
  ["google docs", "Google Docs"],
  ["github", "GitHub"],
  ["javascript", "JavaScript"],
  ["typescript", "TypeScript"],
  ["latex", "LaTeX"],
  ["macos", "macOS"],
  ["iphone", "iPhone"],
  ["youtube", "YouTube"],
  ["linkedin", "LinkedIn"],
];

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const correctByLowercase = new Map(brandDictionary.map(([wrong, correct]) => [wrong, correct] as const));

const pattern = new RegExp(
  `\\b(?:${brandDictionary.map(([wrong]) => escapeRegExp(wrong).replace(/ /g, "\\s+")).join("|")})\\b`,
  "gi",
);

export const brandDictionaryRule: Rule = {
  id: ID,
  description: "Fix capitalization of common brand and technology names.",
  category: "capitalization",
  mode: "safe",
  check(text: string): Edit[] {
    const edits: Edit[] = [];
    pattern.lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = pattern.exec(text)) !== null) {
      const correct = correctByLowercase.get(match[0].toLowerCase().replace(/\s+/g, " "));
      if (correct === undefined || match[0] === correct) continue;

      edits.push({
        start: match.index,
        end: match.index + match[0].length,
        replacement: correct,
        ruleId: ID,
        mode: "safe",
      });
    }

    return edits;
  },
};
