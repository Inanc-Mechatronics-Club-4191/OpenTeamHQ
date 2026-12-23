import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { fileURLToPath } from 'node:url'
import { sendNumber, endpoint } from './client.mjs'
import { createReceiver, limited, numberFrom } from './server.mjs'
import { addSetupReport, removeSetupReport, renderSetupReports } from './list.mjs'
import { createPublisher } from './publish.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const md = fs.readFileSync(path.join(root, 'ADOPTERS.md'), 'utf8').replace(/\r\n/g, '\n')
const dir = {
  teams: {
    66661: ['Do not publish', 'City', 'State', 'Country'],
    66662: ['Synthetic'],
    66663: ['Sample'],
  },
}
const seed = () => ({ teams: [{ team_number: 4191, public_listing: true }], setup_reports: [] })

test('one numeric field only, no redirects, no submission to a parked endpoint', async () => {
  const calls = []
  const unavailable = async (url, opts) => {
    calls.push([url, opts])
    return new Response(null, { status: 204 })
  }
  for (const number of ['0000', '0', '001', '2a', '123.4', '12345\n', '123456', '', 1234]) {
    assert.equal(await sendNumber(number, unavailable), 'invalid')
  }
  assert.equal(calls.length, 0)
  assert.equal(await sendNumber('66661', unavailable), 'unavailable')
  assert.equal(calls.length, 1)
  assert.equal(calls[0][1].method, 'HEAD')
  const received = []
  const send = async (url, opts) => {
    assert.equal(url, endpoint)
    assert.equal(opts.credentials, 'omit')
    assert.equal(opts.redirect, 'error')
    assert.equal(opts.referrerPolicy, 'no-referrer')
    if (opts.method === 'POST') {
      received.push(opts.body)
      assert.deepEqual(opts.headers, { 'Content-Type': 'application/json' })
      throw Error('lost receipt')
    }
    return new Response(null, { status: 204, headers: { 'x-openteamhq-registry': '1' } })
  }
  assert.equal(await sendNumber('66661', send), 'unknown')
  assert.deepEqual(received, ['{"team_number":66661}'])
})

test('no inferred users or fabricated team data, no duplicate or invalid listings', () => {
  const data = seed()
  const change = addSetupReport(66661, data, md, dir)
  assert.equal(change.status, 'new')
  assert.equal(change.data.teams, data.teams)
  assert.deepEqual(change.data.setup_reports, [66661])
  assert.doesNotMatch(change.markdown, /Do not publish/)
  assert.equal(addSetupReport(66661, change.data, change.markdown, dir).status, 'listed')
  assert.equal(addSetupReport(4191, data, md, dir).status, 'listed')
  assert.equal(addSetupReport(66668, data, md, dir).status, 'invalid')
  assert.equal(addSetupReport(0, data, md, dir).status, 'invalid')
  assert.throws(() => renderSetupReports('no placeholders', data), /ambiguous/)
  assert.equal(removeSetupReport(change.data, 66661), 1)
  assert.equal(renderSetupReports(change.markdown, change.data), md)
})

test('strict JSON only, browser forms, oversized bodies, URL data and metadata are refused', async (t) => {
  const reports = []
  const http = createReceiver(async (n) => {
    reports.push(n)
    return 'new'
  })
  http.listen(0, '127.0.0.1')
  await once(http, 'listening')
  t.after(() => http.close())
  const local = 'http://127.0.0.1:' + http.address().port + '/v1/adopters'
  const post = (body, extra = {}, url = local) =>
    fetch(url, { method: 'POST', body, headers: { 'content-type': 'application/json', ...extra } })
  const normal = '{"team_number":66661}'
  for (const body of [
    'null',
    '{}',
    '{"team_number":123.1}',
    '{"team_number":"2"}',
    '{"team_number":4,"x":"y"}',
    '{"team_number":0}',
    '{"team_number":4e2}',
    normal + '\n',
  ]) {
    assert.equal(numberFrom(body), null)
    assert.equal((await post(body)).status, 400)
  }
  assert.equal((await post(normal, { origin: 'https://example.com' })).status, 415)
  assert.equal((await post('x'.repeat(100))).status, 413)
  assert.equal((await post(normal, { cookie: 'a=b' })).status, 415)
  assert.equal((await post(normal, {}, local + '?id=4')).status, 404)
  assert.deepEqual(reports, [])
  assert.equal(await sendNumber('66661', (_, opts) => fetch(local, opts)), 'listed')
  assert.deepEqual(reports, [66661])
})

test('a global traffic limit uses no visitor identifiers', () => {
  let now = 1
  const go = limited(
    () => 'ok',
    () => now,
  )
  assert.equal(go('x'), 'invalid')
  for (let i = 0; i < 20; i++) assert.equal(go(7), 'ok')
  assert.equal(go(8), 'busy')
  now += 60001
  assert.equal(go(8), 'ok')
})

test('real local git remote receives an atomic update, preserves other records and respects removal', async (t) => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'othq-registry-test-'))
  t.after(() => fs.rmSync(folder, { recursive: true, force: true, maxRetries: 6 }))
  const git = (...args) =>
    execFileSync('git', args, {
      cwd: folder,
      windowsHide: true,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      env: {
        ...process.env,
        GIT_ALLOW_PROTOCOL: 'file',
        GIT_CONFIG_NOSYSTEM: '1',
        GIT_CONFIG_GLOBAL: path.join(folder, 'empty-config'),
      },
    }).trim()
  git('init', '--quiet', '--initial-branch=main')
  git('config', 'user.name', 'Integration fixture')
  git('config', 'user.email', 'example@localhost.invalid')
  git('config', 'core.autocrlf', 'false')
  fs.mkdirSync(path.join(folder, 'community'))
  fs.writeFileSync(path.join(folder, 'community', 'adopters.json'), JSON.stringify(seed()))
  fs.writeFileSync(path.join(folder, 'community', 'teams-index.json'), JSON.stringify(dir))
  fs.writeFileSync(path.join(folder, 'ADOPTERS.md'), md)
  fs.writeFileSync(path.join(folder, 'keep.txt'), 'Preserve')
  git('add', '.')
  git('commit', '-qm', 'Fixture')
  const origin = path.join(folder, 'local.git')
  git('clone', '--quiet', '--bare', '.', origin)
  const show = (...args) => git('--git-dir', origin, ...args)
  const publisher = await createPublisher(origin)
  try {
    await publisher.ready()
    const h0 = show('rev-parse', 'main')
    assert.equal(await publisher.publish(77777), 'invalid')
    assert.equal(await publisher.publish(4191), 'listed')
    assert.equal(show('rev-parse', 'main'), h0)
    const first = publisher.publish(66662)
    assert.equal(await publisher.publish(66663), 'busy')
    assert.equal(await publisher.publish(66662), 'new')
    assert.equal(await first, 'new')
    assert.equal(await publisher.publish(66662), 'listed')
    assert.equal(await publisher.publish(66661), 'new')
    assert.equal(show('rev-list', '--count', 'main'), '3')
    assert.equal(show('diff', '--name-only', h0, 'main'), 'ADOPTERS.md\ncommunity/adopters.json')
    const data = JSON.parse(show('show', 'main:community/adopters.json'))
    assert.deepEqual(data.setup_reports, [66661, 66662])
    assert.match(show('show', 'main:ADOPTERS.md'), /- FRC Team 66661\n- FRC Team 66662/)
    git('fetch', '--quiet', origin, 'main')
    git('merge', '--ff-only', 'FETCH_HEAD')
    removeSetupReport(data, 66661)
    fs.writeFileSync(path.join(folder, 'ADOPTERS.md'), renderSetupReports(md, data))
    fs.writeFileSync(path.join(folder, 'community/adopters.json'), JSON.stringify(data))
    git('commit', '-qam', 'Team requested removal')
    git('push', '--quiet', origin, 'main')
    assert.equal(await publisher.publish(66661), 'removed')
    assert.equal(show('rev-list', '--count', 'main'), '4')
  } finally {
    await publisher.close()
  }
})
