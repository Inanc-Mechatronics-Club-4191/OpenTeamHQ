---
name: match-strategy-card
description: Produce concise 1-minute drive-team match strategy cards using offline pit/match scouting data and cached TBA/Statbotics stats while enforcing FRC E301/R707 venue wireless rules.
---

# Competition Match Strategy Card

Use this skill at competitions (between qualification or playoff matches) to give the Drive Team and Drive Coach a crisp, scannable 1-page plan for the upcoming match.

## Venue Connectivity & FRC Rule E301 / R707 Guardrail

> **CRITICAL FRC VENUE RULE (E301 / R707):**
> **NEVER set up a team Wi-Fi router, access point, or local wireless hotspot in the pits or stands at an FRC competition venue.** Unauthorized wireless networks interfere with FMS field communications and violate Game Manual rules.
>
> This skill is designed for **100% offline pit/stand operation** using local cached files (`knowledge/sources/`, `raw/scouting/`), QR-code transfers (ScoutingPASS/QRScout), USB flash drives, or a local model running directly on the strategy laptop.

## Workflow

1. **Gather Match Roster & Local Data (`memory.read`):**
   - Input: Match number, Alliance color (Red/Blue), our 2 alliance partners, and the 3 opposing teams (plus optional live queuing info if viewing `frc.nexus` on venue-permitted cellular/ethernet).
   - Read local sources in priority order:
     1. **Live match scouting CSV / summary** from *this event* (`raw/` or `knowledge/projects/scouting-summary-*.md`) — highest weight!
     2. **Pit scouting notes** (drivetrain, starting-position preferences, auto paths, physical quirks)
     3. **Cached TBA / Statbotics baseline** (`knowledge/sources/frc-<event_key>.json`)

2. **Flag Auto Path Conflicts Immediately:**
   - Compare preferred autonomous starting zones and trajectories across all 3 alliance robots.
   - Explicitly flag potential **auto collisions** and propose clean lane separation or timed delays for the alliance pre-match huddle.

3. **Emit the 1-Page Drive-Team Match Card:**
   Keep it ultra-concise (readable in **45 seconds** while queuing!):
   - **Match Header:** Match #, Alliance Color, Partners, Opponents, Queuing notes.
   - **Alliance Role Split:** Who scores primary game pieces, who feeds/cycles, who plays defense (if any), and who handles endgame.
   - **Autonomous Plan:** Starting positions (Left / Center / Right) + conflict check + fallback if a partner's auto is unreliable.
   - **Opposing Threats & Counterplay:** Top opposing scorer to watch, likely opposing defense robot, and penalty/foul traps to avoid.
   - **Ranking Point (RP) Objective:** Exact threshold needed for bonus RP(s) — highlight whether going for the RP or guaranteeing the Win is higher priority.
   - **3 Questions to Ask Partners in the Queue:** Specific, gracious, fast confirmations (*"Which side do you start on for Auto?"*, *"Can you clear the center lane by T-11s?"*, *"Do you need the left climb station?"*).

4. **Post-Match 60-Second Debrief (Optional):**
   - After the match, accept 3 quick voice/text bullets from the drive coach (what broke, partner surprises, opponent speed) and append them to `knowledge/projects/match-notes-<event_key>.md` for alliance selection.
