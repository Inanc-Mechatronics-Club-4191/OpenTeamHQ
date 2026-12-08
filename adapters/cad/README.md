# 3D CAD Adapters — Honest Scope & Universal Drop Contract

## Realistic Boundaries (Read First)
**Students own CAD design, constraints, tolerances, and structural validation.**
In 2026, AI does **not** reliably design competition-ready FRC mechanisms from a single prompt or replace FEA / collision checks. Instead, OpenTeamHQ uses AI where it genuinely saves hours:
1. **Game Manual & Design-Review Checklists:** Checking envelope dimensions, weight rollups, bumper clearance, and motor/breaker counts against season rules (plus FRC **R303** pre-Kickoff public checks).
2. **BOM Extraction, Costing & In-Kind Sponsor Matching:** Turning exported BOM CSVs from *any* CAD tool into consolidated vendor carts (REV, WCP, AndyMark, McMaster-Carr, VEXpro) and flagging raw stock/machining items to pitch to local in-kind sponsors.
3. **Engineering Documentation & Tech-to-PR Updates:** Turning CAD screenshots + revision notes into pit sheets, design logs, and sponsor progress recaps (tagged with epistemic status `CAD` / `sim` / `bench` / `on-robot`).
4. **Parametric Utility Scripts:** Helping write Onshape FeatureScript, FreeCAD/Fusion Python macros, belt/chain center-to-center calculators, and batch export helpers.

## Universal `raw/cad/` Drop Contract (Works With ANY CAD Software)
Drop exports for any subsystem under `raw/cad/<subsystem>/`:
- `bom.csv` — Part Name, Qty, Material/Vendor/SKU, Unit Mass (kg or lb), Make vs Buy
- `specs.md` — Bounding box (W × L × H), total mass (`CAD` label), motors/ratios, revision date
- `views/*.png` — Isometric, top, side, and section screenshots

## Per-CAD Adapter Matrix

| CAD Software | Mode A (MCP / API) | Mode B (Local Macro / Script) | Mode C (Manual Export) |
| :--- | :--- | :--- | :--- |
| **Onshape** *(Cloud — pairs with MKCad / FRCDesign.org)* | Official **Onshape Labs MCP** (FeatureScript, Metadata, Drawings) + community REST MCPs (`hedless/onshape-mcp`, `gpambrozio/onshape-mcp`) | Python Onshape REST API export script (BOM CSV, mass properties, shaded views) | Export BOM CSV + screenshots + read-only link |
| **Autodesk Fusion** | Official **Autodesk Fusion MCP** (Desktop / Data / Compute MCP) | Fusion Python Add-in for batch BOM & DXF export | Export BOM CSV + screenshots into `raw/cad/` |
| **SolidWorks** *(Windows)* | Community Windows COM MCPs *(experimental — fragile on large assemblies)* | **Recommended:** Run [`solidworks-export-bom.bas`](./solidworks-export-bom.bas) macro → outputs `bom.csv` + `specs.md` | Excel BOM export + Pack & Go summary + screenshots |
| **Autodesk Inventor** *(Windows)* | Community COM MCPs *(experimental)* | **Recommended:** Run [`inventor-export-bom.iLogicVb`](./inventor-export-bom.iLogicVb) iLogic rule → outputs `bom.csv` + `specs.md` | Export structured BOM CSV + screenshots |
| **FreeCAD / Code-CAD** *(Cross-Platform)* | FreeCAD Python MCP / `build123d` / `CadQuery` | Headless `freecadcmd` Python script exporting STEP + BOM CSV | Export BOM CSV + STEP + screenshots |
| **Creo / PTC** | None mature | Mapkey BOM export | Export BOM CSV + screenshots |
