import { startServer } from './server.js';

export async function runServe(argv: string[]): Promise<number> {
  let fixture: string | undefined;
  let rawPort: string | undefined;
  let portSeen = false;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--fixture') fixture = argv[++i];
    else if (a.startsWith('--fixture=')) fixture = a.slice('--fixture='.length);
    else if (a === '--port') { rawPort = argv[++i]; portSeen = true; }
    else if (a.startsWith('--port=')) { rawPort = a.slice('--port='.length); portSeen = true; }
    else if (a === '--help' || a === '-h') {
      process.stdout.write('Usage: mergememo serve [--fixture <path>] [--port <n>]\n');
      return 0;
    }
  }
  const port = rawPort === undefined ? undefined : Number(rawPort);
  if (portSeen && (rawPort === undefined || !Number.isInteger(port) || (port as number) < 1 || (port as number) > 65535)) {
    process.stderr.write(`mergememo: invalid port '${rawPort ?? '(missing)'}' — expected an integer between 1 and 65535\n`);
    return 2;
  }
  let srv;
  try {
    srv = await startServer({ fixturePath: fixture, port: port ?? 4173 });
  } catch (err: any) {
    if (err?.code === 'EADDRINUSE') {
      process.stderr.write(`mergememo: port ${port ?? 4173} is already in use — pick another with --port\n`);
      return 2;
    }
    throw err;
  }
  process.stdout.write(`mergememo: serving memo at ${srv.url} (Ctrl+C to stop)\n`);
  await new Promise<void>(() => {
    process.on('SIGINT', () => process.exit(0));
    process.on('SIGTERM', () => process.exit(0));
  });
  return 0;
}
