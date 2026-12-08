---
name: memory-lint
description: Audit knowledge/ and raw/ for broken wikilinks, malformed frontmatter, stale or ownerless open loops, contradictory decisions, inventory/pipeline drift, and accidental student PII or secret leaks.
---

# Team Memory Hygiene Audit (`memory-lint`)

Run this skill weekly during build season, before major sponsor pushes, or before regional/championship competitions to keep the team's Markdown brain accurate, clean, and privacy-safe.

## Checks to Run

1. **Frontmatter & Schema Validation:**
   - Inspect every Markdown note under `knowledge/` (excluding `README.md` and `knowledge/sources/`).
   - Verify valid YAML frontmatter containing `title`, `type`, `permalink`, `tags`, `updated`, and `author`, plus `## Observations` and `## Relations` sections.
2. **Wikilink & Index Integrity:**
   - Verify every `[[Target]]` wikilink in `knowledge/` resolves to an existing note title, filename, or permalink.
   - Flag broken links and orphaned domain hub notes missing from `knowledge/INDEX.md`.
3. **Open-Loop Hygiene (`knowledge/open-loops.md`):**
   - Flag items whose deadline has passed without a status update.
   - Flag active items missing an owner or a clear next action.
   - Identify completed items that should be moved into a dated resolved section or archived into their topic note.
4. **Cross-File Consistency & Drift:**
   - Check `knowledge/decisions/` against `knowledge/projects/`, `knowledge/team-profile.md`, and `knowledge/comms/source-map.md` for superseded URLs, conflicting dates (e.g., club founding year vs FRC rookie year), or outdated subteam leads.
   - Check `knowledge/sponsors/pipeline.csv` vs `knowledge/sponsors/impact-ledger.csv` to ensure every `pledged`/`delivered` sponsor with confirmed funds/materials is accurately reflected without mixing Cash, Grants, and In-Kind Fair Market Value.
   - Check `knowledge/inventory/parts.csv` for blank quantities incorrectly summarized as zero (enforce `blank != zero`).
5. **Privacy, YPP & Secret Scan (Highest Priority):**
   - Scan `knowledge/`, `raw/`, and `team-hq.yaml` for:
     - API keys, Bearer tokens, private keys, passwords, session cookies, private Google Drive share capability keys, or invitation links.
     - Student PII (personal phone numbers, home addresses, personal emails, government IDs, unredacted WhatsApp phone exports).
     - Any accidental public-repo risk (remind the team to verify their instantiated HQ repository is set to **Private** on GitHub if it contains sponsor contacts or budgets).
   - If the local verification script is available, recommend running `node scripts/verify-hq.mjs`.

## Report & Safe Fixes

- Apply low-risk structural fixes (e.g., fixing a broken `[[wikilink]]` spelling or formatting frontmatter) only when explicitly authorized; never silently delete decisions or rewrite mentor-approved records.
- Deliver a concise report in `team_language` grouped into:
  1. **Critical Privacy / Secret Findings** (fix immediately)
  2. **Stale or Ownerless Open Loops**
  3. **Broken Links & Contradictions** (flagging any conflicting decisions that need captain/mentor confirmation)
  4. **Suggested Next Cleanup Actions**.
