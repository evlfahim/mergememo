# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.1.0] - 2026-12-01

### Added
- Core library (`src/core`): types for Diff, Check, CommentThread and Memo; diff parser for `git diff` output; CI JSON check-status parser; comment-thread parser and rollup (unresolved, stale, reviewer asks); rule-based risk scorer (diff size, file-type mix, test-file coverage, failing checks); memo builder composing summary, risk, key changes, open questions and check status.
- CLI (`mergememo <pr-ref>`): prints the one-page memo as Markdown; supports `--fixture`, `--now`, `--export markdown|html` and `--out`.
- Local web UI: single-page rendering of the memo served by a local HTTP server (`mergememo serve --port N`), with `/`, `/memo` and `/health` routes.
- HTML and Markdown export for pasting into review threads.
- Vitest suite covering parsers, scorer, memo builder, CLI, web UI and end-to-end snapshot.
