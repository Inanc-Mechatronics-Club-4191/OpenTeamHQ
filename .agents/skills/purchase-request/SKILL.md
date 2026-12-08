---
name: purchase-request
description: Prepare mentor-gated FRC purchase requests with inventory deduplication, budget impact, vendor cart formatting, school PO checks, and international shipping/customs lead-time warnings.
---

# Purchase Request & Procurement Gate

Use this skill whenever a student needs to buy robot parts, raw materials, tools, electronics, or PR/event supplies.

## Hard Spend Guardrail (Mentor Approval Required)

- **Students and AI NEVER place orders or commit team funds without explicit mentor/treasurer approval.**
- Every purchase request must state: exact item, SKU/URL, unit price, quantity, shipping/tax/duty estimate, currency, budget category, needed-by date, and why existing shop inventory does not cover it.

## Workflow

1. **Deduplicate First (`inventory.read`):**
   - Check `knowledge/inventory/parts.csv` and `knowledge/inventory/orders.csv`.
   - Confirm the item is neither already sitting in the shop (check `blank ≠ zero` items first!) nor already on an open order.

2. **Check In-Kind / Reuse Alternatives:**
   - For high-cost raw stock, fabrication, or tools, ask: *Can we request this in-kind from an existing or prospective local sponsor?* If yes, offer to cross-log it for the PR subteam (`sponsor-outreach-drafts` / `addons/equipment-catalog/`).

3. **Build Structured Purchase Request:**
   - Normalize vendor lines (compatible with pasting into **`orders.frctools.com`**, Google Sheets/Excel, or `knowledge/inventory/orders.csv`):
     - `request_id`, `date`, `requested_by`, `subteam`, `vendor`, `part_name`, `sku_or_url`, `qty`, `unit_price`, `currency`, `est_shipping_tax`, `total_local_and_usd`, `priority`, `needed_by`, `status: pending_mentor_approval`
   - Show **Budget Impact**: remaining subteam budget before and after this request (if budget data exists; otherwise mark `[CHECK WITH TREASURER/MENTOR]`).

4. **Lead-Time, School PO & International Customs Checks:**
   - **School District / Booster PO Teams:** Flag approved-vendor restrictions and typical 1–3 week school PO approval lead time; identify whether the order must route through a booster/nonprofit account or school procurement portal.
   - **International Teams (Outside Vendor Country):** Explicitly warn about **international freight cost, import customs duties/VAT, customs broker hold delays (often 1–3+ weeks during build season)**, and currency exchange buffers; suggest batching small vendor orders into consolidated shipments or checking local metric equivalents when urgent.

5. **Output Mentor Sign-Off Card (`memory.write`):**
   - Print a concise 5-line **Mentor Approval Summary** ready to paste into the team's approval channel (Slack/Discord/WhatsApp/Email, following YPP transparent group-channel rules).
   - Append the row to `knowledge/inventory/orders.csv` with `status: pending_mentor_approval` (and add a reminder in `knowledge/open-loops.md` if blocking robot build).
