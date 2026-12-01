import type { Check, Diff } from './types.js';

export interface RiskFactor {
  name: string;
  points: number;
  detail: string;
}

export interface RiskResult {
  score: number; // 0-100
  level: 'low' | 'medium' | 'high';
  factors: RiskFactor[];
}

function extOf(path: string): string {
  const m = path.match(/\.([^./]+)$/);
  return m ? m[1].toLowerCase() : '(none)';
}

export function isTestFile(path: string): boolean {
  return /(^|\/)(test|tests|__tests__|spec|specs)\//.test(path)
    || /\.(test|spec)\.[^.]+$/.test(path)
    || /[._-]test\.[^.]+$/.test(path);
}

export function scoreRisk(diff: Diff, checks: Check[]): RiskResult {
  const factors: RiskFactor[] = [];

  // Size: 0-40 points, saturates at 200 changed lines
  const changed = diff.totalAdditions + diff.totalDeletions;
  const sizePts = Math.min(40, Math.round((changed / 200) * 40));
  factors.push({ name: 'size', points: sizePts, detail: `${changed} lines changed across ${diff.files.length} file(s)` });

  // File-type mix: 0-20 points
  const exts = new Set(diff.files.map(f => extOf(f.path)));
  const mixPts = exts.size <= 1 ? 0 : exts.size === 2 ? 8 : exts.size === 3 ? 14 : 20;
  factors.push({ name: 'file-type-mix', points: mixPts, detail: `${exts.size} distinct file type(s): ${[...exts].join(', ')}` });

  // Test coverage: 0-20 points. Source files changed but no test file changed => risky.
  const sourceFiles = diff.files.filter(f => !isTestFile(f.path));
  const testFiles = diff.files.filter(f => isTestFile(f.path));
  let testPts = 0;
  let testDetail = 'no source files changed';
  if (sourceFiles.length > 0) {
    if (testFiles.length > 0) {
      testPts = 4;
      testDetail = `${testFiles.length} test file(s) changed alongside ${sourceFiles.length} source file(s)`;
    } else {
      testPts = 20;
      testDetail = `${sourceFiles.length} source file(s) changed with no test file changes`;
    }
  }
  factors.push({ name: 'test-coverage', points: testPts, detail: testDetail });

  // Checks: 0-20 points
  const failed = checks.filter(c => c.status === 'failure');
  const pending = checks.filter(c => c.status === 'pending');
  let checkPts = 0;
  let checkDetail = 'all checks pass';
  if (failed.length > 0) {
    checkPts = Math.min(20, 10 + (failed.length - 1) * 5);
    checkDetail = `${failed.length} failing check(s): ${failed.map(c => c.name).join(', ')}`;
  } else if (pending.length > 0) {
    checkPts = 5;
    checkDetail = `${pending.length} check(s) pending`;
  }
  factors.push({ name: 'checks', points: checkPts, detail: checkDetail });

  const score = Math.min(100, factors.reduce((s, f) => s + f.points, 0));
  const level: RiskResult['level'] = score >= 60 ? 'high' : score >= 30 ? 'medium' : 'low';
  return { score, level, factors };
}
