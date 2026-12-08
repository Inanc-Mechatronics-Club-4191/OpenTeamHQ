# Active Tool Adapters: Team 0000

> Auto-generated from `team-hq.yaml` by `npm run build`. Keep vendor tool names out of skill files; bind them here.

| Capability Intent | Configured Provider | Active Mode | Execution and Safety Contract |
| :--- | :--- | :--- | :--- |
| `memory.read` / `memory.write` | git-markdown | Mode B (Local Sync / CLI / Macro) | Canonical files live in `knowledge/` (`[[wikilinks]]` + CSV) |
| `drive.search` / `drive.read` | google-drive | Mode C (Zero-IT Copy-Paste / File-Drop) | See `adapters/drive-knowledge.md` (Mode B desktop sync bypasses K-12 OAuth blocks) |
| `mail.draft` / `mail.search` | gmail | Mode C (Zero-IT Copy-Paste / File-Drop) (**draft-only**) | NEVER auto-send; always include YPP two-deep mentor CC. See `adapters/email-comms.md` |
| `chat.digest` / `chat.draft` | discord | Mode C (Zero-IT Copy-Paste / File-Drop) | Public channels only; never scrape student DMs or personal phones |
| `tasks.list` / `tasks.add` | markdown-open-loops | Mode C (Zero-IT Copy-Paste / File-Drop) | Mirror active blockers and mentor decisions into `knowledge/open-loops.md` |
| `cad.review` / `cad.export_bom` | onshape | Mode C (Zero-IT Copy-Paste / File-Drop) | Universal drop folder: `raw/cad/<subsystem>/` (`bom.csv`, `specs.md`, `views/*.png`) |
| `inventory.read` / `inventory.order` | csv-in-git | Mode B (Local Sync / CLI / Macro) | Rule: blank quantity = unverified (`blank ≠ zero`) |
| `frc.lookup_team` / `frc.event` | tba-statbotics | Mode B (Local Sync / CLI / Macro) | Offline pit cache in `knowledge/sources/frc/` (`adapters/frc/frc_fetch.py`); observe E301/R707 |

- **Configured MCP Presets:** _None configured (using built-in AI tool plugins and/or zero-dependency Mode B/C workflows)_
- **Fallback Guarantee:** If a Mode A connector is unavailable or blocked by school IT, fall back to Mode B (local script or sync) or Mode C (copy-paste or `raw/` drop) so students keep working.
- **Approval Gate Invariant:** External messages, public posts, and purchases require explicit authorized sign-off in every mode. Scheduled or unattended runs ALWAYS stay strictly `draft-only`, and `imap_draft_sync.py` stays physically draft-only (live sending runs only via a connected native mail plugin or Mode A MCP under `approved-send`).
