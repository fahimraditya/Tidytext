import { presets, runTidytext, type Edit, type FixResult, type PresetName } from "@tidytext/core";
import "./style.css";

const LABELS: Record<string, string> = {
  "double-space": "Cleaned up double spaces",
  "space-before-punct": "Removed the extra space before punctuation",
  "pronoun-i": 'Capitalized "i"',
  "cap/sentence-start": "Capitalized the start of a sentence",
  "cap/brand-dictionary": "Fixed a brand name",
  "typo/space-after-punct": "Added a missing space after punctuation",
  "typo/ellipsis": "Tidied three dots into an ellipsis",
  "typo/dash-normalize": "Fixed a dash",
  "word/duplicate-word": "Removed a repeated word",
  "punct/unpaired-delimiter": "This bracket has no matching partner — please check it",
  "word/colloquial-formal": "A more formal word may fit better here",
  "punct/missing-comma-intro": "This opening word usually needs a comma after it",
};

const SAMPLES: Record<PresetName, string> = {
  default:
    "i'm using github and google docs... wait -- the the report from 2020-2025 is finally ready . this good--actually covers it . however we should check once more .",
  academic:
    "the team got a lot of stuff done... and it was really very good--actually, kinda great . however the the results from 2020-2025 still need checking .",
  "id-eyd":
    "kami disini membahas hasil penelitian 2020-2025... dan yang yang paling penting -- data yang akurat harus diperiksa, didalam laporan itu kesana kemari dengan jelas .",
};

const input = document.querySelector<HTMLTextAreaElement>("#input")!;
const output = document.querySelector<HTMLTextAreaElement>("#output")!;
const highlighted = document.querySelector<HTMLDivElement>("#highlighted")!;
const feedback = document.querySelector<HTMLSpanElement>("#feedback")!;
const changesSection = document.querySelector<HTMLElement>("#changes")!;
const changesTitle = document.querySelector<HTMLHeadingElement>("#changes-title")!;
const changesList = document.querySelector<HTMLUListElement>("#changes-list")!;
const suggestionsSection = document.querySelector<HTMLElement>("#suggestions")!;
const suggestionsList = document.querySelector<HTMLUListElement>("#suggestions-list")!;
const presetSelect = document.querySelector<HTMLSelectElement>("#preset")!;

let lastResult: FixResult | null = null;
let currentPreset: PresetName = "default";

function appendText(parent: HTMLElement, text: string): void {
  if (text) parent.appendChild(document.createTextNode(text));
}

// Show an edit as removed (red) / added (green), skipping the shared prefix/suffix.
function appendEdit(parent: HTMLElement, source: string, edit: Edit): void {
  const oldText = source.slice(edit.start, edit.end);
  const newText = edit.replacement;

  let prefix = 0;
  while (prefix < oldText.length && prefix < newText.length && oldText[prefix] === newText[prefix]) prefix += 1;

  let suffix = 0;
  while (
    suffix < oldText.length - prefix &&
    suffix < newText.length - prefix &&
    oldText[oldText.length - 1 - suffix] === newText[newText.length - 1 - suffix]
  ) suffix += 1;

  appendText(parent, oldText.slice(0, prefix));

  const removed = oldText.slice(prefix, oldText.length - suffix);
  if (removed) {
    const del = document.createElement("del");
    del.textContent = removed;
    parent.appendChild(del);
  }

  const added = newText.slice(prefix, newText.length - suffix);
  if (added) {
    const ins = document.createElement("ins");
    ins.textContent = added;
    parent.appendChild(ins);
  }

  appendText(parent, oldText.slice(oldText.length - suffix));
}

function renderHighlighted(source: string, result: FixResult): void {
  highlighted.replaceChildren();
  let cursor = 0;
  for (const edit of result.applied) {
    appendText(highlighted, source.slice(cursor, edit.start));
    appendEdit(highlighted, source, edit);
    cursor = edit.end;
  }
  appendText(highlighted, source.slice(cursor));
}

function renderChanges(source: string, result: FixResult): void {
  changesList.replaceChildren();
  const count = result.applied.length;
  changesSection.hidden = count === 0;
  changesTitle.textContent = `What Changed (${count} change${count === 1 ? "" : "s"})`;

  for (const edit of result.applied) {
    const item = document.createElement("li");
    const label = LABELS[edit.ruleId] ?? "Fixed";
    item.appendChild(document.createTextNode(`${label}: `));

    const oldText = source.slice(edit.start, edit.end).replace(/\s+/g, " ");
    const del = document.createElement("span");
    del.className = "detail";
    del.textContent = `"${oldText}"`;
    item.appendChild(del);
    item.appendChild(document.createTextNode(" → "));

    const ins = document.createElement("span");
    ins.className = "detail-new";
    ins.textContent = `"${edit.replacement.replace(/\s+/g, " ")}"`;
    item.appendChild(ins);

    changesList.appendChild(item);
  }
}

function renderSuggestions(source: string, result: FixResult): void {
  suggestionsList.replaceChildren();
  suggestionsSection.hidden = result.suggestions.length === 0;

  for (const edit of result.suggestions) {
    const item = document.createElement("li");
    let quoted = source.slice(edit.start, edit.end).replace(/\s+/g, " ");
    let suggestedText = edit.replacement.replace(/\s+/g, " ");

    if (edit.start === edit.end) {
      // Insertion suggestion (e.g. a comma): quote the word just before it.
      const word = /[\p{L}]+$/u.exec(source.slice(0, edit.start))?.[0] ?? "";
      quoted = word;
      suggestedText = word + edit.replacement;
    }

    const reason = LABELS[edit.ruleId] ?? "Please review this spot";
    let text = `"${quoted}" — ${reason}`;
    if (suggestedText && suggestedText !== quoted) text += ` → "${suggestedText}"`;
    item.textContent = text;
    suggestionsList.appendChild(item);
  }
}

function tidy(): FixResult {
  const text = input.value;
  lastResult = runTidytext(text, presets[currentPreset]);
  output.value = lastResult.output;
  renderHighlighted(text, lastResult);
  renderChanges(text, lastResult);
  renderSuggestions(text, lastResult);
  return lastResult;
}

document.querySelector("#sample")!.addEventListener("click", () => {
  input.value = SAMPLES[currentPreset];
  input.focus();
});

presetSelect.addEventListener("change", () => {
  currentPreset = presetSelect.value as PresetName;
  if (input.value && lastResult) tidy();
});

document.querySelector("#clear")!.addEventListener("click", () => {
  input.value = "";
  output.value = "";
  highlighted.replaceChildren();
  changesList.replaceChildren();
  changesSection.hidden = true;
  suggestionsList.replaceChildren();
  suggestionsSection.hidden = true;
  feedback.textContent = "";
  lastResult = null;
  input.focus();
});

document.querySelector("#tidy")!.addEventListener("click", tidy);

document.querySelector("#copy")!.addEventListener("click", async () => {
  const text = lastResult && output.value ? output.value : tidy().output;
  try {
    await navigator.clipboard.writeText(text);
    feedback.textContent = "Copied!";
  } catch {
    feedback.textContent = "Copy didn't work — please select the result text.";
  }
  setTimeout(() => (feedback.textContent = ""), 2000);
});
