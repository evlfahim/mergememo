import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { parseChecks, parseChecksJson, summarizeChecks } from '../src/core/index.js';

const fixture = JSON.parse(readFileSync('test/fixtures/pr-1.json', 'utf8'));

describe('parseChecks', () => {
  it('parses fixture checks', () => {
    const run = parseChecks(fixture.checks);
    expect(run.checks).toHaveLength(3);
    expect(run.checks[0]).toMatchObject({ name: 'build', status: 'success' });
    expect(run.checks[1]).toMatchObject({ name: 'test', status: 'failure' });
    expect(run.checks[2]).toMatchObject({ name: 'lint', status: 'pending' });
  });

  it('accepts a raw array and normalizes aliases', () => {
    const run = parseChecks([{ name: 'a', status: 'passed' }, { name: 'b', status: 'failed' }]);
    expect(run.checks.map(c => c.status)).toEqual(['success', 'failure']);
  });

  it('handles GitHub-style status/conclusion', () => {
    const run = parseChecks({ checks: [{ name: 'ci', status: 'completed', conclusion: 'failure' }] });
    expect(run.checks[0].status).toBe('failure');
  });

  it('parses JSON string and summarizes', () => {
    const run = parseChecksJson(JSON.stringify(fixture.checks));
    expect(summarizeChecks(run)).toEqual({ total: 3, passed: 1, failed: 1, pending: 1 });
  });

  it('throws on invalid input', () => {
    expect(() => parseChecks(42)).toThrow();
    expect(() => parseChecks({ nope: true })).toThrow();
  });
});
