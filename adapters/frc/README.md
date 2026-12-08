# FRC Competition Data & Offline Pit Adapters

Compose with existing FRC data APIs and community MCP servers rather than rebuilding scrapers.

## CRITICAL Competition Venue Rule (FRC E301 / R707)
**NEVER set up a team Wi-Fi router, mobile hotspot, or local wireless LAN inside an FRC competition venue.** Venue rules (E301 / R707) strictly prohibit unauthorized wireless networks, and arena cellular/Wi-Fi is unreliable.

**Solution — Pre-Sync Offline Pit Mode:**
1. Before leaving the shop (or from hotel Wi-Fi), run:
   ```bash
   python adapters/frc/frc_fetch.py --event 2026tuak --team 4191
   ```
   *(Works with **zero `pip install`** using Python 3 stdlib! Uses keyless Statbotics API v3 automatically, plus The Blue Alliance API v3 if `TBA_API_KEY` is exported in your environment.)*
2. Commit or copy `knowledge/sources/frc/` to your pit laptop.
3. At the venue, run `event-scout-brief`, `match-strategy-card`, and `scouting-csv-analyst` completely offline!

## Mode A — Live Community MCPs (In-Shop / Hotel Wi-Fi)
See `adapters/mcp-presets.json` for ready-to-enable presets:
- **`tba-mcp-server`** (`withinfocus/tba-mcp-server`) — The Blue Alliance API v3 (requires `TBA_API_KEY` env var)
- **`statbotics-mcp-server`** — EPA ratings, match win probabilities, event breakdowns
- **`frc-mcp`** (`fikretyukselit/frc-mcp` by Fikret Yüksel Foundation IT) — WPILib & FRC vendor documentation
- **`agentic-csa`** (`ramalamadingdong/agentic-csa`) — CSA troubleshooting & FRC controls assistance
- **`wpilog-mcp`** (`TripleHelixProgramming/wpilog-mcp`) — WPILib `.wpilog` telemetry analysis
- **`delphi-mcp`** (`CaryWang1234/delphi-mcp`) — Chief Delphi community thread search
