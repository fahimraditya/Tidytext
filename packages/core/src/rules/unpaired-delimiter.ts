import type { Edit, Rule } from "../types.js";

const ID = "punct/unpaired-delimiter";

const CLOSING_FOR: Record<string, string> = { "(": ")", "[": "]", "{": "}" };
const OPENING_FOR: Record<string, string> = { ")": "(", "]": "[", "}": "{" };

export const unpairedDelimiterRule: Rule = {
  id: ID,
  description: "Unpaired bracket — check that this punctuation has a matching partner.",
  category: "typography",
  mode: "suggest",
  check(text: string): Edit[] {
    const edits: Edit[] = [];
    const stack: Array<{ char: string; index: number }> = [];

    const pointAt = (index: number) =>
      edits.push({ start: index, end: index + 1, replacement: text[index] ?? "", ruleId: ID, mode: "suggest" });

    for (let i = 0; i < text.length; i += 1) {
      const ch = text[i] ?? "";
      if (CLOSING_FOR[ch]) {
        stack.push({ char: ch, index: i });
      } else if (OPENING_FOR[ch]) {
        if (stack.length > 0 && stack[stack.length - 1]!.char === OPENING_FOR[ch]) {
          stack.pop();
        } else {
          pointAt(i);
        }
      }
    }

    for (const open of stack) pointAt(open.index);

    return edits.sort((a, b) => a.start - b.start);
  },
};
