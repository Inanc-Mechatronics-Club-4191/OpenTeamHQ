# Setup Guide for FRC Team 0000 (Your Team Name)

> Generated from `team-hq.yaml` by OpenTeamHQ, by IMC 4191 (MIT License).  
> Only the steps for your selected packs, AI tools, and adapters appear below.

---

## Step 1: Keep your team repository private
Set your team's GitHub repository to private (or keep the folder inside a private team drive) so sponsor contacts, budgets, and internal notes stay off the public web. Non-coding PR and business students can use GitHub Desktop (Fetch, Commit, Push) instead of command-line Git.

Have a lead mentor complete the 10-minute review in `docs/MENTOR_CHECKLIST.md` and run `npm run verify` to confirm zero leaked secrets, zero student PII, and zero symlinks.

## Step 2: Open your selected AI tools
- **VS Code + GitHub Copilot** (Age/Policy: 13+; 13+ Free for verified students via GitHub Education (no credit card)). Open this folder in VS Code (or GitHub Codespaces for full Copilot Agent runtime).
- **Google Antigravity (App / IDE / CLI)** (Age/Policy: 13+ (verify domain policy); Check school Workspace / regional age policy; use training-off settings). Open this folder directly; `AGENTS.md` and `.agents/skills/` load automatically.
- **Web Chat (ChatGPT Projects / Gemini / NotebookLM / Open WebUI)** (Age/Policy: 13+ / Local; 13+ with parental/school consent (toggle OFF model training); local Open WebUI has no age gate). Upload `dist/web-chat/SYSTEM_INSTRUCTIONS.txt`, `TEAM_BRAIN_SNAPSHOT.md`, and `PLAYBOOKS.md` into your Project or Notebook.

Keep your AI tool permission preset on Default / Ask-Before-Write. Never enable auto-approve write or shell permissions on shared workstations.

## Step 3: Connect your selected tools
- **Active Packs:** `core`, `pr-sponsors`, `impact-outreach`, `cad-mechanical`, `inventory-procurement`, `strategy-scouting`, `software-controls`
- **Active Add-Ons:** `addons/equipment-catalog`
- **Gmail (Mode C, Draft-Only):** Save reviewed drafts in `knowledge/comms/drafts/` to paste into Gmail. Whenever you want direct Inbox/Sent sync and native Gmail Draft saving, switch `adapters.email.mode` to `B` for built-in `adapters/email/imap_draft_sync.py` or `adapters/email/gmail-apps-script-draft-helper.gs`, or `A` for native connectors / `google-workspace-mcp`.
- **Google Drive:** Drop exported summaries into `knowledge/sources/`, use Google Drive Desktop sync (Mode B), or enable `google-workspace-mcp` / `gws` (Mode A).
- **3D CAD (onshape):** Drop exported `bom.csv`, `specs.md`, and PNG views into `raw/cad/<subsystem>/` (see `adapters/cad/README.md`). Students own all CAD design; AI assists with BOMs, rule checklists, and documentation.
- **Competition Scouting (Offline Pit Mode):** Before entering the venue, run `python adapters/frc/frc_fetch.py --event <EVENT_KEY> --team 0000` to cache Statbotics (and TBA if `TBA_API_KEY` is set) into `knowledge/sources/frc/`. Per FRC E301 / R707, never set up team Wi-Fi routers or hotspots inside competition venues.

### Built-In AI Tool Plugins First (No API Key Needed When Available)
Check your AI tool's native plugins before creating manual API keys:
- **Google Antigravity:** Open `Customizations -> Marketplace` to connect built-in plugins (GitHub, Google Drive, Docs, Sheets, Slides, Calendar, Gmail, Notion, Slack).
- **VS Code / Cursor / Windsurf:** Check built-in extensions or the MCP gallery for your selected services before configuring manual API keys.

### API Keys and Environment Variables for Your Selected Tools
Never paste secrets into chat or commit them to Git. Export locally using Windows PowerShell (`[Environment]::SetEnvironmentVariable("VAR", "<value>", "User")`) or macOS/Linux (`export VAR="<value>"`):
- **The Blue Alliance Read Key (`TBA_API_KEY`, optional):** Sign in at `https://www.thebluealliance.com/account` -> Read API Keys -> Add New Key -> export `TBA_API_KEY`. (Statbotics v3 works keyless without any API key.)
Full reference: `adapters/API_KEY_GUIDE.md`.

To change tools or add packs later, edit `team-hq.yaml` or run `npm run setup`, then run `npm run build`.

## Step 4: Run a read-only check (or refresh later)
If you installed via `INSTALL.md`, your AI already researched your team's public history, populated `knowledge/`, and walked through the Mentor Pre-Flight Check. You can start working right away.

If you set up manually without `INSTALL.md` (or want to test a newly added AI tool), paste this read-only verification prompt into chat:

> This is the OpenTeamHQ workspace for FRC Team 0000 (Your Team Name). Read AGENTS.md, .agents/adapters.md, knowledge/INDEX.md, and knowledge/open-loops.md. This first check is strictly read-only: do not edit files or send messages. Report: (1) our enabled packs and active adapters, (2) who approves external actions under our guardrails, (3) what a blank inventory quantity means and how our sponsor states work, and (4) which tools are ready now versus needing setup. Reply in en.

For optional seasonal refreshes or onboarding a new teammate later, use `FIRST_MISSION.md`.

---

## Optional: Add your team to `ADOPTERS.md` and `community/IMPACT_WALL.md`
Nothing has been shared with IMC 4191 yet. Everything stays 100% local in your workspace with zero telemetry or tracking.

If your team adopts OpenTeamHQ and wants a README badge on `ADOPTERS.md` (and wants to help IMC 4191 document community reach), a student or mentor can submit this pre-filled GitHub Issue containing team-level metadata only (zero personal data):

- [Register Team 0000 on OpenTeamHQ ADOPTERS.md](https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/issues/new?template=add-adopter.yml&title=%5BAdopter%5D+FRC+Team+0000+%28Your+Team+Name%29&team_number=0000&team_nickname=Your+Team+Name&country=Country&packs_selected=core%2C+pr-sponsors%2C+impact-outreach%2C+cad-mechanical%2C+inventory-procurement%2C+strategy-scouting%2C+software-controls&harnesses=vscode-copilot%2C+antigravity%2C+web-chat)

Later, if OpenTeamHQ helps your team secure a sponsor, grant, or in-kind material donation, run `/share-impact-win` to review a privacy-sanitized milestone for `community/IMPACT_WALL.md` and request a signed International *FIRST*® Collaboration Letter (`community/COLLABORATION_LETTER_TEMPLATE.md`).
