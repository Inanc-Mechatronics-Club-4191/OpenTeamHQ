// Run via stdin inside the service image with --network none. This test has no live origin.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { setTimeout as pause } from 'node:timers/promises'
import { start } from './server.mjs'

const local = '/tmp/example'
const repo = '/tmp/example.git'
const run = (...args) => execFileSync('git', args, { cwd: local, encoding: 'utf8' })
mkdirSync(local + '/community', { recursive: true })
run('init', '-q', '-b', 'main')
writeFileSync(local + '/community/teams-index.json', JSON.stringify({ teams: { 12345: [] } }))
writeFileSync(local + '/community/adopters.json', JSON.stringify({ teams: [], setup_reports: [] }))
writeFileSync(local + '/ADOPTERS.md', '<!-- SETUP_ADOPTERS_START -->\n<!-- SETUP_ADOPTERS_END -->\n')
run('add', '.')
run('-c', 'user.email=example@invalid.test', '-c', 'user.name=Fixture', 'commit', '-qm', 'Start example')
run('clone', '-q', '--bare', local, repo)
execFileSync('chown', ['-R', '10001:10001', repo])
const listener = await start(repo)
assert.equal(process.getuid(), 10001)
assert.match(readFileSync('/proc/' + listener.pid + '/status', 'utf8'), /Uid:\s+10002\s+10002/)
const base = 'http://127.0.0.1:8080'
const address = base + '/v1/adopters'
for (let i = 0; i < 50; i++) {
  try {
    if ((await fetch(base + '/health')).ok) break
  } catch {}
  await pause(75)
}
assert.equal((await fetch(address, { method: 'HEAD' })).status, 204)
const post = async (body) =>
  (await fetch(address, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body }))
    .status
assert.equal(await post('{"team_number":12345,"extra":true}'), 413)
assert.equal(await post('{"team_number":12345,"x":1}'), 400)
assert.equal(await post('{"team_number":12344}'), 422)
assert.equal(await post('{"team_number":12345}'), 201)
assert.equal(await post('{"team_number":12345}'), 200)
assert.match(run('--git-dir=' + repo, 'show', 'main:ADOPTERS.md'), /- FRC Team 12345/)
assert.deepEqual(JSON.parse(run('--git-dir=' + repo, 'show', 'main:community/adopters.json')), {
  teams: [],
  setup_reports: [12345],
})
assert.equal(run('--git-dir=' + repo, 'rev-list', '--count', 'main').trim(), '2')
console.log(
  'Container OK: separate accounts, HEAD, rejection, publication and duplicate handling via an isolated repository.',
)
process.kill(process.pid, 'SIGTERM')
