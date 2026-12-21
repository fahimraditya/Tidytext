import type { Edit, Rule } from "../types.js";

const ID = "id/preposition-di-ke";

// Joined place-preposition spellings -> correct EYD spacing.
const SPACED: ReadonlyArray<readonly [string, string]> = [
  ["disini", "di sini"],
  ["disana", "di sana"],
  ["dimana", "di mana"],
  ["didalam", "di dalam"],
  ["kedalam", "ke dalam"],
  ["diatas", "di atas"],
  ["dibawah", "di bawah"],
  ["kesini", "ke sini"],
  ["kesana", "ke sana"],
];

const pattern = new RegExp(`\\b(?:${SPACED.map(([joined]) => joined).join("|")})\\b`, "gi");
const spacedByJoined = new Map(SPACED);

export const idPrepositionDiKeRule: Rule = {
  id: ID,
  description: "Place prepositions di/ke are written separately in EYD (e.g. \"di sini\", not \"disini\").",
  category: "id-eyd",
  mode: "safe",
  check(text: string): Edit[] {
    const edits: Edit[] = [];
    pattern.lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = pattern.exec(text)) !== null) {
      const spaced = spacedByJoined.get(match[0].toLowerCase());
      if (spaced === undefined) continue;

      const first = match[0][0] ?? "";
      const replacement = first === first.toUpperCase() && first !== first.toLowerCase()
        ? spaced[0]!.toUpperCase() + spaced.slice(1)
        : spaced;

      edits.push({
        start: match.index,
        end: match.index + match[0].length,
        replacement,
        ruleId: ID,
        mode: "safe",
      });
    }

    return edits;
  },
};
