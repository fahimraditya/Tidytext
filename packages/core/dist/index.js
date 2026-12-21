// src/engine.ts
function dropOverlaps(edits) {
  const sorted = [...edits].sort((a, b) => a.start - b.start || a.end - b.end);
  const kept = [];
  let lastEnd = -1;
  for (const edit of sorted) {
    if (edit.start < lastEnd) continue;
    kept.push(edit);
    lastEnd = edit.end;
  }
  return kept;
}
function runTidytext(text, rules) {
  const safe = [];
  const suggested = [];
  for (const rule of rules) {
    for (const edit of rule.check(text)) {
      if (edit.start < 0 || edit.end > text.length || edit.start > edit.end) continue;
      if (text.slice(edit.start, edit.end) === edit.replacement) continue;
      const normalized = { ...edit, ruleId: rule.id, mode: rule.mode };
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
  const diagnostics = [...applied, ...suggestedAccepted].map((edit) => ({
    ruleId: edit.ruleId,
    mode: edit.mode,
    message: messages.get(edit.ruleId) ?? edit.ruleId,
    start: edit.start,
    end: edit.end,
    replacement: edit.replacement
  }));
  return { output, applied, suggested: suggestedAccepted, diagnostics };
}

// src/rules/double-space.ts
var doubleSpaceRule = {
  id: "double-space",
  description: "Replace two or more consecutive spaces with a single space.",
  mode: "safe",
  check(text) {
    const edits = [];
    const pattern = / {2,}/g;
    let match;
    while ((match = pattern.exec(text)) !== null) {
      edits.push({
        start: match.index,
        end: match.index + match[0].length,
        replacement: " ",
        ruleId: "double-space",
        mode: "safe"
      });
    }
    return edits;
  }
};

// src/rules/space-before-punct.ts
var spaceBeforePunctRule = {
  id: "space-before-punct",
  description: "Remove spaces before . , ; : ! ?",
  mode: "safe",
  check(text) {
    const edits = [];
    const pattern = / +([.,;:!?])/g;
    let match;
    while ((match = pattern.exec(text)) !== null) {
      edits.push({
        start: match.index,
        end: match.index + match[0].length,
        replacement: match[1] ?? "",
        ruleId: "space-before-punct",
        mode: "safe"
      });
    }
    return edits;
  }
};

// src/rules/pronoun-i.ts
var PRONOUN_I = /\bi(?:['’](?:m|ve|ll|d)\b|(?![.'’\w]))/g;
var pronounIRule = {
  id: "pronoun-i",
  description: 'Capitalize the pronoun "I" and its contractions.',
  mode: "safe",
  check(text) {
    const edits = [];
    let match;
    PRONOUN_I.lastIndex = 0;
    while ((match = PRONOUN_I.exec(text)) !== null) {
      edits.push({
        start: match.index,
        end: match.index + match[0].length,
        replacement: "I" + match[0].slice(1),
        ruleId: "pronoun-i",
        mode: "safe"
      });
    }
    return edits;
  }
};
export {
  doubleSpaceRule,
  pronounIRule,
  runTidytext,
  spaceBeforePunctRule
};
