# MergeMemo

**A local-first CLI/web tool that turns a PR's diff, CI checks and comments into a one-page review brief that explains risk, not just lists changes.**

![Desktop screenshot](docs/screenshots/desktop.png)

![Mobile screenshot](docs/screenshots/mobile.png)

No network, no API keys, no third-party code sharing — everything runs offline against a local fixture/repo.

## Why MergeMemo?

| | GitHub/GitLab PR pages | AI PR summarizers | Generic diff viewers | **MergeMemo** |
|---|---|---|---|---|
| Shows raw diff & check status | ✅ | ✅ | ✅ | ✅ |
| Synthesizes a review narrative | ❌ | ✅ | ❌ | ✅ |
| Risk scoring (size, file mix, test coverage, failing checks) | ❌ | partial | ❌ | ✅ |
| Comment-thread rollup (unresolved, stale, reviewer asks) | ❌ | ❌ | ❌ | ✅ |
| Fully local / no code leaves your machine | ❌ | ❌ | ✅ | ✅ |
| No required paid services | ✅ | ❌ | ✅ | ✅ |

## Features

- One-page memo: summary, risk score, key changes, open questions, check status
- Rule-based risk scoring (diff size, file-type mix, test-file coverage, failing checks)
- Comment-thread rollup: unresolved threads, reviewer asks, stale discussions
- Local-first: reads a local PR fixture JSON; no network required
- Export as HTML or Markdown for pasting into review threads
- Local web UI: single-page rendering of the memo

## Requirements

- Node.js >= 20

## Install / build

```sh
npm install
npm run build
```

## Run locally

```sh
npm test          # run the test suite (vitest)
npm run typecheck # type-check without emitting
```

## Generate a memo

```sh
# Print the one-page memo (Markdown) for the sample fixture
node bin/mergememo.js pr-1

# Or via the npm script
npm run cli -- pr-1

# Use a different fixture
node bin/mergememo.js pr-1 --fixture path/to/pr.json

# Pin 'now' for deterministic staleness
node bin/mergememo.js pr-1 --now 2026-12-01T00:00:00Z
```

## Export

```sh
# Markdown to stdout (default)
node bin/mergememo.js pr-1

# Markdown to a file
node bin/mergememo.js pr-1 --export markdown --out memo.md

# Self-contained HTML to a file
node bin/mergememo.js pr-1 --export html --out memo.html
```

## Web UI

```sh
node bin/mergememo.js serve --port 4173
# then open http://127.0.0.1:4173/
```

`/` and `/memo` render the one-page brief; `/health` returns JSON status.

## Project layout

- `src/core/` — UI-free library: types, diff/checks/comments parsers, risk scorer, memo builder, Markdown/HTML renderers
- `src/ui/` — local HTTP server and serve CLI
- `src/cli.ts` — CLI entry (`mergememo <pr-ref>` / `mergememo serve`)
- `test/` — vitest suites and fixtures

## Becoming a VS Code plugin

The core stays UI-free so the extension is a thin shell over `src/core`:

1. Create an extension folder (e.g. `vscode-mergememo/`) with `package.json` declaring a `contributes.commands` entry (`mergememo.generateMemo`) and a `main` pointing at a small `extension.js`.
2. In `extension.js`, import the compiled core (`dist/src/core/index.js`) — e.g. `buildMemo`, `renderMarkdown`, `renderHtml` — and register the command.
3. On activation, load the PR fixture (or a local git-derived fixture), call `buildMemo`, and render the result in a webview panel using `renderHtml` (or Markdown in a quick-pick/output channel).
4. Package with the VS Code extension tooling:

   ```sh
   npm install --save-dev @vscode/vsce
   vsce package
   ```

   This produces a `.vsix` you can install with `code --install-extension mergememo-<version>.vsix`.

The core has no UI dependencies, so the same code path serves the CLI, the web UI and the plugin.

## License

MIT
