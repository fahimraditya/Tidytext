import * as core from "@tidytext/core";

// Bundle the whole core into one Apps Script file. The IIFE assigns it to
// globalThis so Code.gs can use TidytextCore.runTidytext / .presets.
(globalThis as unknown as Record<string, unknown>).TidytextCore = core;

export {};
