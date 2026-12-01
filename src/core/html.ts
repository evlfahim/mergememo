import type { Memo } from './types.js';

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function list(items: string[], empty: string): string {
  if (items.length === 0) return `<p class="empty">${esc(empty)}</p>`;
  return `<ul>${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`;
}

/** Render a Memo as a self-contained one-page HTML brief. */
export function renderHtml(memo: Memo): string {
  const levelClass = memo.riskLevel;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>PR Memo: ${esc(memo.title)}</title>
<style>
  :root { color-scheme: light dark; }
  body { font-family: system-ui, sans-serif; max-width: 860px; margin: 2rem auto; padding: 0 1rem; line-height: 1.5; }
  h1 { font-size: 1.6rem; margin-bottom: 0.25rem; }
  .meta { color: #666; font-size: 0.9rem; margin-bottom: 1.5rem; }
  .risk { display: inline-block; padding: 0.35rem 0.8rem; border-radius: 6px; font-weight: 700; }
  .risk.low { background: #d9f2e3; color: #14532d; }
  .risk.medium { background: #fdeec9; color: #713f12; }
  .risk.high { background: #fbd5d5; color: #7f1d1d; }
  section { margin: 1.25rem 0; padding-top: 0.75rem; border-top: 1px solid #ddd; }
  h2 { font-size: 1.05rem; text-transform: uppercase; letter-spacing: 0.05em; color: #555; margin: 0 0 0.5rem; }
  .empty { color: #888; font-style: italic; }
  ul { padding-left: 1.4rem; }
</style>
</head>
<body>
<h1>PR Memo: ${esc(memo.title)}</h1>
<div class="meta"><strong>${esc(memo.prRef)}</strong> &middot; by ${esc(memo.author)} &middot; generated ${esc(memo.generatedAt)}</div>
<section><h2>Summary</h2><p>${esc(memo.summary)}</p></section>
<section><h2>Risk</h2><span class="risk ${levelClass}">${esc(memo.riskLevel.toUpperCase())} — ${memo.riskScore}/100</span></section>
<section><h2>Key changes</h2>${list(memo.keyChanges, 'No changes detected.')}</section>
<section><h2>Open questions</h2>${list(memo.openQuestions, 'None.')}</section>
<section><h2>Checks</h2><p>${memo.checkStatus.passed} passed, ${memo.checkStatus.failed} failed, ${memo.checkStatus.pending} pending (${memo.checkStatus.total} total)</p></section>
<section><h2>Threads</h2><p>${memo.unresolvedThreads} unresolved, ${memo.staleThreads} stale</p></section>
</body>
</html>
`;
}
