---
name: inventory-audit
description: Audit FRC shop parts, electronics, and consumables across CSV, spreadsheets, Cheesy Parts, or FRCTools Orders while strictly enforcing blank-is-not-zero accuracy and reorder alerts.
---

# Shop Inventory Audit

Use this skill to reconcile physical shop counts, flag low-stock consumables, prevent duplicate build-season orders, and keep `knowledge/inventory/parts.csv` trustworthy across seasons.

## Core Epistemic Rule: `blank ≠ zero`

- **A blank quantity cell or missing row means `UNKNOWN / UNCOUNTED` — NEVER treat it as `0`.**
- Treating uncounted bins as `0` causes expensive duplicate COTS orders. Always separate output into:
  1. **Confirmed Low / Out of Stock** (explicit numeric count `<= reorder_point` with a verification date)
  2. **Unverified / Blank Entries** (needs physical bin check by a student before ordering)
  3. **Healthy Stock**

## Works With Any Inventory Setup (`.agents/adapters.md`)

- **Default (Zero-Setup):** Plain CSV in `knowledge/inventory/parts.csv` (editable in Excel, Google Sheets, or any text editor).
- **Spreadsheet / External Bridges:** Accepts CSV exports from Google Sheets, Excel, InvenTree, Snipe-IT, **`Team254/cheesy-parts`** (part manufacturing statuses), or **`orders.frctools.com`** (in-transit vendor orders).

## Workflow

1. **Load Current Records (`inventory.read`, `memory.read`):**
   - Read `knowledge/inventory/parts.csv` and `knowledge/inventory/orders.csv`.
   - If the student dropped a fresh export or physical bin-count note into `raw/`, parse and diff it against `parts.csv`.

2. **Reconcile & Flag Risks:**
   - **Critical Single-Point-of-Failure Spares:** Always check stock and health of high-risk FRC items: roboRIO / SystemCore, radio, PDH/PDP, VRM/RPM, batteries + chargers, motor controllers/motors, swerve gears/tread/belts, main breakers, RSL, Anderson/WAGO connectors, and fasteners.
   - **In-Transit Deduplication:** Cross-check `orders.csv` (or FRCTools Orders CSV) so items already ordered and in transit are NOT flagged for reordering.
   - **Consumables & Safety Gear:** Safety glasses, battery spill kit, zip ties, heat shrink, solder, Loctite, cutting fluid, CNC endmills, 3D printer filament.

3. **Generate Actionable Audit Report:**
   - Produce:
     - **Immediate Reorder Candidates** (confirmed low stock, not already on order)
     - **Shop Floor Count List** (blank/stale rows needing a 5-minute physical check, grouped by bin/location)
     - **In-Kind Sponsor Opportunities** (bulk raw stock, fasteners, or tools worth routing to `packs/pr-sponsors` or `addons/equipment-catalog/`)

4. **Update Records (`inventory.write`):**
   - Propose exact CSV edits with `last_verified` date and `[First Name / Subteam]` attribution. Confirm before overwriting existing verified counts.
