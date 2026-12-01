import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { buildMemo } from './core/memo.js';
import { renderMarkdown } from './core/markdown.js';
import type { PrFixture } from './core/types.js';

const USAGE = `Usage: mergememo <pr-ref> [--fixture <path>] [--now <iso>]

Reads a PR fixture (JSON) and prints a one-page review brief as Markdown.

Arguments:
  <pr-ref>          PR reference (matched against fixture ref, or used as label)
  --fixture <path>  Path to fixture JSON (default: test/fixtures/pr-1.json)
  --now <iso>       Override 'now' for staleness (ISO timestamp)
`;

export interface CliArgs {
  prRef?: string;
  fixture?: string;
  now?: string;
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
    else if (a.startsWith('--fixture=')) args.fixture = a.slice('--fixture='.length);
    else if (a.startsWith('--now=')) args.now = a.slice('--now='.length);
    else positional.push(a);
  }
  args.prRef = positional[0];
  return args;
}

export async function run(argv: string[]): Promise<number> {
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
  if (fixture.ref !== args.prRef && !args.fixture) {
    // Allow ref to be a substring/label match; warn but continue.
    process.stderr.write(`mergememo: note: fixture ref '${fixture.ref}' differs from requested '${args.prRef}'\n`);
  }
  const memo = buildMemo(fixture, { now: args.now ? new Date(args.now) : undefined });
  process.stdout.write(renderMarkdown(memo));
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
