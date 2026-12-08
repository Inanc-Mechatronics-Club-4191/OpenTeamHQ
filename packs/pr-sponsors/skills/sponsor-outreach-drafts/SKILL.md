---
name: sponsor-outreach-drafts
description: Draft personalized, authentic student-voiced sponsor emails, follow-ups, and in-kind hardware pitches enforcing petergyang/no-ai-slop writing rules, student-owner verification, YPP two-deep CC, and strict mentor approval gates.
---

# Sponsor Outreach Drafts (`sponsor-outreach-drafts`)

Use this skill to draft cold outreach, renewal letters, follow-ups, thank-you notes, and in-kind material or equipment requests. Every message starts as a draft and follows `adapters.email.policy` in `team-hq.yaml` (`draft-only` by default, or opt-in `approved-send` with explicit confirmation from an authorized role in `adapters.email.allowed_senders`).

## Step 1: Pre-Draft Verification

Before writing a single line:
1. Run `memory.read("knowledge/sponsors/pipeline.csv")`, `knowledge/sponsors/tiers.md`, and `knowledge/team-profile.md`.
2. Confirm `do_not_contact` is `false` (not opted out or excluded by school/alumni rules) and check `owner_role` so the existing student owner keeps the relationship.
3. Run `mail.search(company)` (or ask the student to paste the latest thread, including Sent) to check what the team last wrote, which attachment was already sent, and whether a bounce or reply arrived. Never draft a cold email to an organization with an active thread.
4. Verify club facts from `knowledge/team-profile.md`: keep club founding year distinct from *FIRST* rookie year, date all member and outreach numbers to their season, and tie requested parts or materials to real needs in `knowledge/inventory/` or `addons/equipment-catalog/`.

## Step 2: Anti-AI-Slop Student Voice Rules

Write in `team_language` from `team-hq.yaml` (or the recipient's language) so the message reads like a sharp high-school robotics student talking plainly to an engineer or manager. Follow the anti-slop rules adapted from `github.com/petergyang/no-ai-slop` (MIT License):

### Cut Banned Words and Empty Filler
- **Banned English words:** `delve`, `foster`, `leverage`, `utilize`, `facilitate`, `empower`, `streamline`, `robust`, `cutting-edge`, `paradigm shift`, `game changer`, `this is huge`, `this changes everything`, `tapestry`, `realm`, `beacon`, `multifaceted`, `meticulous`, `intricate`, `paramount`, `transformative`, `elevate`, `embark`, `supercharge`, `harness` (as a buzzword), `ever-evolving`.
- **Banned native-language equivalents** (e.g., Turkish: `"Umarım bu e-posta size iyi ulaşır"`, `"inovatif ekosistem"`, `"sinerji yaratmak"`, `"öncü vizyonumuz"`, stiff passive chains).
- **Cut empty adverbs and padding phrases** when they add no meaning: `just`, `literally`, `honestly`, `simply`, `actually`, `truly`, `fundamentally`, `importantly`, `crucially`, `inherently`, `inevitably`, `it's worth noting`, `at the end of the day`, `when it comes to`, `in today's world`, `in order to`, `going forward`.

### Cut Structural and Formatting Slop (20+ Patterns)
1. **Binary contrasts:** Cut `"This isn't just a club; it's a family"` or `"It's not X. It's Y."` State Y directly.
2. **Throat-clearing and faux-insight setups:** Cut `"I hope this email finds you well"`, `"Here's the thing"`, `"What most people miss"`. Open with why you are writing to this specific company in sentence 1.
3. **Colon reveals:** Cut `"The best part: students build it all."` Write a plain sentence.
4. **Superficial `-ing` tails:** Cut trailing `"highlighting our commitment"`, `"showcasing student leadership"`, `"underscoring..."`. State concrete cause and effect instead.
5. **Importance puffery and metadiscourse:** Cut `"stands as a testament"`, `"plays a vital role"`, `"the key point is"`. Give the concrete number or build fact and let the reader judge.
6. **Weasel attribution, synonym cycling, and fake-strong verbs:** Name the real source or cut `"studies show"`. Use plain verbs (`build`, `machine`, `need`, `ask`) and repeat clear nouns instead of cycling `"our organization / our initiative / our program"`.
7. **Negative listing, dramatic fragments, rhetorical questions, and summary kickers:** Cut `"Not X. Not Y. Z."`, `"That's it."`, `"What if...?"`, and `"In conclusion"` or mic-drop endings. Close with one clear ask.
8. **Formatting and punctuation hygiene:** Zero emojis in subject lines, headings, or email body. No decorative mid-sentence bolding. Avoid bullet lists when two plain sentences read better. Do not lean on em dashes (`—`); use commas, periods, or parentheses instead.

### Concrete Student Craft and Portability Test
- Lead with a real connection in sentence 1 or 2 (their product, plant location, or trade, e.g., `"Our students machine our drivetrain plates 15 minutes from your Gebze plant"`).
- Keep cold outreach between 120 and 180 words with one specific, low-friction ask (a 15-minute call, reviewing a 1-page equipment list, or donating specific 6061 aluminum stock).
- Keep your school, *FIRST*®, your team, project partners, and sponsors distinct.
- **Portability test:** Read every sentence back. If a sentence could be pasted into any high school's sponsor email unchanged, rewrite it with your team's real city, parts, robot work, or season numbers, or cut it.

### Mandatory Self-Eval Pass
Before showing the draft, run a quick internal pass over your text: zero banned words, zero em-dash crutches, zero emojis, zero AI openers or summary kickers, active human subjects (`"Our students machined..."`), and every claim verified against `knowledge/`.

## Step 3: Draft Delivery and YPP Two-Deep Safety

- Create the draft via `mail.draft(to, cc, subject, body, attachments)` from `.agents/adapters.md` (draft folder, `.eml` draft via `adapters/email/make-eml-draft.mjs`, or copy-paste card in `knowledge/comms/drafts/`).
- **YPP Two-Deep Communications Rule:** Every external student email MUST include the lead mentor or official team role mailbox (`info@teamXXXX.org` or `mentors@teamXXXX.org`) in `CC:` so no private 1-on-1 youth-to-adult thread occurs. Keep personal student phone numbers and home addresses out of email signatures.

## Step 4: Email Policy and Exact-Action Approval Gate

Check `adapters.email.policy` and `adapters.email.allowed_senders` in `team-hq.yaml` alongside `knowledge/people/roles.md`:
- **`draft-only` (default):** Prepare and save drafts only. Never send emails from the AI tool.
- **`approved-send` (opt-in):** Prepare the draft first, show the complete exact preview below (preserving YPP two-deep adult CC), verify the approver matches a role or subteam listed in `adapters.email.allowed_senders` (mapped in `knowledge/people/roles.md`), and send via the connected live mail plugin or Mode A MCP ONLY after that authorized person gives explicit send confirmation for that exact draft.
- **Hard limits in every mode:** Never bulk-send without reviewing each recipient and message. Never send during unattended or scheduled runs (scheduled runs always stay `draft-only`). Never auto-submit web forms or commit sponsor benefits, dollar amounts, or delivery dates.

Always present the exact proposed action for review:
- **From:** Official team mailbox
- **To:** Exact recipient address(es) and role
- **CC:** Student owner + mentor or official team CC (YPP two-deep)
- **Subject:** Exact subject line
- **Body:** Complete verbatim text
- **Attachments:** Exact filename(s) and verified version (e.g., `TeamXXXX-2027-Sponsor-Packet.pdf`)
- **Scope:** Any prior batch approval covers only that exact named batch, recipients, text, and attachment. Negotiations, dollar figures, contracts, and ambiguous replies require individual mentor approval.

After an authorized sender sends the approved message (manually under `draft-only`, or via live mail plugin / Mode A MCP after explicit confirmation under `approved-send`), verify the sent message and attachment in Sent, then update `knowledge/sponsors/pipeline.csv` to `stage = sent` with `last_contact_date` and `next_action_date`.
