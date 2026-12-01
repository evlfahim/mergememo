import { describe, it, expect } from 'vitest';
import type { Diff, CheckRun, CommentThread, Memo, PrFixture } from '../src/core/types.js';
import fixture from './fixtures/pr-1.json' with { type: 'json' };

describe('core types', () => {
  it('fixture PR satisfies PrFixture shape', () => {
    const pr = fixture as PrFixture;
    expect(pr.ref).toMatch(/pull\/42/);
    expect(pr.diff).toContain('diff --git');
    expect(pr.checks.checks.length).toBe(3);
    expect(pr.threads.length).toBe(2);
  });

  it('memo shape is constructible', () => {
    const memo: Memo = {
      prRef: 'x', title: 't', author: 'a', summary: '', riskScore: 0, riskLevel: 'low',
      keyChanges: [], openQuestions: [],
      checkStatus: { total: 0, passed: 0, failed: 0, pending: 0 },
      unresolvedThreads: 0, staleThreads: 0, generatedAt: new Date().toISOString(),
    };
    expect(memo.riskLevel).toBe('low');
  });

  it('diff/check/thread types are usable', () => {
    const diff: Diff = { files: [], totalAdditions: 0, totalDeletions: 0 };
    const checks: CheckRun = { checks: [] };
    const thread: CommentThread = { id: 't', comments: [], resolved: false, lastActivityAt: '', reviewerAsk: false };
    expect(diff.files).toEqual([]);
    expect(checks.checks).toEqual([]);
    expect(thread.resolved).toBe(false);
  });
});
