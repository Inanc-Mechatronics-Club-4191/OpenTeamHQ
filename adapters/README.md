# Pluggable Adapters — The 3-Mode Degradation Contract

Every skill in OpenTeamHQ refers to **abstract capability intents** (such as `memory.read`, `mail.draft`, `cad.export_bom`, or `frc.lookup_team`) rather than hardcoding one vendor. Your active bindings are generated into `.agents/adapters.md` from `team-hq.yaml` whenever you run `npm run build`.

## The Three Execution Modes
Every external tool integration degrades cleanly across three modes so school IT filters, missing API keys, or different operating systems never block your team:

| Mode | Name | How It Works | When to Use |
| :--- | :--- | :--- | :--- |
| **Mode A** | **Live Connector (MCP / Native Plugin)** | AI directly calls a configured MCP server or built-in IDE connector (e.g., GitHub MCP, Onshape Labs MCP, TBA MCP, Notion MCP). | When your harness supports MCP and school IT allows the connection. |
| **Mode B** | **Local Sync / CLI / Helper Script** | Uses zero-OAuth desktop sync folders (OneDrive/Drive/Nextcloud), standard CLIs (`gh`), CAD export macros (`.bas`/`.iLogicVb`), `.eml` draft files, or `frc_fetch.py`. | **Sweet spot for most school Windows/Mac/Linux PCs** — bypasses K-12 third-party OAuth blocks completely. |
| **Mode C** | **Zero-IT Manual / File-Drop Fallback** | Agent reads pasted text or exported CSV/PDF/PNG files dropped in `raw/` and outputs clean copy-paste cards or Markdown tables. | Guaranteed baseline on locked-down networks, web-chat tools, or offline competition pits. |

## Available Adapter Guides & Helpers
- **Knowledge & Cloud Drives:** [`adapters/drive-knowledge.md`](./drive-knowledge.md)
- **Email & Team Comms:** [`adapters/email-comms.md`](./email-comms.md) + [`adapters/email/make-eml-draft.mjs`](./email/make-eml-draft.mjs)
- **Chat & Task Trackers:** [`adapters/chat-tasks.md`](./chat-tasks.md)
- **3D CAD Workflows:** [`adapters/cad/README.md`](./cad/README.md) + [`solidworks-export-bom.bas`](./cad/solidworks-export-bom.bas) + [`inventor-export-bom.iLogicVb`](./cad/inventor-export-bom.iLogicVb)
- **Inventory & Procurement:** [`adapters/inventory.md`](./inventory.md)
- **FRC Strategy & Scouting Data:** [`adapters/frc/README.md`](./frc/README.md) + [`adapters/frc/frc_fetch.py`](./frc/frc_fetch.py)
- **Community & Official MCP Presets:** [`adapters/mcp-presets.json`](./mcp-presets.json)
