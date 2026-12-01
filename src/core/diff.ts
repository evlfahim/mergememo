import type { Diff, DiffFile, DiffHunk } from './types.js';

/** Parse `git diff` output into a structured Diff. */
export function parseDiff(raw: string): Diff {
  const files: DiffFile[] = [];
  let current: DiffFile | null = null;
  let currentHunk: DiffHunk | null = null;

  const flushHunk = () => {
    if (current && currentHunk) current.hunks.push(currentHunk);
    currentHunk = null;
  };
  const flushFile = () => {
    flushHunk();
    if (current) files.push(current);
    current = null;
  };

  const lines = raw.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith('diff --git ')) {
      flushFile();
      // parse "diff --git a/path b/path"
      const rest = line.slice('diff --git '.length);
      const m = rest.match(/^a\/(.*) b\/(.*)$/);
      const oldPath = m ? m[1] : '';
      const newPath = m ? m[2] : '';
      current = { path: newPath || oldPath, oldPath: oldPath !== newPath ? oldPath : undefined, status: 'modified', additions: 0, deletions: 0, hunks: [] };
      continue;
    }
    if (!current) continue;
    if (line.startsWith('new file mode')) { current.status = 'added'; continue; }
    if (line.startsWith('deleted file mode')) { current.status = 'deleted'; continue; }
    if (line.startsWith('rename from ')) { current.status = 'renamed'; current.oldPath = line.slice('rename from '.length); continue; }
    if (line.startsWith('rename to ')) { current.path = line.slice('rename to '.length); continue; }
    if (line.startsWith('--- ')) {
      const p = line.slice(4).trim();
      if (p !== '/dev/null') current.oldPath = p.replace(/^a\//, '');
      continue;
    }
    if (line.startsWith('+++ ')) {
      const p = line.slice(4).trim();
      if (p !== '/dev/null') current.path = p.replace(/^b\//, '');
      continue;
    }
    if (line.startsWith('@@')) {
      flushHunk();
      const m = line.match(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/);
      if (m) {
        currentHunk = {
          oldStart: parseInt(m[1], 10),
          oldLines: m[2] !== undefined ? parseInt(m[2], 10) : 1,
          newStart: parseInt(m[3], 10),
          newLines: m[4] !== undefined ? parseInt(m[4], 10) : 1,
          lines: [],
        };
      }
      continue;
    }
    if (currentHunk) {
      if (line.startsWith('\\')) continue; // "\ No newline at end of file"
      currentHunk.lines.push(line);
      if (line.startsWith('+')) current.additions++;
      else if (line.startsWith('-')) current.deletions++;
    }
  }
  flushFile();

  const totalAdditions = files.reduce((s, f) => s + f.additions, 0);
  const totalDeletions = files.reduce((s, f) => s + f.deletions, 0);
  return { files, totalAdditions, totalDeletions };
}
