import { startServer } from './server.js';

export async function runServe(argv: string[]): Promise<number> {
  let fixture: string | undefined;
  let port: number | undefined;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--fixture') fixture = argv[++i];
    else if (a.startsWith('--fixture=')) fixture = a.slice('--fixture='.length);
    else if (a === '--port') port = Number(argv[++i]);
    else if (a.startsWith('--port=')) port = Number(a.slice('--port='.length));
    else if (a === '--help' || a === '-h') {
      process.stdout.write('Usage: mergememo serve [--fixture <path>] [--port <n>]\n');
      return 0;
    }
  }
  const srv = await startServer({ fixturePath: fixture, port: port ?? 4173 });
  process.stdout.write(`mergememo: serving memo at ${srv.url} (Ctrl+C to stop)\n`);
  await new Promise<void>(() => {
    process.on('SIGINT', () => process.exit(0));
    process.on('SIGTERM', () => process.exit(0));
  });
  return 0;
}
