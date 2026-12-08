---
name: cad-helper-scripts
description: Draft, explain, and debug parametric CAD helper utilities including Onshape FeatureScripts, Fusion Python scripts, FreeCAD macros, SolidWorks VBA macros, and Inventor iLogic rules.
---

# CAD Helper Scripts & Parametric Utilities

Use this skill when a CAD student wants to automate repetitive FRC modeling or export tasks — such as hole-pattern generators, custom gusset/tube FeatureScripts, batch STEP/DXF/BOM exports, or mass-property table dumps.

## Supported CAD Ecosystems

Check `.agents/adapters.md` and `team-hq.yaml` to match the team's CAD software:
- **Onshape:** FeatureScript (TypeScript-like geometry scripting) + optional Onshape Labs official FeatureScript/Metadata/Drawings MCPs or community Onshape MCP (`hedless/onshape-mcp`, `gpambrozio/onshape-mcp`)
- **Autodesk Fusion:** Python / C++ Fusion API scripts + optional official Autodesk Fusion MCPs
- **SolidWorks:** VBA macros (see starter `adapters/cad/solidworks-export-bom.bas`) for BOM/STEP/screenshot exports
- **Autodesk Inventor:** iLogic rules (see starter `adapters/cad/inventor-export-bom.iLogicVb`)
- **FreeCAD:** Python macros / parametric workbench scripts

## Workflow

1. **Clarify Exact Geometry, Units & Constraints First:**
   - Confirm units (**mm vs. inches** — never assume!), material thickness, fastener clearance holes (e.g., #10-32 / 0.196 in vs. M5 / 5.3 mm), and target CAD API version.
   - Check if an established FRC community tool already solves the problem (e.g., MKCad or existing FRCDesign.org FeatureScripts in Onshape) before writing custom code from scratch.

2. **Draft Clean, Heavily Commented Student-Readable Code:**
   - Write small, modular scripts with explicit input validation (guard against zero/negative lengths, invalid hole pitch, or division by zero).
   - Explain *how* the math works in plain language so the student learns parametric CAD concepts rather than blindly pasting opaque code.

3. **Verification & Safety Steps:**
   - Provide a 3-step manual verification checklist inside the CAD tool:
     1. Run on a **duplicate/sandbox part studio or test copy** — never on the master robot assembly first.
     2. Measure critical holes, pitch spacing, and bounding box with the CAD Measure tool.
     3. Verify flat-pattern / DXF scale (1:1) before sending to a CNC router, laser cutter, or waterjet.

4. **FRC Rule R303 Reminder:**
   - If a script or parametric library lives in a private team repo and generates competition-robot CAD geometry reused across seasons, remind the team about **FRC Rule R303** (pre-Kickoff robot designs/code must be public before Kickoff if reused; general tooling/export macros should be clearly distinguished and confirmed with the mentor).

5. **Save & Document (`memory.write`):**
   - Store reusable team helper scripts in `adapters/cad/` or `knowledge/projects/cad-scripts/` with usage steps so next year's CAD subteam can run them cleanly.
