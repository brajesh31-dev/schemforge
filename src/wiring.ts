// The wiring_lookup read tool (F-026-T02): answers wiring questions from a version's wiring.json, such as the
// owner's "mostrami le connessioni tra fc e gps" (the wires between two parts) and "l'alimentazione è il primo da
// sinistra nell'uart del fc?" (a part's connectors, pads left to right as that side is drawn).
import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { parseWiring, type WiringPad, type WiringPart } from './schemas.ts';
import { checkInput, checkText, pickVersion, readJson, SLUG, ToolError, VERSION_ID } from './store.ts';

type PadInfo = { part: string; pad: string; label: string; wireColor?: string; awg?: number };
type ConnectorInfo = {
  part: string;
  id: string;
  kind: string;
  side: string;
  pads: PadLink[];
};
type PadLink = { pad: string; label: string; wiredTo: string[] };
// A part with no connector (on the asked side): its pads, in no known left-to-right order.
type Unordered = { part: string; side?: string; order: string; pads: PadLink[] };
export type WiringAnswer = {
  blueprint: string;
  version: string;
  parts: string[];
  wires?: { from: PadInfo; to: PadInfo }[];
  connectors?: ConnectorInfo[];
  withoutConnector?: Unordered[];
};

// The parts a name stands for: an id or name in any case, or a category (`motor` for `motor-1` to `motor-4`).
function partsNamed(parts: WiringPart[], query: string): WiringPart[] {
  const wanted = query.trim().toLowerCase();
  const found = parts.filter(
    (part) => part.id === wanted || part.name.toLowerCase() === wanted || part.id.replace(/-\d+$/, '') === wanted,
  );
  if (found.length === 0) {
    throw new ToolError(`no part "${query}"; parts: ${parts.map((p) => `${p.id} (${p.name})`).join(', ')}`);
  }
  return found;
}

function padInfo(part: WiringPart, pad: WiringPad): PadInfo {
  return {
    part: part.id,
    pad: pad.id,
    label: pad.label,
    ...(pad.wireColor ? { wireColor: pad.wireColor } : {}),
    ...(pad.awg ? { awg: pad.awg } : {}),
  };
}

export function wiringLookup(root: string, input: unknown): WiringAnswer {
  const args = checkInput(input, ['blueprint', 'version', 'between', 'connectorsOf', 'connector', 'side']);
  const blueprint = checkText(args, 'blueprint', SLUG);
  if (!blueprint) throw new ToolError('blueprint: required');
  const connectorsOf = checkText(args, 'connectorsOf');
  if ((args.between === undefined) === (connectorsOf === undefined)) {
    throw new ToolError('between or connectorsOf: exactly one is required');
  }
  const between = args.between;
  if (
    between !== undefined &&
    !(Array.isArray(between) && between.length === 2 && between.every((p) => typeof p === 'string' && p.trim()))
  ) {
    throw new ToolError('between: must be two part names');
  }
  const side = checkText(args, 'side');
  const connectorId = checkText(args, 'connector');
  if (side !== undefined && connectorsOf === undefined) throw new ToolError('side: only with connectorsOf');
  if (connectorId !== undefined && connectorsOf === undefined) throw new ToolError('connector: only with connectorsOf');
  if (side !== undefined && side !== 'front' && side !== 'back') throw new ToolError('side: must be "front" or "back"');

  const version = pickVersion(root, blueprint, checkText(args, 'version', VERSION_ID));
  const file = join(root, 'blueprints', blueprint, `v${version}`, 'wiring.json');
  if (!existsSync(file)) throw new ToolError(`${blueprint} ${version} has no wiring.json`);
  const wiring = readJson(file, parseWiring);
  const byRef = new Map(
    wiring.parts.flatMap((part) =>
      part.pads.map((pad): [string, { part: WiringPart; pad: WiringPad }] => [`${part.id}.${pad.id}`, { part, pad }]),
    ),
  );

  if (between) {
    const [a, b] = (between as string[]).map((name) => new Set(partsNamed(wiring.parts, name).map((p) => p.id)));
    const wires = wiring.wires.flatMap((wire) => {
      const ends = [byRef.get(wire.from)!, byRef.get(wire.to)!];
      // Each wire reads from the first part named to the second.
      const ordered = a!.has(ends[0]!.part.id) && b!.has(ends[1]!.part.id) ? ends : ends.slice().reverse();
      if (!(a!.has(ordered[0]!.part.id) && b!.has(ordered[1]!.part.id))) return [];
      return [{ from: padInfo(ordered[0]!.part, ordered[0]!.pad), to: padInfo(ordered[1]!.part, ordered[1]!.pad) }];
    });
    return { blueprint, version, parts: [...new Set([...a!, ...b!])], wires };
  }

  const parts = partsNamed(wiring.parts, connectorsOf!);
  const link = (part: WiringPart, pad: WiringPad): PadLink => {
    const ref = `${part.id}.${pad.id}`;
    const wiredTo = wiring.wires.flatMap((wire) =>
      wire.from === ref ? [wire.to] : wire.to === ref ? [wire.from] : [],
    );
    return { pad: pad.id, label: pad.label, wiredTo };
  };
  const connectors: ConnectorInfo[] = [];
  const withoutConnector: Unordered[] = [];
  for (const part of parts) {
    const all = part.connectors ?? [];
    if (connectorId !== undefined && !all.some((c) => c.id === connectorId)) {
      const choices = all.map((c) => `${c.id} (${c.side})`).join(', ') || 'none';
      throw new ToolError(`no connector "${connectorId}" on ${part.id}; connectors: ${choices}`);
    }
    const found = all.filter((c) => (!side || c.side === side) && (connectorId === undefined || c.id === connectorId));
    for (const c of found) {
      const pads = c.pads.map((id) => link(part, byRef.get(`${part.id}.${id}`)!.pad));
      connectors.push({ part: part.id, id: c.id, kind: c.kind, side: c.side, pads });
    }
    if (found.length === 0) {
      withoutConnector.push({
        part: part.id,
        ...(side ? { side } : {}),
        order: `unknown: no connector is recorded${side ? ` on the ${side} side` : ''}, so these pads are not in left-to-right order`,
        pads: part.pads.filter((pad) => !side || pad.side === side).map((pad) => link(part, pad)),
      });
    }
  }
  return {
    blueprint,
    version,
    parts: parts.map((p) => p.id),
    connectors,
    ...(withoutConnector.length > 0 ? { withoutConnector } : {}),
  };
}
