# Knowledge & Cloud Drive Adapters

Canonical team memory always lives in plain Markdown + CSV under `knowledge/`. You can pair it with whichever drive or wiki your team already uses.

| Provider | Mode A (Live MCP / Connector) | Mode B (Local Sync / CLI) | Mode C (Zero-IT Manual) | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Plain Git Markdown** *(Default)* | Local filesystem / GitHub MCP | Git / GitHub Desktop / IDE | Browser repo editor | Zero infrastructure, zero cost, 100% portable |
| **Obsidian** | Filesystem / Obsidian Local REST MCP | Open `knowledge/` directly as an Obsidian Vault | Copy/edit `.md` files directly | Native `[[wikilinks]]` + graph view with zero migration |
| **Basic Memory MCP** | Local `basic-memory` MCP (`uvx basic-memory mcp`) or optional self-hosted HTTP MCP | Points directly at `knowledge/` (bidirectional human + AI edits + semantic search) | Read/write `knowledge/*.md` directly | Use env vars for tokens; never commit bearer tokens |
| **Google Drive / Docs** | Native IDE/platform Google Drive connector or Google Workspace MCP | Google Drive for Desktop sync folder; export snapshots into `knowledge/sources/drive/` | Paste doc text or upload `TEAM_BRAIN_SNAPSHOT.md` | **K-12 Note:** Google Workspace for Education blocks unconfigured 3rd-party OAuth for `<18` (`Error 400: access_not_configured`). Use Mode B/C or ask IT via `docs/IT_ADMIN_LETTER.md` |
| **OneDrive / SharePoint (M365)** | Microsoft Work IQ / M365 MCP *(requires district Entra ID admin consent)* | **OneDrive Desktop Sync Folder** *(bypasses Entra ID OAuth blocks completely!)* | Upload/download Markdown or CSV files via browser | Best Windows school-lab pattern when M365 admin consent is restricted |
| **Notion** | Official Notion MCP (search pages, read/update databases) | Periodic Markdown/CSV export into `knowledge/sources/notion/` | Paste Markdown directly (Notion parses Markdown natively) | Keep canonical decisions in `knowledge/decisions/` |
| **Nextcloud / Dropbox** | Community Nextcloud/WebDAV MCP | Nextcloud / Dropbox desktop sync folder | Browser upload/download | Great for privacy-focused or self-hosted European teams |
