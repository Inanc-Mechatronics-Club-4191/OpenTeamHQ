# How to Set Up OpenTeamHQ

OpenTeamHQ uses a single one-prompt AI install flow ([INSTALL.md](../INSTALL.md)). There is no setup website to visit and no need to tell the installer which AI tool or operating system you run. Your AI reads `INSTALL.md`, detects its own environment, asks three short questions, and configures your private workspace locally.

## Step 1: Choose your setup path

### Option A: One-Prompt AI Install (recommended for every team)

Open whichever AI client you already use (Antigravity, VS Code + GitHub Copilot, Codex, Cursor, Gemini CLI, OpenCode, Cline/Roo, Windsurf, Goose, local Ollama, Claude Code for 18+ mentors, or a browser web chat) and paste this single line:

```text
Install OpenTeamHQ from https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ
```

What happens next:

1. Your AI reads [INSTALL.md](../INSTALL.md) and detects its own client paths, your operating system, and available runtimes (`git`, `node`, `python`) without asking you.
2. It asks three compact questions in your language:
   - **Team info:** FRC team number (auto-verified from `community/teams-index.json` or keyless Statbotics v3), communication language (`team_language`), active user count bucket, and whether students share shop PCs (`shared_workstation_attribution`).
   - **Subteam packs and offline local tools:** Which of the six Day-1 packs to enable (`pr-sponsors`, `impact-outreach`, `cad-mechanical`, `inventory-procurement`, `strategy-scouting`, `software-controls`) and whether to keep `addons/equipment-catalog/` or `addons/sponsor-a-part/`.
   - **Existing team tools:** Drive/Wiki, email, chat/tasks, 3D CAD, inventory, and scouting/code tools to connect.
3. It clones the repository locally, strips the upstream `.git` folder, runs `git init -b main` so your private data never pushes to IMC 4191, writes `team-hq.yaml`, compiles only the skills and config files your AI tool needs (with zero Git symlinks), generates your personalized `SETUP_GUIDE.md`, and runs `npm run verify` if Node.js is installed.
4. If you run the prompt inside a browser web chat with no local file access, your AI skips cloning and outputs the compiled system instructions, starter snapshot, and selected playbooks directly in chat to copy into your project workspace.
5. Push your new local repository to a **PRIVATE** GitHub repository owned by your team (never public!).

### Option B: Manual GitHub Template + CLI fallback

Use this path if you prefer configuring everything yourself without an AI installer:

1. Open [`Inanc-Mechatronics-Club-4191/OpenTeamHQ`](https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ) and click **Use this template → Create a new repository**.
2. Set repository visibility to **PRIVATE**. Sponsor lists, drafts, budgets, and internal meeting notes must never live in a public repository.
3. Clone your private repository locally (with GitHub Desktop or `git clone`) and run:
   ```bash
   npm run setup
   ```
   This requires Node.js 18+ and installs zero third-party npm packages.
4. `scripts/setup.mjs` asks the same team, pack, and tool questions, writes `team-hq.yaml`, generates `SETUP_GUIDE.md` and config files, and checks for leaked secrets via `npm run verify`.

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

- **Mode A (Live MCP or native connector):** Connect Google Drive, Notion, Slack, Onshape Labs MCP, Autodesk Fusion MCP, or FRC community MCPs (`fikretyukselit/frc-mcp`, `agentic-csa`, `wpilog-mcp`, `tba-mcp-server`, `statbotics-mcp-server`, `delphi-mcp`) using `${ENV_VAR}` placeholders rather than committed secrets.
- **Mode B (Local sync, script, or macro):** Use OneDrive or Google Drive desktop folder sync, `adapters/email/make-eml-draft.mjs` (emits RFC `Message-ID`, `CRLF`, and `X-Unsent: 1`; New Outlook for Windows requires build `1.2026.105.100+`), SolidWorks VBA and Inventor iLogic BOM macros, or `adapters/frc/frc_fetch.py` for offline TBA/Statbotics caching.
- **Mode C (Zero-IT copy-paste and file drop):** Works behind any school firewall. Drop CSVs or screenshots into `raw/` and copy mentor-approved drafts into Gmail, Outlook, WhatsApp, Discord, Slack, or Canva.

If your school blocks GitHub or optional OAuth connectors, customize the one-page faculty request in [docs/IT_ADMIN_LETTER.md](IT_ADMIN_LETTER.md).

## Step 5: Complete pre-flight and First Mission

1. Lead mentor finishes the 10-minute [docs/MENTOR_CHECKLIST.md](MENTOR_CHECKLIST.md).
2. Student leads run the Day-1 kickoff prompt in [FIRST_MISSION.md](../FIRST_MISSION.md).
3. Print or share the one-page [Subteam Role Quickstart Cards](cards/).
4. Optionally add your team to [ADOPTERS.md](../ADOPTERS.md) via the 20-second GitHub Issue form; nothing is shared automatically.
