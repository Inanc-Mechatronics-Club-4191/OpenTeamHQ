# Pluggable Adapters: The 3-Mode Degradation Contract

Every skill in OpenTeamHQ refers to abstract capability intents (such as `memory.read`, `mail.draft`, `cad.export_bom`, or `frc.lookup_team`) rather than hardcoding one vendor. Your active bindings are generated into `.agents/adapters.md` from `team-hq.yaml` whenever you run `npm run build`.

## The Three Execution Modes
Every external tool integration degrades cleanly across three modes so school IT filters, missing API keys, or different operating systems never block your team:

| Mode | Name | How It Works | When to Use |
| :--- | :--- | :--- | :--- |
| **Mode A** | **Live Connector (Native / MCP)** | AI tool uses a built-in native connector or a configured MCP server (such as `google-workspace-mcp`, `google-workspace-cli` `gws`, `ms-365-mcp-server`, GitHub MCP, Onshape Labs MCP, TBA MCP, Notion MCP). | When your AI tool supports connectors or MCP and school IT allows access. |
| **Mode B** | **Local Sync / CLI / Helper Script** | Uses zero-OAuth desktop sync folders (OneDrive/Drive/Nextcloud), built-in `imap_draft_sync.py` or `gmail-apps-script-draft-helper.gs`, `.eml` draft files, CAD export macros (`.bas`/`.iLogicVb`), or `frc_fetch.py`. | Best fit for school Windows/macOS/Linux PCs where third-party K-12 OAuth is restricted. |
| **Mode C** | **Zero-IT Manual / File-Drop Fallback** | AI reads pasted text or exported CSV/PDF/PNG files dropped in `raw/` and outputs clean copy-paste cards or Markdown tables. | Guaranteed baseline on locked networks, web-chat tools, or offline competition pits. |

## Available Adapter Guides and Helpers
- **Knowledge and Cloud Drives:** [`adapters/drive-knowledge.md`](./drive-knowledge.md)
- **Email and Team Comms:** [`adapters/email-comms.md`](./email-comms.md) + [`adapters/email/imap_draft_sync.py`](./email/imap_draft_sync.py) + [`adapters/email/gmail-apps-script-draft-helper.gs`](./email/gmail-apps-script-draft-helper.gs) + [`adapters/email/make-eml-draft.mjs`](./email/make-eml-draft.mjs)
- **Chat and Task Trackers:** [`adapters/chat-tasks.md`](./chat-tasks.md)
- **3D CAD Workflows:** [`adapters/cad/README.md`](./cad/README.md) + [`solidworks-export-bom.bas`](./cad/solidworks-export-bom.bas) + [`inventor-export-bom.iLogicVb`](./cad/inventor-export-bom.iLogicVb)
- **Inventory and Procurement:** [`adapters/inventory.md`](./inventory.md)
- **FRC Strategy and Scouting Data:** [`adapters/frc/README.md`](./frc/README.md) + [`adapters/frc/frc_fetch.py`](./frc/frc_fetch.py)
- **Community and Official MCP Presets:** [`adapters/mcp-presets.json`](./mcp-presets.json)
- **API Keys, App Passwords, and Credential Setup:** [`adapters/API_KEY_GUIDE.md`](./API_KEY_GUIDE.md)
