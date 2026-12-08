---
name: bom-to-order
description: Convert a CAD BOM CSV from Onshape, SolidWorks, Fusion, Inventor, or FreeCAD into grouped vendor carts, budget checks, and an in-kind sponsor pitch list for raw materials and fabrication.
---

# BOM-to-Order & In-Kind Sponsor Matcher

Use this skill when a mechanical or CAD lead exports a Bill of Materials (`bom.csv`) and needs clean purchase lists, stock checks, and **in-kind sponsor material requests** that bridge Mechanical straight to PR/Sponsorship.

## Universal Input Contract

Accept a BOM CSV exported from any CAD platform (placed in `raw/cad/<subsystem>/bom.csv` or pasted into chat):
- Onshape BOM export (CSV or live Onshape adapter if configured in `.agents/adapters.md`)
- SolidWorks (`adapters/cad/solidworks-export-bom.bas`)
- Autodesk Inventor (`adapters/cad/inventor-export-bom.iLogicVb`)
- Autodesk Fusion or FreeCAD CSV export

## Workflow

1. **Normalize & Deduplicate Parts:**
   - Parse part name, part number/SKU, material/spec, unit system (metric or imperial — preserve exact spec, never guess thread pitch or bore size), quantity per assembly, and vendor hint.
   - Consolidate duplicate COTS parts across subassemblies and apply a team-configured spare multiplier (typically +20–50% on bearings, belts, fasteners, and wear items; confirm with lead).

2. **Cross-Check Current Inventory (`inventory.read`):**
   - Check `knowledge/inventory/parts.csv` and `knowledge/inventory/orders.csv`.
   - **Enforce `blank ≠ zero`:** If a part is missing from `parts.csv` or its count cell is blank, mark it `VERIFY IN SHOP` rather than assuming stock is `0` and triggering a duplicate order.

3. **Group by Procurement Channel:**
   - **COTS FRC Vendors:** AndyMark, REV Robotics, West Coast Products (WCP), SDS, Thrifty Bot, CTRE, McMaster-Carr, regional/local distributors.
   - **Custom Fabrication:** CNC aluminum plates, laser/waterjet parts, bent sheet metal, 3D-printed parts (filament type + estimated print hours).
   - **Raw Stock & Hardware:** Aluminum box tubing, plate, polycarbonate/HDPE sheets, hex shaft, metric/imperial fasteners.

4. **Bridge Mechanical → PR: Flag In-Kind Sponsor Opportunities!**
   - Scan custom fabrication and raw-stock lines for high-leverage **in-kind sponsorship asks**:
     - Sheet metal / aluminum stock / polycarbonate donors
     - Local CNC, laser-cutting, waterjet, anodizing, or powder-coating shops
     - Fastener, bearing, or electronics distributors
   - Generate a ready-to-hand-off **In-Kind Request Summary** (material grade, thickness, sheet/part count, estimated retail value, needed-by date) formatted so the PR subteam can plug it straight into `sponsor-outreach-drafts` or `addons/equipment-catalog/`!

5. **Budget, Lead-Time & Customs Check:**
   - Compare estimated order totals against remaining budget notes in `knowledge/projects/robot-specs.md` or `knowledge/inventory/orders.csv`.
   - Flag long lead times, school Purchase Order (PO) approval delays, and **international shipping / customs clearance lead times** (for teams outside the vendor's country).

6. **Mentor Approval Gate:**
   - **Never place orders or finalize purchases automatically.** Output clean CSV/Markdown vendor carts (compatible with `orders.frctools.com`, spreadsheets, or `knowledge/inventory/orders.csv`) and list every spend/PO item requiring mentor sign-off before ordering.
