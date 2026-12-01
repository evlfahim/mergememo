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
