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
