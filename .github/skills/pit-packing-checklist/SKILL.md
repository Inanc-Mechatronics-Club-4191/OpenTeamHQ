---
name: pit-packing-checklist
description: Generate a tailored, subteam-assigned FRC competition pit packing checklist covering robot, spares, batteries, tools, safety gear, programming/scouting hardware, and PR/Impact materials.
---

# Competition Pit Packing Checklist

Use this skill 1–2 weeks before any regional, district, or off-season FRC competition so nothing critical (like the radio power cable, safety glasses, Impact Documentation binder, or sponsor banner) gets left behind in the shop.

## Workflow

1. **Gather Event & Robot Context (`memory.read`, `inventory.read`):**
   - Read `knowledge/projects/robot-specs.md`, `knowledge/projects/wiring-map.md`, `knowledge/inventory/parts.csv`, and `knowledge/sponsors/tiers.md` (to verify all required sponsor banners/logos/handouts are packed!).
   - Confirm competition details: event name, travel mode (van/bus/flight/trailer — **airline lithium/SLA battery & tool rules if flying!**), event dates, and whether a practice robot or spare mechanism is traveling.

2. **Generate Categorized, Owner-Assigned Checklist:**
   Organize into 7 clear bins with `[ ] Packed`, `[ ] Verified`, and `Owner` columns:
   - **1. Robot & Critical Control System Spares:** Robot, bumpers (red + blue + compliant numbers), battery cart + tested SLA batteries + chargers + Battery Beak/load tester, spare roboRIO/SystemCore, configured team radio + PoE/power cables, spare PDH/PDP, fuses/breakers, spare motor controllers & motors, spare sensors/cameras.
   - **2. Mechanical Spares & Raw Stock:** Mechanism-specific wear spares (derived from `robot-specs.md`: belts, chains, master links, gears, wheels/tread, polycarbonate/aluminum patch stock, shafts, bearings), fastener organizer (exact metric/imperial sizes on this robot!), zip ties, tape, Loctite.
   - **3. Tools & Electrical Bench:** Metric/imperial hex & wrench sets, crimpers (Anderson, ferrules, WAGO), wire strippers, soldering iron + solder, multimeter, drill + charged batteries + drill bits, rivets + riveter, power strip & heavy-duty extension cord (check venue outlet rules).
   - **4. Safety & Pit Setup:** **ANSI Z87.1 safety glasses** (bulk pack for visitors/judges + team!), first-aid kit, battery acid spill kit (baking soda, nitrile gloves, ziplock bags, safety goggles), closed-toe shoe reminder, pit banners/frame, table cloth, fire-retardant banner compliance check.
   - **5. Driver Station, Programming & Scouting:** Primary + backup Driver Station laptops (charged, offline WPILib/vendor installers + Ethernet dongle + USB-A/C cables + joysticks/controllers), USB flash drives for offline log/code transfer, offline scouting devices + QR scanner/power banks (note: **NO team Wi-Fi routers or hotspots — FRC Rule E301/R707**).
   - **6. PR, Judges & Impact Award Kit:** Impact Award presentation backup on USB + printed cue cards, Impact Documentation Form proof binder/tablet, pit spec sheets, sponsor thank-you cards/buttons/swag, business plan copies, team rosters & media release notes.
   - **7. Travel & Team Logistics:** Student/mentor emergency contact binder (kept with adult Lead Mentors only — **never commit student PII to Git!**), snacks/water plan, team shirts, load-in cart.

3. **Run Pre-Departure Audit & Save (`memory.write`):**
   - Flag any spare part currently marked `LOW` or `UNKNOWN` in `knowledge/inventory/parts.csv` so students resolve it before load-out.
   - Save the checklist to `knowledge/projects/pit-checklist-<event>.md` and link open packing blockers in `knowledge/open-loops.md`.
