---
name: scouting-csv-analyst
description: Analyze offline FRC scouting CSV exports from ScoutingPASS, QRScout, or custom spreadsheets to surface clean team rankings, consistency metrics, anomaly flags, and alliance-selection picklists.
---

# Offline Scouting CSV Analyst & Picklist Builder

Use this skill to turn raw match-scouting and pit-scouting CSV exports (from **ScoutingPASS**, **QRScout**, Google Sheets, Excel, or custom offline PWAs) into transparent, verifiable picklist insights without requiring venue internet.

## Epistemic & Statistical Guardrails

- **Never fabricate numbers or extrapolate past sample size.** Always display **`n` (matches scouted)** beside every average.
- **Distinguish `blank` vs `0`:** If a scout missed a field (`blank`/`NA`), exclude it from the denominator and flag the data gap rather than silently scoring `0`.
- **Separate Raw Performance from Subjective Notes:** Keep hard counts (auto pieces, teleop cycles, climb success rate, breakdowns/disabled matches) distinct from qualitative scout comments (driver smoothness, defense skill, attitude).
- **Venue Rule Reminder (E301/R707):** Collect QR codes and transfer CSVs offline via QR scanners, USB drives, or wired links — never create a rogue pit Wi-Fi network.

## Workflow

1. **Inspect & Clean the CSV (`raw/`):**
   - Read the CSV header and first rows to auto-detect schema (ScoutingPASS JSON-to-CSV, QRScout, or custom team columns).
   - Run a **Data Hygiene Check** before ranking anyone:
     - Duplicate `(team_number, match_number)` entries
     - Impossible outliers (e.g., 99 game pieces from a fat-fingered scout input)
     - Missing matches or low-sample teams (`n < 3`)
     - Disabled / tipped / comms-loss matches (compute both **All-Match Mean** and **Healthy-Match Mean** so one blown breaker doesn't hide a strong robot, while still flagging reliability!).

2. **Compute Transparent Per-Team Metrics:**
   - **Consistency Over Peak:** Show Mean, Median, Max, and Reliability Rate (% matches functional without breakdown/comms loss).
   - **Phase Breakdown:** Auto consistency, Teleop scoring/cycling, Endgame reliability, and Defense/Penalty flags.
   - **Trend Check:** Flag teams whose last 3 matches improved sharply (fixed early Day-1 mechanical/code bugs!).

3. **Build Role-Based Alliance Selection Picklists:**
   Ask the strategy lead what our robot's strengths/weaknesses are (from `knowledge/projects/robot-specs.md`), then produce:
   - **First-Pick Candidates** (high-output, reliable scorers that complement our auto/endgame)
   - **Second-Pick Specialists** (reliable endgame, strong defense, feeder, or consistent complementary auto)
   - **Do-Not-Pick / Verify-In-Pit Flags** (chronic electrical brownouts, fragile mechanisms, unresolved penalties — always with objective evidence, maintaining *Gracious Professionalism*)

4. **Export Auditable Summary (`memory.write`):**
   - Write a clean Markdown + CSV summary to `knowledge/projects/picklist-<event_key>.md` citing exact match numbers for every outlier or breakdown claim so the human strategy team makes the final call in the alliance selection meeting.
