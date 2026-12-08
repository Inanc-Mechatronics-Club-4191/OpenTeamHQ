---
name: weekly-check
description: Run a recurring captain/mentor decision briefing (daily or weekly) across open-loops, tasks, calendar, email, and sponsor trackers, surfacing up to 3 ranked decisions with quiet-day skip and checkpoint safety.
---

# Captain and Mentor Decision Briefing (`weekly-check`)

Use this skill for scheduled daily morning checks (during Build Season) or weekly leadership/mentor syncs (during Pre-Season or Off-Season). Its goal is high signal and zero noise: surface only actionable decisions, prepare reversible draft work ahead of time, and stay silent when nothing needs leadership attention.

## Step 1: Check Active Sources (Read-Only)

Consult `.agents/adapters.md` and `knowledge/comms/source-map.md`, reading only the adapters configured for this team:
1. **Team Memory (`memory.read`):** Read `knowledge/open-loops.md`, recent `knowledge/meetings/`, and `knowledge/decisions/`.
2. **Task Board (`tasks.list`, read-only):** Check open tasks, owners, statuses, overdue items, and upcoming milestones. Follow pagination if supported and link directly to each task.
3. **Calendar and Deadlines (`calendar.list`):** Scan the next 14 days. Strictly distinguish official external deadlines (*FIRST* registration, grant cutoffs, event load-in, sponsor print deadlines) from internal team targets, and distinguish proposed meetings from confirmed appointments.
4. **Team Mailbox and Sponsor Pipeline (`mail.search` + `knowledge/sponsors/pipeline.csv`):** If a mail adapter is active, verify you are reading the authorized team mailbox (including Sent) and reconcile replies since the last checkpoint against `knowledge/sponsors/pipeline.csv`. Never treat an automated form receipt as a pledge.
5. **Inventory and Procurement (`knowledge/inventory/orders.csv`):** Flag overdue shipments, long international or customs lead times, or pending purchase approvals blocking build milestones.

### Checkpoint and Failure Safety
- If any external source is disconnected, blocked, or errors out, state the specific coverage gap once, keep that source's last successful checkpoint date unchanged (do not advance an unchecked window), and continue with all remaining local or available sources.

## Step 2: Prepare Reversible Work First

Before presenting the briefing, prepare whatever reversible drafts are already supported by verified evidence (such as a sponsor reply draft, a meeting agenda, a vendor price comparison, or an updated open-loop checklist) and link to the prepared file path. Recurring or scheduled `weekly-check` runs ALWAYS stay strictly `draft-only`, even when `adapters.email.policy` is set to `approved-send` in `team-hq.yaml`. Prepare drafts for authorized review; never dispatch unattended emails, spend money, submit forms, or publish externally.

## Step 3: Format the Briefing (Max 3 Ranked Decisions)

Write in `team_language` (from `team-hq.yaml`) by default:
- Group related records for one issue into a single item.
- Lead with up to 3 decisions ranked by urgency and consequence (plus any critical same-day blocker). For each item include:
  1. What changed since the last check
  2. Specific choice needed and who must decide
  3. Recommendation and reason grounded in verified sources
  4. Verified deadline or consequence of waiting
  5. Direct link to the source record, task, or prepared draft
- **De-duplication:** Omit unchanged waiting items unless new facts arrived, a promised follow-up fell due, or urgency increased.
- **Quiet-day skip:** If nothing requires captain or mentor action (and there are no source outages to report), output a single line: *"No leadership decisions needed today. All open loops are on track."*

## Step 4: Transparent Optional Local Impact Reminder (Max Once per 30 Days)

Check `team-hq.yaml` for `impact_reminders` (defaults to `true`; skip completely if set to `false`):
- Inspect `knowledge/sponsors/impact-ledger.csv` locally (zero network calls).
- If there is at least one confirmed row with `attribution` equal to `direct_assist` or `workflow_assisted` whose `shared_to_openteamhq` value is still `false`, and at least 30 days have passed since the last reminder date noted in `knowledge/open-loops.md` (or no reminder has been shown yet):
  - Append a short local-only note at the bottom of the briefing:
    > *Optional note from IMC 4191: Your local ledger has [N] confirmed OpenTeamHQ-assisted win(s) not yet shared. OpenTeamHQ is a free open-source tool built by FRC Team 4191 (IMC). Sharing anonymized funding, sponsorship, grant, or material wins is a kind, optional request in return that helps IMC 4191 improve the tool and document real FIRST community impact. Nothing has been shared yet, and nothing personal is ever shared (no sponsor names, no student names, no personal emails, no private files). Whenever you and your mentor want to add an anonymized milestone to `community/IMPACT_WALL.md` via GitHub Issue (and request a reciprocal International FIRST Collaboration Letter), run `share-impact-win`. You can opt out and remove shared records anytime via `remove-team-data.yml`, or set `impact_reminders: false` in `team-hq.yaml` to turn off these local reminders permanently.*
  - Record the local reminder date in `knowledge/open-loops.md` so it will not repeat for at least 30 days.
