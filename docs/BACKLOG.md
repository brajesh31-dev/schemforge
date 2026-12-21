# <a id="top"></a>🏗️ SchemForge backlog

Current work ledger, reviewed 21 December 2026 against main `6a297c6`. PR #79, records only. Since 34a61f6: #75, #74 and #73 merged on green CI (#75: B-005 audit evidence; #74: F-005-T01 records; #73: F-025 records). Main CI green on every completed run since 2026-12-16 (11 of 11), so no flake history blocks a closure.
Generated from [record sources](work/records) and [steps](work/tasks) by `npm run work:build`: edit those, not this file. [Rules](BACKLOG-RULES.md) · [Archive](archive/README.md) · [Reconciliation log](archive/reconciliation-2026.md) · [Reading the records](#how-to-use-this-file).

<!-- totals:start -->
**Remaining effort:** 22.75 h agent + 4 h owner across 30 open steps of 9 features and 1 other record. Generated from the task files.
<!-- totals:end -->

## Work items

Bugs (B-) and features (F-) in one list, in work-queue order. Steps: `effort` = remaining agent time (🟢 up to 1 h · 🟡 4 h · 🔴 8 h · 🟣 more); `h` = agent hours, owner time apart; a step status is not the record's acceptance.

### <a id="b-003"></a>[🐞 B-003](#top)

**The nightly-copy launchd job F-003-T04 records as written is not on the Mac**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0.25 h | — | [F-003-T05](#f-003-t05) | 🤖 | — | — |

💻 **→** Next: B-003-T01 — Write the nightly-copy plist on the Mac and the files folder it names, with proof in the record (Planned).

| | |
|---|---|
| **Issue** | F-003-T04 is `implemented` and [#42](https://api.github.com/repositories/1491672653/pulls/42) states that the agent wrote `~/Library/LaunchAgents/io.brajesh31-dev.schemforge-backup.plist` and that `plutil -lint` printed OK, but the file is not on the Mac. #42 changed only README.md, F-003 records and `test/backup-job.test.ts`; the plist lives outside the repository, so nothing in Git proves it was written, and the job that ran #42 may have written it in another home folder. The files folder the job names, `~/Library/Application Support/SchemForge/files`, does not exist either (not even `~/Library/Application Support/SchemForge`). The owner's F-003-T05 (step 2 lints that plist, step 3 loads it) and the restore drill F-003-T03 cannot start. |
| **Reproduce** | On the owner's Mac, 2026-12-15 (found by a restore-drill screen): ```bash ls -la ~/Library/LaunchAgents/io.brajesh31-dev.schemforge-backup.plist "$HOME/Library/Application Support/SchemForge" ``` Prints `No such file or directory` for both. |
| **Check** | `plutil -lint ~/Library/LaunchAgents/io.brajesh31-dev.schemforge-backup.plist` prints `OK` on the owner's Mac, its paths match README.md, "The nightly copy and the restore drill", and the files folder it names exists (or the record says who creates it and when), so F-003-T05 can run as written. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-003-t01"></a>B-003-T01 — Write the nightly-copy plist on the Mac and the files folder it names, with proof in the record | — | 0 h | 0.25 h | Planned | — | [F-003-T05](#f-003-t05) | designs-and-mcp | [PR #60](https://github.com/brajesh31-dev/schemforge/pull/60) recorded; [PR #71](https://github.com/brajesh31-dev/schemforge/pull/71) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.25 h | 0 of 1 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-003.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-003-T01: [PR #60](https://github.com/brajesh31-dev/schemforge/pull/60) recorded; [PR #71](https://github.com/brajesh31-dev/schemforge/pull/71) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="f-025"></a>[✨ F-025](#top)

**Parts carry their nicknames (aliases), so chat print phrases find them**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 2 h | — | — | 🤖 | — | — |

💻 **→** Next: F-025-T01 — Failing test first: part.json aliases, validated, matched by blueprint&#95;lookup (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-18 in chat (NERV print phrase grammar): verbs, counts and sides stay in 𖣂 NERV, drone names in FPVBuddy, and part nicknames belong to SchemForge. Today 'piedino / braccetto / feet = foot' is hard-coded in NERV src/blueprint-print.ts ALIASES, so a new frame's Italian part names need a NERV change. |
| **Reproduce** | part.json has no aliases field; blueprint_lookup matches only a part's name. |
| **Check** | part.json accepts an optional aliases list (validated: short lowercase words, no duplicates across a blueprint's parts); blueprint_lookup and part_file match an alias as they match the name; AOS 5 foot carries piede, piedino, braccetto, feet, arm; tests for a match, a clash and invalid aliases. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-025-t01"></a>F-025-T01 — Failing test first: part.json aliases, validated, matched by blueprint&#95;lookup | — | 0 h | 1.5 h | Planned | — | [F-025-T02](#f-025-t02) | designs-and-mcp | [PR #73](https://github.com/brajesh31-dev/schemforge/pull/73) recorded |
| 🟢 Small | <a id="f-025-t02"></a>F-025-T02 — AOS 5 back bumper and GPS buzzer fin carry their aliases | — | 0 h | 0.5 h | Planned | [F-025-T01](#f-025-t01) | — | designs-and-mcp | [PR #73](https://github.com/brajesh31-dev/schemforge/pull/73) recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 2 steps recorded) | 2 h | 0 of 2 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-025.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-025-T01: [PR #73](https://github.com/brajesh31-dev/schemforge/pull/73) recorded · F-025-T02: [PR #73](https://github.com/brajesh31-dev/schemforge/pull/73) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-18 |
| Verification | Pending |
| Reviewed | 2026-12-20 |

</details>

---

### <a id="f-004"></a>[✨ F-004](#top)

**The blueprint page: BOM editing, Markdown notes, drop zone and 3D preview from Bricks**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🔴 Large | 6 h agent + 0.25 h owner | `clay:F-008-T02`, `bricks:F-067-T01`, `bricks:F-067-T02`, `clay:F-002-T04`, `bricks:F-053-T02` | [F-005-T02](#f-005-t02), [F-006-T04](#f-006-t04) | ⏳ | ⏳ 🧑‍🔧 | — |

💻 **→** Next: F-004-T01 — BOM edited row by row or pasted from a spreadsheet; notes in Markdown (Planned).

| | |
|---|---|
| **Issue** | The owner edits a blueprint today only as files; there is no page to edit the BOM, write notes, drop files or preview a part. |
| **Reproduce** | No page exists in this repository. |
| **Check** | An Angular page on 🧱 Bricks edits the BOM row by row or from a pasted spreadsheet, writes notes in Markdown, takes files through a Bricks drop zone and previews STL, 3MF and GLB with the Bricks 3D viewer, showing old and new previews before a replace; axe clean. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟡 Medium | <a id="f-004-t01"></a>F-004-T01 — BOM edited row by row or pasted from a spreadsheet; notes in Markdown | 2 h | 0 h | 2 h | Planned | `clay:F-008-T02`, `bricks:F-067-T01`, `bricks:F-067-T02` | [F-004-T02](#f-004-t02), [F-004-T04](#f-004-t04), [F-004-T05](#f-004-t05), [F-005-T02](#f-005-t02), [F-006-T04](#f-006-t04) | app | ⏳ 🤖 | [PR #28](https://github.com/brajesh31-dev/schemforge/pull/28) dependsOn recorded; [PR #67](https://github.com/brajesh31-dev/schemforge/pull/67) skipped: waits on a Bricks release with F-067; [PR #70](https://github.com/brajesh31-dev/schemforge/pull/70) skipped again: still waits on a Bricks release with F-067 |
| 🟡 Medium | <a id="f-004-t02"></a>F-004-T02 — Drop zone and 3D preview from 🧱 Bricks; old and new preview before a replace | 1.5 h | 0 h | 1.5 h | Planned | [F-004-T01](#f-004-t01) | [F-004-T03](#f-004-t03) | app | ⏳ 🤖 | — |
| 🟢 Small | <a id="f-004-t03"></a>F-004-T03 — Owner: check the drop zone and the old and new preview before a replace | — | 0 h | 0 h agent + 0.25 h owner | Planned | [F-004-T02](#f-004-t02) | — | app | ⏳ 🧑‍🔧 | [PR #4](https://github.com/brajesh31-dev/schemforge/pull/4) split |
| 🟡 Medium | <a id="f-004-t04"></a>F-004-T04 — The blueprint's 🗿 Clay board on the page, saved in the blueprint's private folder | — | 0 h | 1.5 h | Planned | [F-004-T01](#f-004-t01), `clay:F-002-T04` | — | app | ⏳ 🤖 | [PR #6](https://github.com/brajesh31-dev/schemforge/pull/6) recorded |
| 🟢 Small | <a id="f-004-t05"></a>F-004-T05 — The blueprint page in 🧱 Bricks' Blueprint theme, light and dark, compared with its 🗿 Clay mock | — | 0 h | 1 h | Planned | [F-004-T01](#f-004-t01), `bricks:F-053-T02` | — | app | ⏳ 🤖 | [PR #6](https://github.com/brajesh31-dev/schemforge/pull/6) recorded |
| 🔴 Large | **Total** | 5.5 h (3 of 6 steps) | 0 h (0 of 6 steps recorded) | 6 h agent + 0.25 h owner | 1 of 6 completed | | | | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-004-t06"></a>F-004-T06 — An Angular app on 🧱 @schemforge/bricks: the page shell, build, unit tests and axe in CI | 2 h | 0 h | Completed | [PR #28](https://github.com/brajesh31-dev/schemforge/pull/28) planned; [PR #45](https://github.com/brajesh31-dev/schemforge/pull/45) queue GBP: app |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-004.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-004-T01: [PR #28](https://github.com/brajesh31-dev/schemforge/pull/28) dependsOn recorded; [PR #67](https://github.com/brajesh31-dev/schemforge/pull/67) skipped: waits on a Bricks release with F-067; [PR #70](https://github.com/brajesh31-dev/schemforge/pull/70) skipped again: still waits on a Bricks release with F-067 · F-004-T03: [PR #4](https://github.com/brajesh31-dev/schemforge/pull/4) split · F-004-T04: [PR #6](https://github.com/brajesh31-dev/schemforge/pull/6) recorded · F-004-T05: [PR #6](https://github.com/brajesh31-dev/schemforge/pull/6) recorded · F-004-T06: [PR #28](https://github.com/brajesh31-dev/schemforge/pull/28) planned; [PR #45](https://github.com/brajesh31-dev/schemforge/pull/45) queue GBP: app. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### <a id="b-006"></a>[🐞 B-006](#top)

**A temporary file left by a crash blocks storing the same bytes again**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | storedName in src/files.ts takes the first files-folder entry that starts with '<sha256 hex>.', so a '<hex>.<ext>.<pid>.tmp' left by a crash during writeAtomic (or a restore copy in src/backup.ts) counts as the stored file: putBytes then refuses every later upload_file or revise_model of those bytes ('does not match its hash'), and purge_file of that hash deletes the temporary file and reports the bytes purged. Found by the 2026-12-20 audit. |
| **Reproduce** | Files folder holding only '<hex>.stl.4242.tmp' with partial bytes; uploadFile of the bytes whose hash is <hex> fails with '<hex>.stl.4242.tmp in the files folder does not match its hash' (audit probe, 2026-12-20, main 34a61f6) |
| **Check** | storedName matches only '<64 hex>.<plain ext>' names; a test with a leftover '.tmp' next to no stored file uploads the bytes, and purge_file of a hash held only by a '.tmp' says the bytes are not in the files folder |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-006-t01"></a>B-006-T01 — storedName ignores temporary files, failing test first | — | 0 h | Completed | [PR #75](https://github.com/brajesh31-dev/schemforge/pull/75) recorded; [PR #76](https://github.com/brajesh31-dev/schemforge/pull/76) opened by NERV; [PR #80](https://github.com/brajesh31-dev/schemforge/pull/80) derived closing 2026-12-21 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-006.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-006-T01: [PR #75](https://github.com/brajesh31-dev/schemforge/pull/75) recorded; [PR #76](https://github.com/brajesh31-dev/schemforge/pull/76) opened by NERV; [PR #80](https://github.com/brajesh31-dev/schemforge/pull/80) derived closing 2026-12-21. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-20 |
| Verification | Pending |
| Reviewed | 2026-12-20 |

</details>

---

### <a id="b-007"></a>[🐞 B-007](#top)

**unlinkFile writes the part it read before the approval, losing a revision added meanwhile**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | unlinkFile in src/files.ts reads part.json, awaits store.approve, then writes that copy back; uploadFile and uploadModel re-read after the approval and refuse when the part changed, unlinkFile does not. With an approval that waits (the files.ts contract: a card the owner answers), a revision added while the card is open is lost. Through src/mcp-writes.ts the approval resolves at once, so the MCP tools do not reach it today. Found by the 2026-12-20 audit. |
| **Reproduce** | Part with one revision of two files; unlinkFile with an approval held open; uploadFile adds revision 2; the approval resolves: part.json has 1 revision again (audit probe, 2026-12-20, main 34a61f6) |
| **Check** | unlinkFile re-reads the part after the approval and refuses when it changed, as uploadFile does; a test with a held approval and an upload in between keeps revision 2 |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-007-t01"></a>B-007-T01 — unlinkFile re-reads the part after the approval, failing test first | — | 0 h | Completed | [PR #75](https://github.com/brajesh31-dev/schemforge/pull/75) recorded; [PR #77](https://github.com/brajesh31-dev/schemforge/pull/77) opened by NERV; [PR #80](https://github.com/brajesh31-dev/schemforge/pull/80) derived closing 2026-12-21 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-007.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-007-T01: [PR #75](https://github.com/brajesh31-dev/schemforge/pull/75) recorded; [PR #77](https://github.com/brajesh31-dev/schemforge/pull/77) opened by NERV; [PR #80](https://github.com/brajesh31-dev/schemforge/pull/80) derived closing 2026-12-21. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-20 |
| Verification | Pending |
| Reviewed | 2026-12-20 |

</details>

---

### <a id="f-006"></a>[✨ F-006](#top)

**Code CAD: parametric part models written as code, exported for printing**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 1 h | [F-004-T01](#f-004-t01), `bricks:F-043-T02` | — | ⏳ | — | — |

💻 **→** Next: F-006-T04 — The page shows a parametric part's old and new revision side by side (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-10 in chat: "i'd approve 3D models: code CAD and Aerodynamics of the flying wing, just save Full airflow simulation". A blueprint's printed parts are drawn by hand in a CAD program today; a change (an arm 5 mm longer) means redrawing and re-exporting by hand, with no history of why. |
| **Reproduce** | Change one dimension of a printed part of AOS 5 v5.1: no model in the blueprint can be changed by a parameter, and the STL has no source. |
| **Check** | F-006-T01 a part written as a parametric build123d model in the blueprint, its parameters named, exporting STL, 3MF and STEP by hash into the files folder (F-003); T02 the agent changes a parameter on request and the new revision is a new part revision (part@rev), previewed beside the old one |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-006-t04"></a>F-006-T04 — The page shows a parametric part's old and new revision side by side | — | 0 h | 1 h | Planned | [F-004-T01](#f-004-t01), `bricks:F-043-T02` | — | cad-and-analysis | — |
| 🟢 Small | **Total** | — | 0 h (0 of 4 steps recorded) | 1 h | 3 of 4 completed | | | | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-006-t01"></a>F-006-T01 — A parametric part as code: build123d model, named parameters, STL, 3MF and STEP exported by hash | — | 0 h | Completed | [PR #3](https://github.com/brajesh31-dev/schemforge/pull/3) recorded; [PR #29](https://github.com/brajesh31-dev/schemforge/pull/29) implemented; started by a NERV API job, stewarded; the example's run is F-006-T03 |
| — | <a id="f-006-t02"></a>F-006-T02 — Change a part by its parameters: a new part revision, previewed beside the old one | — | 0 h | Completed | [PR #3](https://github.com/brajesh31-dev/schemforge/pull/3) recorded; [PR #44](https://github.com/brajesh31-dev/schemforge/pull/44) implemented: reviseModel and runModelScript (library); the MCP write tool is F-003-T06, the side-by-side page F-006-T04 |
| — | <a id="f-006-t03"></a>F-006-T03 — Run the example model with build123d and check its exports | — | 0 h | Completed | [PR #33](https://github.com/brajesh31-dev/schemforge/pull/33) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-006.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-006-T01: [PR #3](https://github.com/brajesh31-dev/schemforge/pull/3) recorded; [PR #29](https://github.com/brajesh31-dev/schemforge/pull/29) implemented; started by a NERV API job, stewarded; the example's run is F-006-T03 · F-006-T02: [PR #3](https://github.com/brajesh31-dev/schemforge/pull/3) recorded; [PR #44](https://github.com/brajesh31-dev/schemforge/pull/44) implemented: reviseModel and runModelScript (library); the MCP write tool is F-003-T06, the side-by-side page F-006-T04 · F-006-T03: [PR #33](https://github.com/brajesh31-dev/schemforge/pull/33) recorded. — |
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
| 🔴 Open | 🔹 P3 | 🟡 Medium | 1.75 h agent + 0.75 h owner | [B-003-T01](#b-003-t01) | — | 🤖 | ⏳ 🧑‍🔧 | — |

💻 **→** Next: F-003-T02 — Nightly copy to the off-host folders, checked by hash; restore drill (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Part files (STL, 3MF, STEP, GLB, PDFs, photos) need a home outside Git that never loses or silently replaces a file, and a backup the owner can restore. |
| **Reproduce** | No files folder, write tool or backup exists. |
| **Check** | Files are stored as `<sha256>.<ext>` and never overwritten; upload and unlink write tools are gated by approval; a purge happens only on an owner card; a nightly copy goes to the off-host folder, checked by hash, and a restore drill passes. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟡 Medium | <a id="f-003-t02"></a>F-003-T02 — Nightly copy to the off-host folders, checked by hash; restore drill | 1.5 h | 0 h | 1.5 h | Implemented; verification pending | — | [F-003-T03](#f-003-t03), [F-003-T04](#f-003-t04) | designs-and-mcp | 🤖 | [PR #24](https://github.com/brajesh31-dev/schemforge/pull/24); [PR #79](https://github.com/brajesh31-dev/schemforge/pull/79) closing sweep 2026-12-21 |
| 🟢 Small | <a id="f-003-t04"></a>F-003-T04 — Write the launchd job for the nightly copy to iCloud Drive (NERV-backups/blueprints), not loaded | 0.25 h | 0 h | 0.25 h | Implemented; verification pending | [F-003-T02](#f-003-t02) | [F-003-T05](#f-003-t05) | designs-and-mcp | 🤖 | [PR #30](https://github.com/brajesh31-dev/schemforge/pull/30) owner answers 2026-12-14 recorded; [PR #42](https://github.com/brajesh31-dev/schemforge/pull/42) implemented: job written and linted, not loaded; [PR #69](https://github.com/brajesh31-dev/schemforge/pull/69) closing sweep 2026-12-16; [PR #79](https://github.com/brajesh31-dev/schemforge/pull/79) closing sweep 2026-12-21 |
| 🟢 Small | <a id="f-003-t05"></a>F-003-T05 — Owner: turn on iCloud Drive on this Mac if needed, then load the nightly copy | — | 0 h | 0 h agent + 0.25 h owner | Planned | [F-003-T04](#f-003-t04), [B-003-T01](#b-003-t01) | [F-003-T03](#f-003-t03) | designs-and-mcp | ⏳ 🧑‍🔧 | [PR #30](https://github.com/brajesh31-dev/schemforge/pull/30) owner answers 2026-12-14 recorded; [PR #31](https://github.com/brajesh31-dev/schemforge/pull/31) owner answers 2026-12-14 recorded |
| 🟢 Small | <a id="f-003-t03"></a>F-003-T03 — Owner: run the restore drill from the off-host copy | — | 0 h | 0 h agent + 0.5 h owner | Planned | [F-003-T02](#f-003-t02), [F-003-T05](#f-003-t05) | — | designs-and-mcp | ⏳ 🧑‍🔧 | [PR #4](https://github.com/brajesh31-dev/schemforge/pull/4) split |
| 🟡 Medium | **Total** | 3.75 h (3 of 6 steps) | 0 h (0 of 6 steps recorded) | 1.75 h agent + 0.75 h owner | 2 of 6 completed | | | | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-003-t01"></a>F-003-T01 — Files by SHA-256, never overwritten; upload and unlink write tools gated by approval; purge only on an owner card | 2 h | 0 h | Completed | [PR #22](https://github.com/brajesh31-dev/schemforge/pull/22) implemented; started by a NERV API job |
| — | <a id="f-003-t06"></a>F-003-T06 — MCP write tools for upload, unlink, purge and revise&#95;model, each with an approval card | — | 0 h | Completed | [PR #67](https://github.com/brajesh31-dev/schemforge/pull/67) implemented, branch queue/qa2-1216; design review before landing; [PR #69](https://github.com/brajesh31-dev/schemforge/pull/69) closing sweep 2026-12-16 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-003.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-003-T01: [PR #22](https://github.com/brajesh31-dev/schemforge/pull/22) implemented; started by a NERV API job · F-003-T02: [PR #24](https://github.com/brajesh31-dev/schemforge/pull/24); [PR #79](https://github.com/brajesh31-dev/schemforge/pull/79) closing sweep 2026-12-21 · F-003-T03: [PR #4](https://github.com/brajesh31-dev/schemforge/pull/4) split · F-003-T04: [PR #30](https://github.com/brajesh31-dev/schemforge/pull/30) owner answers 2026-12-14 recorded; [PR #42](https://github.com/brajesh31-dev/schemforge/pull/42) implemented: job written and linted, not loaded; [PR #69](https://github.com/brajesh31-dev/schemforge/pull/69) closing sweep 2026-12-16; [PR #79](https://github.com/brajesh31-dev/schemforge/pull/79) closing sweep 2026-12-21 · F-003-T05: [PR #30](https://github.com/brajesh31-dev/schemforge/pull/30) owner answers 2026-12-14 recorded; [PR #31](https://github.com/brajesh31-dev/schemforge/pull/31) owner answers 2026-12-14 recorded · F-003-T06: [PR #67](https://github.com/brajesh31-dev/schemforge/pull/67) implemented, branch queue/qa2-1216; design review before landing; [PR #69](https://github.com/brajesh31-dev/schemforge/pull/69) closing sweep 2026-12-16. — |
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
| 🔴 Open | 🔹 P3 | 🟡 Medium | 3 h agent + 0.5 h owner | — | — | 🤖 | 🧑‍🔧 | ⏳ 🤔 |

💻 **→** Next: F-008-T01 — A part's process (printed or milled): a milled revision names its cut file by hash; machine, tool and milling profiles as schemforge-data's data (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-10 in chat: "do you see cubiko cnc in backlog?", then "yes" to a SchemForge record. Carbon plates are milled on a Genmitsu Cubiko; the machine file, the tool library and five versions of the owner's carbon milling workflow live in a loose folder on the Mac (~/Projects/cnc), outside any blueprint; a part cannot say it is milled, and its cut file has no place. |
| **Reproduce** | Look for the AOS 5 camera plate's cut file, the Cubiko's settings or the 2 mm carbon milling steps in a blueprint: none is there. |
| **Check** | F-008-T01 a part says how it is made (printed or milled); a milled part's revision names its cut file (DXF or SVG) by hash; the machine and tool profiles and the milling workflow are data in schemforge-data; T02 the owner OKs each file moved from ~/Projects/cnc; T03 a code-CAD plate (F-006) exports its DXF with the drill and cut steps named from the workflow |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟡 Medium | <a id="f-008-t01"></a>F-008-T01 — A part's process (printed or milled): a milled revision names its cut file by hash; machine, tool and milling profiles as schemforge-data's data | — | 0 h | 2 h | Implemented; verification pending | — | [F-008-T02](#f-008-t02), [F-008-T06](#f-008-t06) | designs-and-mcp | 🤖 | [PR #26](https://github.com/brajesh31-dev/schemforge/pull/26) implemented; started by a NERV API job, reworked by a steward; [PR #69](https://github.com/brajesh31-dev/schemforge/pull/69) closing sweep 2026-12-16; [PR #79](https://github.com/brajesh31-dev/schemforge/pull/79) closing sweep 2026-12-21 |
| 🟢 Small | <a id="f-008-t05"></a>F-008-T05 — Owner: finish the own 5" frame in Fusion 360 and its carbon cutting tests on the Cubiko | — | 0 h | 0 h | Planned | — | [F-008-T06](#f-008-t06) | designs-and-mcp | [🧑‍🔧](work/records/F-008.md) | [PR #30](https://github.com/brajesh31-dev/schemforge/pull/30) owner answers 2026-12-14 recorded |
| 🟢 Small | <a id="f-008-t02"></a>F-008-T02 — Owner: OK each file from ~/Projects/cnc moved into schemforge-data | — | 0 h | 0 h agent + 0.5 h owner | Planned | [F-008-T01](#f-008-t01) | — | designs-and-mcp | ⏳ 🤔 | [PR #5](https://github.com/brajesh31-dev/schemforge/pull/5) recorded |
| 🟢 Small | <a id="f-008-t06"></a>F-008-T06 — Import the owner's own 5" frame from Fusion 360 (STEP, DXF) as a new blueprint with milled plates | 1 h | 0 h | 1 h | Planned | [F-008-T01](#f-008-t01), [F-008-T05](#f-008-t05) | — | designs-and-mcp | ⏳ 🤖 | [PR #30](https://github.com/brajesh31-dev/schemforge/pull/30) owner answers 2026-12-14 recorded |
| 🟡 Medium | **Total** | 1 h (1 of 6 steps) | 0 h (0 of 6 steps recorded) | 3 h agent + 0.5 h owner | 2 of 6 completed | | | | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-008-t03"></a>F-008-T03 — A code-CAD carbon plate exports its DXF for the Cubiko, the drill and cut steps from the workflow | — | 0 h | Completed | [PR #5](https://github.com/brajesh31-dev/schemforge/pull/5) recorded; [PR #45](https://github.com/brajesh31-dev/schemforge/pull/45) queue GBP: plate DXF |
| — | <a id="f-008-t04"></a>F-008-T04 — A BOM row of kind printed names a printed part only | — | 0 h | Completed | — |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-008.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-008-T01: [PR #26](https://github.com/brajesh31-dev/schemforge/pull/26) implemented; started by a NERV API job, reworked by a steward; [PR #69](https://github.com/brajesh31-dev/schemforge/pull/69) closing sweep 2026-12-16; [PR #79](https://github.com/brajesh31-dev/schemforge/pull/79) closing sweep 2026-12-21 · F-008-T02: [PR #5](https://github.com/brajesh31-dev/schemforge/pull/5) recorded · F-008-T03: [PR #5](https://github.com/brajesh31-dev/schemforge/pull/5) recorded; [PR #45](https://github.com/brajesh31-dev/schemforge/pull/45) queue GBP: plate DXF · F-008-T05: [PR #30](https://github.com/brajesh31-dev/schemforge/pull/30) owner answers 2026-12-14 recorded · F-008-T06: [PR #30](https://github.com/brajesh31-dev/schemforge/pull/30) owner answers 2026-12-14 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### <a id="f-026"></a>[✨ F-026](#top)

**Wiring questions answered from the blueprint: the diagram kept (pad sides, order) and a wiring_lookup tool**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 3.75 h agent + 0.25 h owner | — | — | 🤖 | ⏳ 🧑‍🔧 | — |

💻 **→** Next: F-026-T02 — wiring&#95;lookup MCP tool: connections between two parts, and a connector's pads left to right (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-21 in chat: "wiring diagram is useful too and should be kept", with questions to answer from the blueprint: "mostrami le connessioni tra fc e gps", "l'alimentazione è il primo da sinistra nell'uart del fc? e del buzzer?", "and more". wiring.json keeps only pads and wires (F-005-T01), and src/mcp.ts has no wiring tool (blueprint_lookup, bom_check, part_file). |
| **Reproduce** | wiring.json has no pad side, position or connector order; no MCP tool answers the wires between two parts. |
| **Check** | wiring.json keeps each pad's side, position and connector order, validated; wiring_lookup answers the connections between two parts and a connector's pads left to right; Gauntlet cases in Italian and English; the owner's two questions answered right in a NERV chat. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟡 Medium | <a id="f-026-t02"></a>F-026-T02 — wiring&#95;lookup MCP tool: connections between two parts, and a connector's pads left to right | 2.5 h | 0 h | 2.5 h | Implemented; verification pending | — | [F-026-T03](#f-026-t03), [F-026-T04](#f-026-t04) | app | 🤖 | [PR #84](https://github.com/brajesh31-dev/schemforge/pull/84) recorded; [PR #93](https://github.com/brajesh31-dev/schemforge/pull/93) ready; [PR #94](https://github.com/brajesh31-dev/schemforge/pull/94) wiring&#95;lookup |
| 🟢 Small | <a id="f-026-t05"></a>F-026-T05 — Store the iFlight Blitz Mini F7 wiring diagram by hash and record the FC and ESC pad groups and their order it shows, for the wiring answers | 0.75 h | 0 h | 0.25 h | Implemented; verification pending | — | — | designs-and-mcp | 🤖 | [PR #89](https://github.com/brajesh31-dev/schemforge/pull/89) recorded; [PR #91](https://github.com/brajesh31-dev/schemforge/pull/91) implemented in schemforge-data, recorded; [PR #95](https://github.com/brajesh31-dev/schemforge/pull/95) implemented, recorded; schemforge-data#24 |
| 🟢 Small | <a id="f-026-t03"></a>F-026-T03 — Gauntlet cases for wiring&#95;lookup in Italian and English, with the owner's two questions word for word | 1 h | 0 h | 1 h | Planned | [F-026-T02](#f-026-t02) | — | app | ⏳ 🤖 | [PR #84](https://github.com/brajesh31-dev/schemforge/pull/84) recorded |
| 🟢 Small | <a id="f-026-t04"></a>F-026-T04 — 🧑 Owner: ask the two wiring questions in a NERV chat; the answers match the diagram | — | 0 h | 0 h agent + 0.25 h owner | Planned | [F-026-T02](#f-026-t02) | — | app | ⏳ 🧑‍🔧 | [PR #84](https://github.com/brajesh31-dev/schemforge/pull/84) recorded; [PR #85](https://github.com/brajesh31-dev/schemforge/pull/85) left-to-right assumption to confirm |
| 🟡 Medium | **Total** | 7.25 h (4 of 5 steps) | 0 h (0 of 5 steps recorded) | 3.75 h agent + 0.25 h owner | 1 of 5 completed | | | | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-026-t01"></a>F-026-T01 — The DIYFPV import keeps the diagram: each pad's side, position in its part and connector order; wiring schema and parseWiring extended | 3 h | 0 h | Completed | [PR #84](https://github.com/brajesh31-dev/schemforge/pull/84) recorded; [PR #85](https://github.com/brajesh31-dev/schemforge/pull/85) dependsOn: F-005-T01 dropped; [PR #88](https://github.com/brajesh31-dev/schemforge/pull/88) ready; [PR #92](https://github.com/brajesh31-dev/schemforge/pull/92) diagram kept; #83 review fixes; [PR #93](https://github.com/brajesh31-dev/schemforge/pull/93) closed |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-026.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-026-T01: [PR #84](https://github.com/brajesh31-dev/schemforge/pull/84) recorded; [PR #85](https://github.com/brajesh31-dev/schemforge/pull/85) dependsOn: F-005-T01 dropped; [PR #88](https://github.com/brajesh31-dev/schemforge/pull/88) ready; [PR #92](https://github.com/brajesh31-dev/schemforge/pull/92) diagram kept; #83 review fixes; [PR #93](https://github.com/brajesh31-dev/schemforge/pull/93) closed · F-026-T02: [PR #84](https://github.com/brajesh31-dev/schemforge/pull/84) recorded; [PR #93](https://github.com/brajesh31-dev/schemforge/pull/93) ready; [PR #94](https://github.com/brajesh31-dev/schemforge/pull/94) wiring&#95;lookup · F-026-T03: [PR #84](https://github.com/brajesh31-dev/schemforge/pull/84) recorded · F-026-T04: [PR #84](https://github.com/brajesh31-dev/schemforge/pull/84) recorded; [PR #85](https://github.com/brajesh31-dev/schemforge/pull/85) left-to-right assumption to confirm · F-026-T05: [PR #89](https://github.com/brajesh31-dev/schemforge/pull/89) recorded; [PR #91](https://github.com/brajesh31-dev/schemforge/pull/91) implemented in schemforge-data, recorded; [PR #95](https://github.com/brajesh31-dev/schemforge/pull/95) implemented, recorded; schemforge-data#24. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-21 |
| Verification | Pending |
| Reviewed | 2026-12-21 |

</details>

---

### <a id="f-005"></a>[✨ F-005](#top)

**Wiring and top view: wiring.json, layout.json, the DIYFPV import and the blueprint_drawing tool**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🔴 Large | 4.5 h agent + 0.75 h owner | [F-004-T01](#f-004-t01) | — | 🤖 | ⏳ 🧑‍🔧 | — |

💻 **→** Next: F-005-T01 — wiring.json and layout.json (stacks, positions m1 to m4); DIYFPV import of the AOS 5 v5.1 build (Implemented; verification pending).

| | |
|---|---|
| **Issue** | The blueprint supplies the drawing for a build's view (owner 2026-12-03): parts, pads, wires and positions. None of it is stored yet, and the AOS 5 v5.1 wiring exists only on the owner's DIYFPV build page. |
| **Reproduce** | No `wiring.json`, `layout.json`, import or `blueprint_drawing` tool exists. |
| **Check** | `wiring.json` (parts, pads with labels, wires pad to pad) and `layout.json` (positions, stacks, motors m1 to m4 in Betaflight order) validate; the AOS 5 v5.1 build is imported from DIYFPV into the private data repository; `blueprint_drawing` returns both; the page shows the wiring and top views. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟡 Medium | <a id="f-005-t01"></a>F-005-T01 — wiring.json and layout.json (stacks, positions m1 to m4); DIYFPV import of the AOS 5 v5.1 build | 2.5 h | 0 h | 2.5 h | Implemented; verification pending | — | [F-005-T02](#f-005-t02), [F-005-T03](#f-005-t03), [F-005-T06](#f-005-t06) | app | 🤖 | [PR #23](https://github.com/brajesh31-dev/schemforge/pull/23) schemas part, aircraft convention; the DIYFPV import is still open; [PR #48](https://github.com/brajesh31-dev/schemforge/pull/48) DIYFPV export and terms checked; the import waits on the owner's saved build page; [PR #70](https://github.com/brajesh31-dev/schemforge/pull/70) skipped again: waits on the owner's saved build page; [PR #74](https://github.com/brajesh31-dev/schemforge/pull/74); [PR #81](https://github.com/brajesh31-dev/schemforge/pull/81) set ready after F-005-T05; [PR #83](https://github.com/brajesh31-dev/schemforge/pull/83) DIYFPV import; layout from --motors |
| 🟡 Medium | <a id="f-005-t02"></a>F-005-T02 — blueprint&#95;drawing read tool and the wiring and top views on the page | 2 h | 0 h | 2 h | Planned | [F-005-T01](#f-005-t01), [F-004-T01](#f-004-t01) | [F-005-T04](#f-005-t04) | app | ⏳ 🤖 | — |
| 🟢 Small | <a id="f-005-t03"></a>F-005-T03 — Owner: check the DIYFPV import of the AOS 5 v5.1 build (stacks, positions m1 to m4) | — | 0 h | 0 h agent + 0.25 h owner | Planned | [F-005-T01](#f-005-t01) | — | app | ⏳ 🧑‍🔧 | [PR #4](https://github.com/brajesh31-dev/schemforge/pull/4) split |
| 🟢 Small | <a id="f-005-t04"></a>F-005-T04 — Owner: check the wiring and top views on the page | — | 0 h | 0 h agent + 0.25 h owner | Planned | [F-005-T02](#f-005-t02) | — | app | ⏳ 🧑‍🔧 | [PR #4](https://github.com/brajesh31-dev/schemforge/pull/4) split |
| 🟢 Small | <a id="f-005-t06"></a>F-005-T06 — Owner: give what the DIYFPV page lacks for AOS 5 v5.1 (title, frame motor offsets, props, battery, stack order) | — | 0 h | 0 h agent + 0.25 h owner | Planned | [F-005-T01](#f-005-t01) | — | app | ⏳ 🧑‍🔧 | [PR #83](https://github.com/brajesh31-dev/schemforge/pull/83) recorded; [PR #86](https://github.com/brajesh31-dev/schemforge/pull/86) owner sources 2026-12-21 recorded |
| 🔴 Large | **Total** | 4.5 h (2 of 6 steps) | 0 h (0 of 6 steps recorded) | 4.5 h agent + 0.75 h owner | 1 of 6 completed | | | | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-005-t05"></a>F-005-T05 — Owner: save the AOS 5 v5.1 DIYFPV build page into the private folder | — | 0 h | Completed | [PR #75](https://github.com/brajesh31-dev/schemforge/pull/75) recorded; [PR #81](https://github.com/brajesh31-dev/schemforge/pull/81) closed: page saved in the private folder |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-005.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-005-T01: [PR #23](https://github.com/brajesh31-dev/schemforge/pull/23) schemas part, aircraft convention; the DIYFPV import is still open; [PR #48](https://github.com/brajesh31-dev/schemforge/pull/48) DIYFPV export and terms checked; the import waits on the owner's saved build page; [PR #70](https://github.com/brajesh31-dev/schemforge/pull/70) skipped again: waits on the owner's saved build page; [PR #74](https://github.com/brajesh31-dev/schemforge/pull/74); [PR #81](https://github.com/brajesh31-dev/schemforge/pull/81) set ready after F-005-T05; [PR #83](https://github.com/brajesh31-dev/schemforge/pull/83) DIYFPV import; layout from --motors · F-005-T03: [PR #4](https://github.com/brajesh31-dev/schemforge/pull/4) split · F-005-T04: [PR #4](https://github.com/brajesh31-dev/schemforge/pull/4) split · F-005-T05: [PR #75](https://github.com/brajesh31-dev/schemforge/pull/75) recorded; [PR #81](https://github.com/brajesh31-dev/schemforge/pull/81) closed: page saved in the private folder · F-005-T06: [PR #83](https://github.com/brajesh31-dev/schemforge/pull/83) recorded; [PR #86](https://github.com/brajesh31-dev/schemforge/pull/86) owner sources 2026-12-21 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### <a id="f-001"></a>[✨ F-001](#top)

**Repository, data store and format: code and data repositories, harness, schemas and validator, AOS 5 v5.1 as the first blueprint**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.5 h agent + 0.25 h owner | — | — | ⏳ | 🧑‍🔧 | — |

🧑 **→** Next: [🧑‍🔧](work/records/F-001.md) F-001-T09 — Owner: hand over the folder of STLs printed for the AOS 5 v5.1 drones (Planned).

| | |
|---|---|
| **Issue** | The F-027-T05 evaluation (coordinator `docs/ideas/blueprints.md`, 2026-12-10) recommends one public repository for the code and one private repository for the blueprint text, with big files outside Git in a folder on the Mac named by SHA-256. There is no folder format, schema or validator yet, and no blueprint. |
| **Reproduce** | Before this record: brajesh31-dev/schemforge and brajesh31-dev/schemforge-data held only an initial commit; no format, schema, validator or blueprint exists. |
| **Check** | Both repositories exist (code public, data private); this repository has the harness, Node 24 TypeScript, CI and a README with 🏗️; schemas and a validator for blueprint, version, BOM, parts by revision and files by hash pass tests with invented data; AOS 5 v5.1 is the first blueprint in the private data repository and validates. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-001-t09"></a>F-001-T09 — Owner: hand over the folder of STLs printed for the AOS 5 v5.1 drones | — | 0 h | 0 h agent + 0.25 h owner | Planned | — | [F-001-T10](#f-001-t10) | designs-and-mcp | [🧑‍🔧](work/records/F-001.md) | [PR #32](https://github.com/brajesh31-dev/schemforge/pull/32) recorded |
| 🟢 Small | <a id="f-001-t10"></a>F-001-T10 — Store the owner's STLs by hash as AOS 5 v5.1's printed TPU parts and link them to version 5.1 | 0.5 h | 0 h | 0.5 h | Planned | [F-001-T09](#f-001-t09) | — | designs-and-mcp | ⏳ 🤖 | [PR #32](https://github.com/brajesh31-dev/schemforge/pull/32) recorded; [PR #86](https://github.com/brajesh31-dev/schemforge/pull/86) owner sources 2026-12-21 recorded |
| 🟢 Small | **Total** | 5.5 h (6 of 10 steps) | 0 h (0 of 10 steps recorded) | 0.5 h agent + 0.25 h owner | 8 of 10 completed | | | | | |

<details><summary>Done steps (8)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-001-t01"></a>F-001-T01 — 🧑 Owner: create the public code repository and the private data repository, or let the agent create them | 0 h | 0 h | Completed | — |
| — | <a id="f-001-t02"></a>F-001-T02 — Harness, Node 24 TypeScript, CI, README with the icon 🏗️ | 1.5 h | 0 h | Completed | [PR #1](https://github.com/brajesh31-dev/schemforge/pull/1) Harness v12.9.2, Node 24 TypeScript scaffold and the plan |
| — | <a id="f-001-t03"></a>F-001-T03 — Schemas and a validator for blueprint, version, BOM, parts by revision and files by hash; tests with invented data | 2 h | 0 h | Completed | [PR #20](https://github.com/brajesh31-dev/schemforge/pull/20) implemented; awaiting CI; [PR #34](https://github.com/brajesh31-dev/schemforge/pull/34) closing sweep 2026-12-14 |
| — | <a id="f-001-t04"></a>F-001-T04 — AOS 5 v5.1 as the first blueprint: the agent derives the model's BOM by reading 🚁 FPVBuddy's 3 drones and enters it here | 1 h | 0 h | Completed | [PR #30](https://github.com/brajesh31-dev/schemforge/pull/30) owner answers 2026-12-14 recorded; [PR #31](https://github.com/brajesh31-dev/schemforge/pull/31) owner answers 2026-12-14 recorded; [PR #36](https://github.com/brajesh31-dev/schemforge/pull/36) files may be empty; AOS 5 v5.1 BOM data in schemforge-data#5 |
| — | <a id="f-001-t05"></a>F-001-T05 — Owner: upload the AOS 5 mounting technical drawing (an image) | — | 0 h | Completed | [PR #4](https://github.com/brajesh31-dev/schemforge/pull/4) split; [PR #30](https://github.com/brajesh31-dev/schemforge/pull/30) owner answers 2026-12-14 recorded; [PR #86](https://github.com/brajesh31-dev/schemforge/pull/86) owner sources 2026-12-21 recorded |
| — | <a id="f-001-t06"></a>F-001-T06 — Reconcile to Harness 13.1.1 with built backlog views | — | 0 h | Completed | [PR #7](https://github.com/brajesh31-dev/schemforge/pull/7) Harness reconcile to 13.1.1 |
| — | <a id="f-001-t07"></a>F-001-T07 — Give schemforge-data a format and validation check in CI (JSON schema plus Prettier) | — | 0 h | Completed | [PR #18](https://github.com/brajesh31-dev/schemforge/pull/18) recorded; [PR #25](https://github.com/brajesh31-dev/schemforge/pull/25) recorded |
| — | <a id="f-001-t08"></a>F-001-T08 — Store the AOS 5 mounting drawing by hash, link it to version 5.1 and add its screws, standoffs, straps and wires to the BOM | 0.5 h | 0 h | Completed | [PR #30](https://github.com/brajesh31-dev/schemforge/pull/30) owner answers 2026-12-14 recorded; [PR #31](https://github.com/brajesh31-dev/schemforge/pull/31) owner answers 2026-12-14 recorded; [PR #86](https://github.com/brajesh31-dev/schemforge/pull/86) owner sources 2026-12-21 recorded; [PR #89](https://github.com/brajesh31-dev/schemforge/pull/89) set ready; [PR #91](https://github.com/brajesh31-dev/schemforge/pull/91) implemented in schemforge-data, recorded; [PR #95](https://github.com/brajesh31-dev/schemforge/pull/95) closed, recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-001.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-001-T02: [PR #1](https://github.com/brajesh31-dev/schemforge/pull/1) Harness v12.9.2, Node 24 TypeScript scaffold and the plan · F-001-T03: [PR #20](https://github.com/brajesh31-dev/schemforge/pull/20) implemented; awaiting CI; [PR #34](https://github.com/brajesh31-dev/schemforge/pull/34) closing sweep 2026-12-14 · F-001-T04: [PR #30](https://github.com/brajesh31-dev/schemforge/pull/30) owner answers 2026-12-14 recorded; [PR #31](https://github.com/brajesh31-dev/schemforge/pull/31) owner answers 2026-12-14 recorded; [PR #36](https://github.com/brajesh31-dev/schemforge/pull/36) files may be empty; AOS 5 v5.1 BOM data in schemforge-data#5 · F-001-T05: [PR #4](https://github.com/brajesh31-dev/schemforge/pull/4) split; [PR #30](https://github.com/brajesh31-dev/schemforge/pull/30) owner answers 2026-12-14 recorded; [PR #86](https://github.com/brajesh31-dev/schemforge/pull/86) owner sources 2026-12-21 recorded · F-001-T06: [PR #7](https://github.com/brajesh31-dev/schemforge/pull/7) Harness reconcile to 13.1.1 · F-001-T07: [PR #18](https://github.com/brajesh31-dev/schemforge/pull/18) recorded; [PR #25](https://github.com/brajesh31-dev/schemforge/pull/25) recorded · F-001-T08: [PR #30](https://github.com/brajesh31-dev/schemforge/pull/30) owner answers 2026-12-14 recorded; [PR #31](https://github.com/brajesh31-dev/schemforge/pull/31) owner answers 2026-12-14 recorded; [PR #86](https://github.com/brajesh31-dev/schemforge/pull/86) owner sources 2026-12-21 recorded; [PR #89](https://github.com/brajesh31-dev/schemforge/pull/89) set ready; [PR #91](https://github.com/brajesh31-dev/schemforge/pull/91) implemented in schemforge-data, recorded; [PR #95](https://github.com/brajesh31-dev/schemforge/pull/95) closed, recorded · F-001-T09: [PR #32](https://github.com/brajesh31-dev/schemforge/pull/32) recorded · F-001-T10: [PR #32](https://github.com/brajesh31-dev/schemforge/pull/32) recorded; [PR #86](https://github.com/brajesh31-dev/schemforge/pull/86) owner sources 2026-12-21 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### <a id="f-009"></a>[✨ F-009](#top)

**First fixed-wing draft blueprint: Gremlin 640 mm plank, two owner decisions open**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 1.25 h owner | — | — | — | ⏳ 🧑‍🔧 | 🤔 |

🧑 **→** Next: [🤔](work/records/F-009.md#decision-gremlin-choices) F-009-T02 — Owner: pick the motor model and DJI O3 or O4 Pro (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-14 in chat, on the first fixed-wing build: "can be a good draft." The design (a 640 mm FPV plank printed in LW-PLA, Stage 1 of the coordinator idea docs/ideas/solar-patrol-wing.md) had no blueprint; its parts, physics estimates and open choices lived only in chat. |
| **Reproduce** | Look for the 640 mm plank's parts list, power estimates or open choices in schemforge-data: none is there before 2026-12-14. |
| **Check** | F-009-T01 the draft (v0.1: parts list, physics estimates marked as estimates, bench and CG checks before first flight) is in the private schemforge-data under blueprints/gremlin-640; T02 the owner picks the motor model and DJI O3 or O4 Pro (firmware and board answered 2026-12-14), and v0.1 records the answers; T03 the first mission flight on ArduPlane, after the maiden flight |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-009-t02"></a>F-009-T02 — Owner: pick the motor model and DJI O3 or O4 Pro | — | 0 h | 0 h agent + 0.25 h owner | Planned | — | [F-009-T03](#f-009-t03) | designs-and-mcp | [🤔](work/records/F-009.md#decision-gremlin-choices) | [PR #10](https://github.com/brajesh31-dev/schemforge/pull/10) recorded; [PR #11](https://github.com/brajesh31-dev/schemforge/pull/11) board choice note; [PR #17](https://github.com/brajesh31-dev/schemforge/pull/17) firmware and board answer |
| 🟢 Small | <a id="f-009-t03"></a>F-009-T03 — Owner: fly the first ArduPlane mission, after the maiden flight | — | 0 h | 0 h agent + 1 h owner | Planned | [F-009-T02](#f-009-t02) | — | designs-and-mcp | ⏳ 🧑‍🔧 | [PR #17](https://github.com/brajesh31-dev/schemforge/pull/17) recorded |
| 🟢 Small | **Total** | 1 h (1 of 4 steps) | 0 h (0 of 4 steps recorded) | 1.25 h owner | 2 of 4 completed | | | | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-009-t01"></a>F-009-T01 — The draft blueprint gremlin-640 v0.1 in schemforge-data | — | 0 h | Completed | [PR #10](https://github.com/brajesh31-dev/schemforge/pull/10) recorded |
| — | <a id="f-009-t04"></a>F-009-T04 — Store the Gremlin 1 Release 2 STLs by hash as gremlin-640 v0.1's printed parts and link them to v0.1 | 1 h | 0 h | Completed | [PR #86](https://github.com/brajesh31-dev/schemforge/pull/86) owner sources 2026-12-21 recorded; [PR #89](https://github.com/brajesh31-dev/schemforge/pull/89) set ready; [PR #91](https://github.com/brajesh31-dev/schemforge/pull/91) implemented in schemforge-data, recorded; [PR #95](https://github.com/brajesh31-dev/schemforge/pull/95) closed, recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-009.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-009-T01: [PR #10](https://github.com/brajesh31-dev/schemforge/pull/10) recorded · F-009-T02: [PR #10](https://github.com/brajesh31-dev/schemforge/pull/10) recorded; [PR #11](https://github.com/brajesh31-dev/schemforge/pull/11) board choice note; [PR #17](https://github.com/brajesh31-dev/schemforge/pull/17) firmware and board answer · F-009-T03: [PR #17](https://github.com/brajesh31-dev/schemforge/pull/17) recorded · F-009-T04: [PR #86](https://github.com/brajesh31-dev/schemforge/pull/86) owner sources 2026-12-21 recorded; [PR #89](https://github.com/brajesh31-dev/schemforge/pull/89) set ready; [PR #91](https://github.com/brajesh31-dev/schemforge/pull/91) implemented in schemforge-data, recorded; [PR #95](https://github.com/brajesh31-dev/schemforge/pull/95) closed, recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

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
