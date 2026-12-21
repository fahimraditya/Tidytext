import { describe, expect, it } from "vitest";
import { doubleSpaceRule, pronounIRule, runTidytext, spaceBeforePunctRule } from "../src/index.js";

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
