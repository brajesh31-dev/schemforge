# Closed backlog — 2026

Closed records, moved from the [active backlog](../BACKLOG.md) with their full history. Dated evidence, not current status.

<!-- archive-recap:start -->
## Weekly closure recaps

Closed records in this archive, grouped by closing date (Monday–Sunday). Links open the first section for that week; current status stays in the active backlog.

| Closing week | Features closed | Bugs closed |
|---|---:|---:|
| [2026-12-14 – 2026-12-20](#archive-week-2026-12-14) | 9 | 0 |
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

💻 **→ Human action required: No**<br />Closed 2026-12-16: Closed 2026-12-16: merged in PR #62 (264abf7), CI green on that main commit: the 14.6.1 reconcile is on main.

| | |
|---|---|
| **Issue** | Harness v14.5.3, v14.5.4, v14.6.0 and v14.6.1 (2026-12-15): copied tools read git and gh output over 1 MiB (B-188), record notes and style guide entries are one file each (B-189), parallel-work splits out parallel-work-tasks.md (F-148), and merge-when-green reruns a gate that failed on an unstarted job (B-191). This repository is on 14.5.2, and B-002-T01 needs the check-conventions fix these releases carry. |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update and the adapted files to reconcile by hand |
| **Check** | check-harness --strict matches v14.6.1; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: Closed 2026-12-16: merged in PR #62 (264abf7), CI green on that main commit: the 14.6.1 reconcile is on main. 2026-12-15: opened; first step F-022-T01.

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
