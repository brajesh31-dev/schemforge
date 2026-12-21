## Project conventions (SchemForge)

The project is **SchemForge** 🏗️: designs, builds and ideas in one place. A **blueprint** is a versioned design (a parts list, part files by revision, print profiles, wiring, a top-view layout and notes), for example AOS 5 v5.1; a **build** made from it (Smoke, Supernova, Butter) lives in 🚁 FPVBuddy, never here. 𖣂 NERV reads blueprints over MCP read tools (`blueprint_lookup`, `part_file`, `blueprint_drawing`) to print a part or draw a drone. The repository is `https://github.com/brajesh31-dev/schemforge` (public); the default branch is `main`. It is Node 24 native TypeScript (type stripping: `.ts` files run as they are, no build step), with an MCP server on the Mac like FPVBuddy's planned (F-002); the Angular shell uses 🧱 Bricks (F-004) and deploys to https://brajesh31-dev.github.io/schemforge/.

### Architecture

- This repository holds the **code only**: the folder format, its schemas and validator (F-001-T03), the read and write tools (F-002, F-003) and later the page. The owner's blueprint text (`blueprint.json`, `bom.json`, `wiring.json`, `layout.json`, Markdown notes) lives in the private repository `brajesh31-dev/schemforge-data`; big files (STL, 3MF, STEP, GLB, PDFs, photos) live outside Git in a folder on the Mac, named by SHA-256 (owner 2026-12-10, Q1a).
- `src/` is plain TypeScript run by Node 24 directly (`erasableSyntaxOnly`: no enums, namespaces or parameter properties); tests in `test/` run with `node --test`.
- A blueprint stores the drawing, never a build's state: a damaged part is a crash in 🚁 FPVBuddy, drawn on the blueprint's drawing by FPVBuddy's view.
- A file is never overwritten: a new upload is a new hash and a new part revision; deleting bytes for good is a purge the owner approves on a NERV card (F-003-T01).
- **Bricks first** for every UI part (drop zone, 3D viewer, pads and wires); a blueprint's free-form board (notes, images, sketches) is a 🗿 Clay board kept in the blueprint's private folder, never a board editor of SchemForge' own.

### Style guide

- Before any UI change (templates, styles, user-facing text) read the style guide with `npm run new -- style-guide`: it prints [docs/STYLE-GUIDE.md](docs/STYLE-GUIDE.md) with the component entries kept one per file in `docs/style-guide/entries/`; its voice, tokens, type and spacing; `var(--…)` tokens, never a new literal colour. A new token or shared component updates it in the same change.

### Adding things

- **A format change** (a field of `blueprint.json`, `bom.json`, a part or a file reference): its schema and the validator first, with tests for valid and invalid invented data; then the docs that describe the format, in the same PR.
- **An MCP tool**: a validated input and output, a test across the tool and the store with invented data, and a line in the README; a write tool goes through an approval, as FPVBuddy's writes do.
- **A UI part SchemForge lacks**: a record in 🧱 Bricks first (Bricks first); the SchemForge step names it in `dependsOn` as `bricks:<STEP-ID>`.
- **A UI component or view**: first search the solution's shared UI library, 🧱 Bricks, and this project's own parts (the style guide's Components and UI families). Reuse or extend what exists, in the library first; a project-local copy needs its reason recorded: in the work's record, and in the UI families table.

### Checks before you finish

No branch protection yet: protecting `main` with the `check` job of the `CI` workflow required is an owner setting (asked first). Until then the rules below still apply: never push to `main`, every change goes through a PR. <!-- project -->
Before you open, update or merge a PR, read [pull requests](docs/agents/pull-requests.md).

<!-- safety:start -->
**What the agent does on its own, and what it asks first.** These rules load with this file in every session; the procedures below are read when they apply, never in place of these rules.
- On its own: branch from `main` in a separate `git worktree` (every task, single or parallel: the primary checkout stays on `main` with no edits of its own, because a running service, another session or the owner may rely on it; put worktrees in a sibling directory or under `.claude/worktrees/`; a project names what relies on its primary checkout with a project line), commit, push its branches, open PRs against `main` (then name the PR by its number in the records it touches, and push that before the checks finish), resolve conflicts on its own PRs, land its own PR through the landing queue once every check on it has passed and GitHub can merge it: one lander lands ready PRs in merge trains, one CI run per train ([parallel work](docs/agents/parallel-work.md), "Landing queue"; `node tools/merge-when-green.mjs <PR>…` waits while their checks run, lands the ready ones as trains and names any PR that failed or conflicts, which goes back to its owner; `--one` lands them one at a time, for exceptions), delete merged branches and their worktrees, reconcile and close backlog records.
- Asks first: material changes to an adopted upfront feature plan (BACKLOG-RULES, "Optional upfront feature plans"); a decision or check a record marks 🧑; repository settings (branch protection, required checks, secrets) and dismissing a code-scanning alert; rewriting published history or force-pushing; deleting what it did not create; a harness change it cannot place as project or template ("Changing a harness file").
- Before it ends a session or removes a worktree, it stops every process it started there (tests, watchers, servers, landers such as `merge-when-green`): a process left running holds the folder, the ports and the machine for the next session.
- Never: merge with a failing or pending check, or bypass the branch protection. A project narrows this list with a project line.
- Optional push guard: `node tools/guard.mjs install` makes git refuse a push to `main`, a force-push and an archive rewrite, citing these rules (APPLY.md, "Push guard"; a Claude Code adapter does the same before the command runs, and also refuses an agent briefed without `npm run new -- brief`, a PR updated from `main` and a merge outside the lander). A refused operation the owner approves runs once with `HARNESS_GUARD_ALLOW=<rule>`; never set it without that approval.
- Never remove a safeguard (an ownership, evidence, privacy or safety rule) because it is old or rarely triggered, and never rewrite governing rules unattended: consolidating rules keeps every requirement ([rule review](docs/agents/rule-review.md), "Periodic rule consolidation").
<!-- safety:end -->

```bash
npm run check:freshness   # first, at session start: backlog behind main, merged branches, audit age
npm run lint              # ESLint (typescript-eslint)
npm test                  # node --test on test/*.test.ts (quiet reporter; full report in .test-report.txt)
npm run typecheck         # tsc --noEmit on src/ and test/
npm run coverage          # test with coverage, then the table in docs/agents/coverage.md
npm run check:work        # record and step sources build the ledger
npm run check:fast        # pre-push bundle: format, lint, typecheck, backlog, work, queue, rules, tooling, maintenance <!-- project -->
npm run check:backlog     # active record layout and lifecycle cues
npm run format:check      # formatter (or the script `tooling.format` names); `npm run format` fixes it
npm run check:tooling     # a formatter check and a linter exist and run in CI (required for every stack)
npm run code:map -- <path> # exports with line ranges: read those lines, not the whole file
npm run check:conventions # stack conventions (docs/agents/angular.md) and unused exports
npm run build:web && npm run test:web && npm run test:axe # the page (web/): build, Vitest specs, axe on the build (system Chrome) <!-- project -->
```

- Format and lint in CI too (`check:tooling`; a project with no source code records `tooling.exempt` with its reason).
- A failing test is evidence until shown otherwise: change its expectation only when the requirement deliberately changed, and say which; otherwise fix the code.
- A bug fix starts with a committed test that fails without the fix; the fix never edits that test to pass (BACKLOG-RULES, "A bug fix starts with a failing test").
- Replacing a feature removes its state, helpers and tests too: no dead code.
- Change what the task needs: no reformatting, refactoring or "improvements" of code the task does not touch; record an unrelated problem instead of fixing it.
- Write the least code the agreed outcome needs: no unrequested features, options or configuration, no abstraction with one use, no handling for cases that cannot occur.
- A refactor keeps behaviour: the same tests, unchanged, pass before and after. New input validation comes with tests for the invalid input.

### Changing a harness file

Before editing a file listed in `.harness.json` (`copied`, `forked`, `adapted`, or `.harness.json` itself), decide: this project only, or every project. The edit is the trigger, whatever the request's words: an "allow X" that changes how work is done is a rule.
- **This project only**: content or a setting stays here; a project line in a template section ends with `<!-- project -->`; a changed harness rule is an override (APPLY.md, "Project overrides").
- **Every project**: the template first, then reconcile the harness here (APPLY.md, "Changing the harness from a project").
- **Unsure**: ask the user before editing. Never decide silently. (`check:freshness` lists the harness files a branch changes.)

### Procedures: read before the task

Each procedure is binding when its trigger applies: read it before the task; a short index never defers a requirement. All of them: [procedure index](docs/agents/procedures.md). `npm run check:rules` fails when a never or ask-first rule lives only in a procedure.

| Before you | Read |
|---|---|
| start a session | [session start](docs/agents/session-start.md) |
| open, update or merge a PR | [pull requests](docs/agents/pull-requests.md) |
| change Angular code (`web/`) | [Angular rules](docs/agents/angular.md) <!-- project --> |
| update or close a backlog record | [backlog rules](docs/BACKLOG-RULES.md) (it names the one file a change needs) |
| write or change documentation | [documentation](docs/backlog/documentation.md) |
| change something an output is derived from (generated pages and data, recordings, translations, guides, a value used in two places) | [change impact](docs/agents/change-impact.md); do each row `check:freshness` lists, or record why not |
| change tests or coverage | [coverage guide](docs/agents/coverage-guide.md) |
| switch tasks or hand off context | [task context](docs/agents/task-context.md) |
| work in parallel: claimed tasks, branches, model assignments | [parallel work](docs/agents/parallel-work.md) (claims inside) |
| start, change the phase of or finish a job, when `workUsage.enabled` | [job usage](docs/agents/work-usage.md) (sources, launch, effectiveness inside) |
| reassess architecture or decisions | [architecture review](docs/agents/architecture-review.md) |
| set up the project or change its stack or workflow (capability assessment) | [MCP guidance](docs/agents/mcp.md), "In short" |
| add, configure or rely on an MCP connection, or edit MCP selections | [MCP guidance](docs/agents/mcp.md) (commands inside) |
| work across repositories of a solution | [solution profile](docs/agents/solution-profile.md) (the refresh is the coordinator's: its `docs/SOLUTION.md`) |
| add or use a shared skill | [skills](docs/agents/skills.md) |
| adopt or reconcile the harness, or review maintenance evidence | [maintenance](docs/agents/maintenance.md) |
| change AGENTS.md, CLAUDE.md, BACKLOG-RULES or `docs/backlog/`; measure friction; consolidate rules | [rule review](docs/agents/rule-review.md) |
| run the agent-behaviour checks or measure a rule change, when a runner is set | [behaviour checks](docs/agents/behaviour-checks.md) |
| run an audit, or record its findings or an improvement proposal | [audit](docs/agents/audit.md) ([findings](docs/agents/audit-findings.md)) |

### Testing the joins

- A change that touches how two parts meet gets a test across both, not one per side. Unit tests on each part did not catch the bugs that reached users.

### Known pitfalls

- `docs/BACKLOG.md` is generated: edit the record and step sources in `docs/work/`, then `npm run work:build`.

## Area notes

Before changing an area, read its section in [docs/agents/areas.md](docs/agents/areas.md): the rules and lessons there are as binding as this file.

| Area | Covers |
|---|---|
| Format and validator | `src/`, `test/`: the folder format, schemas and validator (F-001) |
| Repository and harness | `tools/`, `.github/`, `docs/`: checks, CI, backlog sources |

Reviewers: `.claude/agents/mechanical-reviewer.md` (byte copies, version bumps, reformats) and `.claude/agents/design-reviewer.md` (behaviour, design, safety, security).

## Privacy

- Never commit secrets, tokens or personal data. Test data is neutral and invented.
- This repository is public: the owner's blueprints, parts lists, wiring, notes and files never enter it. They live in the private `brajesh31-dev/schemforge-data` and in the Mac files folder; tests and examples use invented data that does not look like the owner's.

## Work tracking

**At the start of every session, before other work, run `npm run check:freshness`** and do what it lists, as [session start](docs/agents/session-start.md) says.

- This backlog owns only this repository's work: reject foreign next actions and closure conditions; a master never waits on what derives from it (BACKLOG-RULES, "One repository, one backlog").
- Keep a confirmed bug, a candidate fix, an unimplemented feature and a completed check distinct: a merge is not verification, a unit test is not a visual, pointer or device check, a green CI run proves only the checks it ran. Archives and audits are dated evidence, not current status.
- Before proposing a new record or step, search the backlogs of the repositories concerned (record and task sources, or the coordinator's live index) and cite the existing ID instead of opening a duplicate; updating a named record needs no search.
- A plan or promise given to the user (steps, a table to build, a later fix) becomes backlog records in the same change, and the reply names them. Nothing promised lives only in the conversation.
- When a request reads two ways that change the result, name both and ask before working; when the choice is cheap to undo, state the assumption in the record and the PR and go on. Never pick silently.
