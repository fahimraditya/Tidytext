import type { Edit, Rule } from "../types.js";

const ID = "typo/ellipsis";

export const ellipsisRule: Rule = {
  id: ID,
  description: "Replace three dots (...) with a single ellipsis character (…).",
  category: "typography",
  mode: "safe",
  check(text: string): Edit[] {
    const edits: Edit[] = [];

    for (const match of text.matchAll(/\.{3}/g)) {
      const start = match.index ?? 0;
      edits.push({
        start,
        end: start + 3,
        replacement: "…",
        ruleId: ID,
        mode: "safe",
      });
    }

    return edits;
  },
};
