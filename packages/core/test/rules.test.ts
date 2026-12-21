import { describe, expect, it } from "vitest";
import {
  brandDictionaryRule,
  dashNormalizeRule,
  doubleSpaceRule,
  duplicateWordRule,
  ellipsisRule,
  pronounIRule,
  runTidytext,
  sentenceStartRule,
  spaceAfterPunctRule,
  spaceBeforePunctRule,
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
