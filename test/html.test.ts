import { describe, it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { buildMemo } from '../src/core/memo.js';
import { renderHtml } from '../src/core/html.js';
import type { PrFixture } from '../src/core/types.js';

async function fixture(): Promise<PrFixture> {
  return JSON.parse(await readFile('test/fixtures/pr-1.json', 'utf8')) as PrFixture;
}

describe('renderHtml', () => {
  it('produces a self-contained HTML document with memo content', async () => {
    const memo = buildMemo(await fixture(), { now: new Date('2026-12-01T00:00:00Z') });
    const html = renderHtml(memo);
    expect(html).toContain('<!doctype html>');
    expect(html).toContain('<title>PR Memo:');
    expect(html).toContain('Risk');
    expect(html).toContain('Key changes');
    expect(html).toContain('Checks');
  });
  it('escapes HTML in user content', async () => {
    const f = await fixture();
    f.title = '<script>alert("x")</script>';
    const html = renderHtml(buildMemo(f, { now: new Date('2026-12-01T00:00:00Z') }));
    expect(html).not.toContain('<script>alert');
    expect(html).toContain('&lt;script&gt;');
  });
});
