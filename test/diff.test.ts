import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { parseDiff } from '../src/core/index.js';

const fixture = JSON.parse(readFileSync(new URL('./fixtures/pr-1.json', import.meta.url), 'utf8'));

describe('parseDiff', () => {
  const diff = parseDiff(fixture.diff);

  it('parses both files', () => {
    expect(diff.files).toHaveLength(2);
    expect(diff.files[0].path).toBe('src/client.ts');
    expect(diff.files[1].path).toBe('src/client.test.ts');
  });

  it('counts additions and deletions', () => {
    expect(diff.files[0].additions).toBe(1);
    expect(diff.files[0].deletions).toBe(1);
    expect(diff.files[1].additions).toBe(4);
    expect(diff.files[1].deletions).toBe(0);
    expect(diff.totalAdditions).toBe(5);
    expect(diff.totalDeletions).toBe(1);
  });

  it('parses hunks with header ranges', () => {
    const h = diff.files[0].hunks[0];
    expect(h.oldStart).toBe(10);
    expect(h.newStart).toBe(10);
    expect(h.oldLines).toBe(6);
    expect(h.newLines).toBe(12);
    expect(h.lines.some(l => l.startsWith('+'))).toBe(true);
  });

  it('handles empty diff', () => {
    const d = parseDiff('');
    expect(d.files).toHaveLength(0);
    expect(d.totalAdditions).toBe(0);
  });
});
