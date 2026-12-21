import type { Edit, Rule } from "../types.js";

const ID = "word/colloquial-formal";

// Informal phrase/word -> a more formal suggestion.
const FORMAL_ALTERNATIVES: ReadonlyArray<readonly [string, string]> = [
  ["a lot of", "numerous"],
  ["kind of", "somewhat"],
  ["sort of", "somewhat"],
  ["got", "obtained"],
  ["stuff", "materials"],
  ["things", "matters"],
  ["kids", "children"],
  ["gonna", "going to"],
  ["wanna", "want to"],
  ["kinda", "somewhat"],
  ["really", "truly"],
  ["very", "highly"],
];

const pattern = new RegExp(
  `\\b(?:${FORMAL_ALTERNATIVES.map(([informal]) => informal.replace(/ /g, "\\s+")).join("|")})\\b`,
  "gi",
);
const alternativeByLowercase = new Map(FORMAL_ALTERNATIVES);

export const colloquialFormalRule: Rule = {
  id: ID,
  description: "This word sounds informal — a more formal alternative may fit academic writing better.",
  category: "wording",
  mode: "suggest",
  check(text: string): Edit[] {
    const edits: Edit[] = [];
    pattern.lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = pattern.exec(text)) !== null) {
      const formal = alternativeByLowercase.get(match[0].replace(/\s+/g, " ").toLowerCase());
      if (formal === undefined) continue;

      const first = match[0][0] ?? "";
      const replacement = first === first.toUpperCase() && first !== first.toLowerCase()
        ? formal[0]!.toUpperCase() + formal.slice(1)
        : formal;

      edits.push({
        start: match.index,
        end: match.index + match[0].length,
        replacement,
        ruleId: ID,
        mode: "suggest",
      });
    }

    return edits;
  },
};
