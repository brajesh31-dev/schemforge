# Reconciliation log 2026

Append-only: each backlog reconciliation adds one entry (newest last); the backlog header is generated from the newest.

## 2026-12-10 — main `5628aac`

First ledger: harness v12.9.2 applied on `chore/harness-and-plan` with an empty Node 24 TypeScript scaffold (F-001-T02), and the plan of the F-027-T05 evaluation recorded as F-001 to F-005 (owner 2026-12-10: "blueprints all yes"); F-001-T01 closed (both repositories created), the rest planned.

## 2026-12-13 — main `ab6017d`

Health sweep #8: PRs #1–#5 (4) merged with no failing check; 1 implemented steps closed on green main CI. Harness reconcile not done here.

[#8](https://api.github.com/repositories/1491672653/pulls/8), records only, solution health sweep of 2026-12-13 on main `ab6017d`: the CI of every PR merged since the previous entry was read (none failed).

Closed, each with its PRs and the green main run of its last PR's landing commit on the step: F-001-T02.

## 2026-12-14 — main `dfbeb84`

Reconciliation sweep #15: PRs #6–#14 (9) merged on green CI; 5 implemented steps closed, F-010, F-011 and F-012 archived.

PRs and records: #6: F-004; #7: F-001; #8: records-only health sweep, no record; #9: F-002, F-012; #10: F-009; #11: F-009; #12: F-001, F-010; #13: F-001, F-011; #14: F-012.

Closed: F-001-T06 (#7), F-009-T01 (schemforge-data#2 merged 2026-12-13, the draft blueprint on its main), F-010-T01 (#12), F-011-T01 (#13), F-012-T01 (#14). No step stays planned with merged work: #9 only recorded F-002-T03 and #11 only noted F-009-T02, the owner's open choice.

## 2026-12-15 — merge train #46

Merge train #46: #45, #42, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-15 — merge train #50

Merge train #50: #49, #48, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-15 — main `f1b8149`

Closed F-016 (F-016-T01) on its merged PR #41 and green CI: the 14.2.2 reconcile is on main. Closed in #53, the 14.4.0 reconcile, because `check:overlap` read the two reconcile steps as alike.

## 2026-12-15 — main `b27abad`

Closed F-017 (F-017-T01) on its merged PR #53 and green CI: the 14.4.0 reconcile is on main. Closed in the 14.5.0 reconcile (F-018), because `check:overlap` reads the two reconcile steps as alike.

## 2026-12-15 — main `9807962`

Closed F-018 (F-018-T01) on its merged PR #54: the 14.5.0 reconcile is on main. Closed in the 14.5.1 reconcile (F-019), because `check:overlap` reads the two reconcile steps as alike.

## 2026-12-15 — main `ba4ccf7`

Closed F-019 (F-019-T01) on its merged PR #55: the 14.5.1 reconcile is on main. Closed in the 14.5.2 reconcile (F-021), because `check:overlap` reads the two reconcile steps as alike.

## 2026-12-15 — main `d058780`

Harness 14.5.2 -> 14.6.1 reconciled (F-022, PR #62), no conflicts; B-002-T01 done on the same branch.

Closed F-021 (F-021-T01) on its merged PR #57 and green CI, because `check:overlap` reads the two reconcile steps as alike. B-002-T01: `src` back in `conventions.sourceDirs`, `conventions.publicEntries` names `src/index.ts`.

## 2026-12-15 — merge train #64

Merge train #64: #43, #44, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-16 — main `e6d8cfe`

Harness 14.6.1 -> 14.8.0 reconciled (F-023, PR #65), no conflicts: lander and new.mjs copied, records-json.md added, CI concurrency block, liveIndex.repo set.

Closed F-022 (F-022-T01, F-022-T02) on its merged PR #62 and green main CI, because `check:overlap` reads the two reconcile steps as alike.

## 2026-12-16 — main `77b53e4` (closing sweep)

PR #66.

Closing sweep of the night: main CI is green on every completed run since 2026-12-13 (56 of 56, no failure or rerun), so no flake history blocks a closure. Closed 15 steps on their merged PRs and the tests or CI steps each names: B-001-T01 (#38), B-002-T01 (#62), F-001-T04 (#36, schemforge-data#5), F-001-T07 (schemforge-data#6), F-002-T02 (#35), F-002-T03 (#43), F-002-T04 (#52), F-004-T06 (#45), F-006-T02 (#44), F-006-T03 (#33), F-007-T01 (#49, schemforge-data#7), F-007-T02 (#56, schemforge-data#8), F-008-T03 (#45), F-008-T04 (#37), F-020-T01 (#58), and F-023-T01 (#65). Closed records: B-001, B-002, F-002, F-007, F-020, F-023.

Kept implemented, each waits on the owner or on a step that is not done: F-003-T02 (restore drill, and the plist is not on the Mac, B-003-T01), F-003-T04 (its acceptance says the plist is on the Mac; B-003-T01 writes it), F-008-T01 (spans F-008-T02, the owner's OK of each file moved).

## 2026-12-16 - Harness 14.8.1

Patch reconcile 14.8.0 -> 14.8.1 (lane HP, B-195, #68): tools/work-items.mjs copied from the v14.8.1 tag; .harness.json lists records-json.md as adapted and parallel-work-tasks.md as copied. Maintenance review recorded; check-harness --strict matches v14.8.1.

## 2026-12-16 — main `9026a9c`

Closing sweep #69, records only: F-003-T06 closed on #67 (green CI, design review recorded, wired in src/mcp.ts); F-013, F-014 and F-015 archived (all steps already closed).

F-003-T04 (the plist is not on the Mac, B-003-T01) and F-008-T01 (spans F-008-T02 and T03) stay implemented with dated notes; F-003-T02 waits on the owner's restore drill.

## 2026-12-20 — main `34a61f6`

Since 9026a9c: #69, #70 and #71 merged, records and docs only, CI green. Full audit docs/audits/2026-12-20-full.md (B-005-T01): B-006 and B-007 opened, F-001 evidence archived, coverage table regenerated.

## 2026-12-21 — main `6a297c6`

PR #79, records only. Since 34a61f6: #75, #74 and #73 merged on green CI (#75: B-005 audit evidence; #74: F-005-T01 records; #73: F-025 records). Main CI green on every completed run since 2026-12-16 (11 of 11), so no flake history blocks a closure.

Closed B-005 (B-005-T01) on #75: check:audits reports every area fresh, the scheduled Maintenance freshness run 50640796970 (2026-12-20) is green after the two failures this bug recorded (12-18, 12-19), PR CI green again on #73 and #74.

Kept implemented: F-003-T02 (the owner's restore drill, F-003-T03), F-003-T04 (the plist is still not in ~/Library/LaunchAgents, checked 2026-12-21; B-003-T01 writes it), F-008-T01 (spans F-008-T02, the owner's OK of each file moved). No audit due (all eight areas fresh from 2026-12-20). Harness template v14.9.0 is out (project on v14.8.1): not reconciled in this records PR.

## 2026-12-21 — merge train #82

Merge train #82: #81, #80, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-21 — merge train #87

Merge train #87: #85, #86, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-21 — merge train #90

Merge train #90: #88, #89, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.
