# Email and Communications Adapters

## Email Sending Policies (`adapters.email.policy`)
OpenTeamHQ defaults to **`draft-only`** and supports an opt-in **`approved-send`** policy configured in `team-hq.yaml`:

- **`draft-only` (default):** Every email workflow prepares and saves drafts for human review and never dispatches mail.
- **`approved-send` (opt-in, role-gated):** Teams can enable live sending via a connected native mail plugin or Mode A MCP by setting `adapters.email.policy: "approved-send"` and a non-empty `adapters.email.allowed_senders` list (for example `["mentors"]` or `["mentors", "pr-lead"]`, mapped in `knowledge/people/roles.md`). Before any send, the AI must show the exact `To`, `CC` (preserving YPP two-deep adult CC), `Subject`, `Body`, and `Attachments`, verify the approver is in `allowed_senders`, and get explicit per-message confirmation.
- **Hard invariants in both policies:**
  - Scheduled or unattended runs ALWAYS stay strictly `draft-only`.
  - `adapters/email/imap_draft_sync.py` remains physically draft-only (no outbound send capability). Live sending runs only through a connected native mail plugin or Mode A MCP.

## Four Real Connection Paths (Pick the First That Works in Your School)

1. **Built-In Native AI Tool Connector (Fastest Mode A):** Check first whether your AI tool already has an enabled Gmail, Google Workspace, or Outlook connector (such as Codex / ChatGPT Connectors, Antigravity Marketplace Google Workspace plugins, or Claude native connectors [18+]). Supports `draft-only` (default) or opt-in `approved-send`.
2. **Mode A Verified MCP or CLI Presets (`adapters/mcp-presets.json`):** Add `google-workspace-mcp` (`@dguido/google-workspace-mcp`), `google-workspace-cli` (`gws` from `@googleworkspace/cli`, with `--dry-run`), or `ms-365-mcp-server` (`@softeria/ms-365-mcp-server --org-mode`) to `mcp_presets` in `team-hq.yaml` and run `npm run build`. Supports `draft-only` (default) or opt-in `approved-send`.
3. **Mode B Built-In Local Sync and Draft Helpers (Zero OAuth App Required; Draft-Only):**
   - **Gmail (App Password) or any IMAP mailbox:** Run `python adapters/email/imap_draft_sync.py` (Python 3 stdlib only, zero `pip install`, physically incapable of sending mail):
     - Check setup: `python adapters/email/imap_draft_sync.py test-config`
     - Sync Inbox and Sent: `python adapters/email/imap_draft_sync.py check --days 14 --limit 30 --out raw/comms/inbox-sync.json`
     - Save native Draft directly to Gmail/IMAP Drafts: `python adapters/email/imap_draft_sync.py draft --to "sponsor@example.org" --cc "mentor1@team.org, mentor2@team.org" --subject "Subject" --body-file knowledge/comms/drafts/pitch.txt` (add `--dry-run` to preview offline)
   - **School-Locked Google Workspace (no IMAP / no third-party OAuth):** Paste [`adapters/email/gmail-apps-script-draft-helper.gs`](./email/gmail-apps-script-draft-helper.gs) into `script.google.com` to export Inbox/Sent snapshots to Drive and create native drafts via `GmailApp.createDraft()`.
   - **Outlook and Thunderbird Desktop:** Run `node adapters/email/make-eml-draft.mjs` to create RFC-5322 `.eml` drafts (`X-Unsent: 1`, valid `Message-ID`, `CRLF`; New Outlook for Windows requires version `1.2026.105.100+`).
4. **Mode C Copy-Paste Draft Cards (Guaranteed Fallback):** Save reviewed drafts in `knowledge/comms/drafts/` and paste them into webmail.

## Provider Matrix

| Provider | Mode A (Native Connector / MCP) | Mode B (Built-In Local Helper; Draft-Only) | Mode C (Zero-IT Copy-Paste) | School-IT and Privacy Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Gmail** | Native AI tool connector, `google-workspace-mcp`, or `google-workspace-cli` (`gws`) | `adapters/email/imap_draft_sync.py` (App Password) or `gmail-apps-script-draft-helper.gs` | Draft card in `knowledge/comms/drafts/` | Google Workspace for Education `<18` blocks third-party OAuth (`access_not_configured`). Use Apps Script, Mode C, or `docs/IT_ADMIN_LETTER.md` |
| **Outlook / M365** | Native AI tool connector or `ms-365-mcp-server` (`--org-mode`) | `adapters/email/make-eml-draft.mjs` (`.eml` draft) or `imap_draft_sync.py` (if IMAP enabled) | Draft card in `knowledge/comms/drafts/` | Classic Outlook and Thunderbird open `X-Unsent: 1` natively; New Outlook needs `1.2026.105.100+` |
| **Thunderbird / Custom IMAP** | Native or IMAP MCP | `adapters/email/imap_draft_sync.py` (`check` + `draft`) or `make-eml-draft.mjs` | Draft card in `knowledge/comms/drafts/` | Works with custom club domains (`sponsors@teamXXXX.org`) |
| **Slack** | Official Slack MCP (`slack` preset, public channels only) | Mentor-approved Incoming Webhook | Paste formatted Markdown block | Slack Free hides messages after 90 days and deletes them after 1 year (schools are excluded from Slack for Nonprofits). Digest key threads into `knowledge/` weekly |
| **Discord** | Read-only community Discord MCP (public channels only) | Team announcement webhook | Paste formatted digest block | YPP rule: never scrape student DMs or commit personal user IDs |
| **WhatsApp / Remind / GroupMe** | None | None | Paste sanitized bullets into `raw/comms/` | Strip phone numbers and student full names before pasting |
