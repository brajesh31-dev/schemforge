// The DIYFPV import (F-005-T01): reads a DIYFPV builder page the owner saved (DIYFPV has no export,
// and its terms forbid reproducing its content, so the page and what it holds stay in the owner's
// private folder and voidbrain/blueprints-data, never here). The page is client-rendered: the build
// sits in the Next.js data pushed by `self.__next_f.push([1, "<rows>"])` scripts, one row per line,
// `<hex id>:<JSON>`. The build is an object `{placements, wires}`; each placement points at a part
// definition `{id, name, category, pads: [{id, label, …}]}`; each wire joins
// `{placementId, padId}` to another.
import type { Layout, Wiring, WiringPart } from './schemas.ts';

type Pad = { id: string; label: string };
type PartDefinition = { id: string; name: string; category: string; pads: Pad[] };
type Placement = { id: string; partId: string };
type WireEnd = { placementId: string; padId: string };
type Build = { placements: Placement[]; wires: { from: WireEnd; to: WireEnd }[] };

export type DiyfpvImport = { wiring: Wiring; skipped: string[] };

const PUSH = /self\.__next_f\.push\((\[[\s\S]*?\])\)<\/script>/g;

// Every JSON value in the page's Next.js rows; rows that are not JSON (text, module refs) are left out.
function rows(html: string): unknown[] {
  const values: unknown[] = [];
  for (const match of html.matchAll(PUSH)) {
    const push: unknown = JSON.parse(match[1]!);
    if (!Array.isArray(push) || push[0] !== 1 || typeof push[1] !== 'string') continue;
    for (const line of push[1].split('\n')) {
      const colon = line.indexOf(':');
      if (colon < 0) continue;
      try {
        values.push(JSON.parse(line.slice(colon + 1)));
      } catch {
        // not a JSON row
      }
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
  for (const placement of build.placements) {
    const definition = definitions.get(placement.partId);
    if (!definition) throw new Error(`placement ${placement.id}: no part definition ${placement.partId} in the page`);
    placed.push({ placement, definition });
    const category = slug(definition.category);
    counts.set(category, (counts.get(category) ?? 0) + 1);
  }
  const seen = new Map<string, number>();
  const partIds = new Map<string, string>();
  const parts: WiringPart[] = placed.map(({ placement, definition }) => {
    const category = slug(definition.category);
    const n = (seen.get(category) ?? 0) + 1;
    seen.set(category, n);
    const id = counts.get(category)! > 1 ? `${category}-${n}` : category;
    partIds.set(placement.id, id);
    return { id, name: definition.name, pads: definition.pads.map((pad) => ({ id: pad.id, label: pad.label })) };
  });

  const pads = new Set(parts.flatMap((part) => part.pads.map((pad) => `${part.id}.${pad.id}`)));
  const skipped: string[] = [];
  const wires: Wiring['wires'] = [];
  build.wires.forEach((wire, i) => {
    const [from, to] = [wire.from, wire.to].map((end) => `${partIds.get(end.placementId)}.${end.padId}`) as [
      string,
      string,
    ];
    const unknown = [from, to].filter((end) => !pads.has(end));
    if (unknown.length > 0) skipped.push(`wire ${i + 1}: unknown pad ${unknown.join(', ')}`);
    else wires.push({ from, to });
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
