# Chat & Task Tracker Adapters

Keep `knowledge/open-loops.md` as the shared cross-subteam roll-up so PR, CAD, and Software leads always have one place to see blockers and pending mentor approvals.

| Tool | Mode A (Live MCP / Connector) | Mode B (CLI / Export) | Mode C (Zero-IT Manual) |
| :--- | :--- | :--- | :--- |
| **Markdown Open Loops** *(Default)* | Direct file read/write | Git / GitHub Desktop | Edit `knowledge/open-loops.md` directly |
| **GitHub Issues / Projects** | GitHub MCP (`github` preset) | `gh issue list --json number,title,assignees,state` | Copy issue links into `open-loops.md` |
| **Trello / Jira / ClickUp / Linear / Asana** | Official or community MCP server | Export board CSV into `raw/exports/` | Paste top-priority sprint items into `open-loops.md` |
| **Freedcamp** | Browser / API connector (if configured) | Export task CSV into `raw/exports/` | Paste active task links into `open-loops.md` |
| **Slack / Discord** | Official Slack MCP / read-only Discord MCP | Export sanitized thread summary | Paste meeting recap bullets into `raw/comms/` |

## Cross-Tool Sync Rule
When syncing tasks from an external board into `knowledge/open-loops.md`, always record the **source link or ticket ID** so students click back to the authoritative tracker before editing status.
