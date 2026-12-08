# First Mission: Kick Off Your Team Brain in 10 Minutes

Run this Day-1 kickoff prompt right after your AI finishes installing OpenTeamHQ via [INSTALL.md](INSTALL.md) (or after cloning your **PRIVATE** team repo and running `npm run setup`). Copy and paste the prompt below into your AI client to verify guardrails and populate your team's real starter files.

## Step 1: Copy and paste this Day-1 kickoff prompt

```text
We finished installing OpenTeamHQ and want to seed our real team workspace.

1. Read `AGENTS.md`, `team-hq.yaml`, `.agents/adapters.md`, and `knowledge/INDEX.md` first without editing any files.
2. Confirm in five short bullets that you will follow our active rules:
   - Mentor approval gate: draft-only email, and no external sends, purchases, or public posts without mentor sign-off
   - Zero student PII in repository files, and YPP two-deep communication on external messages
   - Student ownership and plain human writing (no generic AI phrasing)
   - Accurate evidence labels (`blank != zero`, verified sponsor stages, and `CAD`/`sim`/`bench`/`on-robot` tags)
   - Our active language (`team_language` from `team-hq.yaml`) and installed packs/tools
3. Ask us at most six short questions in our `team_language` to populate our real team data:
   - Our team experience level (rookie, mid-tier, or veteran) and a 2-sentence description of our team
   - Our top one or two goals this month (for example: local sponsor outreach, starting our Impact ledger, CAD BOM tracking, or senior handoff notes)
   - Our subteam structure and lead names as first name + role only (no personal emails, phone numbers, or full legal names)
   - Our public team URL, social handles, team voice, and sponsorship tier ranges (if set)
   - Who approves external emails and purchases (mentor role or lead coach title)
   - Two or three immediate deadlines or open tasks to seed `knowledge/open-loops.md`
4. After we answer, show a short preview of the exact edits you propose for:
   - `knowledge/team-profile.md`
   - `knowledge/people/roles.md`
   - `knowledge/open-loops.md`
   - `knowledge/sponsors/tiers.md` (if `pr-sponsors` is enabled)
   Wait for our confirmation before writing. If we are in a browser web chat without local file write, output copy-paste Markdown blocks labeled with each target filename.
5. Suggest one concrete 10-minute first task matched to our top goal, such as preparing a mentor-reviewed sponsor outreach brief or logging our latest outreach event.
```

## Step 2: Run the local verification check

If Node.js is installed on your machine, verify that your customized workspace has no broken links, no symlinks, and no leaked secrets or student PII:

```bash
npm run verify
```

## Step 3 (Optional, 20 seconds): Add your team to `ADOPTERS.md`

**Nothing has been shared with IMC 4191 yet.** Everything you ran above stayed 100% local in your workspace.

If you and your mentor want to list your team on the public OpenTeamHQ Adopters Registry ([ADOPTERS.md](ADOPTERS.md) and [community/IMPACT_WALL.md](community/IMPACT_WALL.md)), claim a team README badge, and help IMC 4191 document real community reach without sharing any student names or personal emails, submit the 20-second form:

[Add Our Team to ADOPTERS.md (GitHub Issue Form)](https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/issues/new?template=add-adopter.yml)

If your PR or technical leads want live help getting set up, see our free 45-minute seasonal virtual onboarding workshops in [docs/WORKSHOPS.md](docs/WORKSHOPS.md).
