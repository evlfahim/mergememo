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

import { vi } from 'vitest';
describe('ref-mismatch note', () => {
  it('is silent for the default fixture', async () => {
    const spy = vi.spyOn(process.stderr, 'write').mockReturnValue(true);
    await run(['pr-1']);
    const out = spy.mock.calls.map(c => String(c[0])).join('');
    spy.mockRestore();
    expect(out).not.toContain('differs from requested');
  });
  it('is printed when a custom --fixture ref differs', async () => {
    const spy = vi.spyOn(process.stderr, 'write').mockReturnValue(true);
    await run(['pr-1', '--fixture', 'test/fixtures/pr-1.json']);
    const out = spy.mock.calls.map(c => String(c[0])).join('');
    spy.mockRestore();
    expect(out).toContain('differs from requested');
  });
});

describe('--now validation', () => {
  it('rejects an invalid --now value with a clear message', async () => {
    const spy = vi.spyOn(process.stderr, 'write').mockReturnValue(true);
    const code = await run(['pr-1', '--now', 'not-a-date']);
    const out = spy.mock.calls.map(c => String(c[0])).join('');
    spy.mockRestore();
    expect(code).toBe(2);
    expect(out).toContain('invalid --now value');
  });
});
