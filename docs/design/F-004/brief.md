# Brief: blueprint page

Drafted 2026-12-15 by 🗿 Clay:F-008-T01. Mock source: [blueprint-page.page.json](blueprint-page.page.json) (Clay page spec, version 1). Every field below was filled from records and docs; the owner was not asked (nothing required was missing).

## Target

🏗️ SchemForge, the blueprint page of F-004 (Angular app in `web/`, route `/`). The page exists only as an empty shell (F-004-T06: header and a Bricks `bx-empty-state`), so this is a new page. Source: F-004 record and steps.

## Design system

🧱 Bricks (`@schemforge/bricks` 0.34.0) parts and tokens; no SchemForge tokens (docs/STYLE-GUIDE.md). Target theme: Bricks' Blueprint theme (bricks:F-053, paper and blueprint blue, typewriter type, technical-drawing lines; owner 2026-12-13 "blueprint style like paper, report, typewriter, technical drawings"), adopted by F-004-T05.

Assumption (2026-12-15, cheap to redo): bricks:F-053-T02 (the Blueprint theme) is still planned (F-053-T01 is open as bricks#331), so this mock renders in Bricks' `base` theme. When the theme is published, the same spec is opened with `--theme blueprint` (Clay takes Bricks' theme list, so after Clay moves to the Bricks release that publishes it; Clay:F-008-T03) and shown to the owner again; the layout and parts do not change.

## Approved mocks nearby

None: no approved mock exists in this repository's docs/design/.

## Inspiration

None beyond the owner's words in Design system.

## Description

The owner's workbench for one design: what it is made of, what to buy, the files of its printed parts, and notes. The owner opens a blueprint to edit its bill of materials (row by row, or by pasting a spreadsheet), write notes in Markdown, drop part files and preview them in 3D, and sketch on its Clay board. Source: F-004 Issue and Check, F-004-T01 to T05.

## Must include

Top to bottom, in one column at both sizes:

1. **Header**: the blueprint's name, its state and revision, and a summary line (parts, files, last save). Bricks `bx-status-row`.
2. **Bill of materials**: one row per part with part, quantity, supplier, link and owned. Bricks `bx-data-table` shows the rows now; editing in place, adding, removing and pasting is bricks:F-067-T01 (proposed `bx-editable-table`).
3. **Notes**: Markdown written and previewed; the card shows a sample note; the editor is bricks:F-067-T02 (proposed `bx-markdown-editor`).
4. **Files**: Bricks `bx-file-drop` (STL, 3MF, GLB, up to 50 MB, several at once), the file list (file, type, size, saved), and the 3D preview with old and new side by side before a replace (F-004-T02; bricks:F-043-T02, proposed `bx-model-viewer`).
5. **Board**: the slot where the blueprint's 🗿 Clay board embeds (Clay:F-002-T04, F-004-T04), saved in the blueprint's private folder.

Sample data shape (invented): a BOM row is `{ part: string, quantity: number, supplier: string, link: string (URL or a file of this blueprint), owned: boolean }`; a file is `{ name, type: "STL" | "3MF" | "GLB", bytes, saved }`. The blueprint in the mock, "Trail rover R2", is invented.

## Must avoid

Real suppliers, prices, private files or the owner's real blueprints; any colour or font outside Bricks tokens; a SchemForge-only component where a Bricks part exists or is recorded.

## Sizes, themes, languages, states

1440 px and 390 px; light and dark; English. State drawn: one blueprint with 8 BOM rows and 3 files. Not drawn yet: empty blueprint (the F-004-T06 empty state), loading, a refused file (bx-file-drop's own message), many rows; named here so the owner can ask for them.

## Accessibility

As Bricks and the style guide: one `h1` for the blueprint name in the built page, each card a `h2` region, the drop zone's real button for the keyboard, axe clean in both modes (F-004-T01, F-004-T05).

## How it is judged

The owner compares five zones between this mock and the built page (Clay's compare, Clay:F-001-T04): header, bill of materials, notes, files (drop zone, list, preview), board slot; at 1440 and 390 px, light and dark. Approval is Clay:F-008-T02 and is recorded in F-004's notes.
