---
name: cad-design-review
description: Run a structured FRC CAD design review checking game-manual envelope limits, weight budget, fastener/material practicality, serviceability, and FRC Rule R303 compliance using exported specs, BOMs, and screenshots.
---

# CAD Design Review

Use this skill when a mechanical or CAD student asks for a design review of a subsystem, mechanism, or full robot assembly before releasing parts for manufacturing.

## Honest Scope & Boundaries

- **Students own the engineering and 3D geometry.** AI cannot replace physical prototyping, structural FEA verification, or mechanical mentor sign-off.
- AI excels at systematic checklists: rule-envelope math, mass-budget checks, manufacturability sanity checks, serviceability questions, and catching forgotten clearances or bumper/wiring space.
- **Never invent dimensions, masses, or rules.** If a value is missing from `raw/cad/` or the team's Game Manual notes, mark it `[UNKNOWN — verify in CAD]` instead of guessing.

## Universal Input Contract (`raw/cad/`)

This skill works with **any 3D CAD tool** (Onshape, SolidWorks, Autodesk Fusion, Autodesk Inventor, Creo, FreeCAD) using the universal drop folder `raw/cad/<subsystem>/`:
- `specs.md` — envelope dimensions (mm or in), target mass, motor/gearbox ratios, stroke/travel, material thicknesses
- `bom.csv` — exported Bill of Materials
- `views/*.png` — isometric, top, front, side, and close-up mechanism screenshots
- Optional: if a live CAD adapter is configured in `.agents/adapters.md` (e.g., Onshape MCP / REST API or Fusion MCP), fetch metadata/BOM directly; otherwise read from `raw/cad/`.

## Workflow

1. **Read Team Context (`memory.read`):**
   - Load `knowledge/projects/robot-specs.md` (weight budget, frame perimeter, battery/radio/PDH placement, unit convention — **support both metric mm/kg and imperial in/lb** without silently converting incorrectly).
   - Check `knowledge/decisions/` for active mechanical standards (e.g., standard fastener sizes, aluminum alloy stock, hex shaft sizes, local metric vs. imperial availability).

2. **Run the 7-Point FRC Design Review Checklist:**
   - **Rule & Envelope Compliance:** Frame perimeter, starting configuration, maximum extension limits, bumper zone clearance, sharp edges / entanglement risks.
   - **Mass & Center of Gravity (CG):** Compare subsystem CAD mass (+ realistic hardware/wiring/chain/belt contingency of ~10–15%) against the team's allocation in `robot-specs.md`.
   - **Power Transmission & Sizing:** Sanity-check motor choice, reduction ratio, belt/chain center-to-center math, shaft support (cantilevered vs. double-supported), and bearing retention.
   - **Manufacturability & Local Stock:** Verify hole tolerances, bend radii, sheet/tube availability, and whether the team's actual shop tools (router, mill, 3D printer, waterjet, local sponsor laser/CNC) can make each part.
   - **Serviceability & Pit Repair:** Can a student swap a broken belt, motor, sensor, or polycarbonate plate in under 5 minutes in a cramped competition pit using standard hex keys? Are bolt heads actually reachable with a wrench?
   - **Wiring, Pneumatics & Sensor Protection:** Check cable routing paths through moving joints, pinch points, and mounting space for limit switches, encoders, or cameras.
   - **FRC Rule R303 Pre-Kickoff Check:** If reusing or adapting any CAD from a previous season or off-season design stored in a **private** Team HQ repository, flag that under **FRC Rule R303**, pre-Kickoff robot CAD/code must be publicly accessible prior to Kickoff to remain legal for reuse — verify with the lead mentor.

3. **Label Verification State Explicitly:**
   - Tag every performance or fit claim using epistemic labels: `CAD` (modeled only), `sim` (calculated/simulated), `bench` (prototyped on bench), or `on-robot` (tested on actual robot).

4. **Output & Memory Handoff (`memory.write`):**
   - Produce a concise review table grouped into: **Must Fix Before Cut**, **Pit Serviceability Risks**, **Open Questions for Mechanical Mentor**, and **Missing Measurements (`[UNKNOWN]`)**.
   - Offer to log approved action items in `knowledge/open-loops.md` and record major architectural choices in `knowledge/decisions/` with `[First Name / CAD]` attribution.
