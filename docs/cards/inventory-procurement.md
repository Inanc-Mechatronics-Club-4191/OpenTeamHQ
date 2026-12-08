# Role Quickstart Card: Inventory and Procurement (`inventory-procurement`)

*One-page desk reference for OpenTeamHQ, by IMC 4191.*

## Core files

- `knowledge/inventory/parts.csv`: shop parts, electronics, fasteners, raw stock, and `last_verified` dates
- `knowledge/inventory/orders.csv`: pending mentor approvals, placed orders, shipping/customs status, and totals
- Works with CSV exports from Google Sheets, Excel, `Team254/cheesy-parts`, `orders.frctools.com`, InvenTree, and Snipe-IT

## Three ready-to-use prompts

1. **Shop inventory audit (`inventory-audit`):**  
   "Run `inventory-audit` on `knowledge/inventory/parts.csv` and `orders.csv`. Apply `blank ≠ zero`: separate confirmed low stock from blank bins that need a physical shop count, and flag critical control-system spares."
2. **Mentor-gated purchase request (`purchase-request`):**  
   "Run `purchase-request` for these items: [paste names/URLs/quantities]. Deduplicate against shop stock and open orders, flag items worth requesting from an in-kind sponsor, check school PO or international customs lead times, and output a five-line Mentor Approval Summary."
3. **Competition pit packing checklist (`pit-packing-checklist`):**  
   "Run `pit-packing-checklist` for [Event Name] ([driving/flying]). Pull mechanism spares from `robot-specs.md`, check sponsor banners from `tiers.md`, flag low spares in `parts.csv`, and assign owners across all seven pit bins."

## Non-negotiable rules

- **`blank ≠ zero`:** Never treat an empty count cell or missing row as zero stock; verify the bin before reordering.
- **Hard spend gate:** Students and AI never place orders or commit team money without explicit mentor or treasurer approval.
- **Lead-time and customs checks:** Buffer 1 to 3+ weeks for school district POs or international shipping and customs clearance.
- **Zero student PII:** Keep student medical and emergency travel binders strictly with adult mentors rather than inside Git.
