/** Core domain types for MergeMemo. UI-free; safe for CLI, web and VS Code plugin. */

export interface DiffHunk {
  oldStart: number;
  oldLines: number;
  newStart: number;
  newLines: number;
  /** Lines after the hunk header, each prefixed with +/-/space. */
  lines: string[];
}

export interface DiffFile {
  path: string;
  oldPath?: string;
  status: 'added' | 'deleted' | 'modified' | 'renamed';
  additions: number;
  deletions: number;
  hunks: DiffHunk[];
}

export interface Diff {
  files: DiffFile[];
  totalAdditions: number;
  totalDeletions: number;
}

export type CheckStatus = 'success' | 'failure' | 'pending' | 'skipped';

export interface Check {
  name: string;
  status: CheckStatus;
  url?: string;
  startedAt?: string;
  completedAt?: string;
}

export interface CheckRun {
  checks: Check[];
}

export interface Comment {
  id: string;
  author: string;
  body: string;
  createdAt: string;
  path?: string;
  line?: number;
}

export interface CommentThread {
  id: string;
  path?: string;
  line?: number;
  comments: Comment[];
  resolved: boolean;
  /** ISO timestamp of last activity; used for staleness. */
  lastActivityAt: string;
  /** True if the thread contains a direct question to the reviewer. */
  reviewerAsk: boolean;
}

export interface Memo {
  prRef: string;
  title: string;
  author: string;
  summary: string;
  riskScore: number; // 0-100, higher = riskier
  riskLevel: 'low' | 'medium' | 'high';
  keyChanges: string[];
  openQuestions: string[];
  checkStatus: { total: number; passed: number; failed: number; pending: number };
  unresolvedThreads: number;
  staleThreads: number;
  generatedAt: string;
}

export interface PrFixture {
  ref: string;
  title: string;
  author: string;
  diff: string;
  checks: CheckRun;
  threads: CommentThread[];
}
