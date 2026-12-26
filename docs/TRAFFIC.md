# Reading OpenTeamHQ traffic

Use [the latest summary](https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/blob/metrics-archive/traffic-summary.json) for a quick check or [the history](https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/blob/metrics-archive/traffic-history.json) to compare periods. Traffic measures distribution interest (Evidence Level 0). Use team registrations and documented outcomes separately for adoption and Impact claims.

## Which number should I use?

| Question | Field in `traffic-summary.json` |
| --- | --- |
| How many unique cloners did GitHub report in the latest 14-day window? | `latest_14d.clones.uniques` |
| How many total clones were in that window? | `latest_14d.clones.count` |
| How many unique visitors did GitHub report in that window? | `latest_14d.views.uniques` |
| When was the report captured? | `latest_14d.captured_on` (UTC) |
| Which days did GitHub return? | `first_day`, `last_day` and `days_reported` under each metric |
| How many distinct cloners or visitors could the recorded days represent? | `recorded_cloner_bounds` and `recorded_visitor_bounds` |
| How many clone events does the daily archive contain? | `lifetime_clones_total` |

The [GitHub traffic API](https://docs.github.com/en/rest/metrics/traffic) returns a deduplicated `uniques` value for the whole window and separate daily rows. Someone who clones on Monday and Tuesday can count twice in `daily_uniques_sum` and once in the window. The existing `lifetime_*_daily_uniques_sum` fields also count repeat days. Never add rolling unique counts together.

## How the history works

The [existing workflow](../.github/workflows/archive-traffic.yml) runs daily at 00:00 UTC and supports manual runs. Each successful traffic capture upserts one entry in `traffic-history.json` under `rolling_14d[YYYY-MM-DD]`, keyed by the UTC capture date. A same-day rerun refreshes that entry. The last day of data can lag behind the capture date. A metric with no daily rows has null date endpoints. Daily rows are updated by their own UTC dates, so a repeated window cannot inflate event totals.

Schema 1.1 preserves the earlier daily fields and repository statistics. Earlier daily rows cannot recover overlap between days, so rolling observations begin with the first successful capture after the upgrade. The archive stores aggregates only.

## Reading the bounds

The lower bound is the largest unique count in a single recorded day or a usable window. For the upper bound, the script works forward one day at a time. It compares adding that day's uniques against using a complete 14-day window ending on that day plus the best bound through the day before the window began. It keeps the smaller total. This allows earlier windows to keep improving the estimate without counting overlapping days twice.

Only windows with 14 consecutive daily rows, matching event totals and matching daily unique sums enter the calculation. If GitHub revises a day, the archive retains the original observation but skips incompatible windows. Gaps remain unknown. These are conservative bounds for **recorded days** only. Exact lifetime uniques cannot be recovered from overlapping aggregate counts.

## Maintenance

The workflow reads traffic using the repository secret `TRAFFIC_PAT` (a fine-grained token with read-only Administration permission for this repository). Rotate it before expiry. The existing `GITHUB_TOKEN` reads metadata and releases and pushes the two JSON files to `metrics-archive`.

If `TRAFFIC_PAT` is absent, stats can still refresh. `traffic_pat_active` will be false, and `latest_14d` retains its original capture date or remains null if there has been no observation. A failed API request stops publication. Check the [workflow log](https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/actions/workflows/archive-traffic.yml) before retrying.

Run `npm run test:traffic` for offline tests. To preview the Level 0 section using a local copy of the summary, run `npm run impact:dossier -- --traffic traffic-summary.json --out preview.md`.
