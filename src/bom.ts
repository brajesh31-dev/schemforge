// `bom_check` (F-002-T02), read-only: what a version's bought rows still lack. An `fpv` or `rc` row is checked
// against 🚁 FPVBuddy's `list_spares`, any other row against its own `owned` count (owner 2026-12-10, Q3). The answer
// carries the text of the one inbox item for 𖣂 NERV to deliver (nerv:F-159-T07); SchemForge sends nothing itself.
import { listSpares } from './spares.ts';
import { checkInput, checkText, load, SLUG, ToolError, VERSION_ID } from './store.ts';

export type Missing = { model: string; need: number; have: number; source: 'fpvbuddy' | 'owned' };
// `inbox` is null when nothing is missing: NERV then delivers nothing.
export type BomCheckInfo = { blueprint: string; version: string; missing: Missing[]; inbox: string | null };

export async function bomCheck(root: string, fpvbuddy: string | undefined, input: unknown): Promise<BomCheckInfo> {
  const args = checkInput(input, ['blueprint', 'version']);
  const { blueprint, bom, version } = load(
    root,
    checkText(args, 'blueprint', SLUG),
    checkText(args, 'version', VERSION_ID),
  );
  const bought = bom.rows.flatMap((row) => (row.kind === 'bought' ? [row] : []));
  const fromSpares = (row: (typeof bought)[number]) => row.category === 'fpv' || row.category === 'rc';
  let spares: Map<string, number> | undefined;
  // FPVBuddy is asked only when a row needs it.
  if (bought.some(fromSpares)) {
    if (!fpvbuddy) throw new ToolError("bom_check: FPVBuddy's MCP address is not set (the server's third argument)");
    spares = await listSpares(fpvbuddy);
  }
  const missing: Missing[] = [];
  for (const row of bought) {
    const source = fromSpares(row) ? 'fpvbuddy' : 'owned';
    const have = source === 'fpvbuddy' ? (spares?.get(row.model.trim().toLowerCase()) ?? 0) : (row.owned ?? 0);
    if (have < row.qty) missing.push({ model: row.model, need: row.qty, have, source });
  }
  const inbox =
    missing.length === 0
      ? null
      : [
          `${blueprint.name} v${version} still lacks ${missing.length} part${missing.length === 1 ? '' : 's'}:`,
          ...missing.map((m) => `- ${m.model}: need ${m.need}, have ${m.have}`),
        ].join('\n');
  return { blueprint: blueprint.id, version, missing, inbox };
}
