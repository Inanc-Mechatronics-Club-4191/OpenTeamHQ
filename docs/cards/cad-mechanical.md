# Role Quickstart Card: CAD and Mechanical (`cad-mechanical`)

*One-page desk reference for OpenTeamHQ, by IMC 4191.*

## Core files and drop folder

- `raw/cad/<subsystem>/`: drop folder for Onshape, SolidWorks, Fusion, Inventor, Creo, or FreeCAD exports:
  - `bom.csv`: exported Bill of Materials (`adapters/cad/solidworks-export-bom.bas` and `inventor-export-bom.iLogicVb` included)
  - `specs.md`: envelope dimensions, target mass, motor/gearbox ratios, and unit system (`mm/kg` or `in/lb`)
  - `views/*.png`: iso, top, front, side, and close-up mechanism screenshots
- `knowledge/projects/robot-specs.md`: weight budget, frame perimeter, unit standards, and subsystem notes

## Four ready-to-use prompts

1. **Pre-cut design review (`cad-design-review`):**  
   "Run `cad-design-review` on `raw/cad/intake/`. Check game envelope limits, mass contingency, pit serviceability (five-minute belt or motor swap), tool access to fasteners, and missing `[UNKNOWN]` specs."
2. **BOM to vendor carts + in-kind sponsor ask (`bom-to-order`):**  
   "Run `bom-to-order` on `raw/cad/intake/bom.csv`. Check `knowledge/inventory/parts.csv` (`blank ≠ zero`), group parts by vendor, and produce an in-kind sponsor request summary for aluminum, polycarbonate, and CNC parts we can pass to PR."
3. **Pit spec sheet and Tech-to-PR update (`mechanism-doc`):**  
   "Run `mechanism-doc` for our [Mechanism]. Tag every spec (`CAD`, `sim`, `bench`, or `on-robot`), draft a one-page judge pit sheet, and write a three-bullet build update for PR."
4. **Parametric helper script (`cad-helper-scripts`):**  
   "Run `cad-helper-scripts` to draft a documented [Onshape FeatureScript / Fusion Python / SolidWorks VBA / Inventor iLogic / FreeCAD macro] for [hole pattern / gusset / batch export] in [mm or inches], with a sandbox check list."

## Non-negotiable rules

- **Students own CAD and engineering:** AI runs checklists, BOM math, and helper scripts; physical prototypes and mechanical mentors verify every part.
- **Mandatory evidence labels:** Label every number `CAD`, `sim`, `bench`, or `on-robot`, and never invent missing dimensions.
- **FRC Rule R303:** Never copy private pre-Kickoff robot CAD stored inside a private Team HQ repo onto the current competition robot unless it was publicly accessible prior to Kickoff.
- **Mentor spend gate:** Route all generated vendor carts through `purchase-request` and mentor sign-off before ordering.
