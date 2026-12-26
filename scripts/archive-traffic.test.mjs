import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { capture, updateArchive } from "./archive-traffic.mjs";
import { generateImpactDossier } from "./export-impact-dossier.mjs";

const stats = { stars: 5, forks: 1, watchers: 1, open_issues: 0, release_downloads_total: 0 };
const iso = day => new Date(Date.UTC(2026, 11, day)).toISOString();
const date = day => iso(day).slice(0, 10);

function response(metric, start, pairs, uniques) {
  const rows = pairs.map(([count, daily], i) => ({
    timestamp: iso(start + i), count, uniques: daily,
  }));
  return { count: rows.reduce((n, row) => n + row.count, 0), uniques, [metric]: rows };
}

const fixture = {
  stats,
  traffic: {
    clones: response("clones", 12, [
      [56, 10], [49, 8], [45, 4], [21, 13], [89, 20], [33, 18], [22, 15],
      [11, 8], [31, 19], [26, 16], [44, 24], [27, 21], [28, 14], [21, 15],
    ], 169),
    views: response("views", 12, [
      [0, 0], [0, 0], [1, 1], [0, 0], [0, 0], [1, 1], [1, 1],
      [0, 0], [21, 13], [3, 2], [2, 2], [23, 3], [1, 1], [12, 2],
    ], 22),
  },
};

function windowStarting(start, uniques = 1) {
  return {
    stats,
    traffic: {
      clones: response("clones", start, Array(14).fill([1, 1]), uniques),
      views: response("views", start, Array(14).fill([0, 0]), 0),
    },
  };
}

test("upgrades daily history without inventing earlier windows or summing daily uniques", () => {
  const legacy = {
    schema_version: "1.0", evidence_level: "Level 0", daily_views: {},
    daily_clones: Object.fromEntries([[64, 32], [64, 10], [113, 41], [52, 9]].map(
      ([count, uniques], i) => [date(8 + i), { count, uniques }],
    )),
    daily_repo_stats: { [date(10)]: stats },
  };
  const { history, summary } = updateArchive(legacy, date(26), fixture);
  assert.equal(history.schema_version, "1.1");
  assert.equal(history.evidence_level, legacy.evidence_level);
  assert.deepEqual(history.daily_repo_stats[date(10)], stats);
  assert.equal(Object.keys(legacy.daily_clones).length, 4);
  assert.deepEqual(Object.keys(history.rolling_14d), [date(26)]);
  const snapshot = history.rolling_14d[date(26)];
  assert.deepEqual(snapshot.clones, {
    first_day: date(12), last_day: date(25), days_reported: 14,
    count: 503, uniques: 169, daily_uniques_sum: 205,
  });
  assert.equal(snapshot.views.uniques, 22);
  assert.equal(snapshot.views.daily_uniques_sum, 26);
  assert.deepEqual(summary.latest_14d, { captured_on: date(26), ...snapshot });
  assert.equal(summary.lifetime_clones_total, 796);
  assert.equal(summary.lifetime_clones_daily_uniques_sum, 297);
  assert.deepEqual(summary.recorded_cloner_bounds, { lower: 169, upper: 261 });
  assert.deepEqual(summary.recorded_visitor_bounds, { lower: 22, upper: 22 });
});

test("a repeat is idempotent and a same-day correction replaces only that observation", () => {
  const before = updateArchive(null, date(26), fixture);
  assert.deepEqual(updateArchive(before.history, date(26), fixture), before);
  const correction = structuredClone(fixture);
  correction.traffic.clones.uniques = 168;
  correction.traffic.clones.clones.reverse();
  const after = updateArchive(before.history, date(26), correction);
  assert.equal(after.summary.latest_14d.clones.uniques, 168);
  assert.equal(after.summary.latest_14d.clones.first_day, date(12));
  assert.equal(before.summary.latest_14d.clones.uniques, 169);
  assert.equal(after.summary.lifetime_clones_total, 503);
  assert.equal(Object.keys(after.history.rolling_14d).length, 1);
});

test("retains overlapping observations and chooses compatible windows across the history", () => {
  const first = updateArchive(null, date(15), windowStarting(1));
  const second = updateArchive(first.history, date(16), windowStarting(2));
  assert.equal(second.summary.days_recorded_clones, 15);
  assert.deepEqual(second.summary.recorded_cloner_bounds, { lower: 1, upper: 2 });
  const third = updateArchive(second.history, date(29), windowStarting(15));
  assert.equal(Object.keys(third.history.rolling_14d).length, 3);
  assert.equal(third.summary.lifetime_clones_total, 28);
  assert.deepEqual(third.summary.recorded_cloner_bounds, { lower: 1, upper: 2 });
  assert.deepEqual(third.summary.recorded_visitor_bounds, { lower: 0, upper: 0 });
  assert.equal(third.summary.latest_14d.views.uniques, 0);
});

test("keeps sparse or corrected observations separate from complete windows for bounds", () => {
  const first = updateArchive(null, date(15), windowStarting(1));
  const data = windowStarting(2);
  data.traffic.clones = response("clones", 13, [[9, 3], [1, 1]], 3);
  data.traffic.views = response("views", 1, [], 0);
  const { history, summary } = updateArchive(first.history, date(17), data);
  assert.equal(history.rolling_14d[date(15)].clones.uniques, 1);
  assert.equal(summary.latest_14d.clones.days_reported, 2);
  assert.equal(summary.latest_14d.views.first_day, null);
  assert.equal(summary.latest_14d.views.uniques, 0);
  assert.deepEqual(summary.recorded_cloner_bounds, { lower: 3, upper: 16 });
});

test("no traffic access leaves earlier observations dated and never adds a false zero", async () => {
  const data = await capture({ GITHUB_REPOSITORY: "owner/name", GITHUB_TOKEN: "metadata" }, async endpoint => {
    assert.doesNotMatch(endpoint, /traffic/);
    return endpoint === "owner/name" ? { stargazers_count: 6 } : [{ assets: [{ download_count: 7 }] }];
  });
  const cold = updateArchive(null, date(25), data);
  assert.equal(cold.summary.latest_14d, null);
  assert.equal(cold.summary.recorded_cloner_bounds, null);
  const before = updateArchive(cold.history, date(26), fixture);
  const { history, summary } = updateArchive(before.history, date(27), data);
  assert.equal(summary.traffic_pat_active, false);
  assert.equal(summary.latest_stars, 6);
  assert.equal(summary.latest_release_downloads, 7);
  assert.deepEqual(summary.latest_14d, before.summary.latest_14d);
  assert.deepEqual(history.rolling_14d, before.history.rolling_14d);
  assert.deepEqual(history.daily_clones, before.history.daily_clones);
});

test("fetches the aggregate with the traffic credential and persists only numerical traffic and dates", async () => {
  const env = { GITHUB_REPOSITORY: "test/repo", GITHUB_TOKEN: "stats-only", TRAFFIC_PAT: "traffic-only" };
  const data = await capture(env, async (endpoint, token) => {
    if (endpoint.includes("/traffic/")) {
      assert.equal(token, env.TRAFFIC_PAT);
      return { ...fixture.traffic[endpoint.split("/").at(-1)], extra: "exclude-me" };
    }
    assert.equal(token, env.GITHUB_TOKEN);
    return endpoint.includes("releases") ? [] : {};
  });
  const result = updateArchive(null, date(26), data);
  assert.equal(result.summary.latest_14d.clones.uniques, 169);
  assert.doesNotMatch(JSON.stringify(result), /exclude-me|stats-only|traffic-only/);
  await assert.rejects(capture(env, async () => { throw new Error("Failed request"); }), /Failed request/);
});

test("rejects invalid or missing totals and duplicate days instead of manufacturing an observation", () => {
  for (const invalid of [null, undefined, -1, 1.25, "169", 504]) {
    const data = structuredClone(fixture);
    data.traffic.clones.uniques = invalid;
    assert.throws(() => updateArchive(null, date(26), data), /Invalid GitHub traffic/);
  }
  const data = structuredClone(fixture);
  data.traffic.views.views.push(data.traffic.views.views[0]);
  assert.throws(() => updateArchive(null, date(26), data), /Duplicate views/);
  data.traffic.views.views[0].timestamp = null;
  assert.throws(() => updateArchive(null, date(26), data), /Invalid views timestamp/);
  delete data.traffic.views.views;
  assert.throws(() => updateArchive(null, date(26), data), /Missing views/);
});

test("the dossier accepts old summaries and keeps rolling reach under Evidence Level 0", t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "othq-traffic-"));
  const trafficPath = path.join(dir, "traffic-summary.json");
  const outPath = path.join(dir, "dossier.md");
  t.after(() => {
    fs.rmSync(trafficPath, { force: true });
    fs.rmSync(outPath, { force: true });
    fs.rmdirSync(dir);
  });
  const prior = { daily_clones: { [date(11)]: { count: 52, uniques: 9 } } };
  const { summary } = updateArchive(prior, date(26), fixture);
  function render(value) {
    fs.writeFileSync(trafficPath, JSON.stringify(value));
    generateImpactDossier({ trafficPath, outPath });
    return fs.readFileSync(outPath, "utf8").split("### Evidence Level 1");
  }
  const [reach, other] = render(summary);
  assert.match(reach, /169 unique cloners/);
  assert.match(reach, /169–178 unique cloners/);
  assert.match(reach, /22 unique visitors/);
  assert.match(reach, /2026-12-12 through 2026-12-25 UTC/);
  delete summary.latest_14d;
  const [legacy, rest] = render(summary);
  assert.doesNotMatch(legacy, /14-day snapshot/);
  assert.equal(other, rest);
});
