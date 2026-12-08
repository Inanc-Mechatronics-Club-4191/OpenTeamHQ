# Memory Protocol — OpenTeamHQ

OpenTeamHQ uses a plain-text, zero-lock-in Markdown + CSV knowledge graph that works identically in Git, Obsidian, Basic Memory MCP, cloud-synced folders, and compiled web-chat snapshots.

## 1. Three-Layer Knowledge Architecture
1. **`raw/` (Immutable Intake Drop Zone):** Raw meeting notes, exported CSV BOMs, scouting CSVs, CAD screenshots, and sanitized comms snippets. Never overwrite original drops; add new dated files. Never place unredacted personal data outside `raw/private/` (which is gitignored).
2. **`knowledge/` (Canonical Curated Team Brain):** Structured Markdown files connected via `[[wikilinks]]` plus searchable CSV ledgers (`sponsors/pipeline.csv`, `sponsors/impact-ledger.csv`, `outreach/events.csv`, `inventory/parts.csv`).
3. **`knowledge/sources/` (Read-Only External Mirrors):** Automated or manual caches from The Blue Alliance, Statbotics, Notion, or Drive exports. Treat as read-only inputs; synthesize decisions into `knowledge/` rather than editing mirrors directly.

## 2. File Hygiene & Merge-Conflict Prevention
- **One file per dated event or entity:** Create `knowledge/meetings/YYYY-MM-DD-topic.md` and `knowledge/decisions/D-###-short-slug.md` instead of appending everything to one giant file. This virtually eliminates Git merge conflicts for non-technical students using GitHub Desktop.
- **Always update `knowledge/open-loops.md`** when tasks are created, reassigned, blocked, or closed. Include: Owner (role or `[First Name / Subteam]`), Due Date, Status, and Source Link (`[[filename]]`).
- **Wikilink discipline:** Link related notes with `[[relative-or-basename]]` (e.g., `[[D-001-mentor-approval-gates]]`, `[[team-profile]]`) so Obsidian and Basic Memory build an accurate graph automatically.

## 3. Epistemic & State-Machine Integrity
- **Inventory (`knowledge/inventory/parts.csv`):** A blank `quantity` cell means **unverified**—never treat blank as `0` and never generate a reorder until a student physically checks the bin.
- **Engineering Specs (`knowledge/projects/robot-specs.md`):** Tag every number with its maturity label: `CAD`, `sim`, `bench`, or `on-robot`. Never present a CAD estimate as measured robot weight.
- **Sponsor Pipeline (`knowledge/sponsors/pipeline.csv`):** Enforce the strict state machine:
  `prospect` → `drafted` → `sent` → `form_receipt` | `bounced` → `replied` → `meeting` → `pledged` → `delivered` → `thanked` (or `declined` / `dormant`).
  Never count an automated web-form receipt as a reply, and never count a verbal pledge as delivered funds.
- **Impact Ledger (`knowledge/sponsors/impact-ledger.csv`):** Separate `cash`, `grant`, and `in_kind_fmv`, record FX rate & date for non-USD entries, and tag honest assistance level (`direct_assist` | `workflow_assisted` | `unassisted`).

## 4. Periodic Maintenance
- Run `memory-lint` or `npm run verify` weekly to catch broken `[[wikilinks]]`, stale open loops (>14 days untouched), missing attribution, or accidental secrets/PII.
