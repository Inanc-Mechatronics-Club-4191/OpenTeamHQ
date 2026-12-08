---
name: mechanism-doc
description: Turn CAD specs, prototyping notes, and shop updates into clear mechanism design logs, competition pit sheets, judges engineering binder pages, and Tech-to-PR build updates.
---

# Mechanism Documentation & Tech-to-PR Bridge

Use this skill to document robot subsystems so institutional knowledge survives senior graduation, competition judges see clear engineering reasoning, and the PR subteam gets accurate build updates without chasing engineers at midnight.

## Epistemic Labeling Rules (Mandatory)

Every quantitative claim (cycle time, shooter RPM, climb time, mass, current draw, accuracy) MUST carry an explicit status badge:
- **`CAD`** — designed/estimated in 3D CAD only
- **`sim`** — calculated or tested in software simulation
- **`bench`** — measured on a wooden/benchtop prototype
- **`on-robot`** — verified on the physical competition robot

Never present a `CAD` or `sim` estimate as proven competition performance.

## Supported Output Modes

Ask the student which output(s) they need (or produce the full bundle):

1. **Engineering Design Log (`knowledge/projects/<subsystem>.md`):**
   - Problem statement & game-rule constraints
   - Trade study / prototypes tested (what failed and why — judges love real iteration!)
   - Final chosen architecture, key specs (metric and/or imperial), motors/gear ratios/sensors
   - Known failure modes & pit spare parts needed
   - Author attribution (`[First Name / Mechanical]`) and date

2. **Competition Pit Spec Sheet (1-Page Judge & Alliance Summary):**
   - Crisp bullet specs for Technical Judges (Excellence in Engineering, Industrial Design, Innovation in Control) and visiting alliance-selection scouts
   - Honest status badges (`CAD`/`bench`/`on-robot`) + key photo/render slots from `raw/cad/<subsystem>/views/`

3. **Tech-to-PR Build Update (Ready for `brand-and-social` & Sponsors):**
   - Translates engineering jargon into plain, enthusiastic, **authentic student voice** (zero robotic hype or clichés)
   - Produces 3 short snippets in `team_language` (from `team-hq.yaml`):
     1. A 2–3 sentence **Social / Instagram / LinkedIn caption draft** (ready for PR review)
     2. A 3-bullet **Parent / Team Chat weekly digest**
     3. A **Sponsor Thank-You tie-in** highlighting any sponsor-donated materials, tools, or machining used on this mechanism

## Guardrails

- Remind the student to verify no sensitive/private strategy secrets or unapproved photos leave the team before external posting.
- Require mentor/lead approval before publishing external posts or sponsor updates.
- Save the canonical engineering record in `knowledge/projects/` (`memory.write`) and link it from `knowledge/INDEX.md`.
