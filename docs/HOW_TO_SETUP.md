# How to Set Up OpenTeamHQ

Review [Data privacy](../PRIVACY.md) and the [User agreement](../USER_AGREEMENT.md) first. Setup shares only your team number with Team 4191 for the public GitHub Adopters list by default. Choose **No** to skip sharing.

OpenTeamHQ uses a single one-prompt AI install flow ([INSTALL.md](../INSTALL.md)). There is no setup website to visit and no need to tell the installer which AI tool or operating system you run. Your AI reads `INSTALL.md`, detects its own environment, walks through your team info, packs, each tool category one by one, and optional community sharing, and configures your private workspace locally.

## Step 1: Choose your setup path

### Option A: One-Prompt AI Install (recommended for every team)

Open whichever AI client you already use (Antigravity, VS Code + GitHub Copilot, Codex, Cursor, Gemini CLI, OpenCode, Cline/Roo, Windsurf, Goose, local Ollama, Claude Code for 18+ mentors, or a browser web chat) and paste this single line:

```text
Install OpenTeamHQ from https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ
```

What happens next:

1. Your AI reads [INSTALL.md](../INSTALL.md) and detects its own client paths, operating system, built-in Gmail/Drive/Outlook connectors, and available runtimes (`git`, `node`, `python`) without asking you.
2. It walks through your setup in two quick rounds in your language, asking each tool category one by one so nothing gets skipped:
   - **Team info and packs:** FRC team number (or `0000`), working language (`team_language`), active user count bucket, shared shop PCs (`shared_workstation_attribution`), which of the six Day-1 packs to enable (`pr-sponsors`, `impact-outreach`, `cad-mechanical`, `inventory-procurement`, `strategy-scouting`, `software-controls`), and optional offline local HTML tools (`equipment-catalog`, `sponsor-a-part`).
   - **Each existing tool category separately:** Cloud Drive/Docs/Wiki (Google Drive, OneDrive, Notion, Obsidian, Nextcloud, Basic Memory, plain Git), Email provider (Gmail, Outlook/M365, Thunderbird/IMAP), Email sending mode (`draft-only` default vs opt-in `approved-send` with `allowed_senders`; scheduled jobs stay `draft-only`), Tasks and Team Chat (`open-loops.md`, Jira, Trello, GitHub Projects, ClickUp, Linear, Freedcamp, Asana/Monday, Slack, Discord, WhatsApp), 3D CAD (Onshape, SolidWorks, Fusion, Inventor, FreeCAD, Creo), and Inventory/Scouting/Robot Code tools (CSV, Sheets, `cheesy-parts`, `orders.frctools.com`, Snipe-IT, TBA/Statbotics, WPILib/telemetry MCPs).
3. **Deep automated team research:** Before asking profile questions, your AI researches your team across `community/teams-index.json`, The Blue Alliance, Statbotics API v3, *FIRST* Events, your official website, GitHub org, Chief Delphi, social profiles, and public sponsor pages (never storing student PII, and marking anything unavailable publicly as `[Not found publicly - confirm or add]`).
4. **Clean local install, pre-filled Team Brain, and one confirmation check:** It extracts the clean GitHub archive ZIP (or copies files excluding `.git` with no destructive `.git` removal), runs `git init -b main` so private data never pushes to IMC 4191, builds only your selected configs with zero Git symlinks, pre-fills `team-profile.md`, `tiers.md`, `roles.md`, and `open-loops.md`, and shows one compact confirmation card so you can confirm or correct details instead of answering a long questionnaire. If you are in a browser web chat with no local file write, it outputs the compiled system instructions, snapshot, and playbooks directly in chat.
5. **Automatic Mentor Pre-Flight Check and optional community sharing:** Your AI runs `npm run verify`, walks through the four human checks from `docs/MENTOR_CHECKLIST.md` (logging `[PENDING MENTOR REVIEW]` to `knowledge/open-loops.md` if a student installs alone), and asks interactively whether you want to opt into `ADOPTERS.md` and/or Impact Wall win prompts (`impact_reminders: true/false`, removable anytime via `remove-team-data.yml`). Push your new local repository to a **PRIVATE** GitHub repository owned by your team.

### Option B: Manual GitHub Template + CLI fallback

Use this path if you prefer configuring everything yourself without an AI installer:

1. Open [`Inanc-Mechatronics-Club-4191/OpenTeamHQ`](https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ) and click **Use this template → Create a new repository**.
2. Set repository visibility to **PRIVATE**. Sponsor lists, drafts, budgets, and internal meeting notes must never live in a public repository.
3. Clone your private repository locally (with GitHub Desktop or `git clone`) and run:
   ```bash
   npm run setup
   ```
   This requires Node.js 18+ and installs zero third-party npm packages.
4. `scripts/setup.mjs` walks through the same team, pack, category-by-category tool, email-mode, and optional community sharing prompts, writes `team-hq.yaml`, generates `SETUP_GUIDE.md` and config files, and checks for leaked secrets via `npm run verify`.

To enable another pack or change tools later, edit `team-hq.yaml` and run `npm run build`.

## Step 2: Syncing without terminal commands (GitHub Desktop)

Non-technical subteams can use [GitHub Desktop](https://desktop.github.com/) with a three-button habit:

1. **Before working:** Click **Fetch origin**, then **Pull origin** to get recent updates from teammates.
2. **Edit or run AI skills:** OpenTeamHQ stores each decision, meeting, and project in its own Markdown file to minimize merge conflicts.
3. **When finished:** Enter a short summary (such as `Add local CNC sponsor outreach brief`), click **Commit to main**, and click **Push origin**.

If a subteam works inside a browser web chat (`dist/web-chat/`) instead of local Git, upload `SYSTEM_INSTRUCTIONS.txt`, `TEAM_BRAIN_SNAPSHOT.md`, and `PLAYBOOKS.md` into your ChatGPT Project, Gemini Notebook / NotebookLM, or Open WebUI workspace. At the end of each session, copy the short `Team Memory Update` block your AI outputs into your shared Drive doc or GitHub web editor.

## Step 3: Choosing an AI tool (age, cost, and privacy guide)

High-school FRC students (ages 14 to 18) face real age restrictions and data-training terms across AI vendors. Use 13+-legal paths for students and keep 18+ services restricted to adult mentors.

| AI client / platform | Min age | Student cost | Privacy and setup notes | Recommended use |
| :--- | :---: | :--- | :--- | :--- |
| VS Code + GitHub Copilot (or GitHub Codespaces in browser) | **13+** | **$0 free** via GitHub Education (no credit card) | Verified student pack unlocks Copilot Free and browser Codespaces; reads `AGENTS.md`, `.github/copilot-instructions.md`, and `.github/skills/`. | Default 13+ student setup |
| Google Gemini / NotebookLM (School Workspace) | School IT-managed | **$0** (if enabled by district) | Confirm with school IT that Workspace for Education privacy terms apply and AI access is enabled for student accounts. | Schools using Google Workspace |
| ChatGPT Web (Projects) | **13+** (parent consent for 13 to 17) | **$0 free tier** | Turn **OFF** "Improve the model for everyone" in Settings → Data Controls before uploading `dist/web-chat/`. | Browser PR work and BOM CSV checks |
| Local models (Ollama / LM Studio + Open WebUI / Goose / OpenCode) | No age gate | **$0 forever** | Offline with zero cloud uploads. Set `model_tier: "local-small"` in `team-hq.yaml` for compact `AGENTS.min.md` (<700 tokens). School Wi-Fi often blocks LAN sharing; **never** run a team Wi-Fi router at FRC venues (Rule E301/R707). | Offline competition pits and strict-privacy schools |
| Google Antigravity, Cursor, Codex, Gemini CLI, Windsurf, Cline | Check provider ToS (13+ with consent or 18+) | Free tiers or BYO key | Reads `AGENTS.md` and `.agents/skills/`; installer and `npm run build` emit exact configs automatically. | Leads and mentors on local machines |
| Anthropic Claude (Web and Claude Code) | **18+ ONLY** | Paid / Free | Strict 18+ Terms of Service with no teen accounts. Never require Claude for under-18 students. | **18+ adult mentors and adult leads only** |
| Google AI Studio (Free API) | **18+ ONLY** | Free / Paid | Free-tier inputs can be human-reviewed and used to train models. Never send sponsor contacts or private team docs through free AI Studio keys. | **18+ mentors on paid private tier only** |

Do not share one personal consumer AI login across a student subteam; that violates vendor Terms of Service and risks mid-season account locks. The `shared_workstation_attribution: true` flag in `team-hq.yaml` exists for `[First Name / Subteam]` attribution on shared shop PCs or legitimately licensed school/team seat plans.

## Step 4: Connecting your existing team tools

OpenTeamHQ skills call abstract actions (`memory.read`, `mail.draft`, `cad.export_bom`, `frc.lookup_team`) mapped in `.agents/adapters.md`, with three modes:

- **Mode A (Built-in native connector or live MCP):** Use your AI client's native Gmail/Drive/Outlook connector first if enabled, or enable verified presets in `adapters/mcp-presets.json` (`google-workspace-mcp`, `google-workspace-cli` `gws`, `ms-365-mcp-server`, Notion, Slack, Onshape Labs MCP, Autodesk Fusion MCP, and FRC community MCPs `fikretyukselit/frc-mcp`, `agentic-csa`, `wpilog-mcp`, `tba-mcp-server`, `statbotics-mcp-server`, `delphi-mcp`) with `${ENV_VAR}` placeholders rather than committed secrets. Email defaults to `policy: "draft-only"`, with an opt-in `policy: "approved-send"` option configured during setup where your team specifies `allowed_senders` (such as mentors or PR leads) who can approve live sends per exact draft; scheduled runs always stay `draft-only`.
- **Mode B (Built-in local sync, script, or macro):** Use zero-dependency `adapters/email/imap_draft_sync.py` (reads Gmail/IMAP Inbox + Sent and saves native drafts with zero `smtplib` send capability), `adapters/email/gmail-apps-script-draft-helper.gs` (for locked school Google Workspace accounts), `adapters/email/make-eml-draft.mjs` (emits RFC `Message-ID`, `CRLF`, and `X-Unsent: 1`; New Outlook for Windows requires build `1.2026.105.100+`), OneDrive/Google Drive desktop folder sync, SolidWorks VBA / Inventor iLogic BOM macros, or `adapters/frc/frc_fetch.py` for offline TBA/Statbotics caching.
- **Mode C (Zero-IT copy-paste and file drop):** Works behind any school firewall. Drop CSVs or screenshots into `raw/` and copy mentor-approved drafts into Gmail, Outlook, WhatsApp, Discord, Slack, or Canva.

Need step-by-step API key or App Password export commands? See [adapters/API_KEY_GUIDE.md](../adapters/API_KEY_GUIDE.md). If your school blocks GitHub or optional OAuth connectors, customize the one-page faculty request in [docs/IT_ADMIN_LETTER.md](IT_ADMIN_LETTER.md).

## Step 5: Start working right away

1. Confirm any `[PENDING MENTOR REVIEW]` items from [docs/MENTOR_CHECKLIST.md](MENTOR_CHECKLIST.md) (already started automatically during `INSTALL.md`).
2. Print or share the one-page [Subteam Role Quickstart Cards](cards/) and run everyday prompts immediately. (If you used manual Option B without `INSTALL.md`, or want to refresh for a new season later, run the optional prompt in [FIRST_MISSION.md](../FIRST_MISSION.md).)
3. Check [Adopters](../ADOPTERS.md) for setup reports and optional team profiles. The setup choice shares just the number with Team 4191 by default. Choose **No** before you finish to keep it private.
