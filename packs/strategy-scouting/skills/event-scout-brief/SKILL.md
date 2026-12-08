---
name: event-scout-brief
description: Build a pre-event FRC competition scouting brief combining The Blue Alliance and Statbotics data (via optional MCPs or offline frc_fetch.py cache) with pit-scouting priority lists.
---

# Event Scouting Brief

Use this skill 3–10 days before an FRC regional, district, or championship event to understand the field, identify top contenders and sleepers, and give pit scouts a focused interview list.

## Data Sources & Adapters (`.agents/adapters.md`)

This skill works cleanly across connected and offline setups:
- **Live MCP (if enabled):** Query `withinfocus/tba-mcp-server` (The Blue Alliance events/teams/history) and `withinfocus/statbotics-mcp-server` (EPA, auto/teleop/endgame breakdowns, win rates).
- **Offline Local Cache (recommended before travel!):** Run `python adapters/frc/frc_fetch.py --event <event_key>` before leaving for the venue to cache team lists, prior-event match histories, and Statbotics EPA snapshots into `knowledge/sources/frc-<event_key>.json` (Statbotics v3 requires no API key; TBA uses local `TBA_API_KEY` env var if set).
- **Manual CSV/Copy-Paste:** Accept an exported event team list or Statbotics/TBA CSV dropped into `raw/`.

## Workflow

1. **Validate Data Freshness & Scope:**
   - State the exact event key (e.g., `2026tuir`, `2026mimid`), season year, and timestamp of the TBA/Statbotics snapshot.
   - **Never hallucinate team numbers, EPA scores, or match histories.** If a team has not played yet this season (Week 1 or rookie team), mark current-season EPA as `NO 2026 DATA YET` and clearly separate historical prior-season context from current-season facts.

2. **Segment the Field:**
   - **Top Contenders / Likely Alliance Captains:** Highest current-season EPA (or strong multi-year consistency if Week 1) with auto/teleop/endgame role notes.
   - **High-Synergy Complement Robots:** Teams with strong specific roles (high-reliability auto, fast cycle feeder, elite defense, reliable endgame climb).
   - **Rookie & Unknown Teams (High Pit-Scout Priority):** Teams with zero current-season match data that scouts must visit during Day-1 pit scouting.

3. **Generate Focused Pit-Scouting Plan:**
   - Create a concise 6–8 question pit-scouting sheet tailored to the current game (drivetrain type, swerve/tank speed, robot weight & dimensions, preferred auto starting zones/paths, scoring targets, endgame capability, known fragility).
   - Split attending teams into balanced pit-scout zones/batches so students finish pit scouting in <2 hours.

4. **Save to Team Memory (`memory.write`):**
   - Save the brief to `knowledge/projects/event-brief-<event_key>.md` so it stays readable **100% offline in the pits**.
   - Remind the strategy lead to run `frc_fetch.py` one final time the night before load-in so the local cache is fresh.
