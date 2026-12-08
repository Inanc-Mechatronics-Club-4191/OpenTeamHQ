# Universal CAD Drop Zone (`raw/cad/`)

Regardless of whether your team uses **Onshape, SolidWorks, Autodesk Fusion, Inventor, FreeCAD, or Creo**, place each subsystem export in its own subfolder:

```text
raw/cad/
└── <subsystem-slug>/
    ├── bom.csv           # Exported Parts-Only BOM (part_name, qty, mass, vendor/material)
    ├── specs.md          # CAD mass, bounding box (mm/in), motors/ratios (tagged `CAD`)
    └── views/
        ├── iso.png       # Isometric view
        └── section.png   # Optional internal / clearance view
```

- **SolidWorks users:** Run `adapters/cad/solidworks-export-bom.bas` to generate `bom.csv` + `specs.md`.
- **Inventor users:** Run `adapters/cad/inventor-export-bom.iLogicVb` to generate `bom.csv` + `specs.md`.
- **Onshape / Fusion / FreeCAD users:** See `adapters/cad/README.md`.
- Once files are dropped here, run `cad-design-review`, `bom-to-order`, or `mechanism-doc`.
