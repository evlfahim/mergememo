import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { buildMemo } from './core/memo.js';
import { renderMarkdown } from './core/markdown.js';
import { renderHtml } from './core/html.js';
import { writeFile } from 'node:fs/promises';
import type { PrFixture } from './core/types.js';
import { runServe } from './ui/serve-cli.js';

const USAGE = `Usage: mergememo <pr-ref> [--fixture <path>] [--now <iso>] [--export <html|markdown>] [--out <path>]

Reads a PR fixture (JSON) and prints a one-page review brief as Markdown.

Arguments:
  <pr-ref>          PR reference (matched against fixture ref, or used as label)
  --fixture <path>  Path to fixture JSON (default: test/fixtures/pr-1.json)
  --now <iso>       Override 'now' for staleness (ISO timestamp)
  --export <fmt>    Export format: html or markdown (default: markdown)
  --out <path>      Write the export to <path> instead of stdout
`;

export interface CliArgs {
  prRef?: string;
  fixture?: string;
  now?: string;
  export?: string;
  out?: string;
  help?: boolean;
}

export function parseArgs(argv: string[]): CliArgs {
  const args: CliArgs = {};
  const positional: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') args.help = true;
    else if (a === '--fixture') args.fixture = argv[++i];
    else if (a === '--now') args.now = argv[++i];
    else if (a === '--export') args.export = argv[++i];
    else if (a === '--out') args.out = argv[++i];
    else if (a.startsWith('--fixture=')) args.fixture = a.slice('--fixture='.length);
    else if (a.startsWith('--now=')) args.now = a.slice('--now='.length);
    else if (a.startsWith('--export=')) args.export = a.slice('--export='.length);
    else if (a.startsWith('--out=')) args.out = a.slice('--out='.length);
    else positional.push(a);
  }
  args.prRef = positional[0];
  return args;
}

export async function run(argv: string[]): Promise<number> {
  if (argv[0] === 'serve') return runServe(argv.slice(1));
  const args = parseArgs(argv);
  if (args.help || !args.prRef) {
    process.stdout.write(USAGE);
    return args.help ? 0 : 1;
  }
  const fixturePath = resolve(args.fixture ?? 'test/fixtures/pr-1.json');
  let fixture: PrFixture;
  try {
    fixture = JSON.parse(await readFile(fixturePath, 'utf8')) as PrFixture;
  } catch (err) {
    process.stderr.write(`mergememo: cannot read fixture at ${fixturePath}: ${(err as Error).message}\n`);
    return 2;
  }
  if (args.fixture && fixture.ref !== args.prRef) {
    // Custom fixture: warn when the requested ref doesn't match the fixture's ref.
    process.stderr.write(`mergememo: note: fixture ref '${fixture.ref}' differs from requested '${args.prRef}'\n`);
  }
  let now: Date | undefined;
  if (args.now !== undefined) {
    now = new Date(args.now);
    if (isNaN(now.getTime())) {
      process.stderr.write(`mergememo: invalid --now value '${args.now}' — expected an ISO timestamp\n`);
      return 2;
    }
  }
  const memo = buildMemo(fixture, { now });
  const fmt = (args.export ?? 'markdown').toLowerCase();
  let body: string;
  if (fmt === 'html') body = renderHtml(memo);
  else if (fmt === 'markdown' || fmt === 'md') body = renderMarkdown(memo);
  else {
    process.stderr.write(`mergememo: unknown export format '${args.export}' (expected html or markdown)\n`);
    return 2;
  }
  if (args.out) {
    const outPath = resolve(args.out);
    await writeFile(outPath, body, 'utf8');
    process.stdout.write(`mergememo: wrote ${fmt} export to ${outPath}\n`);
  } else {
    process.stdout.write(body);
  }
  return 0;
}

// Run when executed directly (not imported).
const isMain = process.argv[1] && import.meta.url === new URL(`file://${resolve(process.argv[1])}`).href;
if (isMain) {
  run(process.argv.slice(2)).then(code => process.exit(code), err => {
    process.stderr.write(`mergememo: ${err?.message ?? err}\n`);
    process.exit(2);
  });
}
