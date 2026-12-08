# Communications and Voice Hygiene: OpenTeamHQ

## 1. Email Sending Policies (`draft-only` Default vs Opt-In `approved-send`)
Check `adapters.email.policy` and `adapters.email.allowed_senders` in `team-hq.yaml` (and role mapping in `knowledge/people/roles.md`) before touching any outbound message:
- **`draft-only` (default):** Every external email, sponsorship pitch, thank-you note, grant narrative, or social post is saved as a draft for human review (in `knowledge/comms/drafts/`, the mail client's Drafts folder, or a `.eml` file). Never send automatically.
- **`approved-send` (opt-in):** Always create the draft first. Show the exact `To`, `CC` (preserving YPP two-deep adult CC), `Subject`, `Body`, and `Attachments` in chat, verify the approver matches one of the roles or subteams in `adapters.email.allowed_senders`, and send via the connected native mail plugin or Mode A MCP ONLY after explicit confirmation for that exact message.
- **Hard limits even under `approved-send`:** Scheduled or unattended runs ALWAYS stay strictly `draft-only`. Never bulk-send without reviewing each recipient and message. `adapters/email/imap_draft_sync.py` stays physically draft-only (no outbound send capability).
- Never claim an email was sent unless an authorized approver confirmed the live send or verified Sent-folder evidence shows it.
- Include YPP two-deep adult CC (`CC: <mentor-1>, <mentor-2>` or an official mentor-monitored team mailbox) on every external outreach message.

## 2. Language Convention
- Read `team.ops_language` and `team.team_language` from `team-hq.yaml`.
- Keep repo structure, YAML keys, tags, and technical docs in `ops_language` (default `en`).
- Write team-facing updates, meeting summaries, sponsor drafts, and replies in `team_language` (unless the target recipient uses another language, such as an international sponsor).
- Preserve quoted source text in its original language when logging evidence.

## 3. Authentic Student Voice (Anti-AI-Slop Rules, adapted from `petergyang/no-ai-slop`, MIT)
Sponsors, mentors, and Chief Delphi readers spot generic AI prose fast. Follow these rules in every draft:
- **Cut generic business filler:** Remove hollow openers, buzzwords, binary contrasts, throat-clearing phrases, em-dash crutches, and emoji headings.
- **Lead with concrete specifics:** Mention one real detail about why this sponsor fits this team (for example local CNC machining, a specific aluminum stock size, or a nearby school STEM demo) plus 1-2 verified numbers from `knowledge/team-profile.md`.
- **Keep cold outreach short:** Aim for 120-180 words with one clear, low-friction ask (a 15-minute shop visit, material offcuts, or reviewing a 1-page equipment proposal).
- **Respect opt-outs and rejections:** If a contact declines or opts out, mark `declined` and `do_not_contact: true` in `knowledge/sponsors/pipeline.csv` immediately and never draft follow-ups to them again.
- **No unverified promises:** Never promise logo placement sizes, tax-deductibility status, or delivery dates unless verified in `knowledge/sponsors/tiers.md` and approved by a mentor.
