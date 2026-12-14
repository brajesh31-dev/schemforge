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

const TOOL_NAMES = new Set(TOOLS.map((t) => t.name));

function callTool(root: string, filesRoot: string, args: unknown, name: string): unknown {
  try {
    const output =
      name === 'blueprint_lookup' ? blueprintLookup(root, args ?? {}) : partFile(root, filesRoot, args ?? {});
    return { content: [{ type: 'text', text: JSON.stringify(output) }], structuredContent: output };
  } catch (error) {
    if (!(error instanceof ToolError)) throw error;
    // Data-file paths are reported relative to the data folder: the model never sees the machine's layout.
    const text = error.message.replaceAll(`${root}/`, '');
    return { isError: true, content: [{ type: 'text', text }] };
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
  if (
    typeof request !== 'object' ||
    request === null ||
    request.jsonrpc !== '2.0' ||
    typeof request.method !== 'string' ||
    !(request.id === undefined || request.id === null || ['string', 'number'].includes(typeof request.id))
  ) {
    return { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'invalid request' } };
  }
  if (request.id === undefined) return undefined;
  const reply = (result: unknown): Reply => ({ jsonrpc: '2.0', id: request.id, result });
  const error = (code: number, message: string): Reply => ({
    jsonrpc: '2.0',
    id: request.id,
    error: { code, message },
  });
  try {
    return answer(root, filesRoot, request as Request & { method: string }, reply, error);
  } catch {
    return error(-32603, 'internal error');
  }
}

function answer(
  root: string,
  filesRoot: string,
  request: Request & { method: string },
  reply: (result: unknown) => Reply,
  error: (code: number, message: string) => Reply,
): Reply {
  switch (request.method) {
    case 'initialize':
      return reply({
        protocolVersion: '2025-06-18',
        capabilities: { tools: {} },
        serverInfo: { name: 'blueprints', version: '0.0.0' },
      });
    case 'tools/list':
      return reply({ tools: TOOLS });
    case 'tools/call': {
      const { name, arguments: args } = (request.params ?? {}) as { name?: unknown; arguments?: unknown };
      if (typeof name !== 'string' || !TOOL_NAMES.has(name)) return error(-32602, `unknown tool: ${String(name)}`);
      return reply(callTool(root, filesRoot, args, name));
    }
    case 'ping':
      return reply({});
    default:
      return error(-32601, `unknown method: ${request.method}`);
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
