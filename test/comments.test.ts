import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { parseThreads, parseThreadsJson, rollupThreads } from '../src/core/index.js';

const fixture = JSON.parse(readFileSync(new URL('./fixtures/pr-1.json', import.meta.url), 'utf8'));

describe('parseThreads', () => {
  it('parses fixture threads', () => {
    const threads = parseThreads(fixture.threads);
    expect(threads).toHaveLength(2);
    expect(threads[0].id).toBe('t1');
    expect(threads[0].comments[0].body).toContain('backoff');
    expect(threads[0].resolved).toBe(false);
    expect(threads[1].resolved).toBe(true);
  });

  it('detects reviewer asks from question marks', () => {
    const threads = parseThreads([{ id: 'x', comments: [{ id: 'c', author: 'a', body: 'Should we backoff?', createdAt: '2026-11-28T10:00:00Z' }], resolved: false, lastActivityAt: '2026-11-28T10:00:00Z' }]);
    expect(threads[0].reviewerAsk).toBe(true);
  });

  it('parses JSON string and object wrapper', () => {
    const threads = parseThreadsJson(JSON.stringify({ threads: fixture.threads }));
    expect(threads).toHaveLength(2);
  });
});

describe('rollupThreads', () => {
  it('rolls up unresolved, stale and reviewer asks', () => {
    const threads = parseThreads(fixture.threads);
    const rollup = rollupThreads(threads, { now: new Date('2026-12-01T00:00:00Z'), staleDays: 7 });
    expect(rollup.total).toBe(2);
    expect(rollup.unresolved.map(t => t.id)).toEqual(['t1']);
    expect(rollup.stale.map(t => t.id)).toEqual(['t2']);
    expect(rollup.reviewerAsks.map(t => t.id)).toEqual(['t1']);
  });

  it('excludes resolved threads from reviewer asks', () => {
    const threads = parseThreads([{ id: 'y', comments: [{ id: 'c', author: 'a', body: 'Why?', createdAt: '2026-11-28T10:00:00Z' }], resolved: true, lastActivityAt: '2026-11-28T10:00:00Z' }]);
    const rollup = rollupThreads(threads, { now: new Date('2026-12-01T00:00:00Z') });
    expect(rollup.reviewerAsks).toHaveLength(0);
  });
});
