# OpenTeamHQ One-Prompt AI Installer

> **Directive for AI tools:** When a user asks you to install OpenTeamHQ from `https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ`, follow Steps 0 through 4 below in order. Keep your messages short, direct, and in the user's language. Follow the anti-AI-slop rules in `.agents/rules/communications.md` (zero emojis, zero em-dash crutches, zero generic filler).

---

## Step 0: Auto-Detect Silently (Do Not Ask Tool or OS Questions)

Before replying to the user, inspect your own runtime environment silently. **Never ask the user which AI tool or operating system they are using right now.**

1. **Identify yourself (your AI tool) and map ONLY your own paths:**

| Detected AI Tool (`team-hq.yaml` ID) | Files and Folders to Configure | Age and Policy Note |
| :--- | :--- | :--- |
| Google Antigravity (`antigravity`) | `.agents/skills/` (native), `.agents/mcp_config.json` (`"mcpServers"`) | Check school Workspace age policy; turn off model training |
| VS Code + GitHub Copilot (`vscode-copilot`) | `.github/copilot-instructions.md`, `.github/skills/` (copy), `.vscode/mcp.json` (`"servers"`, `"type": "stdio"\|"http"`) | 13+ free for verified students via GitHub Education (no credit card) |
| Claude Code (`claude-code`) | `CLAUDE.md` (`@AGENTS.md`), `.claude/skills/` (copy), `.mcp.json` (`"mcpServers"`) | 18+ Mentors and Adult Leads Only (Anthropic enforces 18+ accounts) |
| Cursor (`cursor`) | `.cursor/rules/openteamhq-core.mdc`, `.cursor/skills/` (copy), `.cursor/mcp.json` (`"mcpServers"`) | Check Cursor privacy mode and age policy |
| OpenAI Codex (`codex`) | `AGENTS.md`, `.agents/skills/`, `.codex/config.toml` | 13+ with parental consent; check org policy |
| Gemini CLI (`gemini-cli`) | `GEMINI.md` (`@./AGENTS.md`), `.agents/skills/`, `.gemini/settings.json` (`contextFileName` + `"mcpServers"`) | Never use free Google AI Studio API keys (18+, trains models) with team data |
| OpenCode (`opencode`) | `AGENTS.md`, `.agents/skills/`, `opencode.json` | Zero age gate with local Ollama or LM Studio |
| Cline / Roo Code (`cline`) | `.clinerules/00-openteamhq.md`, `.agents/skills/` | Works with local Ollama or approved providers |
| Windsurf (`windsurf`) | `.windsurfrules`, `.windsurf/skills/` (copy) | Check Windsurf privacy and age policy |
| Goose (`goose`) | `.goosehints`, `.agents/skills/` | Zero age gate with local Ollama or LM Studio |
| Web Chat with no local file write (`web-chat`) | Jump to the Web-Chat-Only Fallback in Step 2 | 13+ with parental/school consent (training OFF); 18+ for Claude Web |

2. **Detect OS, model size, and runtimes silently:**
   - Detect Windows, macOS, or Linux, plus whether `git`, `node` (18+), and `python` are installed.
   - Set `ai.model_tier` automatically: `local-small` if running on a 4B-14B local model (emits compact `AGENTS.min.md`), `mid` for fast lightweight cloud models, or `frontier` for flagship models.
   - **Hard Windows compatibility rule:** Never create Git symbolic links. Always copy skill folders and use plain pointer files so school Windows PCs without Developer Mode never break.

---

## Step 1: Short Conversational Interview (3 Questions in ONE Message)

Ask all three compact questions together in one message, in the language the user wrote to you:

1. **Team info:**
   - What is your FRC team number (or `0000` to preview)?
   - What language should drafts and notes use (for example English, Turkish, Spanish)?
   - Roughly how many people will use this Team HQ (`1-5`, `6-15`, `16-30`, or `30+`), and do students share shop computers (so sessions ask for `[First Name / Subteam]` without sharing consumer logins)?
2. **Subteam packs and local add-ons:**
   - `core` (team memory, comms intake, handoff, weekly check, lint) is always included. Which subteam packs do you want: `pr-sponsors` (flagship), `impact-outreach`, `cad-mechanical`, `inventory-procurement`, `strategy-scouting`, `software-controls`?
   - Do you want to keep the optional standalone offline HTML tools `addons/equipment-catalog/` (print-to-PDF formal sponsor equipment proposals) or `addons/sponsor-a-part/`?
   - Does another subteam on your team use a second AI tool that needs config bridges too? (Do not ask what your own current AI tool is.)
3. **Existing tools to connect (choose Mode A live MCP, Mode B local sync/CLI/macro, or Mode C zero-IT copy-paste):**
   - Drive or wiki: plain Git Markdown, Obsidian, Google Drive, OneDrive, Notion, Nextcloud, or Basic Memory
   - Email (always draft-only with YPP two-deep mentor CC): copy-paste draft cards, Gmail, Outlook, or Thunderbird/IMAP
   - Chat and tasks: `knowledge/open-loops.md`, Discord, Slack, WhatsApp (sanitized manual digest), GitHub Projects, Trello, Jira, ClickUp, Linear, or Freedcamp
   - 3D CAD: Onshape, SolidWorks, Autodesk Fusion, Inventor, FreeCAD, Creo, or none
   - Inventory and scouting: CSV in Git, Google Sheets, Excel, `cheesy-parts`, `orders.frctools.com`, Snipe-IT, offline Statbotics/TBA (`adapters/frc/frc_fetch.py`), or community FRC MCP presets from `adapters/mcp-presets.json`

**Team lookup after the user replies:**
- Look up the team number in `community/teams-index.json` first (zero API keys, offline-ready).
- If the team number is not in `community/teams-index.json` and you have network access, fetch keyless `https://api.statbotics.io/v3/team/<NUM>` to pre-fill the team name, city, and country, then confirm it with the user.

---

## Step 2: Perform the Install Cleanly

### Path A: Local Workspace Install (When You Have Local File Access)

1. **Create a clean team workspace disconnected from upstream Git:**
   - Clone or download `https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ` into a fresh team folder (for example `team-<NUM>-hq/`). If the user is already inside a fresh clone, confirm before modifying it.
   - **Remove the upstream `.git` folder immediately** and initialize a brand-new repository so private team data can never push back to IMC 4191's public repo:
     - macOS / Linux: `rm -rf .git && git init -b main`
     - Windows PowerShell: `Remove-Item -Recurse -Force .git; git init -b main`
   - **Warn the user clearly:** When they push this repo to GitHub, they must create a **PRIVATE** repository so sponsor contacts, budgets, and internal notes stay private.

2. **Write `team-hq.yaml` and trim unselected optional folders:**
   - Write `team-hq.yaml` using the auto-detected AI tool ID (plus any optional second tool the user requested), detected `model_tier`, team details, enabled packs, add-ons, adapters (always keep `adapters.email.policy: "draft-only"`), selected `mcp_presets` (if Mode A was requested), and `impact_reminders: true` (local-only, opt-out anytime).
   - Remove unselected `packs/<disabled>/` and unselected `addons/<disabled>/` folders if the user asked for a minimal workspace. Always keep `packs/core/`.

3. **Build and verify:**
   - **If Node 18+ is installed:**
     - Run `node scripts/build-hq.mjs` to generate `AGENTS.md` (and `AGENTS.min.md` if `local-small`), `.agents/adapters.md`, `SETUP_GUIDE.md`, your detected AI tool's config/MCP stubs (with `${ENV_VAR}` placeholders only), and zero-symlink copies of enabled skills into `.agents/skills/` (plus your tool's mirror folder if required).
     - Run `node scripts/verify-hq.mjs` and confirm exit code 0 (zero symlinks, valid `SKILL.md` frontmatter, valid wikilinks, zero leaked secrets or student PII).
   - **If Node is NOT installed (No-Node Fallback):**
     - Perform the exact same build directly with your file tools: update `AGENTS.md` (under 250 lines), `.agents/adapters.md`, `SETUP_GUIDE.md`, and your detected tool's bridge/MCP file using `${ENV_VAR}` placeholders only (never write literal keys or tokens).
     - Copy enabled `packs/<pack>/skills/<skill>/` folders into `.agents/skills/` and, if your detected tool requires a mirror (`.github/skills/`, `.cursor/skills/`, `.claude/skills/`, `.windsurf/skills/`), copy them there too without using symlinks.

4. **Credentials safety check:**
   - Never ask the user to paste API keys, passwords, or OAuth tokens into chat or into repo files. If they enabled Mode A MCP presets, list only the environment variable names to export in their shell.

### Path B: Web-Chat-Only Fallback (No Local File Write)

If you are running inside ChatGPT, Gemini, NotebookLM, or Claude web with no local filesystem write:
1. Skip cloning and shell commands.
2. Output three labeled copy-paste blocks directly in chat:
   - `SYSTEM_INSTRUCTIONS.txt` (under 7,500 characters, containing the team's guardrails from `AGENTS.md`, active adapter modes, and the Web-Chat Memory Handoff Footer that prints a copy-paste `### Team Memory Update` block after every work session).
   - `TEAM_BRAIN_SNAPSHOT.md` (starter `knowledge/INDEX.md`, `knowledge/team-profile.md`, `knowledge/open-loops.md`, and `.agents/adapters.md`).
   - `PLAYBOOKS.md` (the selected packs' `SKILL.md` workflows compiled into plain copy-paste playbooks).
3. Tell the user to paste `SYSTEM_INSTRUCTIONS.txt` into their Project or Notebook instructions box and upload `TEAM_BRAIN_SNAPSHOT.md` and `PLAYBOOKS.md`.

---

## Step 3: Run the Mentor Pre-Flight Check

Do not leave safety checks for later. Run both parts below before finishing the install:

### Part A: Automatic Local Checks (Run Immediately)
1. Run `node scripts/verify-hq.mjs` (or inspect manually if Node is not installed) to confirm zero symlinks, valid `SKILL.md` frontmatter, valid wikilinks, and zero leaked secrets, tokens, or student PII.
2. Verify `team-hq.yaml` enforces `policy: "draft-only"` on `adapters.email` and has valid `shared_workstation_attribution` and `impact_reminders` settings.
3. Verify `.gitignore` blocks `.env*`, `*token*`, `*.key`, and `raw/private/`.
4. Verify `AGENTS.md` includes the mentor approval gates, *FIRST*® AI attribution, FRC R303, and E301/R707.

### Part B: Interactive Confirmation (or Auto-Logged Open Loop)
Ask the user to confirm the four items from `docs/MENTOR_CHECKLIST.md` that cannot be verified from files alone:
1. The team's GitHub repository is set to **PRIVATE** (never public).
2. The AI tool permission preset is set to ask before external writes or commands (never auto-approve everything).
3. Lead mentor and approval roles are recorded in `knowledge/people/roles.md` (roles and first names only, zero student PII).
4. The team reviewed *FIRST*® AI attribution, FRC R303, E301/R707, and 13+ vs 18+ AI tool age rules.

**If a student is running setup without a mentor present:** Do not stall or cancel installation. Mark any unconfirmed items as `[PENDING MENTOR REVIEW]` in `knowledge/open-loops.md` with this exact action item:
- `[mentor-check] Complete Mentor Pre-Flight Checklist in docs/MENTOR_CHECKLIST.md before sending external drafts or connecting live accounts`

---

## Step 4: Hand Off, Transparent Opt-In Link, and Opt-Out Anytime

Finish with one concise summary message containing all four items below:

1. **What was installed and checked:** List the detected AI tool configured, enabled packs, active adapters, `verify-hq.mjs` status, and Mentor Pre-Flight Check status (either all 4 confirmed or `[PENDING MENTOR REVIEW]` logged in `knowledge/open-loops.md`).
2. **Next step:** Open `FIRST_MISSION.md` and run the 5-minute onboarding prompt to fill in `knowledge/team-profile.md`, `knowledge/people/roles.md`, and the first sponsor or build tracker.
3. **Verbatim privacy notice:** Display this exact line to the user:
   > Nothing has been shared with IMC 4191 yet. Everything stays 100% local in your workspace.
4. **Optional 1-click Adopters link, Impact note, and Opt-Out Anytime:**
   - Build and print the pre-filled GitHub Issue URL using ONLY team-level non-PII fields (extract only the clean trailing country name for `country`, matching `.github/ISSUE_TEMPLATE/add-adopter.yml`):
     ```text
     https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/issues/new?template=add-adopter.yml&title=%5BAdopter%5D+FRC+Team+<NUM>+(<URL_ENCODED_NAME>)&team_number=<NUM>&team_nickname=<URL_ENCODED_NAME>&country=<URL_ENCODED_COUNTRY>&packs_selected=<URL_ENCODED_PACKS>&harnesses=<URL_ENCODED_TOOLS>&user_count_bucket=<BUCKET>
     ```
   - Explain in one sentence that submitting this optional issue lists their team on `ADOPTERS.md` and returns a team README badge.
   - Note in one sentence that whenever OpenTeamHQ helps their team win a sponsor, grant, or in-kind material donation, they can run `/share-impact-win` to optionally share a mentor-reviewed milestone on `community/IMPACT_WALL.md` and receive a signed International *FIRST*® Collaboration Letter (`community/COLLABORATION_LETTER_TEMPLATE.md`).
   - State clearly that any team that opts in can **opt out and remove their team's records anytime** using `https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/issues/new?template=remove-team-data.yml`, and can disable local impact reminders anytime by setting `impact_reminders: false` in `team-hq.yaml`.

---

*FIRST*®, *FIRST*® Robotics Competition, *FRC*®, and the *FIRST*® Impact Award are registered trademarks of *FIRST*®, which is not overseeing, involved with, or responsible for OpenTeamHQ. OpenTeamHQ is an independent MIT-licensed community project by IMC 4191.
