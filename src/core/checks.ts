import type { Check, CheckRun, CheckStatus } from './types.js';

const STATUS_MAP: Record<string, CheckStatus> = {
  success: 'success',
  passed: 'success',
  pass: 'success',
  ok: 'success',
  green: 'success',
  completed: 'success',
  failure: 'failure',
  failed: 'failure',
  fail: 'failure',
  red: 'failure',
  error: 'failure',
  errored: 'failure',
  timed_out: 'failure',
  'timed-out': 'failure',
  cancelled: 'skipped',
  canceled: 'skipped',
  skipped: 'skipped',
  neutral: 'skipped',
  pending: 'pending',
  in_progress: 'pending',
  'in-progress': 'pending',
  queued: 'pending',
  waiting: 'pending',
  action_required: 'pending',
};

function normalizeStatus(raw: unknown): CheckStatus {
  if (typeof raw !== 'string') return 'pending';
  const key = raw.trim().toLowerCase().replace(/\s+/g, '_');
  return STATUS_MAP[key] ?? 'pending';
}

function parseCheck(raw: unknown, index: number): Check {
  if (typeof raw !== 'object' || raw === null) {
    throw new Error(`Check at index ${index} is not an object`);
  }
  const obj = raw as Record<string, unknown>;
  const name = typeof obj.name === 'string' && obj.name.trim()
    ? obj.name
    : typeof obj.context === 'string' && obj.context.trim()
      ? obj.context
      : `check-${index + 1}`;
  // Support both flat {status} and GitHub-style {status, conclusion}
  const rawStatus = obj.conclusion ?? obj.status;
  const status = normalizeStatus(rawStatus);
  const check: Check = { name, status };
  if (typeof obj.url === 'string') check.url = obj.url;
  if (typeof obj.startedAt === 'string') check.startedAt = obj.startedAt;
  else if (typeof obj.started_at === 'string') check.startedAt = obj.started_at;
  if (typeof obj.completedAt === 'string') check.completedAt = obj.completedAt;
  else if (typeof obj.completed_at === 'string') check.completedAt = obj.completed_at;
  return check;
}

/** Parse CI JSON (CheckRun or raw array of checks) into a normalized CheckRun. */
export function parseChecks(input: unknown): CheckRun {
  let list: unknown[];
  if (Array.isArray(input)) {
    list = input;
  } else if (typeof input === 'object' && input !== null) {
    const obj = input as Record<string, unknown>;
    if (Array.isArray(obj.checks)) list = obj.checks;
    else if (Array.isArray(obj.checkRuns)) list = obj.checkRuns;
    else if (Array.isArray(obj.results)) list = obj.results;
    else throw new Error('Checks JSON must be an array or an object with a checks array');
  } else {
    throw new Error('Checks JSON must be an object or array');
  }
  return { checks: list.map(parseCheck) };
}

/** Parse a JSON string of CI output. */
export function parseChecksJson(json: string): CheckRun {
  return parseChecks(JSON.parse(json));
}

/** Summary counts for a CheckRun. */
export function summarizeChecks(run: CheckRun): { total: number; passed: number; failed: number; pending: number } {
  const counts = { total: run.checks.length, passed: 0, failed: 0, pending: 0 };
  for (const c of run.checks) {
    if (c.status === 'success') counts.passed++;
    else if (c.status === 'failure') counts.failed++;
    else counts.pending++;
  }
  return counts;
}
