import { describe, expect, it } from "vitest";
import {
  brandDictionaryRule,
  colloquialFormalRule,
  dashNormalizeRule,
  doubleSpaceRule,
  duplicateWordRule,
  ellipsisRule,
  getPresetRules,
  idPrepositionDiKeRule,
  missingCommaIntroRule,
  presets,
  pronounIRule,
  runTidytext,
  sentenceStartRule,
  spaceAfterPunctRule,
  spaceBeforePunctRule,
  unpairedDelimiterRule,
} from "../src/index.js";

describe("double-space", () => {
  it("collapses multiple spaces into one", () => {
    const { output } = runTidytext("hello   world  again", [doubleSpaceRule]);
    expect(output).toBe("hello world again");
  });

  it("leaves single-spaced text unchanged", () => {
    const { output } = runTidytext("hello world", [doubleSpaceRule]);
    expect(output).toBe("hello world");
  });
});

describe("space-before-punct", () => {
  it("removes spaces before punctuation", () => {
    const { output } = runTidytext("hello , world ! Really ? yes : ok ; done .", [spaceBeforePunctRule]);
    expect(output).toBe("hello, world! Really? yes: ok; done.");
  });

  it("leaves text without stray spaces unchanged", () => {
    const { output } = runTidytext("hello, world!", [spaceBeforePunctRule]);
    expect(output).toBe("hello, world!");
  });
});

describe("pronoun-i", () => {
  it("capitalizes standalone i and contractions", () => {
    const { output } = runTidytext("i think i'm sure i've said i'll go and i'd like it", [pronounIRule]);
    expect(output).toBe("I think I'm sure I've said I'll go and I'd like it");
  });

  it("does not touch words containing i or abbreviations", () => {
    const { output } = runTidytext("this is i.e. fine, I agree", [pronounIRule]);
    expect(output).toBe("this is i.e. fine, I agree");
  });
});

describe("cap/sentence-start", () => {
  it("capitalizes the start of the text and after . ! ?", () => {
    const { output } = runTidytext("hello world. this is good! really? yes it is.", [sentenceStartRule]);
    expect(output).toBe("Hello world. This is good! Really? Yes it is.");
  });

  it("capitalizes the first letter of a new paragraph", () => {
    const { output } = runTidytext("first paragraph.\n\nsecond paragraph here.", [sentenceStartRule]);
    expect(output).toBe("First paragraph.\n\nSecond paragraph here.");
  });

  it("does not capitalize after abbreviations", () => {
    const { output } = runTidytext("dr. smith brought apples, e.g. fruit, i.e. snacks. mr. jones vs. ms. lee met mrs. kim, et al. wrote.", [sentenceStartRule]);
    expect(output).toBe("Dr. smith brought apples, e.g. fruit, i.e. snacks. Mr. jones vs. ms. lee met mrs. kim, et al. wrote.");
  });

  it("does not treat decimal points as sentence endings", () => {
    const { output } = runTidytext("pi is about 3.14 and e is 2.71. next sentence here.", [sentenceStartRule]);
    expect(output).toBe("Pi is about 3.14 and e is 2.71. Next sentence here.");
  });

  it("leaves already-capitalized sentences unchanged", () => {
    const { output } = runTidytext("Hello. This is fine.", [sentenceStartRule]);
    expect(output).toBe("Hello. This is fine.");
  });

  it("has the expected id, mode, and category", () => {
    expect(sentenceStartRule).toMatchObject({ id: "cap/sentence-start", mode: "safe", category: "capitalization" });
  });
});

describe("cap/brand-dictionary", () => {
  it("fixes brand and technology casing", () => {
    const { output } = runTidytext("i use github, javascript, typescript and latex on macos with my iphone. youtube, linkedin and google docs help daily.", [brandDictionaryRule]);
    expect(output).toBe("i use GitHub, JavaScript, TypeScript and LaTeX on macOS with my iPhone. YouTube, LinkedIn and Google Docs help daily.");
  });

  it("leaves correct casing unchanged", () => {
    const { output } = runTidytext("GitHub and TypeScript on macOS, saved in Google Docs.", [brandDictionaryRule]);
    expect(output).toBe("GitHub and TypeScript on macOS, saved in Google Docs.");
  });

  it("does not match inside other words", () => {
    const { output } = runTidytext("githubs and mygithub stay, googledocs too.", [brandDictionaryRule]);
    expect(output).toBe("githubs and mygithub stay, googledocs too.");
  });

  it("has the expected id, mode, and category", () => {
    expect(brandDictionaryRule).toMatchObject({ id: "cap/brand-dictionary", mode: "safe", category: "capitalization" });
  });
});

describe("typo/space-after-punct", () => {
  it("adds a space after punctuation directly followed by a letter", () => {
    const { output } = runTidytext("hello,world;yes:ok!great?fine. done", [spaceAfterPunctRule]);
    expect(output).toBe("hello, world; yes: ok! great? fine. done");
  });

  it("leaves decimals, times, abbreviations, URLs, and emails unchanged", () => {
    const input = "pi is 3.14 at 10:30, e.g.apples and i.e.fruit vs.oranges on github.com, write to nama@email.com";
    const { output } = runTidytext(input, [spaceAfterPunctRule]);
    expect(output).toBe(input);
  });

  it("has the expected id, mode, and category", () => {
    expect(spaceAfterPunctRule).toMatchObject({ id: "typo/space-after-punct", mode: "safe", category: "typography" });
  });
});

describe("typo/ellipsis", () => {
  it("turns three dots into a single ellipsis character", () => {
    const { output } = runTidytext("wait... really...", [ellipsisRule]);
    expect(output).toBe("wait… really…");
  });

  it("leaves two dots and decimals unchanged", () => {
    const { output } = runTidytext("two dots.. and pi 3.14 stay", [ellipsisRule]);
    expect(output).toBe("two dots.. and pi 3.14 stay");
  });

  it("has the expected id, mode, and category", () => {
    expect(ellipsisRule).toMatchObject({ id: "typo/ellipsis", mode: "safe", category: "typography" });
  });
});

describe("typo/dash-normalize", () => {
  it("turns double hyphens into an em dash, with or without surrounding spaces", () => {
    const { output } = runTidytext("good--actually great -- indeed", [dashNormalizeRule]);
    expect(output).toBe("good—actually great—indeed");
  });

  it("turns a hyphen in a number range into an en dash", () => {
    const { output } = runTidytext("from 2020-2025 and pages 3-5", [dashNormalizeRule]);
    expect(output).toBe("from 2020–2025 and pages 3–5");
  });

  it("leaves ordinary hyphens, flags, and negatives unchanged", () => {
    const { output } = runTidytext("a well-known fact, run --flag at -5 degrees", [dashNormalizeRule]);
    expect(output).toBe("a well-known fact, run --flag at -5 degrees");
  });

  it("has the expected id, mode, and category", () => {
    expect(dashNormalizeRule).toMatchObject({ id: "typo/dash-normalize", mode: "safe", category: "typography" });
  });
});

describe("word/duplicate-word", () => {
  it("removes adjacent duplicate safe words, case-insensitively", () => {
    const { output } = runTidytext("the The cat and and dog, yang yang benar dan dan tepat", [duplicateWordRule]);
    expect(output).toBe("the cat and dog, yang benar dan tepat");
  });

  it("removes a word repeated three times down to one", () => {
    const { output } = runTidytext("in in in the house", [duplicateWordRule]);
    expect(output).toBe("in the house");
  });

  it("keeps had had, that that, non-adjacent repeats, and punctuated repeats", () => {
    const input = "she had had it, that that cat, the big the dog, the, the end";
    const { output } = runTidytext(input, [duplicateWordRule]);
    expect(output).toBe(input);
  });

  it("has the expected id, mode, and category", () => {
    expect(duplicateWordRule).toMatchObject({ id: "word/duplicate-word", mode: "safe", category: "wording" });
  });
});

describe("punct/unpaired-delimiter", () => {
  it("suggests nothing for balanced delimiters", () => {
    const { output, suggestions } = runTidytext("a (good [text] {fine}) pair", [unpairedDelimiterRule]);
    expect(output).toBe("a (good [text] {fine}) pair");
    expect(suggestions).toHaveLength(0);
  });

  it("points at an unclosed opening delimiter without changing the text", () => {
    const text = "an (open one";
    const { output, suggestions, diagnostics } = runTidytext(text, [unpairedDelimiterRule]);
    expect(output).toBe(text);
    expect(suggestions).toHaveLength(1);
    expect(text[suggestions[0]!.start]).toBe("(");
    expect(diagnostics[0]).toMatchObject({ ruleId: "punct/unpaired-delimiter", mode: "suggest", start: 3, end: 4 });
  });

  it("points at a stray closing delimiter", () => {
    const text = "oops ) here";
    const { suggestions } = runTidytext(text, [unpairedDelimiterRule]);
    expect(suggestions).toHaveLength(1);
    expect(text[suggestions[0]!.start]).toBe(")");
  });

  it("has the expected id, mode, and category", () => {
    expect(unpairedDelimiterRule).toMatchObject({ id: "punct/unpaired-delimiter", mode: "suggest", category: "typography" });
  });
});

describe("word/colloquial-formal", () => {
  it("suggests formal alternatives without changing the text", () => {
    const text = "we gonna get stuff and wanna go, it was really very kinda a lot of fun for kids";
    const { output, suggestions } = runTidytext(text, [colloquialFormalRule]);
    expect(output).toBe(text);
    expect(suggestions.map((e) => text.slice(e.start, e.end).toLowerCase())).toEqual([
      "gonna", "stuff", "wanna", "really", "very", "kinda", "a lot of", "kids",
    ]);
    expect(suggestions[0]).toMatchObject({ replacement: "going to", mode: "suggest" });
  });

  it("suggests nothing for formal wording", () => {
    const { suggestions } = runTidytext("we obtained numerous materials; the children arrived.", [colloquialFormalRule]);
    expect(suggestions).toHaveLength(0);
  });

  it("has the expected id, mode, and category", () => {
    expect(colloquialFormalRule).toMatchObject({ id: "word/colloquial-formal", mode: "suggest", category: "wording" });
  });
});

describe("punct/missing-comma-intro", () => {
  it("suggests a comma after a sentence-initial transition without one", () => {
    const text = "However we tried. Therefore, we stopped. Moreover the team left.";
    const { output, suggestions } = runTidytext(text, [missingCommaIntroRule]);
    expect(output).toBe(text);
    expect(suggestions).toHaveLength(2);
    expect(suggestions.every((e) => e.replacement === "," && e.start === e.end)).toBe(true);
  });

  it("suggests nothing when the comma is present or the word is mid-sentence", () => {
    const { suggestions } = runTidytext("However, we tried, and we therefore stopped.", [missingCommaIntroRule]);
    expect(suggestions).toHaveLength(0);
  });

  it("has the expected id, mode, and category", () => {
    expect(missingCommaIntroRule).toMatchObject({ id: "punct/missing-comma-intro", mode: "suggest", category: "typography" });
  });
});

describe("id/preposition-di-ke", () => {
  it("spaces out joined place prepositions", () => {
    const { output } = runTidytext(
      "kami disini dan disana, dimana didalam kotak kedalam ruangan, diatas meja dibawah kursi, kesini kesana",
      [idPrepositionDiKeRule],
    );
    expect(output).toBe(
      "kami di sini dan di sana, di mana di dalam kotak ke dalam ruangan, di atas meja di bawah kursi, ke sini ke sana",
    );
  });

  it("keeps the capital when a joined form starts a sentence", () => {
    const { output } = runTidytext("Disini kami mulai.", [idPrepositionDiKeRule]);
    expect(output).toBe("Di sini kami mulai.");
  });

  it("leaves already-spaced forms and longer words unchanged", () => {
    const input = "kami di sini, di mana, ke dalam. disinilah tempatnya";
    const { output } = runTidytext(input, [idPrepositionDiKeRule]);
    expect(output).toBe(input);
  });

  it("has the expected id, mode, and category", () => {
    expect(idPrepositionDiKeRule).toMatchObject({ id: "id/preposition-di-ke", mode: "safe", category: "id-eyd" });
  });
});

describe("presets", () => {
  const ids = (name: keyof typeof presets) => presets[name].map((rule) => rule.id);

  it("default contains the safe English rules plus the two punctuation suggestions", () => {
    expect(ids("default")).toContain("pronoun-i");
    expect(ids("default")).toContain("punct/unpaired-delimiter");
    expect(ids("default")).toContain("punct/missing-comma-intro");
    expect(ids("default")).not.toContain("word/colloquial-formal");
    expect(ids("default")).not.toContain("id/preposition-di-ke");
  });

  it("academic adds colloquial-formal on top of default", () => {
    expect(ids("academic")).toEqual([...ids("default"), "word/colloquial-formal"]);
    const { suggestions } = runTidytext("we got stuff", getPresetRules("academic"));
    expect(suggestions.some((e) => e.ruleId === "word/colloquial-formal")).toBe(true);
    const def = runTidytext("we got stuff", getPresetRules("default"));
    expect(def.suggestions.some((e) => e.ruleId === "word/colloquial-formal")).toBe(false);
  });

  it("id-eyd excludes pronoun-i and colloquial-formal, and applies di/ke spacing", () => {
    expect(ids("id-eyd")).not.toContain("pronoun-i");
    expect(ids("id-eyd")).not.toContain("word/colloquial-formal");
    expect(ids("id-eyd")).toContain("id/preposition-di-ke");
    const { output } = runTidytext("kami disini, i pergi kesana", getPresetRules("id-eyd"));
    expect(output).toContain("di sini");
    expect(output).toContain("ke sana");
    expect(output).toContain(" i ");
  });
});

describe("runTidytext", () => {
  it("applies rules from back to front and separates suggest edits", () => {
    const suggestRule = {
      id: "suggest-test",
      description: "Suggestion only.",
      mode: "suggest" as const,
      check: (text: string) => [{ start: 0, end: 1, replacement: "H", ruleId: "suggest-test", mode: "suggest" as const }],
    };
    const result = runTidytext("hello  world , i'm here", [doubleSpaceRule, spaceBeforePunctRule, pronounIRule, suggestRule]);
    expect(result.output).toBe("hello world, I'm here");
    expect(result.suggested).toHaveLength(1);
    expect(result.diagnostics.some((d) => d.ruleId === "suggest-test" && d.mode === "suggest")).toBe(true);
  });

  it("drops overlapping edits", () => {
    const overlapping = {
      id: "overlap",
      description: "Overlaps double-space.",
      mode: "safe" as const,
      check: (text: string) => [{ start: 1, end: 4, replacement: "_", ruleId: "overlap", mode: "safe" as const }],
    };
    const result = runTidytext("a   b", [doubleSpaceRule, overlapping]);
    expect(result.applied).toHaveLength(1);
    expect(result.output).toBe("a b");
  });
});
