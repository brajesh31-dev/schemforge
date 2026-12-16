// The MCP write tools (F-003-T06): upload_file, unlink_file, purge_file and revise_model over src/files.ts.
// The owner's yes comes from 𖣂 NERV: every write tool is marked destructive, so NERV grants it only as irreversible
// and shows the owner a card for every call before it makes the call (docs/guides/remote-mcp.md in NERV). This server
// is started by that client over stdio, so a call that reaches it is an approved one. purge_file also takes the
// `refers` list the owner's card showed and deletes nothing when the files.ts purge card lists other references.
import { purgeFile, reviseModel, unlinkFile, uploadFile, type RunModel, type Store } from './files.ts';
import { checkInput, checkText, MAX_FILE_BYTES, SLUG, ToolError } from './store.ts';

const SHA256 = /^sha256:[0-9a-f]{64}$/;
// A flat pattern plus a length check: a repeated group overflows the regex stack on a file of a few MiB.
const BASE64 = /^[A-Za-z0-9+/]*={0,2}$/;

// MCP tool annotations: NERV refuses to grant a destructive tool as anything but irreversible, a card per call.
const WRITE = { readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: false };
const PART = { type: 'string', description: 'Part id, for example "wing-rib"' };
const SHA = { type: 'string', description: 'The file\'s hash, "sha256:" and 64 hex digits' };

export const WRITE_TOOLS = [
  {
    name: 'upload_file',
    description:
      "Adds a file as a part's next revision, stored by SHA-256 and never overwriting one. Needs the owner's approval card.",
    inputSchema: {
      type: 'object',
      properties: {
        part: PART,
        name: { type: 'string', description: 'The file name with its extension, for example "rib.stl"' },
        base64: { type: 'string', description: 'The file bytes as base64 (at most 20 MB)' },
        material: { type: 'string', description: "The new revision's material, for example PETG" },
      },
      required: ['part', 'name', 'base64'],
      additionalProperties: false,
    },
    annotations: WRITE,
  },
  {
    name: 'unlink_file',
    description:
      "Removes a file from one revision of a part; the bytes stay in the files folder. Needs the owner's approval card.",
    inputSchema: {
      type: 'object',
      properties: { part: PART, revision: { type: 'integer', minimum: 1 }, sha256: SHA },
      required: ['part', 'revision', 'sha256'],
      additionalProperties: false,
    },
    annotations: WRITE,
  },
  {
    name: 'purge_file',
    description:
      "Deletes a file's bytes for good. refers lists the part@revision entries still naming the file, as the owner's card shows them; a different list deletes nothing. Needs the owner's approval card.",
    inputSchema: {
      type: 'object',
      properties: {
        sha256: SHA,
        refers: { type: 'array', items: { type: 'string' }, description: 'part@revision entries naming the file' },
      },
      required: ['sha256', 'refers'],
      additionalProperties: false,
    },
    annotations: WRITE,
  },
  {
    name: 'revise_model',
    description:
      'Changes named parameters of a part\'s latest model ("arm 5 mm longer": {"arm": 45}), runs the model and adds its exports as the next revision; the old revision stays. Needs the owner\'s approval card.',
    inputSchema: {
      type: 'object',
      properties: {
        part: PART,
        changes: { type: 'object', additionalProperties: { type: 'number' }, description: 'Parameter name to value' },
      },
      required: ['part', 'changes'],
      additionalProperties: false,
    },
    annotations: WRITE,
  },
];

export const WRITE_NAMES = new Set(WRITE_TOOLS.map((t) => t.name));

function required(input: Record<string, unknown>, key: string, re?: RegExp): string {
  const value = checkText(input, key, re);
  if (value === undefined) throw new ToolError(`${key}: required`);
  return value;
}

function bytesOf(base64: string): Buffer {
  if (base64.length % 4 !== 0 || !BASE64.test(base64)) throw new ToolError('base64: must be base64');
  const bytes = Buffer.from(base64, 'base64');
  if (bytes.length > MAX_FILE_BYTES) throw new ToolError(`base64: the file is larger than ${MAX_FILE_BYTES} bytes`);
  return bytes;
}

function stringList(value: unknown, key: string): string[] {
  if (!Array.isArray(value) || !value.every((item) => typeof item === 'string')) {
    throw new ToolError(`${key}: must be a list of strings`);
  }
  return value as string[];
}

function numbers(value: unknown, key: string): Record<string, number> {
  if (typeof value !== 'object' || value === null || Array.isArray(value) || Object.keys(value).length === 0) {
    throw new ToolError(`${key}: must name at least one parameter`);
  }
  for (const [name, n] of Object.entries(value)) {
    if (typeof n !== 'number' || !Number.isFinite(n)) throw new ToolError(`${key}.${name}: must be a finite number`);
  }
  return value as Record<string, number>;
}

const sameList = (a: string[], b: string[]): boolean => [...a].sort().join('\n') === [...b].sort().join('\n');

// Runs one write tool. files.ts errors become tool errors; `run` is the model runner, absent when no interpreter is set.
export async function callWrite(
  dataRoot: string,
  filesRoot: string,
  name: string,
  args: unknown,
  run: RunModel | undefined,
): Promise<unknown> {
  let refers: string[] | undefined;
  const store: Store = {
    dataRoot,
    filesRoot,
    // The owner approved this call on NERV's card; a purge card must also list what the owner's card listed.
    approve: async (card) => {
      if (card.action !== 'purge' || sameList(card.refers, refers ?? [])) return true;
      throw new ToolError(
        `nothing deleted: the file is named by ${card.refers.join(', ') || 'nothing'}, not by what the card listed (${(refers ?? []).join(', ') || 'nothing'})`,
      );
    },
  };
  try {
    switch (name) {
      case 'upload_file': {
        const input = checkInput(args, ['part', 'name', 'base64', 'material']);
        const part = required(input, 'part', SLUG);
        const result = await uploadFile(store, {
          part,
          name: required(input, 'name'),
          bytes: bytesOf(required(input, 'base64')),
          material: checkText(input, 'material'),
        });
        return { part, ...result };
      }
      case 'unlink_file': {
        const input = checkInput(args, ['part', 'revision', 'sha256']);
        const part = required(input, 'part', SLUG);
        const revision = input.revision;
        if (!Number.isInteger(revision) || (revision as number) < 1) {
          throw new ToolError('revision: must be a whole number from 1');
        }
        const sha256 = required(input, 'sha256', SHA256);
        await unlinkFile(store, { part, revision: revision as number, sha256 });
        return { part, revision, sha256, unlinked: true };
      }
      case 'purge_file': {
        const input = checkInput(args, ['sha256', 'refers']);
        const sha256 = required(input, 'sha256', SHA256);
        refers = stringList(input.refers, 'refers');
        await purgeFile(store, { sha256 });
        return { sha256, purged: true };
      }
      default: {
        const input = checkInput(args, ['part', 'changes']);
        const part = required(input, 'part', SLUG);
        const changes = numbers(input.changes, 'changes');
        if (!run)
          throw new ToolError('revise_model needs the model interpreter: start the server with BLUEPRINTS_PYTHON');
        return { part, ...(await reviseModel(store, { part, changes }, run)) };
      }
    }
  } catch (error) {
    if (error instanceof ToolError || !(error instanceof Error)) throw error;
    // Errors from the store never name the machine's folders.
    throw new ToolError(error.message.replaceAll(`${dataRoot}/`, '').replaceAll(`${filesRoot}/`, ''));
  }
}
