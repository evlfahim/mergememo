import type { Comment, CommentThread } from './types.js';

const ASK_PATTERN = /\?|\b(should|could|can|would|please|why|how|what|where|who|reviewer|thoughts|wdyt|any ?(thoughts|objections|concerns))\b/i;

function parseComment(raw: unknown, index: number): Comment {
  if (typeof raw !== 'object' || raw === null) throw new Error(`Comment at index ${index} is not an object`);
  const obj = raw as Record<string, unknown>;
  const id = typeof obj.id === 'string' && obj.id.trim() ? obj.id : `comment-${index + 1}`;
  const author = typeof obj.author === 'string' && obj.author.trim() ? obj.author : 'unknown';
  const body = typeof obj.body === 'string' ? obj.body : '';
  const createdAt = typeof obj.createdAt === 'string' ? obj.createdAt
    : typeof obj.created_at === 'string' ? obj.created_at
    : typeof obj.created === 'string' ? obj.created : '';
  const comment: Comment = { id, author, body, createdAt };
  if (typeof obj.path === 'string') comment.path = obj.path;
  if (typeof obj.line === 'number') comment.line = obj.line;
  return comment;
}

function detectReviewerAsk(comments: Comment[]): boolean {
  return comments.some(c => ASK_PATTERN.test(c.body));
}

function lastActivity(comments: Comment[], fallback: unknown): string {
  let latest = '';
  for (const c of comments) {
    if (c.createdAt && (!latest || c.createdAt > latest)) latest = c.createdAt;
  }
  if (latest) return latest;
  return typeof fallback === 'string' ? fallback : '';
}

/** Parse a raw thread object into a normalized CommentThread. */
export function parseThread(raw: unknown, index = 0): CommentThread {
  if (typeof raw !== 'object' || raw === null) throw new Error(`Thread at index ${index} is not an object`);
  const obj = raw as Record<string, unknown>;
  const id = typeof obj.id === 'string' && obj.id.trim() ? obj.id : `thread-${index + 1}`;
  const comments = Array.isArray(obj.comments) ? obj.comments.map(parseComment) : [];
  const resolved = obj.resolved === true || obj.isResolved === true || obj.state === 'resolved';
  const lastActivityAt = lastActivity(comments, obj.lastActivityAt ?? obj.last_activity_at);
  const reviewerAsk = typeof obj.reviewerAsk === 'boolean' ? obj.reviewerAsk : detectReviewerAsk(comments);
  const thread: CommentThread = { id, comments, resolved, lastActivityAt, reviewerAsk };
  if (typeof obj.path === 'string') thread.path = obj.path;
  else if (comments[0]?.path) thread.path = comments[0].path;
  if (typeof obj.line === 'number') thread.line = obj.line;
  else if (comments[0]?.line !== undefined) thread.line = comments[0].line;
  return thread;
}

/** Parse a JSON string or array of raw threads into CommentThread[]. */
export function parseThreads(input: unknown): CommentThread[] {
  let list: unknown[];
  if (Array.isArray(input)) list = input;
  else if (typeof input === 'object' && input !== null) {
    const obj = input as Record<string, unknown>;
    if (Array.isArray(obj.threads)) list = obj.threads;
    else if (Array.isArray(obj.comments)) list = obj.comments; // flat comments -> one thread each
    else throw new Error('Threads JSON must be an array or an object with a threads array');
  } else {
    throw new Error('Threads JSON must be an object or array');
  }
  return list.map(parseThread);
}

export function parseThreadsJson(json: string): CommentThread[] {
  return parseThreads(JSON.parse(json));
}

export interface ThreadRollup {
  total: number;
  unresolved: CommentThread[];
  stale: CommentThread[];
  reviewerAsks: CommentThread[];
}

/** Roll up threads: unresolved, stale (older than staleDays), reviewer asks. */
export function rollupThreads(threads: CommentThread[], opts: { now?: Date; staleDays?: number } = {}): ThreadRollup {
  const now = opts.now ?? new Date();
  const staleDays = opts.staleDays ?? 7;
  const cutoff = now.getTime() - staleDays * 24 * 60 * 60 * 1000;
  const unresolved = threads.filter(t => !t.resolved);
  const stale = threads.filter(t => {
    if (!t.lastActivityAt) return false;
    const ts = new Date(t.lastActivityAt).getTime();
    return !Number.isNaN(ts) && ts < cutoff;
  });
  const reviewerAsks = threads.filter(t => t.reviewerAsk && !t.resolved);
  return { total: threads.length, unresolved, stale, reviewerAsks };
}
