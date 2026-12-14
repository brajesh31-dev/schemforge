# Closed backlog — 2026

Closed records, moved from the [active backlog](../BACKLOG.md) with their full history. Dated evidence, not current status.

<!-- archive-recap:start -->
## Weekly closure recaps

Closed records in this archive, grouped by closing date (Monday–Sunday). Links open the first section for that week; current status stays in the active backlog.

| Closing week | Features closed | Bugs closed |
|---|---:|---:|
| [2026-12-14 – 2026-12-20](#archive-week-2026-12-14) | 3 | 0 |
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
