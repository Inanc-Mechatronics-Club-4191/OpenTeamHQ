# FRC Workshop Equipment Catalog and Sponsor Proposal Generator

An offline static web app (part of OpenTeamHQ, by IMC 4191) that tracks permanent FRC shop equipment, sorts tools into Have, Need, or Skip, converts prices across USD, EUR, TRY, and CAD, checks totals against a budget cap, exports spreadsheet CSV files, and prints a formal PDF Sponsor Equipment Proposal.

The app runs without a backend, build step, external CDN, cookies, or tracking scripts. All triage choices stay in local browser storage, with one-click JSON backup and restore.

## Customize for Your Team

1. Open [`config.js`](config.js) and set `teamNumber`, `teamName`, `location`, `contactEmail` (use an official team role address like `sponsors@teamXXXX.org`, never a student's personal email), `website`, `defaultCurrency`, and `fxRatesPerUsd`.
2. Edit [`data/sample-catalog.json`](data/sample-catalog.json) to adjust tools, unit prices, and vendors (REV Robotics, WestCoast Products, AndyMark, McMaster-Carr, Harbor Freight, or local suppliers).
3. Open the app:
   - Double-click `index.html` to run offline from disk (uses the built-in sample fallback when browsers block local `fetch()`; click **Restore JSON** on the Sponsor Proposal tab to import a custom file).
   - Or start any static local server in this folder so edits to `data/sample-catalog.json` load directly:
     ```bash
     npx serve .
     # or:
     python3 -m http.server 4191
     ```
   - Or host the static folder on your own team web server to share with mentors and sponsors.

## Pair with OpenTeamHQ PR Skills

Mark needed equipment as **Need**, set quantities, and click **Export CSV** or **Print / Save PDF**. Drop the CSV into `raw/` or point the `sponsor-outreach-drafts` skill to your list so PR students can draft itemized hardware donation emails with concrete models and Fair Market Value pricing.

---

MIT License, OpenTeamHQ by IMC 4191. *FIRST*® and *FRC*® are registered trademarks of *FIRST*® (www.firstinspires.org), which does not sponsor or endorse this project.
