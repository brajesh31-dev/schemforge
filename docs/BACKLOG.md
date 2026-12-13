# <a id="top"></a>🏗️ Blueprints backlog

Current work ledger, reviewed 10 December 2026 against main `5628aac`. First ledger: harness v12.9.2 applied on `chore/harness-and-plan` with an empty Node 24 TypeScript scaffold (F-001-T02), and the plan of the F-027-T05 evaluation recorded as F-001 to F-005 (owner 2026-12-10: "blueprints all yes"); F-001-T01 closed (both repositories created), the rest planned.
Generated from [record sources](work/records) and [steps](work/tasks) by `npm run work:build`: edit those, not this file. [Rules](BACKLOG-RULES.md) · [Archive](archive/README.md) · [Reconciliation log](archive/reconciliation-2026.md) · [Reading the records](#how-to-use-this-file).

<!-- totals:start -->
**Remaining effort:** 34.75 h agent + 2.75 h owner across 25 open steps of 8 features. Generated from the task files.
<!-- totals:end -->

## Work items

Bugs (B-) and features (F-) in one list, in work-queue order. Steps: `effort` = remaining agent time (🟢 up to 1 h · 🟡 4 h · 🔴 8 h · 🟣 more); `h` = agent hours, owner time apart; a step status is not the record's acceptance.

### <a id="f-001"></a>[✨ F-001](#top)

**Repository, data store and format: code and data repositories, harness, schemas and validator, AOS 5 v5.1 as the first blueprint**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 3.25 h agent + 1 h owner | — | [F-002-T01](#f-002-t01), [F-003-T01](#f-003-t01), [F-004-T01](#f-004-t01), [F-005-T01](#f-005-t01) | 🤖 | ⏳ 🧑‍🔧 | — |

💻 **→** Next: F-001-T02 — Harness, Node 24 TypeScript, CI, README with the icon 🏗️ (Implemented; verification pending).

| | |
|---|---|
| **Issue** | The F-027-T05 evaluation (coordinator `docs/ideas/blueprints.md`, 2026-12-10) recommends one public repository for the code and one private repository for the blueprint text, with big files outside Git in a folder on the Mac named by SHA-256. There is no folder format, schema or validator yet, and no blueprint. |
| **Reproduce** | Before this record: voidbrain/Blueprints and voidbrain/blueprints-data held only an initial commit; no format, schema, validator or blueprint exists. |
| **Check** | Both repositories exist (code public, data private); this repository has the harness, Node 24 TypeScript, CI and a README with 🏗️; schemas and a validator for blueprint, version, BOM, parts by revision and files by hash pass tests with invented data; AOS 5 v5.1 is the first blueprint in the private data repository and validates. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-001-t02"></a>F-001-T02 — Harness, Node 24 TypeScript, CI, README with the icon 🏗️ | 1.5 h | 0 h | 0.25 h | Implemented; verification pending | — | [F-001-T03](#f-001-t03) | maintenance | 🤖 | [PR #1](https://github.com/voidbrain/Blueprints/pull/1) Harness v12.9.2, Node 24 TypeScript scaffold and the plan |
| 🟡 Medium | <a id="f-001-t03"></a>F-001-T03 — Schemas and a validator for blueprint, version, BOM, parts by revision and files by hash; tests with invented data | 2 h | 0 h | 2 h | Planned | [F-001-T02](#f-001-t02) | [F-001-T05](#f-001-t05), [F-002-T01](#f-002-t01), [F-003-T01](#f-003-t01), [F-004-T01](#f-004-t01), [F-005-T01](#f-005-t01) | designs-and-mcp | ⏳ 🤖 | — |
| 🟢 Small | <a id="f-001-t05"></a>F-001-T05 — Owner: hand over AOS 5 v5.1's BOM and part files for the first blueprint | — | 0 h | 0 h agent + 1 h owner | Planned | [F-001-T03](#f-001-t03) | [F-001-T04](#f-001-t04) | designs-and-mcp | ⏳ 🧑‍🔧 | [PR #4](https://github.com/voidbrain/Blueprints/pull/4) split |
| 🟢 Small | <a id="f-001-t04"></a>F-001-T04 — AOS 5 v5.1 as the first blueprint: the owner gives the BOM and part files, the agent enters them | 1 h | 0 h | 1 h | Planned | [F-001-T05](#f-001-t05) | — | designs-and-mcp | ⏳ 🤖 | — |
| 🟡 Medium | **Total** | 4.5 h (4 of 5 steps) | 0 h (0 of 5 steps recorded) | 3.25 h agent + 1 h owner | 1 of 5 completed | | | | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-001-t01"></a>F-001-T01 — 🧑 Owner: create the public code repository and the private data repository, or let the agent create them | 0 h | 0 h | Completed | — |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-001.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-001-T02: [PR #1](https://github.com/voidbrain/Blueprints/pull/1) Harness v12.9.2, Node 24 TypeScript scaffold and the plan · F-001-T05: [PR #4](https://github.com/voidbrain/Blueprints/pull/4) split. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### <a id="f-002"></a>[✨ F-002](#top)

**Read tools over MCP: blueprint_lookup, part_file and bom_check**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 3.5 h | [F-001-T03](#f-001-t03) | [F-005-T02](#f-005-t02) | ⏳ | — | — |

💻 **→** Next: F-002-T01 — blueprint&#95;lookup and part&#95;file (part, side, position, count, material, profile name) (Planned).

| | |
|---|---|
| **Issue** | 𖣂 NERV prints a part by chat ("print Smoke's left bottom foot") and 🚁 FPVBuddy draws a drone from its blueprint, but nothing answers which file, count, side, material and profile belong to a part, or what a BOM still lacks. |
| **Reproduce** | No MCP server or read tool exists in this repository. |
| **Check** | An MCP server on the Mac, like FPVBuddy's, offers `blueprint_lookup` and `part_file` (part, side, position, count, material, profile name) with validated inputs and outputs, and `bom_check` against 🚁 FPVBuddy's `list_spares`, sending one inbox item with what is missing; tests across tool and store with invented data and a fake FPVBuddy server. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas |
|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-002-t01"></a>F-002-T01 — blueprint&#95;lookup and part&#95;file (part, side, position, count, material, profile name) | 2 h | 0 h | 2 h | Planned | [F-001-T03](#f-001-t03) | [F-002-T02](#f-002-t02), [F-005-T02](#f-005-t02) | designs-and-mcp |
| 🟡 Medium | <a id="f-002-t02"></a>F-002-T02 — bom&#95;check against 🚁 FPVBuddy's list&#95;spares; one inbox item with what is missing | 1.5 h | 0 h | 1.5 h | Planned | [F-002-T01](#f-002-t01) | — | designs-and-mcp |
| 🟡 Medium | **Total** | 3.5 h | 0 h (0 of 2 steps recorded) | 3.5 h | 0 of 2 completed | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-002.md)

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### <a id="f-003"></a>[✨ F-003](#top)

**The files folder: files by SHA-256, never overwritten, gated writes and a nightly checked copy**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 3.5 h agent + 0.5 h owner | [F-001-T03](#f-001-t03) | [F-004-T02](#f-004-t02), [F-004-T04](#f-004-t04) | ⏳ | ⏳ 🧑‍🔧 | — |

💻 **→** Next: F-003-T01 — Files by SHA-256, never overwritten; upload and unlink write tools gated by approval; purge only on an owner card (Planned).

| | |
|---|---|
| **Issue** | Part files (STL, 3MF, STEP, GLB, PDFs, photos) need a home outside Git that never loses or silently replaces a file, and a backup the owner can restore. |
| **Reproduce** | No files folder, write tool or backup exists. |
| **Check** | Files are stored as `<sha256>.<ext>` and never overwritten; upload and unlink write tools are gated by approval; a purge happens only on an owner card; a nightly copy goes to the off-host folder, checked by hash, and a restore drill passes. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟡 Medium | <a id="f-003-t01"></a>F-003-T01 — Files by SHA-256, never overwritten; upload and unlink write tools gated by approval; purge only on an owner card | 2 h | 0 h | 2 h | Planned | [F-001-T03](#f-001-t03) | [F-003-T02](#f-003-t02), [F-004-T02](#f-004-t02), [F-004-T04](#f-004-t04) | designs-and-mcp | ⏳ 🤖 | — |
| 🟡 Medium | <a id="f-003-t02"></a>F-003-T02 — Nightly copy to the off-host folders, checked by hash; restore drill | 1.5 h | 0 h | 1.5 h | Planned | [F-003-T01](#f-003-t01) | [F-003-T03](#f-003-t03) | designs-and-mcp | ⏳ 🤖 | — |
| 🟢 Small | <a id="f-003-t03"></a>F-003-T03 — Owner: run the restore drill from the off-host copy | — | 0 h | 0 h agent + 0.5 h owner | Planned | [F-003-T02](#f-003-t02) | — | designs-and-mcp | ⏳ 🧑‍🔧 | [PR #4](https://github.com/voidbrain/Blueprints/pull/4) split |
| 🟡 Medium | **Total** | 3.5 h (2 of 3 steps) | 0 h (0 of 3 steps recorded) | 3.5 h agent + 0.5 h owner | 0 of 3 completed | | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-003.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-003-T03: [PR #4](https://github.com/voidbrain/Blueprints/pull/4) split. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### <a id="f-004"></a>[✨ F-004](#top)

**The blueprint page: BOM editing, Markdown notes, drop zone and 3D preview from Bricks**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🔴 Large | 6 h agent + 0.25 h owner | [F-001-T03](#f-001-t03), [F-003-T01](#f-003-t01), `clay:F-002-T04`, `bricks:F-053-T02` | [F-005-T02](#f-005-t02) | ⏳ | ⏳ 🧑‍🔧 | — |

💻 **→** Next: F-004-T01 — BOM edited row by row or pasted from a spreadsheet; notes in Markdown (Planned).

| | |
|---|---|
| **Issue** | The owner edits a blueprint today only as files; there is no page to edit the BOM, write notes, drop files or preview a part. |
| **Reproduce** | No page exists in this repository. |
| **Check** | An Angular page on 🧱 Bricks edits the BOM row by row or from a pasted spreadsheet, writes notes in Markdown, takes files through a Bricks drop zone and previews STL, 3MF and GLB with the Bricks 3D viewer, showing old and new previews before a replace; axe clean. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟡 Medium | <a id="f-004-t01"></a>F-004-T01 — BOM edited row by row or pasted from a spreadsheet; notes in Markdown | 2 h | 0 h | 2 h | Planned | [F-001-T03](#f-001-t03) | [F-004-T02](#f-004-t02), [F-004-T04](#f-004-t04), [F-004-T05](#f-004-t05), [F-005-T02](#f-005-t02) | app | ⏳ 🤖 | — |
| 🟡 Medium | <a id="f-004-t02"></a>F-004-T02 — Drop zone and 3D preview from 🧱 Bricks; old and new preview before a replace | 1.5 h | 0 h | 1.5 h | Planned | [F-004-T01](#f-004-t01), [F-003-T01](#f-003-t01) | [F-004-T03](#f-004-t03) | app | ⏳ 🤖 | — |
| 🟢 Small | <a id="f-004-t03"></a>F-004-T03 — Owner: check the drop zone and the old and new preview before a replace | — | 0 h | 0 h agent + 0.25 h owner | Planned | [F-004-T02](#f-004-t02) | — | app | ⏳ 🧑‍🔧 | [PR #4](https://github.com/voidbrain/Blueprints/pull/4) split |
| 🟡 Medium | <a id="f-004-t04"></a>F-004-T04 — The blueprint's 🗿 Clay board on the page, saved in the blueprint's private folder | — | 0 h | 1.5 h | Planned | [F-004-T01](#f-004-t01), `clay:F-002-T04`, [F-003-T01](#f-003-t01) | — | — | ⏳ 🤖 | [PR #6](https://github.com/voidbrain/Blueprints/pull/6) recorded |
| 🟢 Small | <a id="f-004-t05"></a>F-004-T05 — The blueprint page in 🧱 Bricks' Blueprint theme, light and dark, compared with its 🗿 Clay mock | — | 0 h | 1 h | Planned | [F-004-T01](#f-004-t01), `bricks:F-053-T02` | — | — | ⏳ 🤖 | [PR #6](https://github.com/voidbrain/Blueprints/pull/6) recorded |
| 🔴 Large | **Total** | 3.5 h (2 of 5 steps) | 0 h (0 of 5 steps recorded) | 6 h agent + 0.25 h owner | 0 of 5 completed | | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-004.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-004-T03: [PR #4](https://github.com/voidbrain/Blueprints/pull/4) split · F-004-T04: [PR #6](https://github.com/voidbrain/Blueprints/pull/6) recorded · F-004-T05: [PR #6](https://github.com/voidbrain/Blueprints/pull/6) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### <a id="f-006"></a>[✨ F-006](#top)

**Code CAD: parametric part models written as code, exported for printing**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🔴 Large | 5 h | — | [F-008-T03](#f-008-t03) | 🤖 | — | — |

💻 **→** Next: F-006-T01 — A parametric part as code: build123d model, named parameters, STL, 3MF and STEP exported by hash (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-10 in chat: "i'd approve 3D models: code CAD and Aerodynamics of the flying wing, just save Full airflow simulation". A blueprint's printed parts are drawn by hand in a CAD program today; a change (an arm 5 mm longer) means redrawing and re-exporting by hand, with no history of why. |
| **Reproduce** | Change one dimension of a printed part of AOS 5 v5.1: no model in the blueprint can be changed by a parameter, and the STL has no source. |
| **Check** | F-006-T01 a part written as a parametric build123d model in the blueprint, its parameters named, exporting STL, 3MF and STEP by hash into the files folder (F-003); T02 the agent changes a parameter on request and the new revision is a new part revision (part@rev), previewed beside the old one |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-006-t01"></a>F-006-T01 — A parametric part as code: build123d model, named parameters, STL, 3MF and STEP exported by hash | — | 0 h | 3 h | Planned | — | [F-006-T02](#f-006-t02), [F-008-T03](#f-008-t03) | cad-and-analysis | [PR #3](https://github.com/voidbrain/Blueprints/pull/3) recorded |
| 🟡 Medium | <a id="f-006-t02"></a>F-006-T02 — Change a part by its parameters: a new part revision, previewed beside the old one | — | 0 h | 2 h | Planned | [F-006-T01](#f-006-t01) | — | cad-and-analysis | [PR #3](https://github.com/voidbrain/Blueprints/pull/3) recorded |
| 🔴 Large | **Total** | — | 0 h (0 of 2 steps recorded) | 5 h | 0 of 2 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-006.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-006-T01: [PR #3](https://github.com/voidbrain/Blueprints/pull/3) recorded · F-006-T02: [PR #3](https://github.com/voidbrain/Blueprints/pull/3) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### <a id="f-008"></a>[✨ F-008](#top)

**Milled parts: carbon plates cut on the Cubiko CNC**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 4 h agent + 0.5 h owner | [F-006-T01](#f-006-t01) | — | 🤖 | — | ⏳ 🤔 |

💻 **→** Next: F-008-T01 — A part's process (printed or milled): a milled revision names its cut file by hash; machine, tool and milling profiles as blueprints-data's data (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-10 in chat: "do you see cubiko cnc in backlog?", then "yes" to a Blueprints record. Carbon plates are milled on a Genmitsu Cubiko; the machine file, the tool library and five versions of the owner's carbon milling workflow live in a loose folder on the Mac (~/Projects/cnc), outside any blueprint; a part cannot say it is milled, and its cut file has no place. |
| **Reproduce** | Look for the AOS 5 camera plate's cut file, the Cubiko's settings or the 2 mm carbon milling steps in a blueprint: none is there. |
| **Check** | F-008-T01 a part says how it is made (printed or milled); a milled part's revision names its cut file (DXF or SVG) by hash; the machine and tool profiles and the milling workflow are data in blueprints-data; T02 the owner OKs each file moved from ~/Projects/cnc; T03 a code-CAD plate (F-006) exports its DXF with the drill and cut steps named from the workflow |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟡 Medium | <a id="f-008-t01"></a>F-008-T01 — A part's process (printed or milled): a milled revision names its cut file by hash; machine, tool and milling profiles as blueprints-data's data | — | 0 h | 2 h | Planned | — | [F-008-T02](#f-008-t02), [F-008-T03](#f-008-t03) | designs-and-mcp | 🤖 | [PR #5](https://github.com/voidbrain/Blueprints/pull/5) recorded |
| 🟢 Small | <a id="f-008-t02"></a>F-008-T02 — Owner: OK each file from ~/Projects/cnc moved into blueprints-data | — | 0 h | 0 h agent + 0.5 h owner | Planned | [F-008-T01](#f-008-t01) | — | designs-and-mcp | ⏳ 🤔 | [PR #5](https://github.com/voidbrain/Blueprints/pull/5) recorded |
| 🟡 Medium | <a id="f-008-t03"></a>F-008-T03 — A code-CAD carbon plate exports its DXF for the Cubiko, the drill and cut steps from the workflow | — | 0 h | 2 h | Planned | [F-006-T01](#f-006-t01), [F-008-T01](#f-008-t01) | — | cad-and-analysis | ⏳ 🤖 | [PR #5](https://github.com/voidbrain/Blueprints/pull/5) recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 3 steps recorded) | 4 h agent + 0.5 h owner | 0 of 3 completed | | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-008.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-008-T01: [PR #5](https://github.com/voidbrain/Blueprints/pull/5) recorded · F-008-T02: [PR #5](https://github.com/voidbrain/Blueprints/pull/5) recorded · F-008-T03: [PR #5](https://github.com/voidbrain/Blueprints/pull/5) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### <a id="f-005"></a>[✨ F-005](#top)

**Wiring and top view: wiring.json, layout.json, the DIYFPV import and the blueprint_drawing tool**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🔴 Large | 4.5 h agent + 0.5 h owner | [F-001-T03](#f-001-t03), [F-002-T01](#f-002-t01), [F-004-T01](#f-004-t01) | — | ⏳ | ⏳ 🧑‍🔧 | — |

💻 **→** Next: F-005-T01 — wiring.json and layout.json (stacks, positions m1 to m4); DIYFPV import of the AOS 5 v5.1 build (Planned).

| | |
|---|---|
| **Issue** | The blueprint supplies the drawing for a build's view (owner 2026-12-03): parts, pads, wires and positions. None of it is stored yet, and the AOS 5 v5.1 wiring exists only on the owner's DIYFPV build page. |
| **Reproduce** | No `wiring.json`, `layout.json`, import or `blueprint_drawing` tool exists. |
| **Check** | `wiring.json` (parts, pads with labels, wires pad to pad) and `layout.json` (positions, stacks, motors m1 to m4 in Betaflight order) validate; the AOS 5 v5.1 build is imported from DIYFPV into the private data repository; `blueprint_drawing` returns both; the page shows the wiring and top views. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟡 Medium | <a id="f-005-t01"></a>F-005-T01 — wiring.json and layout.json (stacks, positions m1 to m4); DIYFPV import of the AOS 5 v5.1 build | 2.5 h | 0 h | 2.5 h | Planned | [F-001-T03](#f-001-t03) | [F-005-T02](#f-005-t02), [F-005-T03](#f-005-t03) | app | ⏳ 🤖 | — |
| 🟡 Medium | <a id="f-005-t02"></a>F-005-T02 — blueprint&#95;drawing read tool and the wiring and top views on the page | 2 h | 0 h | 2 h | Planned | [F-005-T01](#f-005-t01), [F-002-T01](#f-002-t01), [F-004-T01](#f-004-t01) | [F-005-T04](#f-005-t04) | app | ⏳ 🤖 | — |
| 🟢 Small | <a id="f-005-t03"></a>F-005-T03 — Owner: check the DIYFPV import of the AOS 5 v5.1 build (stacks, positions m1 to m4) | — | 0 h | 0 h agent + 0.25 h owner | Planned | [F-005-T01](#f-005-t01) | — | app | ⏳ 🧑‍🔧 | [PR #4](https://github.com/voidbrain/Blueprints/pull/4) split |
| 🟢 Small | <a id="f-005-t04"></a>F-005-T04 — Owner: check the wiring and top views on the page | — | 0 h | 0 h agent + 0.25 h owner | Planned | [F-005-T02](#f-005-t02) | — | app | ⏳ 🧑‍🔧 | [PR #4](https://github.com/voidbrain/Blueprints/pull/4) split |
| 🔴 Large | **Total** | 4.5 h (2 of 4 steps) | 0 h (0 of 4 steps recorded) | 4.5 h agent + 0.5 h owner | 0 of 4 completed | | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-005.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-005-T03: [PR #4](https://github.com/voidbrain/Blueprints/pull/4) split · F-005-T04: [PR #4](https://github.com/voidbrain/Blueprints/pull/4) split. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### <a id="f-007"></a>[✨ F-007](#top)

**Flying wing aerodynamics: polars, coefficients and stability from a vortex-lattice model**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🔴 Large | 5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-007-T01 — The flying wing as a vortex-lattice model (AVL or XFLR5), planform and airfoils from the blueprint (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-10 in chat: "i'd approve 3D models: code CAD and Aerodynamics of the flying wing, just save Full airflow simulation". The flying wing idea (coordinator docs/ideas/solar-patrol-wing.md) has numbers from estimates only: no lift and drag polars, no stability margin, no coefficient a design change can be checked against. |
| **Reproduce** | Ask for the flying wing's CL, CD, CM and static margin at cruise: no model or tool in the solution answers. |
| **Check** | F-007-T01 the flying wing's planform and airfoils as an AVL or XFLR5 model in the blueprint (open tools, run on the Mac); T02 polars, coefficients, neutral point and static margin saved as the blueprint's notes, rerun on each version; full airflow simulation (CFD) is not here: saved as an idea |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-007-t01"></a>F-007-T01 — The flying wing as a vortex-lattice model (AVL or XFLR5), planform and airfoils from the blueprint | — | 0 h | 3 h | Planned | — | [F-007-T02](#f-007-t02) | cad-and-analysis | [PR #3](https://github.com/voidbrain/Blueprints/pull/3) recorded |
| 🟡 Medium | <a id="f-007-t02"></a>F-007-T02 — Flying wing results: polars, coefficients, neutral point and static margin in the blueprint's notes, rerun per version | — | 0 h | 2 h | Planned | [F-007-T01](#f-007-t01) | — | cad-and-analysis | [PR #3](https://github.com/voidbrain/Blueprints/pull/3) recorded |
| 🔴 Large | **Total** | — | 0 h (0 of 2 steps recorded) | 5 h | 0 of 2 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-007.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-007-T01: [PR #3](https://github.com/voidbrain/Blueprints/pull/3) recorded · F-007-T02: [PR #3](https://github.com/voidbrain/Blueprints/pull/3) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

## Other changes

None yet.

## How to use this file

| Status | Requirements | Next statuses and conditions | Priority cue |
|---|---|---|---|
| **🔴 Open** | Reproducible bug or agreed capability; scope and next action recorded. | - **Investigate** if cause/scope is uncertain<br>- **Implemented** when code is complete<br>- **Blocked** if a named dependency prevents progress<br>- **Closed** if cancelled/superseded, with reason. | Coloured |
| **🟠 Investigate** | Report and unanswered question recorded; next diagnostic identified. | - **Open** when scope/cause is established<br>- **Implemented** when fixed<br>- **Blocked** if evidence/dependency is unavailable<br>- **Closed** if duplicate/not reproducible after documented investigation, with reason. | Coloured |
| **🟡 Implemented** | Code exists; required verification remains pending. | - **Verified** when all acceptance checks pass (automated ones: the merged PR's green CI run)<br>- Open or Investigate if a check fails<br>- **Blocked** if a required check cannot proceed. | Coloured |
| **🟢 Verified** | All acceptance checks passed; date, method and evidence recorded, including human/device checks when required. | - **Closed** when no action remains and resolution is recorded<br>- **Open** or **Investigate** if new evidence invalidates verification. Do not leave completed items here indefinitely. | Coloured |
| **🟣 Blocked** | Specific blocker, affected work/check and resume condition recorded. | - Return to **Open**, **Investigate** or **Implemented** when unblocked<br>- **Verified** only after all checks pass<br>- **Closed** if cancelled/superseded, with reason. | Grey ◻️ |
| **🔵 Closed** | Resolution recorded and item archived. | - **Open** or **Investigate** if reopened by new evidence<br>Retain ID, original Opened date and historical closure record. | Grey ◻️ |

Follow [Backlog rules](BACKLOG-RULES.md) for updating records, reconciling PR/CI evidence, stale-state review, closure/archiving, human dependencies and table validation. Preserve stable IDs and existing user edits.

Each item shows its ID and title, a summary table (status with its colour, priority, effort size; with source-owned records also remaining time, Depends on, Unlocks and Procedures and Decisions, 🧑 where the record or one of its ready steps waits on that kind of human action, ⏳ before the face while that owner step still waits on earlier steps (B-156); an answered decision that outlives its record gets a page in [docs/decisions/](decisions/README.md)), the human or next action, and Issue / Reproduce / Check. Expand the closed details for next actions, estimate rationale, PR history, dates and verification. Effort, from the remaining agent hours (owner time apart): 🟢 Small ≤1 h · 🟡 Medium ≤4 h · 🔴 Large ≤8 h · 🟣 Very large more; work still estimated in days: 🟢 Small ≤1 day · 🟡 Medium 2–3 days · 🔴 Large ≥4 days. Status and verification evidence describe progress; effort is an estimate of work still required. A `---` line ends every item.
