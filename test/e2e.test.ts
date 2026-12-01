import { describe, it, expect, beforeAll } from 'vitest';
import { execFileSync } from 'node:child_process';

describe('end-to-end: fixture PR -> CLI -> memo', () => {
  let stdout: string;
  beforeAll(() => {
    execFileSync('npm', ['run', 'build'], { stdio: 'ignore' });
    stdout = execFileSync('node', ['bin/mergememo.js', 'https://example.com/repo/pull/42', '--fixture', 'test/fixtures/pr-1.json', '--now', '2026-12-01T00:00:00Z'], { encoding: 'utf8' });
  }, 120000);

  it('prints the one-page memo as markdown', () => {
    expect(stdout).toMatchSnapshot();
  });

  it('contains the key sections', () => {
    expect(stdout).toContain('# ');
    expect(stdout).toMatch(/Risk/i);
    expect(stdout).toMatch(/Checks/i);
  });
});
