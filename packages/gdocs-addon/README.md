# Tidytext for Google Docs

A small Google Docs Add-on (Google Apps Script) that tidies the text you
select — same local engine as the Web Playground, nothing leaves your
document. This is a private, copy-and-paste implementation (no Marketplace
publishing needed).

## Build the core bundle

From the repo root:

```bash
pnpm install
pnpm --filter @tidytext/gdocs-addon build
```

This produces `packages/gdocs-addon/dist/core.gs`: the whole
`@tidytext/core` engine bundled into one Apps Script file
(`globalThis.TidytextCore`), with no Node/DOM dependencies.

## Install into a Google Doc

1. Open your document in Google Docs and go to **Extensions → Apps Script**.
   This opens the script project bound to that document (create one if it
   asks).
2. Replace the contents of `Code.gs` with the contents of
   `packages/gdocs-addon/Code.gs`.
3. Add the engine: **Files → + → Script** (or "Add a file"), name it `core`,
   and paste in the contents of `packages/gdocs-addon/dist/core.gs`.
4. Add the sidebar: **Files → + → HTML**, name it `Sidebar`, and paste in
   the contents of `packages/gdocs-addon/Sidebar.html`.
5. Reload the document. On first use, click through the authorization
   prompt so the add-on can read and edit the selected text.

## Use

1. Select the text you want to tidy.
2. Go to **Extensions → Tidytext → Open Sidebar**.
3. Pick a preset (**Default**, **Academic**, or **ID-EYD**) and click
   **Preview Changes** to see what would be fixed and what only needs your
   review.
4. Click **Apply Fixes** to write the safe fixes back into the selection
   (bold/italic/links are preserved), or **Copy Clean Text** to copy the
   result instead.

Rebuild `core.gs` with the build command above whenever `@tidytext/core`
changes, and paste the new file into the Apps Script project.
