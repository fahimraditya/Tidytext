# Tidytext

One-command writing fixer that auto-fixes capitalization, typography, and consistency—not just another linter.

[![Live Playground](https://img.shields.io/badge/Live%20Playground-Try%20it-2ea44f)](https://fahimraditya.github.io/Tidytext/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](#contributing)

### 👉 [Try the Live Web Playground](https://fahimraditya.github.io/Tidytext/)

Paste your essay, tidy it up, copy the result — no install, no account, nothing to set up.

## Why Tidytext?

Most writing tools only underline your mistakes and leave you to fix them one by one. Tidytext goes a step further: it quietly cleans up the small stuff that is safe to fix automatically, and shows you exactly what changed. Things it is unsure about, it merely suggests — you stay in control.

## Before vs. After

A typical messy draft:

```text
i'm using github and google docs... the the draft is good--actually great . however every sentence should start with a capital letter .
```

After one click:

```text
I'm using GitHub and Google Docs… the draft is good—actually great. However every sentence should start with a capital letter.
```

In Indonesian, with the EYD preset:

```text
kami disini dan disana membahas data 2020-2025... hasil yang yang didapat harus ditulis dengan jelas .
```

```text
Kami di sini dan di sana membahas data 2020–2025… hasil yang didapat harus ditulis dengan jelas.
```

## What Tidytext Fixes

**Safe auto-fixes** (applied for you, always shown):

- Capital letters at the start of sentences, and "i" → "I" (including i'm, i've, i'll, i'd)
- Brand names spelled the standard way: GitHub, Google Docs, JavaScript, TypeScript, LaTeX, macOS, iPhone, YouTube, LinkedIn
- Extra spaces, missing spaces after commas and periods, and spaces before punctuation
- Tidy punctuation: `...` → `…`, `--` → `—`, and ranges like `2020-2025` → `2020–2025`
- Repeated words: "the the" → "the", "yang yang" → "yang"

**Suggestions** (flagged for your review, never changed automatically):

- Brackets without a matching partner, like a lonely "("
- Missing commas after opening words such as However and Therefore
- Informal words (gonna, a lot of, stuff…) that could sound more formal in academic writing

**Three presets**, pick the one that fits your writing:

| Preset | Best for |
|---|---|
| **Default** | Everyday English essays and documents |
| **Academic (IB / Essay)** | School and university writing — also flags informal words |
| **Bahasa Indonesia (EYD)** | Indonesian writing — includes EYD spacing like "disini" → "di sini" |

## Google Docs Add-on

Prefer writing in Google Docs? Tidytext can live in a sidebar there:
select some text, open **Extensions → Tidytext → Open Sidebar**, preview the
fixes, and apply them without losing your bold, italic, or links. Setup is a
short copy-paste — see [packages/gdocs-addon/README.md](packages/gdocs-addon/README.md).

**Your writing stays yours:** Tidytext runs 100% locally — in the browser
playground and inside your document — so your drafts are never uploaded
anywhere.

## Local Development

```bash
pnpm install
pnpm test
pnpm build
```

Then open the playground locally with `pnpm dev:playground`.

## Contributing

PRs are welcome! Friendly places to start:

- Add a brand or product name to the casing dictionary
- Suggest new typo patterns or informal words to flag
- Add Indonesian EYD rules (common joined words, spelling patterns)
- Squash a bug you spotted while writing

Please run `pnpm test` before opening a pull request.

## License

MIT — see [LICENSE](LICENSE).
