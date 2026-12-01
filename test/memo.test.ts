import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { buildMemo } from '../src/core/index.js';
import type { PrFixture } from '../src/core/index.js';

const here = dirname(fileURLToPath(import.meta.url));
const fixture = JSON.parse(readFileSync(join(here, 'fixtures', 'pr-1.json'), 'utf8')) as PrFixture;

describe('buildMemo', () => {
  it('builds a memo from the fixture', () => {
    const memo = buildMemo(fixture, { now: new Date('2026-12-01T00:00:00Z') });
    expect(memo.prRef).toBe(fixture.ref);
    expect(memo.title).toBe(fixture.title);
    expect(memo.author).toBe(fixture.author);
    expect(memo.keyChanges).toHaveLength(2);
    expect(memo.checkStatus).toEqual({ total: 3, passed: 1, failed: 1, pending: 1 });
    expect(memo.unresolvedThreads).toBe(1);
    expect(memo.staleThreads).toBe(1); // only t2 is stale vs 2026-12-01
    expect(memo.openQuestions).toContain('Should we backoff here?');
    expect(memo.riskScore).toBeGreaterThan(0);
    expect(memo.summary).toContain('file(s) changed');
  });

  it('matches snapshot', () => {
    const memo = buildMemo(fixture, { now: new Date('2026-12-01T00:00:00Z') });
    expect(memo).toMatchSnapshot();
  });
});
