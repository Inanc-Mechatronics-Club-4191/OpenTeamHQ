# Email & Communications Adapters

**Hard Safety Rule:** Every email adapter in OpenTeamHQ is **Draft-Only**. Never configure auto-send scopes or allow an agent to dispatch external emails without human + mentor review.

| Provider | Mode A (Live Connector / MCP) | Mode B (Local Draft Helper) | Mode C (Zero-IT Copy-Paste) | School-IT & Privacy Caveats |
| :--- | :--- | :--- | :--- | :--- |
| **Gmail** | Native harness Gmail plugin or Gmail MCP (drafts-only scope) | Google Apps Script draft helper | Copy-Paste Draft Card (`knowledge/comms/drafts/`) | Google Workspace for Education `<18` blocks 3rd-party OAuth (`access_not_configured`). Prefer Mode C or an adult-mentor-managed club mailbox |
| **Outlook / M365** | Microsoft Work IQ / `ms-365-mcp-server` *(often blocked by school Entra ID)* | Run `node adapters/email/make-eml-draft.mjs` to create a `.eml` draft (`X-Unsent: 1`) | Copy-Paste Draft Card (`knowledge/comms/drafts/`) | **`.eml` Compatibility Note:** Classic Outlook & Thunderbird open `X-Unsent: 1` drafts natively. New Outlook for Windows requires version **`1.2026.105.100+`**; keep Mode C copy-paste text printed alongside every `.eml` |
| **Thunderbird / IMAP** | Community IMAP MCP (read inbox + append to `Drafts`) | `node adapters/email/make-eml-draft.mjs` opens directly as an editable Thunderbird draft | Copy-Paste Draft Card | Works cleanly with custom club domains (`sponsors@teamXXXX.org`) |
| **Slack** | Official Slack MCP (public channels only) | Mentor-approved Incoming Webhook | Paste formatted Markdown block | **Slack Free Cliff:** Slack Free hides messages >90 days and deletes >1 year (schools are excluded from Slack for Nonprofits). Digest key threads into `knowledge/` weekly! |
| **Discord** | Community Discord MCP (read-only public channels) | Team announcement webhook | Paste formatted digest block | **YPP Rule:** Never scrape student DMs or commit personal handles/user IDs |
| **WhatsApp / Remind / GroupMe** | None (closed consumer apps) | None | Student pastes sanitized action bullets into `raw/comms/` | Strip phone numbers and full student names before pasting into `raw/`! |
