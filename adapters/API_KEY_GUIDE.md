# API Key, App Password, and Credential Setup Guide

Use this guide whenever a selected tool needs a token, API key, or App Password (after checking whether your AI tool already offers a built-in plugin or connector).

**Security Rule:** Never paste API keys, passwords, or tokens into AI chat prompts, `team-hq.yaml`, `knowledge/`, or Git commits. Export them only as OS environment variables on your local computer.

---

## How to Export Environment Variables Safely

- **Windows (PowerShell, persistent user variable):**
  ```powershell
  [Environment]::SetEnvironmentVariable("VAR_NAME", "<paste-value>", "User")
  ```
  Close and reopen your terminal or AI tool so the new variable loads.
- **macOS / Linux (`~/.zshrc` or `~/.bashrc`):**
  ```sh
  echo 'export VAR_NAME="<paste-value>"' >> ~/.zshrc
  source ~/.zshrc
  ```

---

## 1. Gmail App Password (`TEAM_IMAP_USER`, `TEAM_IMAP_PASSWORD`)
Used by `adapters/email/imap_draft_sync.py` (draft-only IMAP sync and native Gmail Drafts; zero `pip install`, physically incapable of sending email).
1. Sign in to the team Google account and enable **2-Step Verification** under Google Account -> **Security**.
2. Open Google Account -> **Security** -> **App passwords** (`https://myaccount.google.com/apppasswords`).
3. Enter `OpenTeamHQ` as the app name and click **Create** to generate a 16-character App Password.
4. Export `TEAM_IMAP_USER` (full email address) and `TEAM_IMAP_PASSWORD` (the 16-character password, no spaces). `TEAM_IMAP_HOST` defaults to `imap.gmail.com` and `TEAM_IMAP_PORT` defaults to `993`.
5. Verify login safely: `python adapters/email/imap_draft_sync.py test-config`
6. **School-locked Google Workspace fallback:** If district IT disables App Passwords or IMAP, paste `adapters/email/gmail-apps-script-draft-helper.gs` into `https://script.google.com` instead (zero external OAuth app).

## 2. Google Workspace OAuth (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`)
Used by `google-workspace-mcp` (`@dguido/google-workspace-mcp`) or `google-workspace-cli` (`gws` from `@googleworkspace/cli`).
- **Option A (`google-workspace-mcp`):**
  1. Open `https://console.cloud.google.com` and create or select a project for your team.
  2. Go to **APIs & Services -> Library** and enable the **Gmail**, **Google Drive**, **Google Docs**, **Google Sheets**, and **Google Calendar** APIs.
  3. Configure **OAuth consent screen** (add the team account as a Test User if External).
  4. Go to **Credentials -> Create Credentials -> OAuth client ID -> Desktop app** and copy the Client ID and Client Secret.
  5. Export `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. Enforce draft-only Gmail usage (never auto-send).
- **Option B (`google-workspace-cli` `gws`):**
  1. Install globally: `npm install -g @googleworkspace/cli`
  2. Run `gws auth setup` and `gws auth login`, then test read/draft commands with `--dry-run`.
- **K-12 `<18` OAuth note:** Google Workspace for Education blocks unconfigured third-party OAuth apps for under-18 accounts (`Error 400: access_not_configured`). If blocked, use a built-in native connector, `gmail-apps-script-draft-helper.gs`, Google Drive Desktop sync, or hand district IT `docs/IT_ADMIN_LETTER.md`.

## 3. Microsoft 365 and Outlook (`@softeria/ms-365-mcp-server`)
Used for Outlook Mail (draft-only), OneDrive, SharePoint, and Calendar via Microsoft Graph API (`--org-mode`).
1. No static API key is required. When your AI tool starts `npx -y @softeria/ms-365-mcp-server --org-mode`, follow the interactive **device-code login** URL and code printed by the server in your browser.
2. **School Entra ID fallback:** If your school tenant blocks student device-code consent, sync `knowledge/` via **OneDrive Desktop** (zero admin consent needed), create Outlook drafts with `node adapters/email/make-eml-draft.mjs` (New Outlook >= `1.2026.105.100+`), or send IT `docs/IT_ADMIN_LETTER.md`.

## 4. GitHub Fine-Grained Personal Access Token (`GITHUB_TOKEN`)
Used by the `github` MCP preset (`@modelcontextprotocol/server-github`).
1. Open GitHub -> **Settings -> Developer settings -> Personal access tokens -> Fine-grained tokens -> Generate new token**.
2. Set **Repository access** to **Only select repositories** and choose only your private team repositories.
3. Grant least-privilege permissions needed (for example Issues: Read and write, Contents: Read and write, Pull requests: Read and write).
4. Copy the token and export `GITHUB_TOKEN`.

## 5. Notion Integration Token (`NOTION_TOKEN`)
Used by the `notion` MCP preset (`@notionhq/notion-mcp-server`).
1. Open `https://www.notion.so/profile/integrations` and click **New integration** (Internal).
2. Select your team workspace, give it a clear name (`OpenTeamHQ`), and copy the **Internal Integration Secret**.
3. **Required Notion step:** Open each team Notion page or database you want connected, click `...` (top right) -> **Connections** -> add your `OpenTeamHQ` integration. Without this step, Notion returns empty results.
4. Export `NOTION_TOKEN`.

## 6. Slack Bot Token and Team ID (`SLACK_BOT_TOKEN`, `SLACK_TEAM_ID`)
Used by the `slack` MCP preset (`@modelcontextprotocol/server-slack`, public team channels only).
1. Open `https://api.slack.com/apps` -> **Create New App -> From scratch** -> select your team workspace.
2. Under **OAuth & Permissions -> Bot Token Scopes**, add public-channel scopes only (`channels:history`, `channels:read`, `users:read`; never grant private student DM scopes).
3. Click **Install to Workspace** and copy the **Bot User OAuth Token**.
4. Find your workspace Team ID (`T...` in the browser URL `https://app.slack.com/client/TXXXXXXXX/...`) and invite the bot to each public work channel with `/invite @OpenTeamHQ`.
5. Export `SLACK_BOT_TOKEN` and `SLACK_TEAM_ID`.

## 7. The Blue Alliance Read API Key (`TBA_API_KEY`)
Used by `tba-mcp-server` (`@withinfocus/tba-mcp-server`) and optional TBA caching in `adapters/frc/frc_fetch.py`.
1. Sign in at `https://www.thebluealliance.com/account`.
2. Scroll to **Read API Keys**, enter a short description (`OpenTeamHQ`), and click **Add New Key**.
3. Copy the generated key and export `TBA_API_KEY`.
4. **No key needed for Statbotics:** Statbotics API v3 (`statbotics-mcp-server` and `adapters/frc/frc_fetch.py`) works keyless out of the box.

## 8. Onshape API Keys (`ONSHAPE_ACCESS_KEY`, `ONSHAPE_SECRET_KEY`)
Used by `onshape-labs-mcp` / `onshape-mcp` and Onshape REST BOM scripts.
1. Sign in at `https://dev-portal.onshape.com/keys`.
2. Click **Create new API key**, select read permissions needed for BOM, mass properties, and metadata (`OAuth2Read` / `OAuth2ReadPII` only if needed), and generate the pair.
3. Copy both the **Access Key** and **Secret Key** immediately (the secret is shown once).
4. Export `ONSHAPE_ACCESS_KEY` and `ONSHAPE_SECRET_KEY`.

## 9. Autodesk Fusion (`AUTODESK_FUSION_MCP_URL`, `AUTODESK_MCP_TOKEN`)
Used by `autodesk-fusion-mcp` for teams using Autodesk's official Fusion MCP integration.
1. Enable Fusion MCP access in your Autodesk account / Autodesk Assistant documentation and copy the provided MCP endpoint URL and access token.
2. Export `AUTODESK_FUSION_MCP_URL` and `AUTODESK_MCP_TOKEN`.
3. **Zero-key fallback:** Export Parts-Only BOM CSV and PNG screenshots from Fusion into `raw/cad/<subsystem>/` (no API key needed).

## 10. Basic Memory HTTP (`BASIC_MEMORY_MCP_URL`, `BASIC_MEMORY_TOKEN`)
Used only for optional self-hosted remote Basic Memory servers (`basic-memory-http`).
1. Obtain the server MCP endpoint URL and bearer token from your club mentor or team password manager.
2. Export `BASIC_MEMORY_MCP_URL` and `BASIC_MEMORY_TOKEN`.
3. **No key needed for local Basic Memory:** Running `basic-memory-local` (`uvx basic-memory mcp`) indexes `knowledge/` on your local machine with zero API keys and zero servers.
