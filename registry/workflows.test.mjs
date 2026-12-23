import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { renderSetupReports } from './list.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'othq-workflow-'))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 4 }))
  const p = (name) => path.join(dir, name)
  for (const sub of ['registry', 'community']) fs.mkdirSync(p(sub))
  for (const name of [
    'ADOPTERS.md',
    'registry/list.mjs',
    'registry/client.mjs',
    'community/adopters.json',
    'community/stats.json',
    'community/IMPACT_WALL.md',
    'community/impact-wins.json',
    'community/workshops.json',
  ])
    fs.copyFileSync(path.join(root, name), p(name))
  const read = (name) => fs.readFileSync(p(name), 'utf8')
  const write = (name, data) =>
    fs.writeFileSync(p(name), typeof data === 'string' ? data : JSON.stringify(data))
  const data = JSON.parse(read('community/adopters.json'))
  data.setup_reports = [66661, 66662]
  write('community/adopters.json', data)
  write('community/teams-index.json', { teams: { 66661: ['Synthetic', 'Town', 'State', 'Country'] } })
  write('ADOPTERS.md', renderSetupReports(read('ADOPTERS.md'), data))
  function run(action, body) {
    const workflow = fs
      .readFileSync(path.join(root, '.github/workflows/' + action + '.yml'), 'utf8')
      .replace(/\r\n/g, '\n')
    const js = workflow
      .split("node --input-type=module <<'EOF'\n")[1]
      .split('\n          EOF')[0]
      .replace(/^          /gm, '')
      .replaceAll('"/tmp/', '"./')
    execFileSync(process.execPath, ['--input-type=module'], {
      input: "globalThis.fetch=()=>{throw Error('Offline only')}\n" + js,
      cwd: dir,
      windowsHide: true,
      env: {
        ISSUE_BODY: body,
        ISSUE_NUMBER: '123',
        ISSUE_AUTHOR: 'fixture',
        SystemRoot: process.env.SystemRoot,
      },
      stdio: 'pipe',
    })
    assert.equal(read('status.txt').trim(), 'ok')
  }
  return { read, run }
}
test('the existing removal workflow removes only the chosen setup listing', (t) => {
  const { read, run } = fixture(t)
  run(
    'process-opt-out',
    '### FRC Team Number\n66661\n### What Should Be Removed?\nRemove our team from ADOPTERS.md only\n### Season Filter (Optional)\nall',
  )
  assert.deepEqual(JSON.parse(read('community/adopters.json')).setup_reports, [66662])
  assert.doesNotMatch(read('ADOPTERS.md'), /FRC Team 66661/)
  assert.match(read('ADOPTERS.md'), /FRC Team 66662/)
  assert.equal(
    JSON.parse(read('community/stats.json')).adopting_teams_total,
    JSON.parse(read('community/adopters.json')).teams.length,
  )
})
test('voluntary full profile replaces the matching number-only listing', (t) => {
  const { read, run } = fixture(t)
  run(
    'process-adopter',
    '### FRC Team Number\n66661\n### Active FRC Season\n2027\n### Public Listing & Zero-PII Confirmation (Opt-In)\n- [x] Confirmed',
  )
  assert.deepEqual(JSON.parse(read('community/adopters.json')).setup_reports, [66662])
  assert.equal(
    JSON.parse(read('community/adopters.json')).teams.filter((x) => x.team_number === 66661).length,
    1,
  )
  assert.doesNotMatch(read('ADOPTERS.md'), /- FRC Team 66661/)
  assert.match(read('ADOPTERS.md'), /- FRC Team 66662/)
})
