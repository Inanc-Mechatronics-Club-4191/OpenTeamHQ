# Role Quickstart Card: PR and Sponsorships (`pr-sponsors`)

*One-page desk reference for OpenTeamHQ, by IMC 4191.*

## Core files

- `knowledge/sponsors/pipeline.csv`: sponsor tracker with strict stages (`sent` is never counted as `form_receipt`, `replied`, `pledged`, or `delivered`)
- `knowledge/sponsors/tiers.md`: cash and in-kind tiers with promised deliverables
- `knowledge/sponsors/impact-ledger.csv`: confirmed cash, grants, and in-kind Fair Market Value (FMV)
- `addons/equipment-catalog/`: offline app for one-click print-to-PDF formal sponsor equipment proposals

## Five ready-to-use prompts

1. **Draft a sponsor pitch (`sponsor-outreach-drafts`):**  
   "Run `sponsor-outreach-drafts` for [Company Name]. Check `pipeline.csv` first, suggest a warm angle, write a short human-voiced draft in our team language with our YPP mentor CC line, and stop for mentor approval."
2. **Weekly pipeline check (`sponsor-pipeline`):**  
   "Run `sponsor-pipeline`. List every prospect waiting more than 7 days for follow-up, flag any stage mistakes (`form_receipt` is not `replied`), and pick our top three calls or emails to draft today."
3. **Pre-print sponsor logo check (`sponsor-deliverables`):**  
   "Run `sponsor-deliverables` before we order team shirts and pit banners. Check every active sponsor tier against our website, robot, shirt, and banner checklist."
4. **Build update to social and sponsor copy (`brand-and-social`):**  
   "Run `brand-and-social` from these three mechanical notes: [paste bullets]. Write a short Instagram caption and a three-line LinkedIn sponsor update in plain student voice."
5. **Update Business Plan and Impact totals (`sponsor-impact-ledger`):**  
   "Run `sponsor-impact-ledger` to log a confirmed [cash / grant / in-kind] award and regenerate our Cash, Grants, and In-Kind FMV summary table."

## Non-negotiable rules

- **Mentor approval first:** Never send an email or DM automatically; every external message stops for mentor review.
- **YPP two-deep CC:** Copy a lead mentor or official team role address (`info@teamXXXX.org`) on every external email.
- **Zero student PII:** Never commit student personal phone numbers, home addresses, or private emails into Git.
- **Zero telemetry:** Nothing in your ledger leaves your repo unless you and your mentor choose to run `share-impact-win` (which strips sponsor names and PII before previewing).
