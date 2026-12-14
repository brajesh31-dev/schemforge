// 🚁 FPVBuddy's `list_spares` over MCP Streamable HTTP (F-002-T02), read-only: initialize, initialized, then one
// `tools/call`. The answer's `spares` rows carry `componentModel`, `newCount` and `usedCount` (FPVBuddy
// docs/mcp-tools.md); a model's count is new plus used, summed over rows that name it in any case. FPVBuddy accepts
// only its tailnet name as Host, so the working address is `https://<tailnet-name>/fpvbuddy/mcp`; plain http on this
// machine is allowed for tests and local servers without that check. One time limit covers the three requests.
import { ToolError } from './store.ts';

const TIMEOUT_MS = 10_000;
const MAX_BYTES = 1_000_000;
const LOOPBACK = new Set(['127.0.0.1', 'localhost', '[::1]']);

// https anywhere (FPVBuddy's tailnet address), plain http only on this machine.
export function checkSparesUrl(value: string): URL {
  let url: URL | undefined;
  try {
    url = new URL(value);
  } catch {
    url = undefined;
  }
  if (!url || !(url.protocol === 'https:' || (url.protocol === 'http:' && LOOPBACK.has(url.hostname)))) {
    throw new ToolError("FPVBuddy's MCP address must be https, or http on this machine");
  }
  return url;
}

type RpcReply = { id?: unknown; result?: unknown; error?: { message?: unknown } };

// A JSON body or an event stream whose `data:` lines are JSON-RPC messages; the one with `id` answers.
function replyOf(body: string, type: string, id: number): RpcReply | undefined {
  const messages = type.includes('text/event-stream')
    ? body.split('\n').flatMap((line) => (line.startsWith('data:') ? [line.slice(5).trim()] : []))
    : [body];
  for (const text of messages) {
    try {
      const message = JSON.parse(text) as RpcReply;
      if (message?.id === id) return message;
    } catch {
      // Not JSON: not an answer.
    }
  }
  return undefined;
}

// The body, refused once it passes MAX_BYTES while it streams.
async function readBounded(response: Response): Promise<string> {
  if (Number(response.headers.get('content-length') ?? 0) > MAX_BYTES) {
    await response.body?.cancel();
    throw new ToolError("FPVBuddy's answer is too large");
  }
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of response.body ?? []) {
    size += chunk.byteLength;
    // Leaving the loop cancels the stream.
    if (size > MAX_BYTES) throw new ToolError("FPVBuddy's answer is too large");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

async function post(url: URL, message: object, session: string | undefined, signal: AbortSignal) {
  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json, text/event-stream',
        'mcp-protocol-version': '2025-06-18',
        ...(session ? { 'mcp-session-id': session } : {}),
      },
      body: JSON.stringify(message),
      redirect: 'error',
      signal,
    });
  } catch {
    throw new ToolError('FPVBuddy could not be reached');
  }
  if (!response.ok) throw new ToolError(`FPVBuddy answered HTTP ${response.status}`);
  let body: string;
  try {
    body = await readBounded(response);
  } catch (error) {
    if (error instanceof ToolError) throw error;
    throw new ToolError('FPVBuddy could not be reached');
  }
  return { body, type: response.headers.get('content-type') ?? '', session: response.headers.get('mcp-session-id') };
}

async function request(url: URL, id: number, method: string, params: object, signal: AbortSignal, session?: string) {
  const answer = await post(url, { jsonrpc: '2.0', id, method, params }, session, signal);
  const reply = replyOf(answer.body, answer.type, id);
  if (!reply || reply.error || reply.result === undefined) throw new ToolError(`FPVBuddy refused ${method}`);
  return { result: reply.result, session: answer.session ?? session };
}

function isCount(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) >= 0;
}

// Model (lower case, trimmed) to the spares FPVBuddy holds of it.
export async function listSpares(address: string): Promise<Map<string, number>> {
  const url = checkSparesUrl(address);
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  const init = await request(
    url,
    1,
    'initialize',
    {
      protocolVersion: '2025-06-18',
      capabilities: {},
      clientInfo: { name: 'blueprints', version: '0.0.0' },
    },
    signal,
  );
  const session = init.session ?? undefined;
  await post(url, { jsonrpc: '2.0', method: 'notifications/initialized' }, session, signal);
  const { result } = await request(url, 2, 'tools/call', { name: 'list_spares', arguments: {} }, signal, session);
  const out = result as { isError?: unknown; structuredContent?: { spares?: unknown }; content?: { text?: unknown }[] };
  if (out.isError === true) {
    const text = typeof out.content?.[0]?.text === 'string' ? out.content[0].text.slice(0, 200) : 'no reason given';
    throw new ToolError(`list_spares failed: ${text}`);
  }
  const rows = out.structuredContent?.spares;
  if (!Array.isArray(rows)) throw new ToolError('list_spares: unexpected answer');
  const have = new Map<string, number>();
  for (const row of rows as { componentModel?: unknown; newCount?: unknown; usedCount?: unknown }[]) {
    if (typeof row?.componentModel !== 'string' || !isCount(row.newCount) || !isCount(row.usedCount)) {
      throw new ToolError('list_spares: unexpected answer');
    }
    const key = row.componentModel.trim().toLowerCase();
    have.set(key, (have.get(key) ?? 0) + row.newCount + row.usedCount);
  }
  return have;
}
