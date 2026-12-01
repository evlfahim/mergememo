# MergeMemo

> A local-first CLI/web tool that turns a PR's diff, CI checks and comments into a one-page review brief that explains risk, not just lists changes.

Task: MergeMemo: local-first PR memo generator that turns diff, checks and comments into a one-page review brief; better than PR pages by explaining risk, later a VS Code plugin #devtools #vscode #web _(idea from Jarvis)_

## Why it is better than what exists
- GitHub/GitLab PR pages: show raw diff and check status but don't synthesize a review narrative
- AI PR summarizers: require cloud APIs and send code to third parties; MergeMemo runs fully offline
- Generic diff viewers: no risk scoring or comment-thread rollup

## Features
- One-page memo: summary, risk score, key changes, open questions, check status
- Risk scoring from diff size, file-type mix, test coverage of changed files, and check failures
- Comment-thread rollup: unresolved threads, reviewer asks, and stale discussions
- Local-first: reads local git repo and cached PR data, no network required
- Export as HTML/Markdown for pasting into review threads
- Pluggable memo generator: rule-based offline engine now, LLM backend optional later

## Stack
TypeScript + Node (core as a library), plain web UI (no heavy framework), vitest for tests, zero required paid services

## Becoming a plugin
VS Code extension wraps the same core library: a 'Generate Memo' command and a webview panel rendering the one-page brief; core stays UI-free so the plugin is a thin shell

## Steps
- [x] 1. Scaffold npm project with TypeScript, vitest and a src/core vs src/ui split; run npm test to confirm green
- [x] 2. Define core types (Diff, Check, CommentThread, Memo) and a sample fixture PR; add type-check test
- [x] 3. Implement diff parser that ingests `git diff` output into structured hunks; test against fixture
- [x] 4. Implement check-status parser for CI JSON; test with fixture
- [x] 5. Implement comment-thread parser and rollup (unresolved, stale, reviewer asks); test with fixture
- [x] 6. Implement rule-based risk scorer (size, file-type mix, test-file coverage, failing checks); test with fixtures
- [x] 7. Implement memo builder that composes summary, risk, key changes, open questions and check status; test snapshot
- [x] 8. Add CLI entry (`mergememo <pr-ref>`) that prints the memo as Markdown; verify output on fixture
- [x] 9. Add HTML/Markdown export command; verify file generation
- [x] 10. Build minimal local web UI (single page rendering the memo) served by a local server; verify it loads the fixture
- [x] 11. Add end-to-end test: fixture PR -> CLI -> memo matches snapshot
- [x] 12. Write README with how to run locally, how to generate a memo, and how to package the VS Code plugin (thin extension over src/core)
- [x] 13. Catch EADDRINUSE in serve and print a friendly message before/instead of the premature 'serving' line
- [x] 14. Only print the fixture ref-mismatch note when the ref actually differs from the fixture's ref, or drop it for the default fixture
- [x] 15. Validate --port as an integer 1-65535 and exit 2 with a clear 'invalid port' message
- [x] 16. Name the offending flag in the --now date error (e.g. 'invalid --now value')
