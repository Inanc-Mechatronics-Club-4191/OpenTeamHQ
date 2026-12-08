---
name: brand-and-social
description: Apply team visual identity, typography, logo padding rules, trademark boundaries, and petergyang/no-ai-slop human voice when creating or reviewing documents, decks, sponsor packets, web pages, and social posts.
---

# Brand Identity and Social Media (`brand-and-social`)

Use this skill when creating or reviewing sponsor packets, slide decks, pit flyers, posters, web pages, newsletters, or social posts so team materials stay visually consistent and read like real students wrote them.

## Step 1: Load Team Brand Profile

1. Run `memory.read("knowledge/team-profile.md")` (plus `knowledge/decisions/` for newer mentor-approved brand choices) to load:
   - Official team name, number, local/bilingual spelling, and approved short names
   - Core sRGB hex color tokens (primary, secondary, neutral background, high-contrast text)
   - Approved display, body, and monospace fonts plus fallback font
   - Logo variants, required clear-space padding, and mascot or heritage rules
   - Official social handles and website URL
2. If any token or asset path is missing from `knowledge/team-profile.md`, report the gap and ask the student rather than inventing colors or unapproved marks.

## Step 2: Visual and Trademark Rules

- **Protect logos and marks:** Keep full canvas padding and aspect ratio intact. Never crop tight to lettering, stretch a mark, or apply `object-fit: cover` to a team badge or sponsor logo. Check small team-number legibility at actual output size.
- **Clean editorial layout:** Use clear type hierarchy, generous whitespace, real student and robot photos, and simple diagrams rather than dense collages, heavy gradients, or decorative watermarks.
- **Print realism:** Use documented sRGB hex tokens for screens. Never invent approved CMYK, Pantone, or thread matches; note that physical vendor proofs are required before apparel, banner, or print production.
- **Entity and *FIRST*® / *FRC*® trademark hygiene:** Keep your school, *FIRST*®, sponsors, and project partners clearly separate. Italicize *FIRST*® where formatting allows and never imply *FIRST* endorsement of an independent team tool or campaign. Verify season numbers, awards, and robot photos against live team records instead of copying last year's templates.
- **Youth privacy (YPP and photo consent):** Before preparing any public post or gallery showing students, remind the team to verify signed school and *FIRST* Consent & Release forms and keep minor full names off public event locations or schedules.

## Step 3: Anti-AI-Slop Writing Check for PR, Web, and Social Copy

Apply the writing rules from `github.com/petergyang/no-ai-slop` (MIT License) to every caption, newsletter, slide headline, press release, and web page:
- **Cut banned buzzwords and empty filler:** Remove `delve`, `foster`, `leverage`, `utilize`, `facilitate`, `empower`, `streamline`, `robust`, `cutting-edge`, `paradigm shift`, `game changer`, `tapestry`, `realm`, `beacon`, `multifaceted`, `meticulous`, `intricate`, `paramount`, `transformative`, `elevate`, `embark`, `supercharge`, `harness` (as buzzword), `ever-evolving`, plus filler adverbs (`literally`, `simply`, `truly`, `fundamentally`, `crucially`) and padding phrases (`in today's world`, `when it comes to`, `at the end of the day`).
- **Cut AI rhetorical and structural patterns:** Remove binary contrasts (`"It's not just robotics. It's the future."`), throat-clearing openers, colon reveals (`"The result: pure magic."`), trailing `-ing` analysis (`"showcasing our passion"`, `"highlighting teamwork"`), importance puffery (`"marks a pivotal moment"`), weasel attribution, synonym cycling, dramatic one-word fragments, rhetorical questions, fake-profound kickers, and summary-recap closings.
- **Cut formatting slop:** Keep emojis out of headings, buttons, badges, and formal captions (if a casual social post uses an emoji intentionally, keep it deliberate rather than decorating every line). Do not sprinkle decorative bold mid-sentence, do not use bullet lists when two plain sentences work better, and avoid em-dash crutches (`—`). Preserve native-language diacritics and real club terminology.
- **Portability test and self-eval:** Before returning copy, ask whether any sentence could belong to a random team on the other side of the world. Replace generic praise with real build details (mechanism tested, part machined, outreach count with date, or a direct student quote) and verify zero banned words or unverified claims remain.

## Step 4: Pre-Publish Review Gate

Before delivery or handoff, check three items:
1. Logo padding, WCAG text contrast, typography, and native characters verified at target size.
2. Zero placeholder text (`[Team Name]`, `TBD`, `Lorem ipsum`) or outdated season metrics.
3. Present the exact proposed copy, visual asset, target channel, and publish timing to the mentor or authorized PR lead for approval. This skill drafts and reviews materials; it never authorizes publishing or scheduling posts externally.
