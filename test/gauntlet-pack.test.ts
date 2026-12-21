import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { handleMessage } from '../src/mcp.ts';

type Case = { id: string; split: string; messages: { content: string }[]; expected: { kind: string; value: unknown } };
const read = (path: string): unknown => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));
const pack = read('evals/gauntlet/blueprints-v1.json') as { id: string; cases: Case[] };

const toolOf = (c: Case): string | undefined => {
  const v = c.expected.value as { tool?: string; expected?: { tool?: string } };
  return v.tool ?? v.expected?.tool;
};

test('the committed tools snapshot is the server’s own tools/list (a renamed tool fails here, not in a run)', async () => {
  const live = await handleMessage('/x', '/y', '{"jsonrpc":"2.0","id":1,"method":"tools/list"}');
  assert.deepEqual(read('evals/gauntlet/tools.json'), live?.result);
});

test('every case has an Italian and an English twin that expect the same decision', () => {
  assert.equal(pack.id, 'blueprints');
  const byBase = new Map<string, Case[]>();
  for (const c of pack.cases) {
    const base = c.id.replace(/-(it|en)-(regression|holdout)$/, '');
    byBase.set(base, [...(byBase.get(base) ?? []), c]);
  }
  for (const [base, twins] of byBase) {
    assert.deepEqual(twins.map((c) => c.id.split('-').at(-2)).sort(), ['en', 'it'], base);
    assert.deepEqual(twins[0]?.expected, twins[1]?.expected, base);
    assert.equal(twins[0]?.split, twins[1]?.split, base);
  }
});

test('the pack covers blueprint_lookup, bom_check and a question without a call, in both splits; part_file is not repeated', () => {
  const tools = new Set(pack.cases.map(toolOf));
  assert.ok(tools.has('blueprint_lookup') && tools.has('bom_check') && tools.has(undefined));
  assert.ok(!tools.has('part_file'));
  assert.deepEqual([...new Set(pack.cases.map((c) => c.split))].sort(), ['holdout', 'regression']);
});

test('gauntlet validates the pack', () => {
  const run = spawnSync('npx', ['gauntlet', 'validate', '--pack=evals/gauntlet/blueprints-v1.json'], {
    encoding: 'utf8',
  });
  assert.equal(run.status, 0, run.stderr);
});

// gauntlet-protocol 0.11.1 has no --tools check yet, so this test does it: every expected call names a tool and
// arguments the snapshot has.
test('every expected tool call names a tool and arguments of the snapshot', () => {
  const tools = (
    read('evals/gauntlet/tools.json') as { tools: { name: string; inputSchema: { properties: object } }[] }
  ).tools;
  for (const c of pack.cases) {
    const v = c.expected.value as { tool?: string; arguments?: object };
    if (!v.tool) continue;
    const tool = tools.find((t) => t.name === v.tool);
    assert.ok(tool, `${c.id}: unknown tool ${v.tool}`);
    for (const arg of Object.keys(v.arguments ?? {})) {
      assert.ok(arg in tool.inputSchema.properties, `${c.id}: ${v.tool} has no argument ${arg}`);
    }
  }
});
