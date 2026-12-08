# Communications & Voice Hygiene — OpenTeamHQ

## 1. Draft-Only Default
- Every external email, sponsorship pitch, thank-you note, grant narrative, or social post is produced as a **draft for human review** (saved in `knowledge/comms/drafts/` or created in the email client's Drafts folder / `.eml` file).
- Never claim an email was sent unless a human confirms it or verified inbox evidence shows it in Sent mail.
- Include a YPP two-deep CC reminder (`CC: <mentor-1>, <mentor-2>` or official mentor-monitored club mailbox) on every external outreach draft.

## 2. Language Convention
- Read `team.ops_language` and `team.team_language` from `team-hq.yaml`.
- Keep repo structure, YAML keys, tags, and technical docs in `ops_language` (default `en`).
- Write all team-facing updates, meeting summaries, sponsor drafts, and replies in `team_language` (unless the target recipient uses another language, e.g., an international sponsor).
- Preserve original quoted source language verbatim when logging evidence.

## 3. Authentic Student Voice (Anti-AI-Slop Rules)
Sponsors, mentors, and Chief Delphi readers spot generic AI prose immediately. Follow these rules in every draft:
- **No hollow corporate fluff:** Ban filler phrases such as *"I hope this email finds you well," "synergy," "cutting-edge innovation," "passionate changemakers," "delve into," "testament to,"* or *"we are thrilled to announce."*
- **Lead with concrete specifics:** Mention one real detail about why *this* sponsor fits *this* team (e.g., local machining shop, specific part/material need, nearby community outreach event) and 1–2 verified numbers from `knowledge/team-profile.md`.
- **Keep outreach short:** Cold sponsor emails should be **120–180 words** with one clear, low-friction ask (e.g., a 15-minute shop visit, material offcuts, or reviewing a 1-page equipment proposal).
- **Respect opt-outs and rejections:** If a contact declines or opts out, mark `declined` + `do_not_contact: true` in `knowledge/sponsors/pipeline.csv` immediately and never draft follow-ups to them again.
- **No unverified promises:** Never promise logo placement sizes, tax-deductibility status, or delivery dates unless verified in `knowledge/sponsors/tiers.md` and approved by a mentor.
