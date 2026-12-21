# Closed backlog — 2026

Closed records, moved from the [active backlog](../BACKLOG.md) with their full history. Dated evidence, not current status.

<!-- archive-recap:start -->
## Weekly closure recaps

Closed records in this archive, grouped by closing date (Monday–Sunday). Links open the first section for that week; current status stays in the active backlog.

| Closing week | Features closed | Bugs closed |
|---|---:|---:|
| [2026-12-21 – 2026-12-27](#archive-week-2026-12-21) | 0 | 1 |
| [2026-12-14 – 2026-12-20](#archive-week-2026-12-14) | 16 | 2 |
<!-- archive-recap:end -->

<a id="archive-week-2026-12-14"></a>
## Closed 2026-12-14

### F-010

**Reconcile to 🦺 Harness 13.2.0**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: Merged in #12 on green CI; check-harness matched v13.2.0. Closed 2026-12-14 by the reconciliation sweep.

| | |
|---|---|
| **Issue** | Harness v13.2.0 (2026-12-14) changes copied tools (backlog-index tar from a file, merged-worktree warning, record-number clashes, work-items refusals) and three adapted backlog pages; this repository is on 13.1.1 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update and the adapted pages to reconcile |
| **Check** | check-harness matches v13.2.0; CI's work-items check step has GH_TOKEN; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: Merged in #12 on green CI; check-harness matched v13.2.0. Closed 2026-12-14 by the reconciliation sweep. 2026-12-13: opened; first step F-010-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### F-011

**Reconcile Harness v14.0.0 (archive check in CI)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: Merged in #13 on green CI; check-harness matches v14.0.0. Closed 2026-12-14 by the reconciliation sweep.

| | |
|---|---|
| **Issue** | Harness v14.0.0 (2026-12-14, with 13.2.1) is a major: check:tooling fails while a project carrying tools/archive-recap.mjs has no check:archive-recap CI step; the archive check refuses interleaved record blocks; copied tools changed and adapted pages gain the UI-library bullet and UI families. This repository is on 13.2.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update and the adapted pages to reconcile |
| **Check** | check-harness matches v14.0.0; CI runs check:archive-recap; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: Merged in #13 on green CI; check-harness matches v14.0.0. Closed 2026-12-14 by the reconciliation sweep. 2026-12-14: opened; first step F-011-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### F-012

**First periodic reviews: token, architecture and skills**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: Merged in #14 on green CI; token, architecture and skills reports of 2026-12-14 in docs/reviews/. Closed 2026-12-14 by the reconciliation sweep.

| | |
|---|---|
| **Issue** | reviews.token, reviews.architecture and reviews.skills are set to 30 days in .harness.json (F-002-T03, #9) and none has run: check:freshness reports all three missing |
| **Reproduce** | npm run check:freshness lists Review token, architecture and skills as missing |
| **Check** | docs/reviews/token, docs/reviews/architecture and docs/reviews/skills each hold a dated report; check:freshness no longer lists them |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: Merged in #14 on green CI; token, architecture and skills reports of 2026-12-14 in docs/reviews/. Closed 2026-12-14 by the reconciliation sweep. 2026-12-14: opened; first step F-012-T01, PR #14.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

## Closed 2026-12-15

### F-016

**Reconcile Harness 14.2.1 -> 14.2.2**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-15: Closed 2026-12-15: #41 merged 2026-12-14 (d84560c) on green CI; main's .harness.json is on 14.2.2 and check-harness matched it until the 14.4.0 reconcile. Superseded by the next reconcile, which check:overlap flagged as alike.

| | |
|---|---|
| **Issue** | Harness v14.2.2 (2026-12-14) is a patch, released at agent speed: the copied tools/merge-when-green.mjs regenerates the archive recap in a merge train (B-177, which broke Bricks train #384) and, in an Angular project, tools/check-conventions.mjs skips files git ignores (B-176). This repository is on 14.2.1 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.2.2; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-15: Closed 2026-12-15: #41 merged 2026-12-14 (d84560c) on green CI; main's .harness.json is on 14.2.2 and check-harness matched it until the 14.4.0 reconcile. Superseded by the next reconcile, which check:overlap flagged as alike. 2026-12-14: opened; first step F-016-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### F-017

**Reconcile Harness 14.2.2 -> 14.4.0**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-15: #53 merged 2026-12-15 with every PR check green (2/2); main's .harness.json is at 14.4.0; main CI green on the merge commit 2d80281b.

| | |
|---|---|
| **Issue** | Harness v14.3.0 and v14.4.0 (2026-12-15) are agent-speed releases: the Claude Code guard refuses an unbriefed agent, a PR update and a manual merge (B-178, B-179); ci-status and check-freshness read optional mainWorkflows (F-146); merge-when-green reads a conflict again before the PR goes back (B-180); new.mjs skips IDs on unmerged pushed branches, about 5x faster (B-181); check-conventions treats a declared public API as used (B-182). This repository is on 14.2.2 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.4.0; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-15: #53 merged 2026-12-15 with every PR check green (2/2); main's .harness.json is at 14.4.0; main CI green on the merge commit 2d80281b. 2026-12-15: opened; first step F-017-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### F-018

**Reconcile Harness 14.4.0 -> 14.5.0**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-15: Closed 2026-12-15: #54 merged 2026-12-15; main's .harness.json is at 14.5.0 on the merge commit 9807962d.

| | |
|---|---|
| **Issue** | Harness v14.5.0 (2026-12-15) is a minor released at agent speed: agent lanes free their installs (parallel-work.md "Free the lane's disk", the brief rule in tools/new.mjs), a new tools/worktree-sweep.mjs (npm run worktree:sweep; --check-disk is the free-disk guard), tools/install-deps.mjs refuses below disk.minFreeGB of free disk, and tools/check-freshness.mjs lists other worktrees holding installs (F-147). This repository is on 14.4.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.5.0; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-15: Closed 2026-12-15: #54 merged 2026-12-15; main's .harness.json is at 14.5.0 on the merge commit 9807962d. 2026-12-15: opened; first step F-018-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### F-019

**Reconcile Harness 14.5.0 -> 14.5.1**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-15: Closed 2026-12-15: #55 merged 2026-12-15; main's .harness.json is at 14.5.1 on the merge commit ba4ccf75.

| | |
|---|---|
| **Issue** | Harness v14.5.1 (2026-12-15) is a patch released at agent speed: the lander (tools/merge-when-green.mjs) lands ready PRs within ten rounds even while other listed PRs keep getting new heads, and docs/agents/parallel-work-landing.md says so (B-184). This repository is on 14.5.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.5.1; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-15: Closed 2026-12-15: #55 merged 2026-12-15; main's .harness.json is at 14.5.1 on the merge commit ba4ccf75. 2026-12-15: opened; first step F-019-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### F-021

**Reconcile Harness 14.5.1 -> 14.5.2**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-15: merged in PR #57 (e444fbe), CI green on that main commit: the 14.5.2 reconcile is on main.

| | |
|---|---|
| **Issue** | Harness v14.5.2 (2026-12-15) is a patch released at agent speed: 15 copied tools (archive-recap, backlog-dependencies, backlog-queue, check-audits, code-map, friction, maintenance, new, overlap, reconcile-preview, task-claims, usage-launch, verification, work-items, work-usage) compared import.meta.url with argv[1] without realpath, so started through a symlinked path they printed nothing and exited 0; they now compare real paths (B-186). This repository is on 14.5.1 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.5.2; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-15: merged in PR #57 (e444fbe), CI green on that main commit: the 14.5.2 reconcile is on main. 2026-12-15: opened; first step F-021-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

## Closed 2026-12-16

### F-022

**Reconcile Harness 14.5.2 -> 14.6.1**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: merged in PR #62 (264abf7), CI green on that main commit: the 14.6.1 reconcile is on main.

| | |
|---|---|
| **Issue** | Harness v14.5.3, v14.5.4, v14.6.0 and v14.6.1 (2026-12-15): copied tools read git and gh output over 1 MiB (B-188), record notes and style guide entries are one file each (B-189), parallel-work splits out parallel-work-tasks.md (F-148), and merge-when-green reruns a gate that failed on an unstarted job (B-191). This repository is on 14.5.2, and B-002-T01 needs the check-conventions fix these releases carry. |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update and the adapted files to reconcile by hand |
| **Check** | check-harness --strict matches v14.6.1; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: merged in PR #62 (264abf7), CI green on that main commit: the 14.6.1 reconcile is on main. 2026-12-15: opened; first step F-022-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### B-001

**part_file names a path without the extension the files folder stores**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: B-001-T01 closed: #38 merged, test across uploadFile and part_file, README names the extension; main CI green.

| | |
|---|---|
| **Issue** | `part_file` (src/store.ts, `partFile`) returns each file's path as `<files-folder>/<sha256 hex>`, but F-003-T01's `src/files.ts` stores a file as `<sha256 hex>.<ext>`. A path from `part_file` names no file once files are uploaded through the store. |
| **Reproduce** | Upload a part file through `src/files.ts`, then call `part_file` for that part: the returned `path` lacks the `.<ext>` the files folder holds, so it does not exist. |
| **Check** | `part_file`'s path is the stored file's path, `<files-folder>/<sha256 hex>.<ext>`, with a test across `files.ts` and `part_file`; README's `part_file` line says so. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: B-001-T01 closed: #38 merged, test across uploadFile and part_file, README names the extension; main CI green. 2026-12-14: found while stewarding F-003-T02 (the backup copies `<hex>.<ext>` files); first step B-001-T01. 2026-12-14: B-001-T01 implemented in [#38](https://api.github.com/repositories/1491672653/pulls/38): `part_file` returns `<files-folder>/<sha256 hex>.<ext>`, a test across `uploadFile` and `part_file` checks the file exists. The older `part_file` test expected the extensionless path (the bug), changed deliberately.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### B-002

**check-conventions reports the public API re-exported by src/index.ts as unused**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: B-002-T01 closed: #62 merged, check:conventions in CI without continue-on-error; main CI green.

| | |
|---|---|
| **Issue** | Since F-004-T06 adopted the harness Angular stack, `node tools/check-conventions.mjs` reports four public functions of src/files.ts as exported but never used: uploadFile, uploadModel, unlinkFile and purgeFile. All four are public API: src/index.ts re-exports src/files.ts with `export *` and test/index.test.ts asserts them. The check counts a name's uses in the app folders only (tools/check-conventions.mjs:171-188), so library API that only tests call always looks unused: a defect of the harness tool, copied byte for byte, so it is fixed in the template first. Until then src/ is left out of `conventions.sourceDirs` and the CI step stays blocking for web/src. |
| **Reproduce** | With `"sourceDirs": ["web/src", "src"]` in .harness.json, `node tools/check-conventions.mjs` exits 1 and names uploadFile (src/files.ts:132), uploadModel (:192), unlinkFile (:240) and purgeFile (:272). |
| **Check** | With src back in conventions.sourceDirs, check-conventions passes on main with the star re-export unchanged. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: B-002-T01 closed: #62 merged, check:conventions in CI without continue-on-error; main CI green. 2026-12-15: opened in [#45](https://api.github.com/repositories/1491672653/pulls/45) (F-004-T06 adopted the Angular stack); first step B-002-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### F-002

**Read tools over MCP: blueprint_lookup, part_file and bom_check**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: F-002-T01..T04 closed: #21, #35, #43, #52 merged; test/bom.test.ts, test/mcp.test.ts, gauntlet pack in CI; main CI green.

| | |
|---|---|
| **Issue** | 𖣂 NERV prints a part by chat ("print Smoke's left bottom foot") and 🚁 FPVBuddy draws a drone from its blueprint, but nothing answers which file, count, side, material and profile belong to a part, or what a BOM still lacks. |
| **Reproduce** | No MCP server or read tool exists in this repository. |
| **Check** | An MCP server on the Mac, like FPVBuddy's, offers `blueprint_lookup` and `part_file` (part, side, position, count, material, profile name) with validated inputs and outputs, and a read-only `bom_check` against 🚁 FPVBuddy's `list_spares` that returns the text of one inbox item with what is missing, which 𖣂 NERV delivers (nerv:F-159-T07); tests across tool and store with invented data and a fake FPVBuddy server. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: F-002-T01..T04 closed: #21, #35, #43, #52 merged; test/bom.test.ts, test/mcp.test.ts, gauntlet pack in CI; main CI green. - 2026-12-15 F-002-T04 implemented (queue HC, branch `queue/hc-1215`, PR [#52](https://api.github.com/repositories/1491672653/pulls/52); tests committed first in 1f20f62, failing): the format gains `side` (`left` or `right`, absent for none) on `part.json` and `printProfile` on a printed part's revision (refused on a milled one); `part_file` answers `side` (`none` when absent) and `printProfile` (`null` when absent). For the file, `bytesOf` names one file and its bytes come back as `base64`, at most 20 MiB; the stdio server has no address, so no URL. Assumptions, cheap to undo while no data uses them: side lives on the part (a left and a right foot are two parts), the profile on the revision beside `material`; uploads do not carry a profile over to a new revision, as they do not carry the material. README "The folder format" and "The MCP server" say it. Consumer: nerv:F-121-T05. - 2026-12-15 F-002-T04 planned (PR [#51](https://api.github.com/repositories/1491672653/pulls/51)): NERV F-121-T05 (found 2026-12-15, NERV branch `queue/nx-1215`, ba25a1971) needs `part_file` to return the part's side and print profile name, and the file itself reachable from NERV (bytes or a stable URL, a design note in the step), because `path` lies outside NERV's print library. F-002-T01 is closed without them. - 2026-12-10: planned from the evaluation's table; nothing started. - 2026-12-10 Q3 ("blueprints all yes"): no new inventory for now; drone parts are checked against FPVBuddy's spares, other parts carry an "owned" count on the BOM row. - 2026-12-10 Q5 ("blueprints all yes"): printing stays in NERV, the file to print comes from the blueprint (`part_file`), and the owner enters the AOS 5 parts here (F-001-T04) instead of in NERV. - 2026-12-14 F-002-T02 (NERV API job coding-f-002-t02-561b3b1a, branch `coding/f-002-t02-561b3b1a`, no PR): needs rework; the job's assumed contracts do not hold. 🚁 FPVBuddy's `list_spares` returns `componentModel`, `newCount`, `usedCount` (FPVBuddy docs/mcp-tools.md), not `{model, qty}`; FPVBuddy's MCP server is Streamable HTTP (`127.0.0.1:8787/mcp`), not a stdio command; 𖣂 NERV has no `inbox_add` MCP tool, and nerv:F-159-T06 registers `bom_check` as a read tool. Kept from the job: the `category` and `owned` BOM fields. Proposed: `bom_check` stays read-only, reads `list_spares` over HTTP, and returns the missing rows with the one inbox item's text; NERV delivers that item (a NERV step, to record with nerv:F-159). - 2026-12-14 F-002-T02 reworked as proposed above: `bom_check` reads `list_spares` over Streamable HTTP (the server's third argument, https or http on this machine), counts new plus used spares (an assumption, cheap to undo), and answers `{blueprint, version, missing, inbox}` with `inbox` the item's text or `null`; the contract is in README, "The MCP server", and `test/fixtures/bom-check-answer.json`. NERV's delivery is nerv:F-159-T07. The job branch `coding/f-002-t02-561b3b1a` is superseded. Review (fresh context, design-reviewer, both sides): the answer is read with a byte bound while it streams and one time limit covers the three requests; README says FPVBuddy accepts only its tailnet name as Host, so the address is its https tailnet one, and that models match by name only. On the NERV side the text is now queued as a notice outside the daily brief (nerv:F-159-T07). - 2026-12-14 F-002-T03 ([#43](https://api.github.com/repositories/1491672653/pulls/43)): `evals/gauntlet/blueprints-v1.json` (12 cases, Italian and English twins, regression and holdout) validates in CI with gauntlet-protocol 0.11.1 vendored (not on npm). That release has no json-match grader and no `--tools` flag: ask cases expect `{action: ask, need: blueprint}`, and a test checks the pack against `evals/gauntlet/tools.json`, which it keeps equal to the server's tools/list. When the pinned release has both, switch the ask cases to json-match and run `gauntlet validate --tools`.

**Estimates:** No remaining effort.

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

### F-007

**Flying wing aerodynamics: polars, coefficients and stability from a vortex-lattice model**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: F-007-T01, T02 closed: #49, #56 merged; AVL model and results in schemforge-data#7, #8, CI green.

| | |
|---|---|
| **Issue** | Owner 2026-12-10 in chat: "i'd approve 3D models: code CAD and Aerodynamics of the flying wing, just save Full airflow simulation". The flying wing idea (coordinator docs/ideas/solar-patrol-wing.md) has numbers from estimates only: no lift and drag polars, no stability margin, no coefficient a design change can be checked against. |
| **Reproduce** | Ask for the flying wing's CL, CD, CM and static margin at cruise: no model or tool in the solution answers. |
| **Check** | F-007-T01 the flying wing's planform and airfoils as an AVL or XFLR5 model in the blueprint (open tools, run on the Mac); T02 polars, coefficients, neutral point and static margin saved as the blueprint's notes, rerun on each version; full airflow simulation (CFD) is not here: saved as an idea |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: F-007-T01, T02 closed: #49, #56 merged; AVL model and results in schemforge-data#7, #8, CI green. 2026-12-15 (queue BL3, branch `queue/bl3-1215`, [#56](https://api.github.com/repositories/1491672653/pulls/56)): F-007-T02 implemented. `node src/aero-cli.ts <version folder>` runs AVL on the version's `aero/` model with `aero/inputs.json` (mass, cruise speed, CG, CD0) and writes `notes/aero-results.md`: one summary line, the inputs, the trimmed cruise point with the neutral point and static margin, and CL, CD and CM over alpha. The note carries a hash of every file in `aero/` and the validator fails when they differ, so a version that changes the planform, the airfoils or the inputs must be rerun. The Gremlin 640 v0.1 results are in brajesh31-dev/schemforge-data [#8](https://github.com/brajesh31-dev/schemforge-data/pull/8), which lands before this PR (its CI runs the validator from main); the numbers stay in that private repository. Assumptions, cheap to undo, named in its `aero-model.md`: mass, cruise speed and CD0 from the draft's estimates, and the CG placed for about a 7% margin until the built plane's CG is measured (then rerun). Full airflow simulation (CFD) stays an idea, as the owner said on 2026-12-10. Review fixes in the same PR: avl timeout, output cap and plain error messages; a hash stable across CRLF that covers subfolders and refuses symlinks; an optional `assumptions` line printed as "Assumed until measured". Plausible-range warnings for the inputs: F-020 (P3). 2026-12-15 (queue BH, branch `queue/bh-1215`, [#49](https://api.github.com/repositories/1491672653/pulls/49)): F-007-T01 implemented. AVL 3.40b built from MIT's source on the owner's Mac (gfortran, Homebrew `libx11`, Accelerate for LAPACK) and installed as `~/.local/bin/avl` (no Homebrew formula exists). The Gremlin 640 model is in brajesh31-dev/schemforge-data [#7](https://github.com/brajesh31-dev/schemforge-data/pull/7), `blueprints/gremlin-640/v0.1/aero/` with `notes/aero-model.md`: planform, four airfoil sections, elevons, fins and an equivalent round pod, measured by cuts through the designer's STL assembly (the Cults3D download on the Mac), and `build.py` that remakes them; nothing of the data or its results is in this public repository (schemforge-data's privacy rule). The blueprint's text had only the span and area estimate, so the STLs were the source; the measured area matches the draft's estimate. Check run: AVL loads the model with no warnings and gives a neutral point (values in the private note). Assumptions, cheap to undo: the canopy (not in the fuselage files) holds the pod's full height; `Xref` is a placeholder until T02 sets the measured CG. Next: F-007-T02. 2026-12-15, owner answer (chat, PR #47): "ok" = installing AVL or XFLR5 on the owner's Mac is approved; F-007-T01 is unblocked. 2026-12-15 (queue GBP, branch `queue/gbp-blueprints`, [#45](https://api.github.com/repositories/1491672653/pulls/45)): F-007-T01 skipped. It needs AVL or XFLR5 run on the Mac, and neither is installed (`which avl xflr5 xfoil` finds nothing); the queue's brief said to skip rather than install them. Starts once the owner OKs installing one (AVL is a small open command-line tool; XFLR5 a desktop app). 2026-12-10: opened; first step F-007-T01.

**Estimates:** No remaining effort.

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

### F-020

**Plausible-range warnings for aero inputs (mass, CG)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: F-020-T01 closed: #58 merged, test/aero.test.ts warns on implausible mass or CG; main CI green.

| | |
|---|---|
| **Issue** | Review of #56 (coordinator, 2026-12-15): aero/inputs.json accepts any positive mass and CG, so a typo (365 kg, CG in mm) runs AVL and writes a note without a hint. |
| **Reproduce** | Set massKg to 365 or cgXm to 167 in a version's aero/inputs.json and run node src/aero-cli.ts: it runs and the validator accepts the result. |
| **Check** | The validator or the command warns (does not fail) when the mass or the CG is outside a plausible range for the model's reference area and chord |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: F-020-T01 closed: #58 merged, test/aero.test.ts warns on implausible mass or CG; main CI green. 2026-12-15 (queue BP, branch `queue/bp-1215`, [#58](https://api.github.com/repositories/1491672653/pulls/58)): F-020-T01 implemented. `node src/aero-cli.ts` prints a warning on stderr and still runs (exit 0, note written) when an input is outside a plausible range; it changes no input. A reference area or chord that is missing, not a number or not above 0 in the AVL header warns that the check cannot run. The thresholds come from forum and blog grade sources (RCUniverse, an RC design blog, Model Aviation), not from measured data, and are chosen wide to catch unit slips. Thresholds (`src/aero.ts`, `plausibilityWarnings`), set wide so they flag a unit slip (kg for g, mm for m) and never a real model: - **Mass against the reference area:** wing loading `massKg × 1000 / (Sref × 100)` outside 5-200 g/dm². Sources: sport RC models sit near 15-20 oz/ft², about 46-61 g/dm² ([RCUniverse, wing loading](https://www.rcuniverse.com/forum/12787570-post5.html); [Aircraft Design Toolbox, RC wing loading](https://aircraftdesigntoolbox.blogspot.com/2025/09/rc-airplane-wing-loading-how-to-choose.html)); gliders and light foam wings lower. The band is ten times below the low end and three times above the high end of that range. Checked before the AVL runs. - **CG against the reference chord:** static margin `(Xnp − cgXm) / Cref` outside 0-30%. Below 0 the neutral point is ahead of the CG (statically unstable); flying wings fly at about 5-10% and conventional layouts at 10-15% ([Model Aviation, "If it flies", 2009-08](https://library.modelaviation.com/article/if-it-flies-200908); [RCUniverse, delta static margin](https://www.rcuniverse.com/forum/aerodynamics-76/3467431-delta-static-margin.html)); 30% is twice the conventional high end. Checked after the cruise run, which gives the neutral point. The assumed inputs of #56 (schemforge-data, Gremlin 640 v0.1) are unchanged and raise no warning (wing loading and static margin both inside the bands). The validator does not warn: it has no warning channel, and the step allows the command alone. 2026-12-15: opened; first step F-020-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### F-023

**Reconcile Harness 14.6.1 -> 14.8.0**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: F-023-T01 closed: #65 merged, main CI green on 77b53e4, harness strict match v14.8.0.

| | |
|---|---|
| **Issue** | Harness v14.7.0 and v14.8.0 (2026-12-15/16): a newer push to a PR cancels its older CI run (F-149-T02), new.mjs record takes the number the live index reserves (F-150-T01), the lander reruns a gate with its dependants (B-192), records-json.md split out of records.md (F-148). This repository is on 14.6.1 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update and the adapted files to reconcile by hand |
| **Check** | check-harness --strict matches v14.8.0; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: F-023-T01 closed: #65 merged, main CI green on 77b53e4, harness strict match v14.8.0. 2026-12-16: opened; first step F-023-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Pending |
| Reviewed | 2026-12-16 |

</details>

---

### F-013

**Reconcile Harness v14.1.0 (hand-built UI baseline)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: Closing sweep 2026-12-16: every step closed (F-013-T01), each with its own dated evidence; PRs #16, merged on green CI.

| | |
|---|---|
| **Issue** | Harness v14.1.0 (2026-12-14) is a minor: check:conventions can report hand-built UI the shared library's role map lists (conventions.uiRoles) and hold it to docs/ui-baseline.json, which every reconcile lowers; copied tools and procedure pages changed (procedure pages split by trigger, work:close outcome fix). This repository is on 14.0.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update and the adapted pages to reconcile |
| **Check** | check-harness --strict matches v14.1.0; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: Closing sweep 2026-12-16: every step closed (F-013-T01), each with its own dated evidence; PRs #16, merged on green CI. 2026-12-14: opened; first step F-013-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### F-014

**Reconcile Harness 14.1.0 -> 14.2.0**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: Closing sweep 2026-12-16: every step closed (F-014-T01), each with its own dated evidence; PRs #19, merged on green CI.

| | |
|---|---|
| **Issue** | Harness v14.2.0 (2026-12-14) is a minor: the copied docs/agents/skills.md gains "Adopted external skills" (modern-web-guidance pinned to 1.0.4, telemetry off) and tools/behaviour.mjs a grader fix. This repository is on 14.1.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.2.0; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: Closing sweep 2026-12-16: every step closed (F-014-T01), each with its own dated evidence; PRs #19, merged on green CI. 2026-12-14: opened; first step F-014-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### F-015

**Reconcile Harness 14.2.0 -> 14.2.1**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: Closing sweep 2026-12-16: every step closed (F-015-T01), each with its own dated evidence; PRs #27, merged on green CI.

| | |
|---|---|
| **Issue** | Harness v14.2.1 (2026-12-14) is a patch: the copied tools/work-items.mjs makes work:pr refuse a record ID of a JSON record unless --all-steps (B-175; a wrong call named 56 steps in one PR), tools/verification.mjs gains a JSDoc block, docs/agents/pull-requests.md names the step form. This repository is on 14.2.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.2.1; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: Closing sweep 2026-12-16: every step closed (F-015-T01), each with its own dated evidence; PRs #27, merged on green CI. 2026-12-14: opened; first step F-015-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

<a id="archive-week-2026-12-21"></a>
## Closed 2026-12-21

### B-005

**Scheduled freshness CI and every PR fail: audit evidence stale since the 2026-12-10 baseline**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-21: Closed 2026-12-21 (closing sweep): PR #75 merged 2026-12-20 on green CI; fresh full audit docs/audits/2026-12-20-full.md passes check:audits; scheduled Maintenance freshness run 50640796970 (2026-12-20) green after two failures (12-18, 12-19) that were this bug; PR CI green again on #73 and #74.

| | |
|---|---|
| **Issue** | check-audits (Scope-aware audit evidence) reports every area stale: the last report is docs/audits/2026-12-10-baseline.md, older than the 7-day limit. Scheduled CI on main and every PR (for example #74) fail on it, so nothing can land. |
| **Reproduce** | npm run check:audits on main, 2026-12-20 |
| **Check** | A fresh audit report under docs/audits passes check-audits; CI on main is green again |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-21: Closed 2026-12-21 (closing sweep): PR #75 merged 2026-12-20 on green CI; fresh full audit docs/audits/2026-12-20-full.md passes check:audits; scheduled Maintenance freshness run 50640796970 (2026-12-20) green after two failures (12-18, 12-19) that were this bug; PR CI green again on #73 and #74. 2026-12-20: opened; first step B-005-T01. - 2026-12-20: push CI on main stayed green (34a61f6, 2026-12-17); what failed was the scheduled Maintenance freshness run (since 2026-12-18) and every PR (audit finding 8).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-20 |
| Verification | Pending |
| Reviewed | 2026-12-20 |

</details>

---
