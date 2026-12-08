# Teams Using OpenTeamHQ (`ADOPTERS.md`)

> **100% opt-in public registry with zero telemetry.**  
> Listing your team here is optional. OpenTeamHQ never tracks installations automatically. Adding your team takes 20 seconds, updates this table and [`community/IMPACT_WALL.md`](community/IMPACT_WALL.md), unlocks a custom README badge, and helps IMC 4191 document open-source reach accurately for the *FIRST* Impact Award.

## How to Add Your Team

1. Open the opt-in GitHub Issue Form: **[Add Our Team to OpenTeamHQ Adopters](https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/issues/new?template=add-adopter.yml)** (also printed pre-filled at the end of `INSTALL.md` setup).
2. Enter your FRC team number, active season, selected packs, and approximate user count bucket (zero student names or personal emails).
3. The GitHub Action validates your team number against `community/teams-index.json` (or public Statbotics data), updates `community/adopters.json`, regenerates this table and `community/IMPACT_WALL.md`, and replies with your custom team badge.

### Optional Team README Badge

Replace `XXXX` with your FRC team number:

```markdown
[![OpenTeamHQ Adopter](https://img.shields.io/badge/OpenTeamHQ-Team_XXXX-3B82F6?logo=github)](https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/blob/main/ADOPTERS.md)
```

---

## Verified Adopting Teams

<!-- ADOPTERS_TABLE_START -->
| Team # | Team Name | Country / Region | Active Seasons | Packs Used | Users | Verification | Notes |
| :---: | :--- | :--- | :---: | :--- | :---: | :---: | :--- |
| **4191** | [IMC (İnanç Mechatronics Club)](https://www.thebluealliance.com/team/4191) | Türkiye (Kocaeli / Gebze) | 2026, 2027 | `core`, `pr-sponsors`, `impact-outreach`, `cad-mechanical`, `inventory-procurement`, `strategy-scouting`, `software-controls` | 16-30 | `maintainer` | Origin club running OpenTeamHQ in daily PR, sponsor, outreach, CAD, and workshop operations. |
<!-- ADOPTERS_TABLE_END -->

---

## Opt Out or Remove Your Team Anytime

Changed your mind after opting in? Open **[Opt Out / Remove Team Data](https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/issues/new?template=remove-team-data.yml)** and our automated GitHub Action will remove your team from `ADOPTERS.md`, `community/IMPACT_WALL.md`, or both. To stop local win-sharing reminders in your own workspace, set `impact_reminders: false` in `team-hq.yaml`. For confidential Mode-B private binder deletion, email from your same official team org mailbox (see [`PRIVACY.md`](PRIVACY.md)).

Want to install OpenTeamHQ first? See [`INSTALL.md`](INSTALL.md).

---

> *FIRST*®, *FIRST*® Robotics Competition, and *FRC*® are registered trademarks of For Inspiration and Recognition of Science and Technology (*FIRST*). OpenTeamHQ is an independent open-source project by IMC 4191 and is not affiliated with, endorsed by, or sponsored by *FIRST*.
