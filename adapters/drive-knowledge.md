# Knowledge and Cloud Drive Adapters

Canonical team memory always lives in plain Markdown and CSV under `knowledge/`. Pair it with whichever cloud drive or wiki your team already uses.

## Four Real Drive and Workspace Paths

1. **Built-In Native AI Tool Connector (Fastest Mode A):** Check first whether your AI tool already has an enabled Google Drive or OneDrive connector (such as Codex / ChatGPT Connectors, Antigravity Marketplace Google Drive/Docs/Sheets plugins, or Claude native connectors [18+]).
2. **Mode A Verified MCP or CLI Presets (`adapters/mcp-presets.json`):** Enable `google-workspace-mcp` (`@dguido/google-workspace-mcp`), `google-workspace-cli` (`gws` from `@googleworkspace/cli`), `ms-365-mcp-server` (`@softeria/ms-365-mcp-server --org-mode`), `notion`, or `basic-memory-local`.
3. **Mode B Local Desktop Sync (Zero OAuth App Required):** Sync a local team folder with Google Drive for Desktop, OneDrive Desktop (bypasses school M365 Entra ID admin consent), Nextcloud, or Obsidian directly over `knowledge/`.
4. **Mode C Zero-IT Manual Drop:** Export documents or spreadsheets into `knowledge/sources/` or `raw/exports/` and paste relevant excerpts into chat.

## Provider Matrix

| Provider | Mode A (Native Connector / MCP) | Mode B (Local Sync / CLI) | Mode C (Zero-IT Manual) | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Plain Git Markdown** (Default) | Local filesystem or `github` MCP | Git, GitHub Desktop, or IDE | GitHub browser editor | Zero infrastructure, zero cost, 100% portable |
| **Obsidian** | Filesystem or Obsidian Local REST MCP | Open `knowledge/` directly as an Obsidian vault | Edit `.md` files directly | Native `[[wikilinks]]` and graph view with zero migration |
| **Basic Memory MCP** | `basic-memory-local` (`uvx basic-memory mcp`) or `basic-memory-http` | Indexes `knowledge/` Markdown directly (bidirectional human + AI edits) | Read/write `knowledge/*.md` directly | Export tokens via env vars; never commit bearer tokens |
| **Google Drive / Docs** | Native AI tool connector, `google-workspace-mcp`, or `google-workspace-cli` (`gws`) | Google Drive for Desktop sync or `gmail-apps-script-draft-helper.gs` Drive export | Export snapshots into `knowledge/sources/drive/` | Google Workspace for Education `<18` blocks unconfigured third-party OAuth (`Error 400: access_not_configured`). Use Mode B/C or `docs/IT_ADMIN_LETTER.md` |
| **OneDrive / SharePoint (M365)** | Native AI tool connector or `ms-365-mcp-server` (`--org-mode`) | OneDrive Desktop sync folder (works without Entra ID admin consent) | Upload/download Markdown or CSV via browser | Best Windows school-lab pattern when M365 admin consent is restricted |
| **Notion** | Official `notion` MCP (`@notionhq/notion-mcp-server`) | Export Markdown/CSV into `knowledge/sources/notion/` | Paste Markdown directly (Notion parses Markdown natively) | Keep durable club decisions in `knowledge/decisions/` |
| **Nextcloud / Dropbox** | Community Nextcloud/WebDAV MCP | Nextcloud or Dropbox desktop sync folder | Browser upload/download | Good fit for self-hosted or European GDPR teams |
