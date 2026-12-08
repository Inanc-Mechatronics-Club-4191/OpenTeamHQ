# Raw Intake Drop Zone (`raw/`)

Drop immutable source artifacts here before running skills to synthesize them into `knowledge/`:
- `raw/cad/` — Exported CAD BOM CSVs, `specs.md`, and isometric/section PNG views (see `raw/cad/README.md`)
- `raw/comms/` — Sanitized email threads or chat recaps (**strip student phone numbers & full names first!**)
- `raw/meetings/` — Raw meeting notes or transcripts before running `session-handoff` / digest
- `raw/scouting/` — Exported match/pit scouting CSVs (ScoutingPASS, QRScout, spreadsheets)
- `raw/exports/` — Board/inventory CSV exports (Sheets, Excel, `cheesy-parts`, `orders.frctools.com`, Trello)
- `raw/private/` — **GITIGNORED** local-only scratch folder for unredacted drafts or `.eml` files that must NEVER be committed!

**Rule:** Never commit passwords, API tokens, student PII, or private Google Drive `resourcekey` links inside `raw/`.
