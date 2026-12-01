import type { Check, Diff, Memo, PrFixture } from './types.js';
import { parseDiff } from './diff.js';
import { parseChecks, summarizeChecks } from './checks.js';
import { parseThreads, rollupThreads } from './comments.js';
import { scoreRisk } from './risk.js';

export interface BuildMemoOptions {
  now?: Date;
  staleDays?: number;
}

function keyChangeLine(file: { path: string; status: string; additions: number; deletions: number }): string {
  return `${file.path}: ${file.status} (+${file.additions}/-${file.deletions})`;
}

function extractQuestions(bodies: string[]): string[] {
  const out: string[] = [];
  for (const body of bodies) {
    const sentences = body.split(/(?<=[?!.])\s+/).map(s => s.trim()).filter(Boolean);
    const qs = sentences.filter(s => s.includes('?'));
    if (qs.length) out.push(...qs);
    else if (body.trim()) out.push(body.trim());
  }
  return out;
}

/** Compose the one-page review brief from a PR fixture. */
export function buildMemo(fixture: PrFixture, opts: BuildMemoOptions = {}): Memo {
  const now = opts.now ?? new Date();
  const diff: Diff = parseDiff(fixture.diff);
  const checks: Check[] = parseChecks(fixture.checks).checks;
  const threads = parseThreads(fixture.threads);
  const risk = scoreRisk(diff, checks);
  const rollup = rollupThreads(threads, { now, staleDays: opts.staleDays });
  const checkSummary = summarizeChecks({ checks });

  const keyChanges = diff.files.map(keyChangeLine);

  const openQuestions: string[] = [];
  for (const t of rollup.reviewerAsks) {
    openQuestions.push(...extractQuestions(t.comments.map(c => c.body)));
  }

  const summary = [
    `${diff.files.length} file(s) changed (+${diff.totalAdditions}/-${diff.totalDeletions}).`,
    `Risk ${risk.level} (${risk.score}/100).`,
    `Checks: ${checkSummary.passed} passed, ${checkSummary.failed} failed, ${checkSummary.pending} pending.`,
    `${rollup.unresolved.length} unresolved thread(s), ${rollup.stale.length} stale.`,
  ].join(' ');

  return {
    prRef: fixture.ref,
    title: fixture.title,
    author: fixture.author,
    summary,
    riskScore: risk.score,
    riskLevel: risk.level,
    keyChanges,
    openQuestions,
    checkStatus: checkSummary,
    unresolvedThreads: rollup.unresolved.length,
    staleThreads: rollup.stale.length,
    generatedAt: now.toISOString(),
  };
}
