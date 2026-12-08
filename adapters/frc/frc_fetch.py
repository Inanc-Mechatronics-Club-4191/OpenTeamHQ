#!/usr/bin/env python3
"""
OpenTeamHQ — Zero-Dependency Offline FRC Event & Team Data Fetcher
Fetches event rankings, match schedule, and EPA analytics into knowledge/sources/frc/
so strategy and scouting skills work 100% OFFLINE in competition pits.

- Uses ONLY Python 3 standard library (no pip install required).
- Queries Statbotics API v3 (keyless, public) by default.
- Also queries The Blue Alliance (TBA) API v3 when `TBA_API_KEY` env var is set.
  NEVER hardcode your TBA API key into files or Git!

FRC Venue Rule Reminder (E301 / R707):
  Run this script BEFORE entering the venue (shop or hotel internet).
  NEVER operate a team Wi-Fi router or hotspot inside an FRC event venue.

Usage:
  python adapters/frc/frc_fetch.py --event 2026tuak --team 4191
  python adapters/frc/frc_fetch.py --team 4191 --year 2026
"""

import argparse
import datetime
import json
import os
import pathlib
import sys
import urllib.error
import urllib.request

STATBOTICS_BASE = "https://api.statbotics.io/v3"
TBA_BASE = "https://www.thebluealliance.com/api/v3"
USER_AGENT = "OpenTeamHQ-OfflineFetcher/1.0 (by IMC 4191; MIT)"


def fetch_json(url: str, headers: dict | None = None):
    req_headers = {"User-Agent": USER_AGENT, "Accept": "application/json"}
    if headers:
        req_headers.update(headers)
    req = urllib.request.Request(url, headers=req_headers)
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        print(f"[warn] HTTP {exc.code} fetching {url}", file=sys.stderr)
        return None
    except urllib.error.URLError as exc:
        print(f"[warn] Network error fetching {url}: {exc.reason}", file=sys.stderr)
        return None


def write_json(path: pathlib.Path, data) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Cache FRC event/team data (Statbotics + optional TBA) for offline pit use."
    )
    parser.add_argument("--event", help="FRC event key (e.g. 2026tuak, 2026txhou)")
    parser.add_argument("--team", type=int, help="FRC team number (e.g. 4191)")
    parser.add_argument("--year", type=int, default=datetime.date.today().year, help="Season year")
    parser.add_argument(
        "--out",
        default="knowledge/sources/frc",
        help="Output directory (default: knowledge/sources/frc)",
    )
    args = parser.parse_args()

    if not args.event and not args.team:
        parser.print_help()
        print("\nTip: Provide --event <key> and/or --team <number>.", file=sys.stderr)
        return 1

    out_dir = pathlib.Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)
    tba_key = os.environ.get("TBA_API_KEY", "").strip()
    fetched_utc = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    summary_lines = [
        "# Offline FRC Data Cache Summary",
        "",
        f"- **Cached At (UTC):** `{fetched_utc}`",
        f"- **Sources:** Statbotics API v3" + (" + The Blue Alliance API v3" if tba_key else " (set `TBA_API_KEY` env var to also cache TBA v3)"),
        "- **Venue Compliance Reminder:** Use this offline cache inside the arena. Per FRC **E301 / R707**, never deploy team Wi-Fi routers or hotspots in pits/stands.",
        "",
    ]

    if args.team:
        sb_team = fetch_json(f"{STATBOTICS_BASE}/team/{args.team}")
        sb_team_year = fetch_json(f"{STATBOTICS_BASE}/team_year/{args.team}/{args.year}")
        if sb_team:
            write_json(out_dir / f"statbotics-team-{args.team}.json", sb_team)
            summary_lines.append(
                f"## Team {args.team}: {sb_team.get('name', 'Unknown')} ({sb_team.get('city', '')}, {sb_team.get('country', '')})"
            )
        if sb_team_year:
            write_json(out_dir / f"statbotics-team-{args.team}-{args.year}.json", sb_team_year)
            epa = sb_team_year.get("epa", {}).get("total_points", {}).get("mean")
            summary_lines.append(f"- **{args.year} Statbotics EPA (Total Mean):** `{epa}`")
        if tba_key:
            tba_team = fetch_json(f"{TBA_BASE}/team/frc{args.team}", {"X-TBA-Auth-Key": tba_key})
            if tba_team:
                write_json(out_dir / f"tba-team-{args.team}.json", tba_team)
        summary_lines.append("")

    if args.event:
        ev = args.event.lower()
        sb_event = fetch_json(f"{STATBOTICS_BASE}/event/{ev}")
        sb_teams = fetch_json(f"{STATBOTICS_BASE}/team_events?event={ev}&limit=200")
        sb_matches = fetch_json(f"{STATBOTICS_BASE}/matches?event={ev}&limit=300")

        if sb_event:
            write_json(out_dir / f"statbotics-event-{ev}.json", sb_event)
            summary_lines.append(f"## Event `{ev}` — {sb_event.get('name', 'Unknown')}")
        if isinstance(sb_teams, list):
            write_json(out_dir / f"statbotics-event-{ev}-teams.json", sb_teams)
            ranked = sorted(
                sb_teams,
                key=lambda row: (row.get("epa", {}).get("total_points", {}).get("mean") or -999),
                reverse=True,
            )
            summary_lines.append(f"- **Teams Cached:** {len(ranked)}")
            summary_lines.append("")
            summary_lines.append("### Top 10 Teams by Statbotics EPA (Cached Snapshot)")
            summary_lines.append("| Team | Name | Total EPA | Auto | Teleop | Endgame |")
            summary_lines.append("| :--- | :--- | :---: | :---: | :---: | :---: |")
            for row in ranked[:10]:
                bd = row.get("epa", {}).get("breakdown", {})
                total = row.get("epa", {}).get("total_points", {}).get("mean", "")
                summary_lines.append(
                    f"| {row.get('team')} | {row.get('team_name', '')} | {total} | "
                    f"{bd.get('auto_points', '')} | {bd.get('teleop_points', '')} | {bd.get('endgame_points', '')} |"
                )
            summary_lines.append("")

        if isinstance(sb_matches, list):
            write_json(out_dir / f"statbotics-event-{ev}-matches.json", sb_matches)
            summary_lines.append(f"- **Statbotics Matches Cached:** {len(sb_matches)}")

        if tba_key:
            tba_headers = {"X-TBA-Auth-Key": tba_key}
            tba_matches = fetch_json(f"{TBA_BASE}/event/{ev}/matches/simple", tba_headers)
            tba_rankings = fetch_json(f"{TBA_BASE}/event/{ev}/rankings", tba_headers)
            if tba_matches is not None:
                write_json(out_dir / f"tba-event-{ev}-matches.json", tba_matches)
                summary_lines.append(f"- **TBA Matches Cached:** {len(tba_matches)}")
            if tba_rankings is not None:
                write_json(out_dir / f"tba-event-{ev}-rankings.json", tba_rankings)
                summary_lines.append("- **TBA Rankings Cached:** yes")
        summary_lines.append("")

    summary_path = out_dir / "LATEST_CACHE.md"
    summary_path.write_text("\n".join(summary_lines) + "\n", encoding="utf-8")
    print(f"[ok] Offline FRC cache updated -> {summary_path}")
    print("[reminder] Per FRC E301/R707, do NOT set up team Wi-Fi routers/hotspots at competition venues.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
