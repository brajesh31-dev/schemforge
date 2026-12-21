# 🏗️ SchemForge

[Open SchemForge](https://brajesh31-dev.github.io/schemforge/) · [Source](https://github.com/brajesh31-dev/schemforge) · Brajesh Kumar (brajesh31-dev)

The Angular page is a static shell. The MCP server and private designs stay local. Pushes to main deploy the page through GitHub Actions. Run `npm run build:web -- --base-href /schemforge/` to reproduce the Pages build.

[MIT license](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.md)

Designs, builds and ideas in one place. A **blueprint** is a versioned design: its parts list (BOM), part files by revision, print profiles, wiring, a top-view layout and notes, for example AOS 5 v5.1. A **build** is a physical thing made from a blueprint (Smoke, Supernova and Butter are builds of AOS 5 v5.1); builds, their crashes and spares live in 🚁 FPVBuddy, which points each build at its blueprint. 𖣂 NERV reads blueprints through MCP read tools to print a part by chat or draw a drone.

This repository holds the **code**: the folder format, its schemas and validator, the MCP server (Node 24 TypeScript on the Mac, like FPVBuddy's) and an Angular page built from 🧱 [Bricks](https://api.github.com/repositories/1472357225) parts. The owner's blueprints are not here: their text lives in a private data repository and their big files (STL, 3MF, STEP, GLB, PDFs, photos) in a folder on the Mac, outside Git, named by SHA-256. Nothing private is ever copied into this public repository.

The plan, from the evaluation in the coordinator's `docs/ideas/blueprints.md` (F-027-T05, 2026-12-10), is in the [backlog](https://github.com/brajesh31-dev/schemforge/blob/backlog-views/docs/BACKLOG.md): repository, data store and format (F-001), read tools over MCP (F-002), the files folder (F-003), the blueprint page (F-004), wiring and top view (F-005).

## Run it

Node 24 or newer; the TypeScript sources run directly (no build step).

```bash
npm ci
npm test            # unit tests (node --test)
npm run coverage    # tests with coverage, then the table in docs/agents/coverage.md
npm run validate -- <data-folder>  # check a blueprint data folder (the private repository's CI runs this)
npm run check:fast  # format, lint, type check and the backlog and harness checks
```

The page (`web/`, Angular on 🧱 Bricks; one empty blueprint page so far):

```bash
npx ng serve        # the page on http://localhost:4200
npm run build:web   # production build in dist/web
npm run test:web    # Vitest specs
npm run test:axe    # axe on every main route of the build (needs build:web first and Chrome installed)
```

## The folder format

Under a data folder's root: `blueprints/<id>/blueprint.json`, `blueprints/<id>/v<version>/version.json` and `bom.json`, and one `parts/<id>/part.json` library for every blueprint. Schemas: `src/schemas.ts`; folder checks: `src/validate.ts`. A data folder needs at least one of `parts/` and `blueprints/`, so a wrong path fails.

- `blueprint.json` may list its `versions` (the designer's ids, such as `5.1`); `version.json`'s `id` is that id, and its folder is `v<id>`. A version may name its motor `positions` (`m1`…`m4`).
- A BOM row is `{kind: "printed", part: "<id>@<revision>", qty, positions?}` or `{kind: "bought", model, qty, category?, owned?}` (`category` is `fpv`, `rc` or `other`; `owned` is a count of 0 or more, not allowed on an `fpv` or `rc` row: owner 2026-12-10, Q3); a printed row must name a part and revision that exist, and its positions must be the version's.
- A part may name its `side`, `left` or `right` (absent: no side; F-002-T04). A part's `revisions` count up from 1 with no gap; each may name its `material`, a printed part's revision its `printProfile` (the slicer profile's name), and lists `files` as `{sha256: "sha256:<64 hex>", name}`, `name` a plain file name, no hash twice.
- A part's `process` is `printed` (the default when absent) or `milled`. Every revision of a milled part names its `cutFile` (`{sha256, name}`, `name` ending `.dxf` or `.svg`); a printed part has none. The cut file's bytes live in the files folder, named by hash like any other. An upload to a milled part must be a DXF or SVG and becomes the new revision's cut file; unlink never removes a cut file, and a purge card lists the revisions whose cut file it is. A BOM row of kind `printed` must name a printed part; the folder check refuses one that names a milled part.
- A parametric part (F-006-T01) is written as code: a revision may carry `model` `{source: {sha256, name}, parameters: {<name>: <number>}}`, `source` a build123d model (`name` ending `.py`, bytes in the files folder), `parameters` its named dimensions in millimetres (names like Python variables: lowercase, digits, `_`; at least one). The revision's `files` must then include an STL, a 3MF and a STEP export. A milled part's model (a code-CAD carbon plate, F-008-T03) exports its cut file instead: its `files` hold the DXF or SVG that is also its `cutFile`. Any revision may carry `notes`, free text such as a plate's drills and end mill. `examples/bracket.py` is an invented model that reads its parameters and writes the three exports (run with build123d 0.14.0 in F-006-T03; `examples/check_bracket.py` checks its exports). `examples/plate.py` is an invented milled plate that writes its DXF and prints its milling notes; `examples/check_plate.py` checks the outline, that every hole is a drill of the milling workflow (2 or 3 mm) and every window corner at least the 3 mm end mill's radius, and that parameters the workflow cannot cut are refused (both run in CI's `cad` job).
- Milling profiles are data too: `machines/<id>/machine.json` (`name`, `workAreaMm` x, y, z), `tools/<id>/tool.json` (`name`, `kind` `end-mill`, `drill` or `v-bit`, `diameterMm`) and `workflows/<id>/workflow.json` (`name`, `machine`, `material`, and `steps` of `{name, operation: "drill" | "cut", tool}`); a workflow must name a machine and tools that exist, and each `id` matches its folder.
- A version folder may also hold `wiring.json` and `layout.json` (the drawing a build view needs). `wiring.json` is `{schema, parts: [{id, name, pads: [{id, label}]}], wires: [{from, to}]}`; a wire end is `<part id>.<pad id>` and must name an existing pad, the two ends differ, and two pads are joined at most once (either way round); `parts` is not empty. The diagram is kept too (F-026-T01), each field optional: a pad's `side` (`front` or `back`), its `x`, `y` in the part's drawing (x to the right, y down, as the source draws that side), and the `wireColor` and `awg` (a whole number above 0) of the wire soldered to it; a part's `connectors: [{id, kind, side, pads}]` list pads of that part on that side, left to right as the side is drawn, each pad in one connector at most; every pad of a connector has its `x`, and the list runs left to right (no pad left of the one before it). `layout.json` is `{schema, positions: [{id, x, y}], stacks: [{id, parts}]}`: `positions` are exactly `m1` to `m4` in Betaflight order (m1 rear right, m2 front right, m3 rear left, m4 front left), `x`, `y` in millimetres from the frame centre in the aircraft (flight-controller) convention, x forward, y right, z down (owner 2026-12-14; the top view stores no z), each motor in its own quadrant; a stack lists wiring part ids from the bottom up, and each must be in `wiring.json`, which a `layout.json` needs.
- The DIYFPV import (F-005-T01): `node src/diyfpv-cli.ts <saved page.html> <version folder> [--motors <x>,<y>]` reads a DIYFPV builder page the owner saved (DIYFPV has no export, and its terms forbid reproducing its content, so the page stays in the owner's private folder) and writes `wiring.json`: a part per placement, named by its category (`motor-1` to `motor-4` when repeated), its pads with labels and diagram fields, its connectors (the page's ribbons, `connector-1` on, pads sorted left to right; a pad without a position is left out and named) and its wires; a wire to a pad the part lacks, to an unknown placement or with an end missing is skipped and named. The page's canvas is a wiring diagram, not the frame, so `layout.json` is written only with `--motors`, the frame's motor offsets in millimetres (m1 at (-x, y), a symmetric X), with no stacks. Both pass the validator before anything is written, and a symbolic link as the folder or a file to write is refused.
- A version folder may also hold `aero/`: a vortex-lattice model for [AVL](https://web.mit.edu/drela/Public/web/avl/) (`<name>.avl` with its airfoil and body `.dat` files, F-007-T01), with a note in `notes/` saying where its numbers come from, and `aero/inputs.json` `{schema: 1, model, massKg, speedMs, cgXm, cd0, assumptions?}`: the model file, the mass, the cruise speed, the CG (X in the model's axes, metres), the profile drag added to every case, and which of them are assumed until measured (printed in the note as "Assumed until measured"). `node src/aero-cli.ts <version folder>` runs AVL (`avl` on PATH; each session stops after `AVL_TIMEOUT_MS`, default 120 s) and writes `notes/aero-results.md` (F-007-T02): a summary line, the inputs, the trimmed cruise point with the neutral point and static margin, and CL, CD and CM over alpha from −4° to 12°. The note carries a hash of every file in `aero/` and its subfolders (CRLF read as LF in `.avl`, `.dat` and `.json`; a symlink is refused), and the validator fails when they differ: a change to the planform, the airfoils or the inputs needs a rerun.
- A version is `draft` or `frozen`. A frozen `version.json` carries `bomSha256`, the hash of `bom.json`'s bytes, and the validator fails when the BOM no longer matches (owner 2026-12-10, Q2).

## The MCP server

`node src/mcp.ts <data-folder> <files-folder> [<fpvbuddy-mcp-url>]` speaks MCP (JSON-RPC, one message per line) over stdio, with four read tools and four write tools; inputs and outputs are validated and a failure is a tool error:

- `blueprint_lookup {blueprint, version?}`: the version's printed parts (part id, name, revision, count, positions, material) and bought parts; the newest version when `version` is omitted.
- `part_file {blueprint, version?, part?, position?, bytesOf?}`: one printed part's `side` (`left`, `right` or `none`), `printProfile` (the revision's profile name, or `null`) and files, found by part id or name (any case) and/or position `m1` to `m4`; each file's `path` is `<files-folder>/<sha256 hex>.<extension of the file's name>`, the stored file. More than one match is an error that names them.

  Getting the file (F-002-T04, for nerv:F-121-T05): `path` is on the Mac outside 𖣂 NERV's print library, so NERV cannot read it. `bytesOf` names one of the files (any case) and that file comes back with `base64`, its bytes; nothing else is read. The server speaks stdio and has no address, so a URL was not an option. A file larger than 20 MiB (20,971,520 bytes) is an error, `<name> is larger than 20971520 bytes, the most part_file returns`; a file whose bytes are not in the files folder is the error `<name> is not in the files folder`, and a name the revision does not list is an error that lists its files. Errors never name the machine path.
- `wiring_lookup {blueprint, version?, between?: [a, b], connectorsOf?, connector?, side?}` (F-026-T02): the version's `wiring.json`, one question at a time. `between` gives every wire joining two parts, pad to pad, read from the first part to the second (`{part, pad, label, wireColor?, awg?}` at each end); `connectorsOf` gives a part's connectors, `{part, id, kind, side, pads: [{pad, label, wiredTo}]}`, pads left to right as that side is drawn, `side` (`front` or `back`) keeping one side and `connector` one connector (an unknown id is an error that lists the part's connectors); a part with no connector there comes back in `withoutConnector: [{part, side?, order, pads}]`, where `order` says plainly that the pads' left-to-right order is unknown. A part is named by id, name or category (`motor` for `motor-1` to `motor-4`), in any case; an unknown name is an error that lists the parts, and a version without `wiring.json` is an error. For the owner's "mostrami le connessioni tra fc e gps" and "l'alimentazione è il primo da sinistra nell'uart del fc?".
- `bom_check {blueprint, version?}` (F-002-T02): what the version's bought rows still lack. A row with `category` `fpv` or `rc` is checked against 🚁 FPVBuddy's `list_spares` over MCP Streamable HTTP at `<fpvbuddy-mcp-url>` (new plus used spares; a model matches only by the same name, in any case, so a model spelled differently in FPVBuddy shows as missing); the address is FPVBuddy's tailnet one, `https://<tailnet-name>/fpvbuddy/mcp`, because FPVBuddy accepts only that name as Host (plain http is allowed only on this machine, for local servers without that check); any other row against its `owned` count (0 when absent). FPVBuddy is asked only when such a row exists. Printed rows are not checked.

  The answer, the contract 𖣂 NERV reads (nerv:F-159-T07; example: `test/fixtures/bom-check-answer.json`): `{blueprint, version, missing: [{model, need, have, source: "fpvbuddy" | "owned"}], inbox}`. `inbox` is the text of the one inbox item that says what is missing, or `null` when nothing is; NERV delivers it, SchemForge never sends anything itself.

The write tools (F-003-T06, `src/mcp-writes.ts`) run the operations of [the files folder](#the-files-folder). Each is marked destructive (`destructiveHint: true`), so 𖣂 NERV grants it only as `irreversible` and the owner approves every call on a card before NERV makes it; the server trusts the client that started it, so a call that reaches it counts as that yes. Errors never name the machine's folders.

- `upload_file {part, name, base64, material?}`: `uploadFile`; the bytes as base64, at most 20 MiB.
- `unlink_file {part, revision, sha256}`: `unlinkFile`; the bytes stay.
- `purge_file {sha256, refers}`: `purgeFile`; `refers` is the `part@revision` list the owner's card showed, and when the files still naming the hash are not exactly that list nothing is deleted.
- `revise_model {part, changes}`: `reviseModel` with the interpreter named by `BLUEPRINTS_PYTHON` (without it the tool is an error); `changes` maps parameter names to numbers.

`evals/gauntlet/blueprints-v1.json` (F-002-T03) is the Gauntlet pack for `blueprint_lookup` and `bom_check` (`part_file` is nerv:F-120-T21's): each case in Italian and English with the same expected decision, an unclear request expecting `{"action":"ask","need":"blueprint"}` and no call, regression and holdout splits (the holdouts are in a public repository, so contamination-exposed). `evals/gauntlet/tools.json` is the server's `tools/list`, and a test fails when it drifts. `npm run check:gauntlet` validates the pack with `@schemforge/gauntlet-protocol` 0.11.1, vendored in `vendor/` because it is not on the npm registry (as in Grover).

## The files folder

`src/files.ts` (F-003-T01). A part file is stored in the Mac files folder as `<sha256>.<ext>` and never overwritten. Each write takes an approval (`Store.approve`, a card the owner answers) and does nothing without a yes:

- `uploadFile`: stores the bytes under their hash and adds them as the part's next revision; a file with the same hash is kept as it is.
- `uploadModel`: stores a model's source and its STL, 3MF and STEP exports under their hashes and adds them, with the named parameters and optional `notes`, as the part's next revision (a changed parameter is a new revision). For a milled part the exports hold exactly one DXF or SVG, which becomes the revision's cut file. An unlink that would drop one of a model revision's three exports is refused.
- `reviseModel` (F-006-T02): changes named parameters of the latest model revision on request ("arm 5 mm longer"): it checks the names and numbers, runs the stored source through a `RunModel` (`runModelScript(<python>)` runs it as `<python> model.py <out-folder> name=value ...`, the contract of `examples/bracket.py`) and adds the exports as the next revision through `uploadModel`, so the old revision and its files stay and the owner's approval card still comes first. It runs the stored source the part's latest revision names (checked against its hash) with the interpreter given, before the approval card, which covers the new revision, not the run; a run times out after 10 minutes. The MCP write tool is `revise_model` (F-003-T06); the side-by-side page is F-006-T04.
- `unlinkFile`: removes the reference from one revision only; the bytes stay, and a revision keeps at least one file.
- `purgeFile`: deletes the bytes for good, on an owner card that lists the `part@revision` entries still referring to the file.

The MCP write tools that expose these are in [the MCP server](#the-mcp-server) (F-003-T06).

### The nightly copy and the restore drill

`src/backup.ts` and `src/backup-cli.ts` (F-003-T02) copy the files folder to the off-host folder chosen for 🚁 FPVBuddy (Q1b). Each source file is checked against the hash in its name before the copy, and each copy after it; a file already in the target is checked and never overwritten, so a damaged one is reported, not replaced. The command exits 1 and lists the problems when any check fails:

```bash
npm run backup -- backup <files-folder> <off-host-folder>    # the nightly copy
npm run backup -- restore <files-folder> <off-host-folder>   # the restore drill: off-host copy back to the files folder
```

Backup refuses an off-host folder that does not exist (a disk or share not mounted) instead of creating it; restore creates the files folder. Entries that are not stored files are listed as skipped.

The off-host folder is iCloud Drive's `~/Library/Mobile Documents/com~apple~CloudDocs/NERV-backups/blueprints/` (owner 2026-12-14; not encrypted, the files hold no personal data and iCloud Drive encrypts them in transit and at rest; each copy is checked by its hash). The files folder is `~/NERV-files/blueprints/` (owner 2026-12-17; mode 700). F-003-T04 (agent) writes `~/Library/LaunchAgents/io.brajesh31-dev.schemforge-backup.plist` from the job below, with `/Users/<you>` replaced by the home folder, and checks it with `plutil -lint`; it does not load it. F-003-T05 (owner) turns on iCloud Drive if needed and loads it with `launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/io.brajesh31-dev.schemforge-backup.plist`:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>io.brajesh31-dev.schemforge-backup</string>
  <key>WorkingDirectory</key><string>/Users/<you>/Projects/NERV/SchemForge</string>
  <key>ProgramArguments</key><array>
    <string>/opt/homebrew/bin/node</string><string>src/backup-cli.ts</string><string>backup</string>
    <string>/Users/<you>/NERV-files/blueprints</string>
    <string>/Users/<you>/Library/Mobile Documents/com~apple~CloudDocs/NERV-backups/blueprints</string>
  </array>
  <key>StartCalendarInterval</key><dict><key>Hour</key><integer>2</integer><key>Minute</key><integer>30</integer></dict>
  <key>StandardOutPath</key><string>/tmp/schemforge-backup.log</string>
  <key>StandardErrorPath</key><string>/tmp/schemforge-backup.log</string>
</dict></plist>
```

The restore drill is the owner's step (F-003-T03): restore into an empty folder, then run the validator and open a part.

## Where things are

```
src/         the format's schemas and validator, the store and the MCP server
src/mcp.ts   the MCP server (stdio); src/store.ts the read tools it calls
web/         the page: an Angular app on Bricks (web/src), its axe pass (web/e2e)
test/        node --test tests, with invented data only
docs/        backlog, rules, style guide, agent procedures, audits, archive
docs/work/   backlog record and step sources (docs/BACKLOG.md is built from them)
tools/       harness checks and tools (copied from the project harness)
.github/     CI and maintenance workflows, Dependabot
```

## Working on it

- [AGENTS.md](AGENTS.md): how to work in this repository (for people and coding agents), with per-area rules in [docs/agents/areas.md](docs/agents/areas.md).
- [docs/BACKLOG.md](https://github.com/brajesh31-dev/schemforge/blob/backlog-views/docs/BACKLOG.md): current bugs and features, with their status and next action ([rules](docs/BACKLOG-RULES.md)); built from `docs/work/` and published on the `backlog-views` branch, `npm run work:build` writes it locally.
- [docs/STYLE-GUIDE.md](docs/STYLE-GUIDE.md): how the product looks and talks.

## Licence

[MIT](LICENSE).

The optional shared harness can be checked out beside this project with `git clone "$(gh api repositories/1438344167 --jq .clone_url)" ../project-harness`.
