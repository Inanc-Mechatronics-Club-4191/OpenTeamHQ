import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const evidence = "Evidence Level 0: Raw Reach / Distribution Interest (NOT verified adopting team count)";
const dayMs = 86_400_000;

async function get(endpoint, token) {
  const response = await fetch("https://api.github.com/repos/" + endpoint, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "OpenTeamHQ-Traffic-Archiver/1.0",
    },
    redirect: "error",
  });
  if (!response.ok) throw new Error(`GitHub API ${endpoint} failed (${response.status})`);
  return response.json();
}

export async function capture({ GITHUB_REPOSITORY: repo, GITHUB_TOKEN: token, TRAFFIC_PAT: pat }, request = get) {
  const info = await request(repo, token);
  const releases = await request(repo + "/releases?per_page=50", token);
  const stats = {
    stars: info.stargazers_count ?? 0,
    forks: info.forks_count ?? 0,
    watchers: info.subscribers_count ?? 0,
    open_issues: info.open_issues_count ?? 0,
    release_downloads_total: releases.flatMap(r => r.assets ?? [])
      .reduce((n, asset) => n + (asset.download_count ?? 0), 0),
  };
  if (!pat) {
    console.warn("::warning::TRAFFIC_PAT unavailable. Keeping the last traffic observation.");
    return { stats, traffic: null };
  }
  const views = await request(repo + "/traffic/views", pat);
  const clones = await request(repo + "/traffic/clones", pat);
  return { stats, traffic: { views, clones } };
}

function counts(value) {
  const { count, uniques } = value;
  if (!Number.isSafeInteger(count) || !Number.isSafeInteger(uniques) ||
      uniques < 0 || count < uniques) {
    throw new Error("Invalid GitHub traffic count or uniques");
  }
  return { count, uniques };
}

function sum(rows, key) {
  return rows.reduce((total, row) => total + row[key], 0);
}

function recordWindow(daily, response, metric) {
  // Only the response-level uniques deduplicate across days. Never reconstruct
  // this value from the daily rows, even when all 14 rows are available.
  const totals = counts(response);
  const rows = response[metric];
  if (!Array.isArray(rows)) throw new Error(`Missing ${metric} daily rows`);
  const dates = new Set();
  for (const row of rows) {
    if (typeof row.timestamp !== "string" || !Number.isFinite(Date.parse(row.timestamp))) {
      throw new Error(`Invalid ${metric} timestamp`);
    }
    const date = new Date(row.timestamp).toISOString().slice(0, 10);
    if (dates.has(date)) throw new Error(`Duplicate ${metric} day: ${date}`);
    dates.add(date);
    daily[date] = counts(row);
  }
  const days = [...dates].sort();
  return {
    ...totals,
    first_day: days.at(0) ?? null,
    last_day: days.at(-1) ?? null,
    days_reported: days.length,
    daily_uniques_sum: sum(rows, "uniques"),
  };
}

// upper[n] is the smallest sum covering the first n recorded days with
// non-overlapping windows and single days. The lower bound uses the largest
// distinct count observed in any one of those windows or days.
function bounds(daily, windows, metric) {
  const days = Object.keys(daily).sort();
  if (!days.length) return null;
  const ending = new Map();
  for (const observation of windows) {
    const w = observation[metric];
    if (w.days_reported === 14 && Date.parse(w.last_day) - Date.parse(w.first_day) === 13 * dayMs) {
      ending.set(w.last_day, w);
    }
  }

  let lower = 0;
  const upper = [0];
  for (const [i, day] of days.entries()) {
    lower = Math.max(lower, daily[day].uniques);
    upper.push(upper[i] + daily[day].uniques);
    const w = ending.get(day);
    const start = i + 1 - 14;
    if (!w || days[start] !== w.first_day) continue;
    const rows = days.slice(start, i + 1).map(d => daily[d]);
    // GitHub can revise daily figures. Ignore windows incompatible with the
    // current days, but keep the original observations in the archive.
    if (sum(rows, "count") !== w.count || sum(rows, "uniques") !== w.daily_uniques_sum ||
        w.uniques > w.daily_uniques_sum || rows.some(row => row.uniques > w.uniques)) continue;
    lower = Math.max(lower, w.uniques);
    upper[i + 1] = Math.min(upper[i + 1], upper[start] + w.uniques);
  }
  return { lower, upper: upper.at(-1) };
}

export function updateArchive(previous, date, { stats, traffic }) {
  const history = {
    evidence_level: evidence,
    ...previous,
    schema_version: "1.1",
    daily_views: { ...previous?.daily_views },
    daily_clones: { ...previous?.daily_clones },
    daily_repo_stats: { ...previous?.daily_repo_stats, [date]: stats },
    rolling_14d: { ...previous?.rolling_14d },
  };
  if (traffic) {
    history.rolling_14d[date] = {
      views: recordWindow(history.daily_views, traffic.views, "views"),
      clones: recordWindow(history.daily_clones, traffic.clones, "clones"),
    };
  }

  const dates = Object.keys(history.rolling_14d).sort();
  const windows = dates.map(d => history.rolling_14d[d]);
  const views = Object.values(history.daily_views);
  const clones = Object.values(history.daily_clones);
  const summary = {
    updated_at: date,
    evidence_level: history.evidence_level,
    traffic_pat_active: Boolean(traffic),
    lifetime_views_total: sum(views, "count"),
    lifetime_views_daily_uniques_sum: sum(views, "uniques"),
    lifetime_clones_total: sum(clones, "count"),
    lifetime_clones_daily_uniques_sum: sum(clones, "uniques"),
    latest_stars: stats.stars,
    latest_forks: stats.forks,
    latest_release_downloads: stats.release_downloads_total,
    days_recorded_views: views.length,
    days_recorded_clones: clones.length,
    latest_14d: dates.length ? { captured_on: dates.at(-1), ...windows.at(-1) } : null,
    recorded_cloner_bounds: bounds(history.daily_clones, windows, "clones"),
    recorded_visitor_bounds: bounds(history.daily_views, windows, "views"),
  };
  return { history, summary };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const directory = process.argv[2];
  const historyFile = path.join(directory, "traffic-history.json");
  const summaryFile = path.join(directory, "traffic-summary.json");
  const previous = fs.existsSync(historyFile) ? JSON.parse(fs.readFileSync(historyFile, "utf8")) : null;
  const captureData = await capture(process.env);
  const date = new Date().toISOString().slice(0, 10);
  const { history, summary } = updateArchive(previous, date, captureData);
  fs.writeFileSync(historyFile, JSON.stringify(history, null, 2) + "\n");
  fs.writeFileSync(summaryFile, JSON.stringify(summary, null, 2) + "\n");
  if (captureData.traffic) console.log("GitHub 14-day observation", summary.latest_14d);
}
