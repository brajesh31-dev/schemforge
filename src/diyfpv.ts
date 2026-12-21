// The DIYFPV import (F-005-T01): reads a DIYFPV builder page the owner saved (DIYFPV has no export,
// and its terms forbid reproducing its content, so the page and what it holds stay in the owner's
// private folder and brajesh31-dev/schemforge-data, never here). The page is client-rendered: the build
// sits in the Next.js data pushed by `self.__next_f.push([1, "<rows>"])` scripts, one row per line,
// `<hex id>:<JSON>`. The build is an object `{placements, wires}`; each placement points at a part
// definition `{id, name, category, pads: [{id, label, …}]}`; each wire joins
// `{placementId, padId}` to another. The diagram is kept (F-026-T01): each pad's side, position,
// wire colour and gauge, and each connector (a definition's `ribbons`) with its pads left to right.
import type { Layout, Wiring, WiringConnector, WiringPad, WiringPart } from './schemas.ts';

type Pad = { id: string; label: string; side?: unknown; x?: unknown; y?: unknown; wireColor?: unknown; awg?: unknown };
type Ribbon = { style?: unknown; side?: unknown; padIds?: unknown };
type PartDefinition = { id: string; name: string; category: string; pads: Pad[]; ribbons?: unknown };
type Placement = { id: string; partId: string };
type Build = { placements: unknown[]; wires: unknown[] };

export type DiyfpvImport = { wiring: Wiring; skipped: string[] };

const PUSH = /self\.__next_f\.push\((\[[\s\S]*?\])\)<\/script>/g;

// Every JSON value in the page's Next.js rows; rows that are not JSON (text, module refs) are left out.
// The pushes are one stream, so a row may start in one push and end in the next.
function rows(html: string): unknown[] {
  let stream = '';
  for (const match of html.matchAll(PUSH)) {
    const push: unknown = JSON.parse(match[1]!);
    if (Array.isArray(push) && push[0] === 1 && typeof push[1] === 'string') stream += push[1];
  }
  const values: unknown[] = [];
  for (const line of stream.split('\n')) {
    const colon = line.indexOf(':');
    if (colon < 0) continue;
    try {
      values.push(JSON.parse(line.slice(colon + 1)));
    } catch {
      // not a JSON row
    }
  }
  return values;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// Walks every value, depth first, and hands each object to `visit`.
function eachObject(value: unknown, visit: (object: Record<string, unknown>) => void): void {
  if (Array.isArray(value)) {
    for (const item of value) eachObject(item, visit);
  } else if (isObject(value)) {
    visit(value);
    for (const item of Object.values(value)) eachObject(item, visit);
  }
}

function slug(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'part'
  );
}

function isSide(value: unknown): value is 'front' | 'back' {
  return value === 'front' || value === 'back';
}

function hasPosition(pad: Pad): pad is Pad & { x: number; y: number } {
  return Number.isFinite(pad.x) && Number.isFinite(pad.y);
}

// A pad with the diagram fields the page gives in the form wiring.json takes.
function wiringPad(pad: Pad): WiringPad {
  const out: WiringPad = { id: pad.id, label: pad.label };
  if (isSide(pad.side)) out.side = pad.side;
  if (hasPosition(pad)) Object.assign(out, { x: pad.x, y: pad.y });
  if (typeof pad.wireColor === 'string' && pad.wireColor.trim() !== '') out.wireColor = pad.wireColor;
  if (Number.isInteger(pad.awg) && (pad.awg as number) > 0) out.awg = pad.awg as number;
  return out;
}

// A definition's ribbons as connectors, `connector-1` on, each with its pads sorted left to right. A pad
// without a position has no place in that order: it is left out of the connector and named in `skipped`.
function connectors(definition: PartDefinition, partId: string, skipped: string[]): WiringConnector[] {
  if (!Array.isArray(definition.ribbons)) return [];
  const byId = new Map(definition.pads.map((pad) => [pad.id, pad]));
  return definition.ribbons.flatMap((ribbon: Ribbon, i: number) => {
    if (!isObject(ribbon) || !isSide(ribbon.side) || !Array.isArray(ribbon.padIds)) return [];
    const id = `connector-${i + 1}`;
    const placed: { pad: string; x: number }[] = [];
    for (const padId of ribbon.padIds) {
      const pad = typeof padId === 'string' ? byId.get(padId) : undefined;
      if (pad && hasPosition(pad)) placed.push({ pad: pad.id, x: pad.x });
      else if (pad) skipped.push(`${partId} ${id}: pad ${pad.id} has no position, left out`);
    }
    placed.sort((a, b) => a.x - b.x);
    const kind = typeof ribbon.style === 'string' && ribbon.style !== '' ? ribbon.style : 'connector';
    return placed.length > 0 ? [{ id, kind, side: ribbon.side, pads: placed.map((p) => p.pad) }] : [];
  });
}

// A wire end as `<part id>.<pad id>`, or why it cannot be one.
function wireEnd(end: unknown, partIds: Map<string, string>): { ref: string } | { problem: string } {
  if (!isObject(end) || typeof end.placementId !== 'string' || typeof end.padId !== 'string') {
    return { problem: 'an end without placementId and padId' };
  }
  const part = partIds.get(end.placementId);
  return part ? { ref: `${part}.${end.padId}` } : { problem: `unknown placement ${end.placementId}` };
}

export function importDiyfpv(html: string): DiyfpvImport {
  let build: Build | undefined;
  const definitions = new Map<string, PartDefinition>();
  for (const row of rows(html)) {
    eachObject(row, (object) => {
      if (Array.isArray(object.placements) && Array.isArray(object.wires)) build ??= object as Build;
      if (typeof object.id === 'string' && typeof object.name === 'string' && Array.isArray(object.pads)) {
        if (!definitions.has(object.id)) definitions.set(object.id, object as PartDefinition);
      }
    });
  }
  if (!build) throw new Error('no DIYFPV build in the page (no object with placements and wires)');

  // A wiring part per placement, named by its category: `fc`, or `motor-1` to `motor-4` when repeated.
  const counts = new Map<string, number>();
  const placed: { placement: Placement; definition: PartDefinition }[] = [];
  build.placements.forEach((placement, i) => {
    if (!isObject(placement) || typeof placement.id !== 'string' || typeof placement.partId !== 'string') {
      throw new Error(`placement ${i + 1}: not an object with id and partId`);
    }
    const definition = definitions.get(placement.partId);
    if (!definition) throw new Error(`placement ${placement.id}: no part definition ${placement.partId} in the page`);
    placed.push({ placement: placement as Placement, definition });
    const category = slug(definition.category);
    counts.set(category, (counts.get(category) ?? 0) + 1);
  });
  const skipped: string[] = [];
  const seen = new Map<string, number>();
  const partIds = new Map<string, string>();
  const parts: WiringPart[] = placed.map(({ placement, definition }) => {
    const category = slug(definition.category);
    const n = (seen.get(category) ?? 0) + 1;
    seen.set(category, n);
    const id = counts.get(category)! > 1 ? `${category}-${n}` : category;
    partIds.set(placement.id, id);
    const part: WiringPart = { id, name: definition.name, pads: definition.pads.map(wiringPad) };
    const found = connectors(definition, id, skipped);
    if (found.length > 0) part.connectors = found;
    return part;
  });

  const pads = new Set(parts.flatMap((part) => part.pads.map((pad) => `${part.id}.${pad.id}`)));
  const wires: Wiring['wires'] = [];
  build.wires.forEach((wire, i) => {
    const ends = [isObject(wire) ? wire.from : undefined, isObject(wire) ? wire.to : undefined].map((end) =>
      wireEnd(end, partIds),
    );
    const problems = ends.flatMap((end) =>
      'problem' in end ? [end.problem] : pads.has(end.ref) ? [] : [`unknown pad ${end.ref}`],
    );
    if (problems.length > 0) skipped.push(`wire ${i + 1}: ${problems.join(', ')}`);
    else wires.push({ from: (ends[0] as { ref: string }).ref, to: (ends[1] as { ref: string }).ref });
  });
  return { wiring: { schema: 1, parts, wires }, skipped };
}

// The page holds no frame, so the top view comes from the frame's motor offsets: each motor `x`
// millimetres forward or back and `y` right or left of the frame centre (aircraft convention).
// The page's wiring canvas is a diagram, not the frame, and it names no stack.
export function motorLayout(x: number, y: number): Layout {
  return {
    schema: 1,
    positions: [
      { id: 'm1', x: -x, y },
      { id: 'm2', x, y },
      { id: 'm3', x: -x, y: -y },
      { id: 'm4', x, y: -y },
    ],
    stacks: [],
  };
}
