---
name: grant-tracker
description: Discover, verify eligibility, run scheduled funding/grant/event sweeps, track deadlines, and draft modular grant application components in knowledge/outreach/grants.csv for US and international/regional FRC grants with mentor approval gates.
---

# FRC Grant Radar and Application Workbench (`grant-tracker`)

Use this skill to maintain a reusable, deadline-driven grant pipeline in `knowledge/outreach/grants.csv` covering *FIRST* official grants, US national and corporate grants, and international or regional STEM funding programs.

## Core Data Sources

- `memory.read("knowledge/outreach/grants.csv")`: Canonical grant tracker.
- `memory.read("knowledge/team-profile.md")`: Verified team demographics, school or nonprofit fiscal sponsor status, founding vs rookie year, and annual budget needs.
- `memory.read("knowledge/impact/evidence-matrix.md")` and `knowledge/sponsors/impact-ledger.csv`: Verified outreach metrics and past funding proof.
- `calendar.list` (via `.agents/adapters.md`): Sync official grant deadlines at least 14 days early.

## Global and Regional Grant Coverage

Adapt grant discovery to the team's `location` in `team-hq.yaml` (never assume US-only rules):
- **Official *FIRST* and Global FRC Grants:** *FIRST* Rookie, Hardship, Equity and Access grants, *FIRST* Regional/District travel or registration grants, Gene Haas Foundation, Argosy, Boeing, NASA, Qualcomm, BAE Systems, RTX, DoD STEM, and regional *FIRST* partner grants.
- **International and Regional Programs:** National science and youth agencies, regional foundations, and local industrial zones (such as Türkiye: TÜBİTAK 4001/4004/4005, Fikret Yüksel Foundation, municipal STEM grants, OSB industrial-zone foundations; Canada: provincial STEM and NSERC PromoScience; EU/UK: Erasmus+, national robotics federations; Israel, Mexico, Brazil, and Australia equivalents).
- **Fiscal Eligibility First:** Before spending hours drafting an application, always verify the legal applicant requirement directly from the grantor's current-season rules (US 501(c)(3) or school district vs international PTA, school-parent association, registered alumni association, or university partner). Log disqualifications explicitly so future seasons do not waste time re-applying to ineligible programs.

## Scheduled Funding, Grants, and Events Sweep

Run `grant-tracker` on a recurring weekly or biweekly schedule (using your AI tool's built-in scheduler such as `/schedule`, automations, OS cron, or a weekly manual sweep) to avoid missing narrow funding windows:
1. Search live web sources matching your `location` in `team-hq.yaml` for newly opened *FIRST* and STEM grants, corporate matching cycles, local sponsor expos, and community funding or outreach events.
2. Deduplicate findings against `knowledge/outreach/grants.csv` and `knowledge/sponsors/pipeline.csv`, then append new verified leads with their official `source_url`, fiscal eligibility notes, and exact deadline.
3. Prepare reversible eligibility summaries or outreach drafts (`draft-only`) for mentor review, and surface any deadline within 21 days to `knowledge/open-loops.md` so `weekly-check` flags it early.
4. Keep every scheduled sweep strictly read-and-draft: never auto-submit grant portals, register for events, or send external emails without explicit mentor approval.

## Canonical Tracker Schema (`knowledge/outreach/grants.csv`)

Track: `grant_id`, `grant_name`, `funder`, `region_scope`, `deadline`, `status` (`researching` | `drafting` | `mentor_review` | `submitted` | `awarded` | `declined`), `award_range`, `currency`, `owner_role`, `requirements_summary` (including fiscal-sponsor eligibility and verification notes), `source_url`.

## Modular Proposal Drafting Rules

1. **Verify live eligibility and exact deadline:** Never rely on last year's cutoff date or eligibility rules; check the grantor's official current-season announcement (or flag `[VERIFY DEADLINE ON OFFICIAL PORTAL]`).
2. **Reuse verified building blocks:** Pull team history, mission, budget justification, and verified `ID-###` outreach metrics from `knowledge/team-profile.md` and `knowledge/impact/evidence-matrix.md` instead of rewriting stats from memory.
3. **Budget realism:** Tie requested grant funds to concrete line items (registration fees, competition travel, drivetrain or control parts from `knowledge/inventory/`, or workshop safety equipment from `addons/equipment-catalog/`).
4. **Authentic student voice and mentor submission gate:** Apply anti-AI-slop writing discipline (`sponsor-outreach-drafts`) so narratives reflect real student need and ownership. Never auto-submit a grant portal or sign institutional assurances; present the exact final answers, budget table, and required school or fiscal-sponsor attachments to the mentor or coach for formal review and submission.
5. **Reconcile outcomes:** After mentor-approved submission, log the confirmation ID (`submitted`). If awarded, record the confirmed grant under `type = grant` in `knowledge/sponsors/impact-ledger.csv` (never mixed with corporate `cash` sponsorships or `in_kind_fmv` materials).
