# Tidytext

One-command writing fixer that auto-fixes capitalization, typography, and consistency—not just another linter.

**[Try the Web Playground](https://fahimraditya.github.io/Tidytext/)** — paste your essay, fix mechanics instantly, 100% locally in your browser.

## Why Tidytext?

Most writing tools only point at mistakes and leave you to fix them one by one. Tidytext goes a step further: it cleans up the parts that are safe to fix automatically and shows you exactly what changed. No guessing, no hidden rewrites—just tidier text.

**Before → After**

```text
i think  this is  good .
```

```text
I think this is good.
```

## What's Working Now (v0.1)

- Double space cleanup
- Space before/after punctuation cleanup (`.`, `,`, `;`, `:`, `!`, `?`)
- Auto-capitalize the pronoun "i" (i, i'm, i've, i'll, i'd)
- Sentence-start capitalization (with abbreviation/decimal exceptions)
- Brand & product casing (GitHub, JavaScript, TypeScript, LaTeX, macOS, iPhone, YouTube, LinkedIn, Google Docs)
- Smart typography: ellipsis (`...` → `…`), em dashes (`--` → `—`), en dashes in number ranges (`2020-2025` → `2020–2025`)
- Duplicate-word cleanup ("the the" → "the")
- Suggestion rules that flag — but don't auto-fix — unpaired brackets, missing commas after opening transitions (However, Therefore, …), and informal words in academic writing
- Three presets: **Default**, **Academic (IB / Essay)**, and **Bahasa Indonesia (EYD)**
- Safe edit engine with conflict resolution (no Node `fs`/`path` dependency)
- Web Playground and a Google Docs Add-on (see below)

## Google Docs Add-on

Tidytext also runs inside Google Docs: select some text, open
**Extensions → Tidytext → Open Sidebar**, preview the fixes, and apply them
without losing your bold/italic/link formatting. Setup takes a few minutes
of copy-pasting into **Extensions → Apps Script** — see
[packages/gdocs-addon/README.md](packages/gdocs-addon/README.md).

## Roadmap

- More presets (Formal, Casual) and more safe auto-fix rules
- Obsidian and VS Code plugins

## Local Development

```bash
pnpm install
pnpm test
pnpm build
```

## License

MIT (placeholder—full license text to be added).
