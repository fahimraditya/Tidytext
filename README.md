# Tidytext

One-command writing fixer that auto-fixes capitalization, typography, and consistency—not just another linter.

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
- Space before punctuation cleanup (`.`, `,`, `;`, `:`, `!`, `?`)
- Auto-capitalize the pronoun "i" (i, i'm, i've, i'll, i'd)
- Safe edit engine with conflict resolution (no Node `fs`/`path` dependency)

## Roadmap

- More safe auto-fix rules: sentence-start capitalization, brand casing, smart typography, ellipsis, dashes
- Presets: Academic, Formal, Casual, ID-EYD
- Web Playground: paste and fix directly in your browser, 100% local
- Google Docs Add-on and Obsidian/VS Code plugins

## Local Development

```bash
pnpm install
pnpm test
pnpm build
```

## License

MIT (placeholder—full license text to be added).
