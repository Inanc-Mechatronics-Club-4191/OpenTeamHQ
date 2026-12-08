# FRC Sponsor-a-Part Fundraising Page Template

A static HTML, CSS, and JavaScript fundraising page (part of OpenTeamHQ, by IMC 4191) modeled on IMC 4191's community and alumni parts campaign. Supporters pick a specific robot component, such as a competition battery, swerve module, or vision camera, instead of responding to a generic donation ask.

The template requires no backend, build tools, external CDN, cookies, or tracking scripts. Open `index.html` locally to preview, or host the static folder on any free static host or your school web server. Selecting a part opens a pre-filled `mailto:` draft to your official team inbox (or links to your school/booster portal) so mentors and treasurers keep full oversight.

## Customize for Your Team

1. Open [`data/parts.json`](data/parts.json) and update:
   - `team`: Your FRC team number, name, location, season, official role email (`sponsors@teamXXXX.org`, never a student's personal email), and optional school or booster donation portal URL.
   - `tiers`: Your season recognition levels and promised benefits (keep aligned with `knowledge/sponsors/tiers.md`).
   - `parts`: Your season robot parts, subsystem names, unit costs, total quantities needed, and how many are already funded (`fundedQty`).
2. Preview locally:
   ```bash
   npx serve .
   # or:
   python3 -m http.server 4192
   ```
   Double-clicking `index.html` also opens the page using the built-in sample fallback.
3. Have your lead mentor and school or booster treasurer review all copy, amounts, tax/fiscal wording, and payment links before publishing.

---

MIT License, OpenTeamHQ by IMC 4191. *FIRST*® and *FRC*® are registered trademarks of *FIRST*® (www.firstinspires.org), which does not sponsor or endorse this project.
