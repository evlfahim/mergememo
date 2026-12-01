import { describe, it, expect } from 'vitest';
import { parseArgs } from '../src/cli.js';

describe('CLI arg parsing', () => {
  it('parses positional pr-ref', () => {
    expect(parseArgs(['https://example.com/repo/pull/42']).prRef).toBe('https://example.com/repo/pull/42');
  });
  it('parses --fixture and --now', () => {
    const a = parseArgs(['ref', '--fixture', 'x.json', '--now=2026-12-01T00:00:00Z']);
    expect(a.fixture).toBe('x.json');
    expect(a.now).toBe('2026-12-01T00:00:00Z');
  });
  it('parses --help', () => {
    expect(parseArgs(['--help']).help).toBe(true);
  });
});

import { run } from '../src/cli.js';
import { readFileSync, rmSync } from 'node:fs';

describe('CLI export', () => {
  it('writes an HTML export to --out', async () => {
    const out = '/tmp/mergememo-test-export.html';
    const code = await run(['ref', '--fixture', 'test/fixtures/pr-1.json', '--export', 'html', '--out', out, '--now', '2026-12-01T00:00:00Z']);
    expect(code).toBe(0);
    expect(readFileSync(out, 'utf8')).toContain('<!doctype html>');
    rmSync(out);
  });
  it('rejects unknown export format', async () => {
    const code = await run(['ref', '--fixture', 'test/fixtures/pr-1.json', '--export', 'pdf']);
    expect(code).toBe(2);
  });
});
