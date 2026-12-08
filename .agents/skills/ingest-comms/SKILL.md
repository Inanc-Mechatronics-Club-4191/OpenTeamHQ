---
name: ingest-comms
description: Safely archive raw meeting notes, transcripts, email threads, chat exports, or task updates into raw/ and synthesize structured, attributed team notes into knowledge/.
---

# Ingest Communications & Notes (`ingest-comms`)

Use this skill whenever a student or mentor pastes, drops, or links a meeting transcript, sponsor email thread, chat summary (Slack, Discord, WhatsApp, Remind, Teams), task-board digest, or mentor feedback. Keeping verbatim material in `raw/` and concise digests in `knowledge/` preserves provenance without bloating the team's active context.

## Step 1 — Confirm Attribution, Date & Channel

1. Ask for or confirm the contributor tag (`[Name / Subteam]`) and the date in the team's configured timezone (`team-hq.yaml`).
2. Identify the intake channel and destination folders:
   - Meetings, standups, mentor syncs -> `raw/meetings/` + `knowledge/meetings/`
   - Emails, sponsor replies, outreach threads -> `raw/emails/` + `knowledge/comms/` (and update `knowledge/sponsors/pipeline.csv` if a sponsor status changed)
   - Chat exports (Slack/Discord/WhatsApp/Teams — especially critical if the team uses Slack Free, which hides messages after 90 days and deletes them after 1 year) -> `raw/chat/` + `knowledge/comms/` or `knowledge/meetings/`
   - Task-board or GitHub digests -> `raw/tasks/` + `knowledge/projects/` or `knowledge/open-loops.md`

## Step 2 — Privacy & Secret Redaction Gate (Mandatory)

Before writing ANY file to `raw/` or `knowledge/`:
1. Scan the text for:
   - Student personal data (phone numbers, home addresses, personal emails, government/school IDs, private DMs, photos of minors).
   - Secrets and credentials (API keys, Bearer tokens, passwords, session cookies, private cloud share capability keys, invite URLs).
2. **Redact** sensitive strings with `[REDACTED-PII]` or `[REDACTED-SECRET]` (or refuse to store raw credential blocks entirely) and inform the student what was scrubbed.
3. For chat exports (WhatsApp, Discord, Slack), strip phone numbers and replace full student names with first name/initials + subteam role where appropriate.
4. Save the sanitized raw input via `memory.write("raw/<channel>/YYYY-MM-DD-slug.md")`.

## Step 3 — Synthesize into `knowledge/`

Create a dated structured digest in `knowledge/<folder>/YYYY-MM-DD-slug.md` via `memory.write` using the `team-memory` schema:
- Write the summary in `team_language` (or the source language), keeping YAML frontmatter keys, tags, and paths in English (`ops_language`).
- Separate observations strictly by epistemic tag:
  - `[decision]` — Explicitly state **proposed** vs **mentor-approved**.
  - `[fact]` — Verified dates, measurements, sponsor replies, or delivered items (keep `sent`, `bounced`, `form_receipt`, `replied`, `pledged`, and `delivered` distinct).
  - `[open-loop]` — Concrete next step, owner, and verified deadline (distinguish external deadlines from internal team targets).
- Link related notes in `## Relations` (for example, `relates_to [[INDEX]]`, `updates [[open-loops]]`).

## Step 4 — Update Rolling Hubs & Report

1. Update `knowledge/open-loops.md` with newly opened or resolved action items (each tagged with `[Name / Subteam]`).
2. Update `knowledge/INDEX.md` only if a new recurring hub or project note was created.
3. If `tasks.add` is configured in `.agents/adapters.md`, offer a ready-to-approve list of task updates rather than auto-mutating external boards silently.
4. Reply concisely in the requester's language listing:
   - Exact files written (`raw/...` and `knowledge/...`)
   - Open loops added or closed
   - Any external send, spend, commitment, or decision that requires **mentor approval** before execution.
