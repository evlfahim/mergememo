import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { parseDiff } from '../src/core/diff.js';
import { parseChecks } from '../src/core/checks.js';
import { scoreRisk, isTestFile } from '../src/core/risk.js';

const fixture = JSON.parse(readFileSync('test/fixtures/pr-1.json', 'utf8'));

describe('isTestFile', () => {
  it('detects test files', () => {
    expect(isTestFile('src/client.test.ts')).toBe(true);
    expect(isTestFile('tests/foo.spec.ts')).toBe(true);
    expect(isTestFile('src/__tests__/bar.ts')).toBe(true);
    expect(isTestFile('src/client.ts')).toBe(false);
  });
});

describe('scoreRisk', () => {
  it('scores the fixture PR', () => {
    const diff = parseDiff(fixture.diff);
    const checks = parseChecks(fixture.checks).checks;
    const r = scoreRisk(diff, checks);
    expect(r.score).toBeGreaterThan(0);
    expect(r.score).toBeLessThanOrEqual(100);
    expect(r.factors.map(f => f.name)).toEqual(['size', 'file-type-mix', 'test-coverage', 'checks']);
    const testFactor = r.factors.find(f => f.name === 'test-coverage')!;
    expect(testFactor.points).toBe(4); // test file changed
    const checkFactor = r.factors.find(f => f.name === 'checks')!;
    expect(checkFactor.points).toBe(10); // one failure
    expect(r.level).toBe('low');
  });

  it('flags source-only changes with no tests as high test risk', () => {
    const diff = parseDiff('diff --git a/src/a.ts b/src/a.ts\n--- a/src/a.ts\n+++ b/src/a.ts\n@@ -1,1 +1,2 @@\n-a\n+b\n+c\n');
    const r = scoreRisk(diff, [{ name: 'build', status: 'success' }]);
    expect(r.factors.find(f => f.name === 'test-coverage')!.points).toBe(20);
  });

  it('escalates with multiple failing checks', () => {
    const diff = parseDiff('diff --git a/src/a.ts b/src/a.ts\n--- a/src/a.ts\n+++ b/src/a.ts\n@@ -1,1 +1,1 @@\n-a\n+b\n');
    const r = scoreRisk(diff, [
      { name: 'a', status: 'failure' },
      { name: 'b', status: 'failure' },
      { name: 'c', status: 'failure' },
    ]);
    expect(r.factors.find(f => f.name === 'checks')!.points).toBe(20);
  });

  it('caps score at 100 and assigns high level', () => {
    const big = Array.from({ length: 30 }, (_, i) => `diff --git a/src/f${i}.ts b/src/f${i}.ts\n--- a/src/f${i}.ts\n+++ b/src/f${i}.ts\n@@ -1,1 +1,10 @@\n-a\n+b\n+c\n+d\n+e\n+f\n+g\n+h\n+i\n+j\n`).join('');
    const diff = parseDiff(big);
    const r = scoreRisk(diff, [{ name: 'a', status: 'failure' }, { name: 'b', status: 'failure' }]);
    expect(r.score).toBeLessThanOrEqual(100);
    expect(r.level).toBe('high');
  });
});
