# Role Quickstart Card: Strategy and Scouting (`strategy-scouting`)

*One-page desk reference for OpenTeamHQ, by IMC 4191.*

## Core files and offline cache

- `knowledge/sources/frc-<event_key>.json`: offline TBA and Statbotics snapshot fetched before travel via `python adapters/frc/frc_fetch.py --event <event_key>`
- `raw/`: offline match and pit scouting CSV exports (ScoutingPASS, QRScout, or custom sheets)
- `knowledge/projects/event-brief-<event_key>.md` and `picklist-<event_key>.md`

## Three ready-to-use prompts

1. **Pre-event field brief and pit plan (`event-scout-brief`):**  
   "Run `event-scout-brief` for `[event_key]` using our cached TBA/Statbotics snapshot (or live TBA/Statbotics MCP). Group top contenders, role specialists, and zero-data rookies, and build a six-question pit-scouting split."
2. **45-second drive-team match card (`match-strategy-card`):**  
   "Run `match-strategy-card` for Qual [##]: Red [our team, partner1, partner2] vs. Blue [opp1, opp2, opp3]. Use our local scouting CSV and pit notes, check auto lane collisions, note Ranking Point priorities, and list three questions for alliance partners in the queue."
3. **Offline scouting CSV to picklist (`scouting-csv-analyst`):**  
   "Run `scouting-csv-analyst` on `raw/scouting-<event>.csv`. Flag duplicates and outliers, exclude blank fields from averages rather than scoring zero, show sample size (`n`) plus healthy-match vs. all-match averages, and build First-Pick and Second-Pick lists matched to our robot."

## Non-negotiable rules

- **FRC Venue Rules E301 / R707:** **NEVER** set up a team Wi-Fi router, access point, or local hotspot in the pits or stands at an FRC competition venue. Run `frc_fetch.py` before traveling and transfer scouting data via QR codes or USB.
- **No fabricated stats:** Always print sample size (`n`) and mark Week-1 or rookie teams without match history as `NO DATA YET`.
- **Gracious Professionalism:** Keep pit and picklist notes objective and backed by specific match numbers.
