import { createServer, type Server } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { buildMemo } from '../core/memo.js';
import { renderHtml } from '../core/html.js';
import type { PrFixture } from '../core/types.js';

export interface ServeOptions {
  fixturePath?: string;
  now?: Date;
  port?: number;
  host?: string;
}

export interface UiServer {
  server: Server;
  url: string;
  close: () => Promise<void>;
}

/** Start a local server that renders the one-page memo for a fixture. */
export async function startServer(opts: ServeOptions = {}): Promise<UiServer> {
  const fixturePath = resolve(opts.fixturePath ?? 'test/fixtures/pr-1.json');
  const fixture = JSON.parse(await readFile(fixturePath, 'utf8')) as PrFixture;
  const memo = buildMemo(fixture, { now: opts.now });
  const html = renderHtml(memo);

  const server = createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    if (url.pathname === '/' || url.pathname === '/memo') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(html);
    } else if (url.pathname === '/health') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
    } else {
      res.writeHead(404, { 'content-type': 'text/plain' });
      res.end('not found');
    }
  });

  const port = opts.port ?? 0;
  const host = opts.host ?? '127.0.0.1';
  await new Promise<void>((res, rej) => {
    server.once('error', rej);
    server.listen(port, host, () => res());
  });
  const addr = server.address();
  const actualPort = typeof addr === 'object' && addr ? addr.port : port;
  const url = `http://${host}:${actualPort}/`;
  return {
    server,
    url,
    close: () => new Promise<void>((res, rej) => server.close(err => (err ? rej(err) : res()))),
  };
}
