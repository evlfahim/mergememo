import { describe, it, expect, afterEach } from 'vitest';
import { startServer } from '../src/ui/server.js';

let close: (() => Promise<void>) | undefined;
afterEach(async () => { if (close) { await close(); close = undefined; } });

describe('ui server', () => {
  it('serves the memo HTML at /', async () => {
    const srv = await startServer({ fixturePath: 'test/fixtures/pr-1.json', port: 0 });
    close = srv.close;
    const res = await fetch(srv.url);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('text/html');
    const body = await res.text();
    expect(body).toContain('PR Memo');
    expect(body).toContain('Add retry logic');
  });

  it('serves /health and 404s unknown paths', async () => {
    const srv = await startServer({ fixturePath: 'test/fixtures/pr-1.json', port: 0 });
    close = srv.close;
    const health = await fetch(srv.url + 'health');
    expect(health.status).toBe(200);
    expect(await health.json()).toEqual({ ok: true });
    const nf = await fetch(srv.url + 'nope');
    expect(nf.status).toBe(404);
  });
});

describe('serve EADDRINUSE', () => {
  it('prints friendly message and exits 2 when port is occupied', async () => {
    const first = await startServer({ port: 0 });
    const addr = first.server.address();
    const p = typeof addr === 'object' && addr ? addr.port : 0;
    const { runServe } = await import('../src/ui/serve-cli.js');
    const errs: string[] = [];
    const orig = process.stderr.write.bind(process.stderr);
    process.stderr.write = ((s: any) => { errs.push(String(s)); return true; }) as any;
    try {
      const code = await runServe(['--port', String(p)]);
      expect(code).toBe(2);
    } finally {
      process.stderr.write = orig;
      await first.close();
    }
    expect(errs.join('')).toMatch(/already in use/);
  });
});

describe('serve --port validation', () => {
  it.each(['abc', '0', '65536', '1.5', ''])('rejects invalid port %j', async (bad) => {
    const { runServe } = await import('../src/ui/serve-cli.js');
    const errs: string[] = [];
    const orig = process.stderr.write.bind(process.stderr);
    process.stderr.write = ((s: any) => { errs.push(String(s)); return true; }) as any;
    try {
      const code = await runServe(['--port', bad]);
      expect(code).toBe(2);
    } finally { process.stderr.write = orig; }
    expect(errs.join('')).toMatch(/invalid port/);
  });
});
