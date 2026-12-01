import type { Memo } from './types.js';

/** Render a Memo as a one-page Markdown brief. */
export function renderMarkdown(memo: Memo): string {
  const lines: string[] = [];
  lines.push(`# PR Memo: ${memo.title}`);
  lines.push('');
  lines.push(`- **Ref:** ${memo.prRef}`);
  lines.push(`- **Author:** ${memo.author}`);
  lines.push(`- **Generated:** ${memo.generatedAt}`);
  lines.push('');
  lines.push('## Summary');
  lines.push('');
  lines.push(memo.summary);
  lines.push('');
  lines.push('## Risk');
  lines.push('');
  lines.push(`**${memo.riskLevel.toUpperCase()}** — ${memo.riskScore}/100`);
  lines.push('');
  lines.push('## Key changes');
  lines.push('');
  if (memo.keyChanges.length === 0) lines.push('_No changes detected._');
  for (const c of memo.keyChanges) lines.push(`- ${c}`);
  lines.push('');
  lines.push('## Open questions');
  lines.push('');
  if (memo.openQuestions.length === 0) lines.push('_None._');
  for (const q of memo.openQuestions) lines.push(`- ${q}`);
  lines.push('');
  lines.push('## Checks');
  lines.push('');
  lines.push(`${memo.checkStatus.passed} passed, ${memo.checkStatus.failed} failed, ${memo.checkStatus.pending} pending (${memo.checkStatus.total} total)`);
  lines.push('');
  lines.push('## Threads');
  lines.push('');
  lines.push(`${memo.unresolvedThreads} unresolved, ${memo.staleThreads} stale`);
  lines.push('');
  return lines.join('\n');
}
