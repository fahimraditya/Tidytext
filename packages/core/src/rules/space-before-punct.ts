import type { Edit, Rule } from "../types.js";

export const spaceBeforePunctRule: Rule = {
  id: "space-before-punct",
  description: "Remove spaces before . , ; : ! ?",
  mode: "safe",
  check(text: string): Edit[] {
    const edits: Edit[] = [];
    const pattern = / +([.,;:!?])/g;
    let match: RegExpExecArray | null;

    while ((match = pattern.exec(text)) !== null) {
      edits.push({
        start: match.index,
        end: match.index + match[0].length,
        replacement: match[1] ?? "",
        ruleId: "space-before-punct",
        mode: "safe",
      });
    }

    return edits;
  },
};
