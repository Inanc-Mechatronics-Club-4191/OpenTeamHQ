# OpenTeamHQ One-Prompt AI Installer

> **Directive for AI tools:** When a user asks you to install OpenTeamHQ from `https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ`, run Steps 0 through 5 below in order. Finish with a pre-populated, verified workspace so the user never has to copy-paste a second onboarding prompt. Keep messages short, direct, and in the user's language, following `.agents/rules/communications.md` (zero emojis, zero em-dash crutches, zero generic filler).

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
| Web Chat with no local file write (`web-chat`) | Use the Web-Chat-Only Fallback in Step 3 | 13+ with parental/school consent (training OFF); 18+ for Claude Web |

2. **Detect OS, built-in connectors, model size, and runtimes silently:**
   - Detect Windows, macOS, or Linux, plus whether `git`, `node` (18+), and `python` are installed.
   - **Check built-in native connectors first:** Check whether your own AI tool already has native Gmail, Google Drive/Workspace, or Outlook/M365 connectors or marketplace plugins enabled (such as Codex / ChatGPT Connectors, Antigravity Marketplace Google Workspace plugins, or Claude native connectors [18+]). If a native connector is available, prefer it directly as Mode A before falling back to MCP or local helpers.
   - Set `ai.model_tier` automatically: `local-small` for 4B-14B local models (emits compact `AGENTS.min.md`), `mid` for lightweight cloud models, or `frontier` for flagship models.
   - **Hard Windows compatibility rule:** Never create Git symbolic links. Always copy skill folders and use plain pointer files so school Windows PCs without Developer Mode never break.

---

## Step 1: Short 4-Input Kickoff (ONE Message)

Ask these four compact questions together in one short message, in the language the user wrote to you. Do not interrogate the user about team history, awards, website, robots, or sponsor tiers yet; you will research those automatically in Step 2.

1. **Team basics:** Your FRC team number (or `0000` to preview), preferred working language (for example English, Turkish, Spanish), approximate active user count (`1-5`, `6-15`, `16-30`, or `30+`), and whether students share shop computers (so sessions ask for `[First Name / Subteam]` without sharing consumer logins).
2. **Subteam packs and offline add-ons:** `core` is always included. Pick any of: `pr-sponsors` (flagship), `impact-outreach`, `cad-mechanical`, `inventory-procurement`, `strategy-scouting`, `software-controls`; whether to keep local offline HTML tools `addons/equipment-catalog/` or `addons/sponsor-a-part/`; and whether another subteam uses a second AI tool that needs config bridges too.
3. **Existing tools to connect (Mode A native connector/MCP, Mode B built-in local helper/sync, or Mode C copy-paste):**
   - Drive or wiki: plain Git Markdown, Obsidian, Google Drive (native connector, `google-workspace-mcp`, `gws`, or Drive Desktop), OneDrive (native connector, `ms-365-mcp-server`, or OneDrive Desktop), Notion, Nextcloud, or Basic Memory
   - Email client (with YPP two-deep mentor CC): Gmail (native connector, `google-workspace-mcp`/`gws`, built-in `adapters/email/imap_draft_sync.py` with App Password, or `gmail-apps-script-draft-helper.gs`), Outlook (native connector, `ms-365-mcp-server`, or `adapters/email/make-eml-draft.mjs`), Thunderbird/IMAP (`imap_draft_sync.py` or `make-eml-draft.mjs`), or copy-paste draft cards
   - Chat, tasks, CAD, inventory, scouting: `knowledge/open-loops.md`, Discord, Slack, WhatsApp (sanitized manual digest), GitHub Projects, Trello/Jira/ClickUp/Freedcamp; Onshape/SolidWorks/Fusion/Inventor/FreeCAD/Creo; CSV/Sheets/Excel/`cheesy-parts`/`orders.frctools.com`; offline Statbotics/TBA (`adapters/frc/frc_fetch.py`) or community MCP presets from `adapters/mcp-presets.json`
4. **Email sending policy (whenever email is used):**
   - **Multi-agent UI directive:** This rule applies to every AI agent and UI (Antigravity `ask_question`, Claude Code `AskUserQuestion`, Codex/ChatGPT option cards, Cursor/Copilot/Windsurf quick-pick prompts, Gemini CLI, OpenCode, Cline, Goose, Web Chat, and numbered chat replies). **Never merge Question 4 into Question 3 (existing tools) or mentor-presence checks.** Ask Email sending policy as its own separate question and **always display all three explicit options below** (never omit `approved-send`):
     1. **`draft-only` (default):** AI saves editable drafts only; humans click Send manually.
     2. **`approved-send` (mentors only):** AI shows exact `To`, `CC`, `Subject`, `Body`, and `Attachments` and sends only after a mentor explicitly approves.
     3. **`approved-send` (mentors + captains or PR/sponsorship leads, or custom roles):** AI shows the exact draft and sends only after an authorized role approves (confirm the exact roles for `adapters.email.allowed_senders`).
   - Unattended or scheduled jobs always stay `draft-only`.

---

## Step 2: Deep Automated Team Research (Run Immediately After Receiving Team Number)

Before asking any team-profile questions, research FRC Team `<NUM>` thoroughly across public sources (plus any read-only connected team Drive or GitHub workspace if already attached). Skip external lookup only when Team `<NUM>` is `0000`.

1. **Official FRC competition records:**
   - Check `community/teams-index.json` first.
   - Query **The Blue Alliance** (`https://www.thebluealliance.com/team/<NUM>`, including history, awards, and media), **Statbotics API v3** (`https://api.statbotics.io/v3/team/<NUM>` and `https://api.statbotics.io/v3/team_years?team=<NUM>`), and ***FIRST*® Events** (`https://frc-events.firstinspires.org/team/<NUM>`).
   - Extract official team name, nickname, city and country, rookie year (auto-classify `rookie` [0-1 seasons], `mid-tier` [2-5 seasons], or `veteran` [6+ seasons]), school or organization, full dated awards list, and past seasons, robot names, and performance history.
2. **Team web presence, code, socials, and public sponsors:**
   - Search the team's official website, GitHub organization, Chief Delphi threads, YouTube, Instagram, LinkedIn, and public sponsorship pages or packets.
   - Extract website URL, public social handles, founding year versus FRC rookie year, team mission and story (draft a plain 2-sentence description in student voice), public sponsorship tiers (currency, amounts, approved benefits, and publicly listed sponsors if published), public subteam structure, and public robot repositories.
3. **Current-season FRC calendar awareness:**
   - Check today's date against the FRC calendar (Pre-Season fundraising and grants, Kickoff and Build Season, Regional and District events, Championship and Off-Season) and draft 1-2 realistic current-month goals plus 2-3 immediate tracked tasks or deadlines.

**Hard research safety and honesty rules:**
- **Zero student PII:** Never scrape, store, or write student last names, personal emails, phone numbers, or home addresses into `knowledge/` or `raw/`.
- **Zero fabrication:** Keep verified public facts separate from gaps. Mark anything not found publicly as `[Not found publicly - confirm or add]`. Never invent sponsor tier amounts, mentor names, or private deadlines.
- **Offline fallback:** If web search or HTTP fetch is unavailable in your environment, read `community/teams-index.json` and ask short fill-in questions only for missing items.

---

## Step 3: Install Workspace, Pre-Populate the Team Brain, and Confirm or Correct

### Path A: Local Workspace Install (When You Have Local File Access)

1. **Create a clean team workspace disconnected from upstream Git:**
   - Clone or download `https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ` into a fresh team folder (for example `team-<NUM>-hq/`). If the user is already inside a fresh clone, confirm before modifying it.
   - **Remove the upstream `.git` folder immediately** and initialize a fresh repository so private team data can never push back to IMC 4191's public repo:
     - macOS / Linux: `rm -rf .git && git init -b main`
     - Windows PowerShell: `Remove-Item -Recurse -Force .git; git init -b main`
   - **Warn the user clearly:** When pushing to GitHub, create a **PRIVATE** repository so sponsor contacts, budgets, and internal notes stay private.

2. **Write `team-hq.yaml` and trim unselected optional folders:**
   - Write `team-hq.yaml` with the auto-detected AI tool ID (plus any optional second tool requested in Step 1), detected `model_tier`, verified team details, enabled packs, add-ons, adapters, selected `mcp_presets`, and `impact_reminders: true` (local-only, opt-out anytime).
   - **Configure email sending policy cleanly:** Set `adapters.email.policy` to `"draft-only"` (default) or opt-in `"approved-send"` based on the user's answer. If the user chose `"approved-send"`, explicitly confirm **who is allowed to approve and send emails** (for example: mentors only [recommended], mentors + captains, mentors + PR/sponsorship leads, or custom roles/subteams) and record those roles in BOTH `adapters.email.allowed_senders` in `team-hq.yaml` AND `knowledge/people/roles.md` (note that live sending works only with a connected native mail plugin or Mode A MCP, and scheduled runs always stay `draft-only`).
   - Remove unselected `packs/<disabled>/` and unselected `addons/<disabled>/` folders if the user asked for a minimal workspace. Always keep `packs/core/`.

3. **Connect your selected tools (Built-In Plugins First, Then Exact Key Setup):**
   For **every** tool the user picked in Step 1 (Gmail, Google Drive/Docs/Sheets/Calendar, Outlook/OneDrive, GitHub, Notion, Slack, Discord, Onshape, Fusion, TBA/Statbotics, Basic Memory, and others), run this exact 3-step decision tree. **Never silently downgrade to copy-paste without offering built-in plugins first:**
   1. **Check and prompt for built-in plugins FIRST:** Check what native plugins, connectors, apps, or marketplace integrations your own AI tool offers:
      - Antigravity: `Customizations -> Marketplace` (GitHub, Google Drive, Google Docs, Google Sheets, Google Slides, Google Calendar, Gmail, Notion, Slack)
      - Codex / ChatGPT: `Settings -> Apps / Connectors` (Gmail, Google Drive, Outlook, GitHub, Notion, Slack)
      - Claude (18+ Mentors and Adult Leads Only): `Settings -> Connectors`
      - VS Code, Cursor, Windsurf, Gemini CLI, OpenCode: built-in extensions, official marketplace plugins, or MCP gallery
      For every selected service where a built-in plugin exists and is not yet connected, **explicitly prompt the user right now with exact click-by-click steps to connect that built-in plugin**, and ask them to reply `"connected"` (or `"skip"` to fall back). When the user connects a built-in plugin (such as Codex Gmail/Google Drive connector or Antigravity Marketplace plugin), set that tool to `mode: "A"` in `team-hq.yaml` and **do NOT** add `google-workspace-mcp` or `ms-365-mcp-server` to `mcp_presets` (no external MCP server or OAuth keys are needed).
   2. **If no built-in plugin exists (or the user replies `"skip"`) and an API key, token, or App Password is needed:**
      - Explicitly add the matching external MCP preset from `adapters/mcp-presets.json` (`google-workspace-mcp`, `google-workspace-cli`, `ms-365-mcp-server`, `github`, `notion`, `slack`, `tba-mcp-server`, `onshape-labs-mcp`, `autodesk-fusion-mcp`, `basic-memory-http`) or built-in helper (`adapters/email/imap_draft_sync.py`, `adapters/frc/frc_fetch.py`) into `team-hq.yaml` ONLY when no built-in plugin is used and the team wants that external server or helper. `build-hq.mjs` writes only presets explicitly listed in `mcp_presets` into `.codex/config.toml`, `.agents/mcp_config.json`, `.mcp.json`, `.vscode/mcp.json`, `.cursor/mcp.json`, `opencode.json`, and `.gemini/settings.json`.
      - **Print the exact step-by-step key creation and OS environment variable instructions from `adapters/API_KEY_GUIDE.md` for ONLY the tools they selected** (Windows PowerShell `[Environment]::SetEnvironmentVariable("VAR", "<value>", "User")` on Windows; `export VAR="<value>"` on macOS/Linux). Remind the user never to paste secrets into chat or commit them to Git.
   3. **Zero-key fallback (only if the user declines both built-in plugin and key setup):**
      - Wire the zero-key local helper (`adapters/email/gmail-apps-script-draft-helper.gs` for locked Google Workspace, `node adapters/email/make-eml-draft.mjs` for Outlook/Thunderbird, Google Drive or OneDrive Desktop sync folder, SolidWorks/Inventor BOM macros, keyless Statbotics, or local `basic-memory-local`) or Mode C copy-paste draft cards in `knowledge/comms/drafts/`.

4. **Build workspace configs and skills:**
   - **If Node 18+ is installed:** Run `node scripts/build-hq.mjs` to generate `AGENTS.md` (and `AGENTS.min.md` if `local-small`), `.agents/adapters.md`, `SETUP_GUIDE.md`, your detected AI tool's config/MCP stubs (with `${ENV_VAR}` placeholders only), and zero-symlink copies of enabled skills into `.agents/skills/` (plus your tool's mirror folder if required).
   - **If Node is NOT installed (No-Node Fallback):** Write `AGENTS.md` (under 250 lines), `.agents/adapters.md`, `SETUP_GUIDE.md`, and your detected tool's bridge/MCP file using `${ENV_VAR}` placeholders only, and copy enabled `packs/<pack>/skills/<skill>/` folders into `.agents/skills/` (plus mirror folder if needed, zero symlinks).
   - **Credentials safety:** Never ask the user to paste literal API keys, passwords, or OAuth tokens into chat or repo files.

5. **Pre-populate the Team Brain automatically from Step 2 research (no manual `FIRST_MISSION.md` needed):**
   - `knowledge/team-profile.md`: official name, rookie year, experience tier (`rookie`/`mid-tier`/`veteran`), 2-sentence student-voice description, founding vs rookie year, dated awards history, past robots and seasons, website, social handles, and voice notes.
   - `knowledge/sponsors/tiers.md`: publicly found sponsorship tiers (currency, amounts, approved benefits, public sponsor list if found), or clearly marked `[Not found publicly - confirm or add]` starter tiers.
   - `knowledge/people/roles.md`: public subteam structure plus default mentor approval gates for external emails and purchases and a YPP two-deep second adult role slot (roles and first names only, zero student PII).
   - `knowledge/open-loops.md`: proposed current-month seasonal goals and 2-3 immediate tracked tasks or deadlines.
   - `knowledge/INDEX.md`: confirm every pre-populated file is linked cleanly.

### Path B: Web-Chat-Only Fallback (No Local File Write)

If running inside ChatGPT, Gemini, NotebookLM, or Claude web with no local filesystem write:
1. Skip cloning and shell commands.
2. Output three labeled copy-paste blocks directly in chat: `SYSTEM_INSTRUCTIONS.txt` (under 7,500 chars with Web-Chat Memory Handoff Footer), a pre-populated `TEAM_BRAIN_SNAPSHOT.md` filled with your Step 2 research, and `PLAYBOOKS.md` compiled from the selected packs.
3. Give three brief steps to paste `SYSTEM_INSTRUCTIONS.txt` into the Project or Notebook instructions box and upload the other two files.

### Confirm or Correct Card (ONE Compact Message)

Show one short summary card of everything you researched and pre-filled (Team identity and tier, dated awards and past robots, website and socials, sponsor tiers or gaps marked `[Not found publicly - confirm or add]`, subteams and mentor approval gates, and proposed current-month goals/tasks). Then ask:

> Does this look accurate? Reply "looks good" or tell me any corrections (such as mentor approval roles, exact sponsor tiers, or this month's top deadlines).

Apply any corrections directly to `knowledge/` immediately before running Step 4.

---

## Step 4: Run the Interactive Mentor Pre-Flight Check

Do not leave safety checks for later. Run both parts below before finishing the install:

### Part A: Automatic Local Checks (Run Immediately)
1. Run `node scripts/verify-hq.mjs` (or inspect manually if Node is not installed) to confirm zero symlinks, valid `SKILL.md` frontmatter, valid wikilinks, and zero leaked secrets, tokens, or student PII.
2. Verify `team-hq.yaml` has a valid `adapters.email.policy` (`"draft-only"`, OR `"approved-send"` with a non-empty `adapters.email.allowed_senders` list matching `knowledge/people/roles.md`) and valid `shared_workstation_attribution` and `impact_reminders` settings.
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

## Step 5: Ready-to-Work Handoff and Direct In-Chat Community Sharing Ask

**Critical rule:** Do NOT hide or bury the community sharing request inside a separate file (such as `knowledge/installation.md` or `SETUP_GUIDE.md`). Ask the user directly in your installation completion message.

Finish with one concise completion message containing all three items below (do not tell the user to copy-paste `FIRST_MISSION.md`; the Team Brain is already live):

1. **Workspace ready:** List the detected AI tool configured, enabled packs, active adapters, pre-populated `knowledge/` files, `verify-hq.mjs` status, and Mentor Pre-Flight Check status (all 4 confirmed or `[PENDING MENTOR REVIEW]` logged in `knowledge/open-loops.md`).
2. **Try it right now (example everyday prompts):** Give 2-3 prompts tailored to their enabled packs, such as:
   - `"Draft a 150-word outreach email to a local machine shop asking for 6061 aluminum stock"`
   - `"Run weekly-check on our inbox and open loops"`
   - `"Log Saturday's community STEM demo into knowledge/outreach/events.csv"`
3. **Ask the user directly in chat about optional community sharing (adapt into the user's language if non-English):**
   - Share this warm, transparent explanation right in your reply: OpenTeamHQ is a free, open-source tool built by **FRC Team 4191 (IMC, İnanç Mechatronics Club)**. As a kind, strictly optional request in return for this free open-source tool, sharing that your team uses it (and later, any funding, sponsorship, grant, or material wins it helped your students organize, or any workshop assistance) helps IMC 4191 improve the tool and understand its real community impact.
   - Display this exact privacy guarantee right in chat:
     > Nothing has been shared with IMC 4191 yet. Everything stays 100% local in your workspace.
   - Reassure the user plainly right there: nothing personal is ever shared (no sponsor names, no student names, no personal emails, no private files), and any team that opts in can **opt out and delete their records anytime** via `https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/issues/new?template=remove-team-data.yml` or turn off local reminders anytime with `impact_reminders: false` in `team-hq.yaml`.
   - Ask this direct interactive question right in chat:
     > Would you like to add Team `<NUM>` to the OpenTeamHQ Adopters list now?
   - Print the exact 1-click pre-filled GitHub Issue URL directly in the chat message (never buried in a separate file), using ONLY team-level non-PII fields (extract only the clean trailing country name for `country`, matching `.github/ISSUE_TEMPLATE/add-adopter.yml`):
     ```text
     https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/issues/new?template=add-adopter.yml&title=%5BAdopter%5D+FRC+Team+<NUM>+(<URL_ENCODED_NAME>)&team_number=<NUM>&team_nickname=<URL_ENCODED_NAME>&country=<URL_ENCODED_COUNTRY>&packs_selected=<URL_ENCODED_PACKS>&harnesses=<URL_ENCODED_TOOLS>&user_count_bucket=<BUCKET>
     ```
   - **Handling the user's reply:**
     - If the user replies `"yes"` and `gh` CLI or GitHub MCP is authenticated, you may offer to open that exact pre-filled issue ONLY after showing the full title and body preview in chat and receiving explicit user or mentor confirmation. Otherwise, the user clicks the 1-click link directly to list Team `<NUM>` on `ADOPTERS.md` and receive their team README badge.
     - If the user replies `"no"` or `"later"`, respect their choice warmly, keep everything 100% local, and mention `impact_reminders: false` in `team-hq.yaml` if they want zero future reminders.
   - Include one concise sentence right alongside noting that later, if OpenTeamHQ helps their students win a sponsor, grant, or in-kind material donation, they can run `/share-impact-win` to optionally share a mentor-reviewed, anonymized milestone on `community/IMPACT_WALL.md` and receive a signed International *FIRST*® Collaboration Letter (`community/COLLABORATION_LETTER_TEMPLATE.md`), with anytime removal via `remove-team-data.yml`.

---

*FIRST*®, *FIRST*® Robotics Competition, *FRC*®, and the *FIRST*® Impact Award are registered trademarks of *FIRST*®, which is not overseeing, involved with, or responsible for OpenTeamHQ. OpenTeamHQ is an independent MIT-licensed community project by IMC 4191.
