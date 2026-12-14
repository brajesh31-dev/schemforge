// MCP server over stdio (F-002-T01): newline-delimited JSON-RPC 2.0 with `initialize`, `tools/list` and
// `tools/call` for `blueprint_lookup` and `part_file`. Run: `node src/mcp.ts <data-folder> <files-folder>`.
import { createInterface } from 'node:readline';

import { blueprintLookup, partFile, ToolError } from './store.ts';

const TARGET = {
  blueprint: { type: 'string', description: 'Blueprint id, for example "toy-glider"' },
  version: { type: 'string', description: 'Version id, for example "1.0"; the newest when omitted' },
};

export const TOOLS = [
  {
    name: 'blueprint_lookup',
    description: 'A blueprint version: its printed parts (count, material, positions) and bought parts.',
    inputSchema: {
      type: 'object',
      properties: TARGET,
      required: ['blueprint'],
      additionalProperties: false,
    },
  },
  {
    name: 'part_file',
    description: "A printed part's files by part id or name and/or position (m1 to m4); paths are named by SHA-256.",
    inputSchema: {
      type: 'object',
      properties: {
        ...TARGET,
        part: { type: 'string', description: 'Part id or name' },
        position: { type: 'string', enum: ['m1', 'm2', 'm3', 'm4'] },
      },
      required: ['blueprint'],
      additionalProperties: false,
    },
  },
];

type Request = { jsonrpc?: unknown; id?: unknown; method?: unknown; params?: unknown };
type Reply = { jsonrpc: '2.0'; id: unknown; result?: unknown; error?: { code: number; message: string } };

function callTool(root: string, filesRoot: string, params: unknown): unknown {
  const { name, arguments: args } = (params ?? {}) as { name?: unknown; arguments?: unknown };
  try {
    let output: unknown;
    if (name === 'blueprint_lookup') output = blueprintLookup(root, args ?? {});
    else if (name === 'part_file') output = partFile(root, filesRoot, args ?? {});
    else return { isError: true, content: [{ type: 'text', text: `unknown tool: ${String(name)}` }] };
    return { content: [{ type: 'text', text: JSON.stringify(output) }], structuredContent: output };
  } catch (error) {
    if (error instanceof ToolError) return { isError: true, content: [{ type: 'text', text: error.message }] };
    throw error;
  }
}

// One request line in, the reply out; a notification (no id) has no reply.
export function handleMessage(root: string, filesRoot: string, line: string): Reply | undefined {
  let request: Request;
  try {
    request = JSON.parse(line) as Request;
  } catch {
    return { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'parse error' } };
  }
  if (typeof request !== 'object' || request === null || typeof request.method !== 'string') {
    return { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'invalid request' } };
  }
  if (request.id === undefined) return undefined;
  const reply = (result: unknown): Reply => ({ jsonrpc: '2.0', id: request.id, result });
  switch (request.method) {
    case 'initialize':
      return reply({
        protocolVersion: '2025-06-18',
        capabilities: { tools: {} },
        serverInfo: { name: 'blueprints', version: '0.0.0' },
      });
    case 'tools/list':
      return reply({ tools: TOOLS });
    case 'tools/call':
      return reply(callTool(root, filesRoot, request.params));
    case 'ping':
      return reply({});
    default:
      return { jsonrpc: '2.0', id: request.id, error: { code: -32601, message: `unknown method: ${request.method}` } };
  }
}

if (import.meta.main) {
  const [root, filesRoot] = process.argv.slice(2);
  if (!root || !filesRoot) {
    process.stderr.write('usage: node src/mcp.ts <data-folder> <files-folder>\n');
    process.exit(2);
  }
  createInterface({ input: process.stdin }).on('line', (line) => {
    if (line.trim() === '') return;
    const reply = handleMessage(root, filesRoot, line);
    if (reply) process.stdout.write(`${JSON.stringify(reply)}\n`);
  });
}
