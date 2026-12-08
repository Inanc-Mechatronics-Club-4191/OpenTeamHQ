---
name: sponsor-deliverables
description: Track sponsorship tier benefits, vector logo approvals, robot/shirt/banner placement deadlines, and end-of-season thank-you packets so no promised sponsor deliverable is ever missed.
---

# Sponsor Deliverables & Renewal Readiness (`sponsor-deliverables`)

Landing a sponsor is only half the job—retaining them for 3–5+ seasons depends on fulfilling every promised benefit on time. Use this skill whenever a sponsor reaches `pledged` or `delivered` in `knowledge/sponsors/pipeline.csv`, before print/apparel deadlines, and after competition events.

## Core Data Sources

- `memory.read("knowledge/sponsors/tiers.md")` — Official benefit matrix per tier (logo size/placement on robot, pit banner, team shirts, website, social shoutouts, robot demos, thank-you plaque/report).
- `memory.read("knowledge/sponsors/pipeline.csv")` & `knowledge/sponsors/impact-ledger.csv` — Confirmed sponsors and tiers.
- `knowledge/team-profile.md` — Brand/print guidelines and official competition dates.
- `calendar.list` & `tasks.list` (via `.agents/adapters.md`) — Print vendor cutoffs and competition load-in dates.

## Deliverable Checklist per Confirmed Sponsor

When a sponsor is confirmed (`pledged` or `delivered`), generate or update a structured checklist in `knowledge/sponsors/deliverables-YYYY.md` (or linked tracker) covering:
1. **Logo & Usage Approval:**
   - High-resolution vector logo collected (`SVG` / `EPS` / `PDF`, plus light/dark background variants).
   - Written confirmation of sponsor's exact official name spelling and logo clear-space rules (never distort, recolor without permission, or scrape low-res JPEGs from Google Images).
2. **Physical Placements (Track Hard Print Deadlines!):**
   - Team shirts / hoodies (screen-print / embroidery cutoff date)
   - Pit banner & sponsor board (print proof cutoff date)
   - Robot sponsor panels (size & mounting verified with Mechanical/CAD before bag/load-in)
3. **Digital & Event Recognition:**
   - Team website & social media thank-you post (drafted via `brand-and-social`; mentor-approved before publishing)
   - Official *FIRST* Dashboard sponsor listing (exact legal/display name entered before Regional/District lock!)
   - Competition invite / VIP pit tour schedule (coordinated with mentor; YPP-compliant)
4. **Post-Season Retention Package:**
   - Season recap & thank-you letter with real robot/pit photos showing **their actual logo on the robot/banner/shirt**
   - Optional school/tax acknowledgment receipt (prepared by school/booster treasurer—never fabricated by AI)
   - Next-season warm renewal trigger logged in `knowledge/open-loops.md`.

## Guardrails

- **Never over-promise:** Verify any custom deliverable (factory demo day, custom decal, press release) against `knowledge/sponsors/tiers.md` and mentor approval before committing.
- **Print proof honesty:** Digital mockups do not guarantee screen-print, embroidery, or vinyl color/legibility—always flag physical vendor proofs before production runs.
- **No silent misses:** Surface any unfulfilled deliverable within 14 days of a print or event cutoff into `knowledge/open-loops.md` so `weekly-check` alerts leadership in time.
