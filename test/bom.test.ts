// bom_check (F-002-T02) across the MCP tool layer, the store and the HTTP join with a fake 🚁 FPVBuddy server that
// answers `list_spares` as FPVBuddy's docs/mcp-tools.md says (Streamable HTTP, `componentModel`, `newCount`,
// `usedCount`). Invented data only.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer, type IncomingHttpHeaders } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { handleMessage } from '../src/mcp.ts';

type Spare = { componentModel: string; category: string; newCount: number; usedCount: number };
type Fake = { url: string; seen: { method: string; headers: IncomingHttpHeaders }[]; close: () => Promise<void> };

const SPARES: Spare[] = [
  { componentModel: 'Invented motor 2207', category: 'motor', newCount: 2, usedCount: 1 },
  { componentModel: 'invented vtx', category: 'vtx', newCount: 0, usedCount: 0 },
  { componentModel: 'Invented prop 5x4', category: 'prop', newCount: 8, usedCount: 0 },
];

// One JSON-RPC answer per POST, as a stateless Streamable HTTP server does; `sse` answers as an event stream.
async function fakeFpvBuddy(
  options: { spares?: unknown; sse?: boolean; toolError?: boolean; status?: number; huge?: boolean } = {},
): Promise<Fake> {
  const seen: Fake['seen'] = [];
  const server = createServer((req, res) => {
    let body = '';
    req.on('data', (chunk: Buffer) => (body += chunk.toString()));
    req.on('end', () => {
      const message = JSON.parse(body) as { id?: number; method: string; params?: { name?: string } };
      seen.push({ method: message.method, headers: req.headers });
      if (options.status) return void res.writeHead(options.status).end('no');
      // Review: an answer over the bound is refused while it streams, not after it is all read.
      if (options.huge)
        return void res.writeHead(200, { 'content-type': 'application/json' }).end('x'.repeat(2_000_001));
      if (message.id === undefined) return void res.writeHead(202).end();
      let result: unknown = {};
      if (message.method === 'initialize') {
        result = { protocolVersion: '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'fake' } };
        res.setHeader('mcp-session-id', 'session-1');
      } else if (message.method === 'tools/call' && message.params?.name === 'list_spares') {
        const structured = { spares: options.spares ?? SPARES, totals: [] };
        result = options.toolError
          ? { isError: true, content: [{ type: 'text', text: 'store closed' }] }
          : { content: [{ type: 'text', text: JSON.stringify(structured) }], structuredContent: structured };
      }
      const reply = JSON.stringify({ jsonrpc: '2.0', id: message.id, result });
      if (options.sse) {
        res.writeHead(200, { 'content-type': 'text/event-stream' }).end(`event: message\ndata: ${reply}\n\n`);
      } else res.writeHead(200, { 'content-type': 'application/json' }).end(reply);
    });
  });
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  const { port } = server.address() as AddressInfo;
  return {
    url: `http://127.0.0.1:${port}/fpvbuddy/mcp`,
    seen,
    close: () => new Promise((done) => server.close(() => done())),
  };
}

function write(root: string, path: string, value: unknown): void {
  const file = join(root, path);
  mkdirSync(join(file, '..'), { recursive: true });
  writeFileSync(file, JSON.stringify(value));
}

const ROWS = [
  { kind: 'printed', part: 'wing-rib@1', qty: 4 },
  { kind: 'bought', model: 'Invented motor 2207', qty: 4, category: 'fpv' },
  { kind: 'bought', model: 'Invented VTX', qty: 1, category: 'rc' },
  { kind: 'bought', model: 'Invented prop 5x4', qty: 4, category: 'fpv' },
  { kind: 'bought', model: 'Invented screw M2', qty: 8, category: 'other', owned: 20 },
  { kind: 'bought', model: 'Invented glue', qty: 1 },
];

async function withData(rows: unknown[], run: (root: string) => Promise<void>): Promise<void> {
  const root = mkdtempSync(join(tmpdir(), 'blueprints-bom-'));
  try {
    write(root, 'blueprints/toy-glider/blueprint.json', { schema: 1, id: 'toy-glider', name: 'Toy glider' });
    write(root, 'blueprints/toy-glider/v1.10/version.json', { schema: 1, id: '1.10', status: 'draft' });
    write(root, 'blueprints/toy-glider/v1.10/bom.json', { schema: 1, rows });
    write(root, 'parts/wing-rib/part.json', {
      schema: 1,
      id: 'wing-rib',
      name: 'Wing rib',
      revisions: [{ revision: 1, files: [{ sha256: `sha256:${'c'.repeat(64)}`, name: 'rib.stl' }] }],
    });
    await run(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

async function bomCheck(root: string, args: unknown, fpvbuddy?: string) {
  const line = JSON.stringify({
    jsonrpc: '2.0',
    id: 1,
    method: 'tools/call',
    params: { name: 'bom_check', arguments: args },
  });
  const reply = await handleMessage(root, '/files', line, fpvbuddy ? { fpvbuddy } : {});
  return (reply?.result ?? {}) as { isError?: boolean; structuredContent?: unknown; content: { text: string }[] };
}

// The answer 𖣂 NERV reads (nerv:F-159-T07 keeps a byte copy of this file in its join test).
const CONTRACT = JSON.parse(
  readFileSync(new URL('fixtures/bom-check-answer.json', import.meta.url), 'utf8'),
) as unknown;

test('bom_check: fpv and rc rows against FPVBuddy spares (new and used, any case), others against owned', async () => {
  const fake = await fakeFpvBuddy();
  try {
    await withData(ROWS, async (root) => {
      const out = await bomCheck(root, { blueprint: 'toy-glider' }, fake.url);
      assert.equal(out.isError, undefined, out.content[0]?.text);
      assert.deepEqual(out.structuredContent, CONTRACT);
      assert.deepEqual(JSON.parse(out.content[0]!.text), CONTRACT);
    });
    // initialize, initialized, then the call, carrying the session and the Streamable HTTP Accept header.
    assert.deepEqual(
      fake.seen.map((s) => s.method),
      ['initialize', 'notifications/initialized', 'tools/call'],
    );
    assert.equal(fake.seen[2]!.headers['mcp-session-id'], 'session-1');
    assert.match(String(fake.seen[2]!.headers.accept), /application\/json/);
    assert.match(String(fake.seen[2]!.headers.accept), /text\/event-stream/);
  } finally {
    await fake.close();
  }
});

test('bom_check reads an event-stream answer too', async () => {
  const fake = await fakeFpvBuddy({ sse: true });
  try {
    await withData(ROWS, async (root) => {
      assert.deepEqual((await bomCheck(root, { blueprint: 'toy-glider' }, fake.url)).structuredContent, CONTRACT);
    });
  } finally {
    await fake.close();
  }
});

test('nothing missing: no inbox text; no fpv or rc row: FPVBuddy is not asked and needs no address', async () => {
  const fake = await fakeFpvBuddy({
    spares: [{ componentModel: 'Invented motor 2207', category: 'motor', newCount: 4, usedCount: 0 }],
  });
  try {
    await withData(ROWS.slice(0, 2), async (root) => {
      assert.deepEqual((await bomCheck(root, { blueprint: 'toy-glider' }, fake.url)).structuredContent, {
        blueprint: 'toy-glider',
        version: '1.10',
        missing: [],
        inbox: null,
      });
    });
    await withData([ROWS[5]], async (root) => {
      const out = (await bomCheck(root, { blueprint: 'toy-glider' })).structuredContent as { missing: unknown[] };
      assert.deepEqual(out.missing, [{ model: 'Invented glue', need: 1, have: 0, source: 'owned' }]);
    });
    assert.equal(fake.seen.filter((s) => s.method === 'tools/call').length, 1);
  } finally {
    await fake.close();
  }
});

test('bom_check failures are tool errors: no address, unreachable, refused, a tool error, a wrong answer', async () => {
  const error = async (fpvbuddy: string | undefined, args: unknown = { blueprint: 'toy-glider' }) => {
    let text = '';
    await withData(ROWS, async (root) => {
      const out = await bomCheck(root, args, fpvbuddy);
      assert.equal(out.isError, true);
      text = out.content[0]!.text;
    });
    return text;
  };
  assert.match(await error(undefined), /FPVBuddy's MCP address is not set/);
  assert.match(await error('http://127.0.0.1:9/mcp'), /FPVBuddy could not be reached/);
  assert.match(await error('http://192.0.2.1/mcp'), /must be https, or http on this machine/);
  assert.match(await error('ftp://127.0.0.1/mcp'), /must be https, or http on this machine/);
  assert.match(await error('not a url'), /must be https, or http on this machine/);
  assert.match(await error(undefined, { blueprint: 'toy-glider', extra: 1 }), /extra: unknown field/);
  for (const [options, pattern] of [
    [{ status: 403 }, /FPVBuddy answered HTTP 403/],
    [{ toolError: true }, /list_spares failed: store closed/],
    [{ spares: [{ componentModel: 'X', newCount: -1, usedCount: 0 }] }, /list_spares: unexpected answer/],
    [{ spares: 'none' }, /list_spares: unexpected answer/],
    [{ huge: true }, /FPVBuddy's answer is too large/],
  ] as const) {
    const fake = await fakeFpvBuddy(options);
    try {
      assert.match(await error(fake.url), pattern);
    } finally {
      await fake.close();
    }
  }
});
