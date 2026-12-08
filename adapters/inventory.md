# Inventory & Procurement Adapters

## The Golden Inventory Rule: `blank ≠ zero`
A blank `quantity` field in `knowledge/inventory/parts.csv` means **unverified**—never assume `0` stock and never draft a purchase order without physically checking the storage bin first.

## Supported Backends

| Provider | Mode A (Live MCP / API) | Mode B (CSV / Sheet Bridge) | Mode C (Zero-IT Manual) |
| :--- | :--- | :--- | :--- |
| **CSV in Git** *(Default)* | Local file tools | Edit `knowledge/inventory/parts.csv` & `orders.csv` (renders as a searchable table directly on GitHub!) | Edit in Excel / Google Sheets and save back to CSV |
| **Google Sheets** | Google Sheets MCP / native connector | Export tab as CSV into `raw/exports/inventory.csv` | Paste low-stock rows into chat |
| **Microsoft Excel (`.xlsx`)** | OneDrive/M365 MCP (if IT allows) | Sync `.xlsx` via OneDrive Desktop + export CSV snapshot | Export CSV from Excel |
| **`Team254/cheesy-parts` or `orders.frctools.com`** | REST / custom API if self-hosted | Export BOM/order CSV into `raw/exports/` and reconcile against `orders.csv` | Copy open order numbers into `knowledge/open-loops.md` |
| **Snipe-IT / Airtable / Notion DB** | Official/community MCP | Scheduled CSV export into `knowledge/sources/` | Paste status snapshot |

## Why Plain CSV Beats Custom Student Inventory Web Apps
Student-built inventory web apps frequently stall after senior graduation. Storing your authoritative catalog and orders in plain CSV (`parts.csv`, `orders.csv`) keeps your history readable forever in Git, Excel, Google Sheets, and any AI tool.
