import { brandDictionaryRule } from "./rules/brand-dictionary.js";
import { colloquialFormalRule } from "./rules/colloquial-formal.js";
import { dashNormalizeRule } from "./rules/dash-normalize.js";
import { doubleSpaceRule } from "./rules/double-space.js";
import { duplicateWordRule } from "./rules/duplicate-word.js";
import { ellipsisRule } from "./rules/ellipsis.js";
import { idPrepositionDiKeRule } from "./rules/id-preposition-di-ke.js";
import { missingCommaIntroRule } from "./rules/missing-comma-intro.js";
import { pronounIRule } from "./rules/pronoun-i.js";
import { sentenceStartRule } from "./rules/sentence-start.js";
import { spaceAfterPunctRule } from "./rules/space-after-punct.js";
import { spaceBeforePunctRule } from "./rules/space-before-punct.js";
import { unpairedDelimiterRule } from "./rules/unpaired-delimiter.js";
import type { Rule } from "./types.js";

export type PresetName = "default" | "academic" | "id-eyd";

const SAFE_ENGLISH_RULES: readonly Rule[] = [
  doubleSpaceRule,
  spaceBeforePunctRule,
  spaceAfterPunctRule,
  ellipsisRule,
  dashNormalizeRule,
  duplicateWordRule,
  pronounIRule,
  sentenceStartRule,
  brandDictionaryRule,
];

export const presets: Record<PresetName, readonly Rule[]> = {
  default: [...SAFE_ENGLISH_RULES, unpairedDelimiterRule, missingCommaIntroRule],
  academic: [...SAFE_ENGLISH_RULES, unpairedDelimiterRule, missingCommaIntroRule, colloquialFormalRule],
  "id-eyd": [
    doubleSpaceRule,
    spaceBeforePunctRule,
    spaceAfterPunctRule,
    ellipsisRule,
    dashNormalizeRule,
    duplicateWordRule,
    sentenceStartRule,
    brandDictionaryRule,
    idPrepositionDiKeRule,
    unpairedDelimiterRule,
  ],
};

export function getPresetRules(name: PresetName): readonly Rule[] {
  return presets[name];
}
