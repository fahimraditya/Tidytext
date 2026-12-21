import type { Edit, Rule } from "../types.js";

export const doubleSpaceRule: Rule = {
  id: "double-space",
  description: "Replace two or more consecutive spaces with a single space.",
  mode: "safe",
  check(text: string): Edit[] {
    const edits: Edit[] = [];
    const pattern = / {2,}/g;
    let match: RegExpExecArray | null;

    while ((match = pattern.exec(text)) !== null) {
      edits.push({
        start: match.index,
        end: match.index + match[0].length,
        replacement: " ",
        ruleId: "double-space",
        mode: "safe",
      });
    }

    return edits;
  },
};
