# Privacy Policy and Zero-Telemetry Promise

**Project:** OpenTeamHQ, by IMC 4191 (İnanç Mechatronics Club, *FIRST*® Robotics Competition Team 4191, Gebze, Türkiye)  
**License:** MIT  
**Last Updated:** 2026-12-08

> **Summary: zero telemetry, zero spyware, zero student PII.**  
> OpenTeamHQ runs 100% locally in your workspace and lives purely on GitHub. There is no hosted setup website, no analytics script, no tracking pixel, no cookie, no IP logging, and no background network call. Nothing leaves your computer unless a student and mentor explicitly submit an optional GitHub Issue or organizational confirmation.

---

## 1. Zero-Telemetry Architecture

1. **Zero hidden network calls:** OpenTeamHQ consists of plain Markdown files, readable templates, and auditable scripts. No skill, rule, installer step, or build script transmits usage data automatically.
2. **Zero hosted setup website:** Teams install OpenTeamHQ directly from GitHub by pasting one prompt into their own AI tool (`INSTALL.md`) or cloning the repository. Team number lookup reads `community/teams-index.json` locally first, with an optional read-only lookup to the public keyless Statbotics API v3 if a team is missing.
3. **Zero cookies or third-party trackers:** Neither this repository nor the two optional offline local HTML add-ons (`addons/equipment-catalog/` and `addons/sponsor-a-part/`) loads external CDNs, Google Analytics, Microsoft Clarity, Scarf pixels, or cookies.
4. **No registration wall:** You never have to share your team number, email, or account to clone, install, or use OpenTeamHQ.
5. **No pre-checked opt-in toggles:** Every community sharing action (`ADOPTERS.md`, `community/IMPACT_WALL.md`, and workshop confirmation) is strictly opt-in and requires explicit human action.

---

## 2. Team-Entity-Only Data Policy (Zero Personal Data)

Because OpenTeamHQ is maintained by a high-school *FIRST* team in Türkiye and used by youth robotics teams globally, the project stays strictly inside non-personal organizational (team-level) data across four legal and policy frameworks:

- **Türkiye KVKK (Law No. 6698 on the Protection of Personal Data):** Article 3 and Article 7 exempt truly non-personal organizational records; zero minor PII is collected.
- **EU GDPR:** Recital 26 and Article 8 (zero personal identifiers, zero pseudonymized personal IDs, zero tracking cookies).
- **US COPPA:** Children's Online Privacy Protection Act and *FIRST*'s spirit-of-COPPA standard (zero personal info and zero persistent device or cookie identifiers from minors).
- **US FERPA:** Zero student education records, rosters, or grades collected.
- ***FIRST* Youth Protection Program (YPP):** Public, transparent support channels and two-deep adult leadership for all live community workshops.

### Optional Community Submissions (Organizational Data Only)
If your team voluntarily registers on `ADOPTERS.md`, shares a season win on `community/IMPACT_WALL.md`, or confirms workshop assistance:
- **Collected (team-level only):** FRC team number, public team nickname and country/region (from public *FIRST*, TBA, or Statbotics data), active season, selected packs and AI tools, approximate user count bucket (`1-5`, `6-15`, `16-30`, `30+`), voluntary aggregate totals (Cash, Grants, and In-Kind Fair Market Value with currency and FX date), in-kind category tags, and a short team quote.
- **Never collected:** Student names, ages, grades, personal email addresses (`@gmail.com`, `@icloud.com`, personal school emails), phone numbers, home addresses, private sponsor contact names, sponsor company names (unless publicly volunteered), invoices, IP addresses, or cookies.

---

## 3. Strict Org-Only Verification for Confidential (Mode-B) Impact Wins

Some teams want to help IMC 4191 document real ripple impact for *FIRST* Impact Award judges without showing their team number publicly on `community/IMPACT_WALL.md`.

To keep full compliance with Türkiye KVKK, GDPR, and COPPA (which regulate personal email addresses even for adults):
- **Mode A (Public Credited):** Submitted via the public GitHub Issue Form (`report-impact-win.yml`), using either the blank form with copy-pasted totals (keeps numbers out of browser URL history) or an optional pre-filled URL.
- **Mode B (Judge-Verified Confidential, team number hidden publicly):** Accepted **only** through non-personal organizational team channels:
  1. Official team role mailbox (`info@teamXXXX.org`, `sponsors@teamXXXX.org`, `mentors@teamXXXX.org`, never a personal name-based email), OR
  2. Official team GitHub Organization account, OR
  3. Public Chief Delphi post from the team's official account confirming an opaque reference ID.
- **Do not send personal emails, student names, or sponsor spreadsheets.** Any message containing personal student information is deleted immediately without logging.
- In `community/impact-wins.json`, Mode-B entries store `"team_number": null` and an opaque reference ID (such as `"PRIV-001"`). Only aggregate numbers, country/region, and verification status appear publicly.

---

## 4. Data Stored Locally Inside Your Team's Repo

When your team runs OpenTeamHQ locally (such as `knowledge/sponsors/pipeline.csv` or `knowledge/sponsors/impact-ledger.csv`):
- **Set your team's GitHub repository to PRIVATE** before adding sponsor contacts, outreach drafts, budgets, or meeting notes.
- Follow `AGENTS.md` and `docs/MENTOR_CHECKLIST.md`: keep student PII out of Markdown notes, use `[Name / Subteam]` workstation attribution without sharing personal consumer AI logins, and review every `/share-impact-win` preview with a mentor before submitting.
- Choose age-appropriate AI platforms (see `docs/HOW_TO_SETUP.md` for 13+ student-safe options versus 18+ mentor-only platforms and training opt-out steps).

---

## 5. *FIRST* Youth Protection Program (YPP) Support Rules

- All OpenTeamHQ community support happens in public channels only (Chief Delphi release thread, GitHub Issues, GitHub Discussions). IMC 4191 students and mentors never request 1-on-1 private direct messages with minors for setup help or impact verification.
- All live virtual onboarding workshops are supervised by at least two YPP-screened adult mentors (two-deep leadership), require zero student PII registration, and share presenter screens or slides only (never minor faces or names).

---

## 6. Opt Out or Remove Your Team Anytime

`ADOPTERS.md`, `community/IMPACT_WALL.md`, `community/adopters.json`, and `community/impact-wins.json` are public team-level Git records. Any team that previously opted in can opt out and remove some or all of its records anytime:

1. **Automated GitHub removal (Adopters and Impact Wall):** Open **[Opt Out / Remove Team Data](https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/issues/new?template=remove-team-data.yml)**. Our GitHub Action removes matching entries from `ADOPTERS.md`, `community/IMPACT_WALL.md`, and `community/impact-wins.json`, recalculates `community/stats.json`, and closes the issue with confirmation.
2. **Confidential Mode-B judge binder deletion:** If your team confirmed a confidential Mode-B record via your official organizational mailbox (`info@teamXXXX.org`, `sponsors@teamXXXX.org`, or `mentors@teamXXXX.org`), reply from that same organizational mailbox requesting deletion from IMC 4191's private judge binder.
3. **Disable local share reminders:** Set `impact_reminders: false` in your local `team-hq.yaml` to turn off local-only win-sharing prompts permanently while keeping all local skills working.

---

## Trademark and Non-Affiliation Disclaimer

*FIRST*®, *FIRST*® Robotics Competition, and *FRC*® are registered trademarks of For Inspiration and Recognition of Science and Technology (*FIRST*). OpenTeamHQ is an independent, student-created open-source project by IMC 4191 and is not affiliated with, endorsed by, or sponsored by *FIRST*.
