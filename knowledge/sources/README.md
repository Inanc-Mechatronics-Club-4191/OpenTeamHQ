# Read-Only External Source Mirrors (`knowledge/sources/`)

This directory stores automated or manual read-only snapshots from external platforms so AI sessions and offline competition pits can reference live facts without fragile API calls:
- `knowledge/sources/frc/` — Offline Statbotics + TBA event/team caches created by `adapters/frc/frc_fetch.py`
- `knowledge/sources/drive/` — Optional read-only Markdown/CSV exports from Google Drive or OneDrive
- `knowledge/sources/notion/` — Optional Notion exports

**Rule:** Do not hand-edit mirrored files; synthesize durable decisions into `knowledge/decisions/`, `knowledge/meetings/`, or [[open-loops]].  
**Related:** [[INDEX]]
