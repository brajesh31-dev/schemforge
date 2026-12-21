<!-- Written by tools/impact-map.mjs from the "impact" rows of .harness.json: change the rows, then run it. -->

# Impact map

What must follow a change, and what must run again after it (docs/agents/change-impact.md). `npm run check:freshness` lists, on every PR, the rows a branch sets off and the order to run them.

**More detail:** [Code coverage](coverage.md) (Unit coverage of src/ per folder, from npm run coverage)

| Id | When these change | Made of (content) | This must follow | Command | Runs again after | Checked by |
|---|---|---|---|---|---|---|
| work-items | `docs/work/**`, `docs/agents/model-profiles.json` |  | Regenerate the source-owned ledger (npm run work:build), then check the queue. | `npm run work:build && npm run check:work && npm run check:queue` |  | check:work, check:backlog and check:queue in CI |

## Content dependencies

What each output is made of, besides code: change one of these and the output is out of date.

| Output | Made of | Redo with |
|---|---|---|
| (none listed) | | |

## Value couplings

A value that lives in more than one place: change it in one, change it in all. Best kept by one shared source, else by a test.

| Value | Where | Kept equal by |
|---|---|---|
| (none listed) | | |

## Outside the repository

What can change an output with no commit here, and how we would notice.

| What | Affects | Noticed by |
|---|---|---|
| brajesh31-dev/schemforge-data (private): the owner's blueprint text in the format this repository defines | The validator and every read tool (F-001-T03, F-002) | A format change names the data repository's migration in its step; the data repository's CI runs the validator from here (F-001-T03) |
| 🚁 FPVBuddy's list_spares and build records (blueprint: { id, version }) | bom_check (F-002-T02) and the frozen-version rule (Q2) | A change in FPVBuddy's MCP tools is an FPVBuddy record; the cross-repository test of F-002-T02 runs against a fake server |
| 🧱 Bricks parts (bx-file-drop, bx-model-viewer, the board surface with pads and wires) | The page (F-004) and the wiring and top views (F-005-T02) | Each step that adopts a Bricks release names the version in its record; a missing part is a Bricks record first (Bricks first) |
