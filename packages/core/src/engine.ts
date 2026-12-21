import type { Diagnostic, Edit, FixResult, Rule } from "./types.js";

function dropOverlaps(edits: Edit[]): Edit[] {
  const sorted = [...edits].sort((a, b) => a.start - b.start || a.end - b.end);
  const kept: Edit[] = [];
  let lastEnd = -1;

  for (const edit of sorted) {
    if (edit.start < lastEnd) continue;
    kept.push(edit);
    lastEnd = edit.end;
  }

  return kept;
}

export function runTidytext(text: string, rules: readonly Rule[]): FixResult {
  const safe: Edit[] = [];
  const suggested: Edit[] = [];

  for (const rule of rules) {
    for (const edit of rule.check(text)) {
      if (edit.start < 0 || edit.end > text.length || edit.start > edit.end) continue;
      // No-op edits are dropped for safe rules; a suggest edit may repeat the
      // original text to point at a position (e.g. an unpaired delimiter).
      if (rule.mode === "safe" && text.slice(edit.start, edit.end) === edit.replacement) continue;

      const normalized: Edit = { ...edit, ruleId: rule.id, mode: rule.mode };
      (rule.mode === "safe" ? safe : suggested).push(normalized);
    }
  }

  const applied = dropOverlaps(safe);
  const suggestedAccepted = dropOverlaps(suggested);

  let output = text;
  for (const edit of [...applied].sort((a, b) => b.start - a.start)) {
    output = output.slice(0, edit.start) + edit.replacement + output.slice(edit.end);
  }

  const messages = new Map(rules.map((rule) => [rule.id, rule.description]));
  const diagnostics: Diagnostic[] = [...applied, ...suggestedAccepted].map((edit) => ({
    ruleId: edit.ruleId,
    mode: edit.mode,
    message: messages.get(edit.ruleId) ?? edit.ruleId,
    start: edit.start,
    end: edit.end,
    replacement: edit.replacement,
  }));

  return { output, applied, suggested: suggestedAccepted, suggestions: suggestedAccepted, diagnostics };
}
