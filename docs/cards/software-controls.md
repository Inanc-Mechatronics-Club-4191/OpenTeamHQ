# Role Quickstart Card: Software and Controls (`software-controls`)

*One-page desk reference for OpenTeamHQ, by IMC 4191.*

## Core files and optional community MCPs

- `knowledge/projects/wiring-map.md`: CAN IDs, PDH/PDP channels, PWM/DIO ports, breakers, and vision IPs
- `knowledge/projects/robot-specs.md` and `match-triage-log.md`
- `adapters/mcp-presets.json`: optional presets for `fikretyukselit/frc-mcp`, `ramalamadingdong/agentic-csa`, `TripleHelixProgramming/wpilog-mcp`, and `CaryWang1234/delphi-mcp`

## Three ready-to-use prompts

1. **Robot-repo contract and PR safety review (`robot-code-onboarding`):**  
   "Run `robot-code-onboarding`. Audit our robot repo's `AGENTS.md`/`CLAUDE.md` with Team 360 Ask-First safety gates, or do a first-pass PR review checking current limits, disable behavior, units, and null sensors."
2. **Sync electrical and code wiring map (`wiring-can-map`):**  
   "Run `wiring-can-map`. Check `knowledge/projects/wiring-map.md` for duplicate CAN IDs, factory-default ID `0` conflicts, and breaker/AWG mismatches, then build a printable one-page PDH Channel 0 to 23 pit card."
3. **Guarded match log triage (`match-log-triage`):**  
   "Run `match-log-triage` on this match log or Driver Station dump (`raw/` or `wpilog-mcp`). Quote exact timestamps and voltage/CAN/loop numbers, label anything missing as `NOT LOGGED`, rank candidate causes with confidence levels, and give three two-minute physical pit checks."

## Non-negotiable rules

- **Rookie learning first:** First-year programmers trace commands, sensors, and Git PRs themselves first; use AI as a Socratic explainer rather than a copy-paste shortcut.
- **Team 360 Ask-First safety gate:** Never change CAN IDs, disable/safety/current limits, autonomous paths, or `vendordeps/` without explicit human/mentor review and physical bench tests.
- **FRC Rule R303:** Never copy private pre-Kickoff robot code stored inside a private Team HQ repo onto the current competition robot unless it was public before Kickoff.
- **Verify on hardware before matches:** Code that compiles in simulation still requires bench or practice-field verification before running near people.
- **Teen-safe AI tools:** Under-18 students should use GitHub Education Copilot Student (13+ free) or other 13+-legal clients; Claude Code is **18+ adult mentors and adult leads only**.
