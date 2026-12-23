import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createChoices, setupChoice } from './choices.mjs'

function fixture(t) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'othq-choice-test-'))
  t.after(() => fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5 }))
  const installer = (text) => fs.writeFileSync(path.join(profile, 'setup-choice-v1.txt'), text)
  return { profile, installer }
}
test('setup handoff accepts only a decision with a valid numeric team or a blank opt-out', () => {
  for (const s of [
    'list:0000',
    'list:123456',
    'list:123\nx',
    'true',
    'list:',
    '1',
    '{"share":true}',
    null,
    'private:0',
  ])
    assert.equal(setupChoice(s), null)
  assert.deepEqual(setupChoice('private:'), { share: false, number: '' })
  assert.deepEqual(setupChoice('list:6712\r\n'), { share: true, number: '6712' })
})
test('a declined installer choice persists and a reinstall cannot undo it', async (t) => {
  const { profile, installer } = fixture(t)
  const attempts = []
  const mock = async (n) => {
    attempts.push(n)
    return 'listed'
  }
  installer('private:66661')
  assert.equal((await createChoices(profile, mock).consumeInstaller()).status, 'private')
  assert.equal(createChoices(profile, mock).read().privateDefault, true)
  installer('list:66661')
  assert.equal((await createChoices(profile, mock).consumeInstaller()).status, 'private')
  assert.equal(await createChoices(profile, mock).decide('66662', true), 'private')
  assert.deepEqual(attempts, [])
  assert.equal(await createChoices(profile, mock).decide('66661', true, true), 'listed')
  assert.deepEqual(attempts, ['66661'])
})
test('blank opt-out protects later numbers, malformed files never transmit anything', async (t) => {
  const { profile, installer } = fixture(t)
  const attempts = []
  const reporter = createChoices(profile, async (n) => {
    attempts.push(n)
    return 'listed'
  })
  installer('private:')
  await reporter.consumeInstaller()
  assert.equal(await reporter.decide('66661', true), 'private')
  installer('list: 66661')
  assert.equal(await reporter.consumeInstaller(), null)
  fs.writeFileSync(path.join(profile, 'team-number-v1.json'), 'invalid')
  assert.equal(await reporter.decide('66661', true, true), 'localError')
  assert.deepEqual(attempts, [])
})
test('one installer choice, one network request even on restart and duplicate workspace creation', async (t) => {
  const { profile, installer } = fixture(t)
  const attempts = []
  const mock = async (n) => {
    attempts.push(n)
    return 'listed'
  }
  installer('list:66661')
  const first = createChoices(profile, mock)
  const [a, b] = await Promise.all([first.consumeInstaller(), first.decide('66661', true, true)])
  assert.equal(a.status, 'listed')
  assert.equal(b, 'listed')
  const other = createChoices(profile, mock)
  assert.equal(await other.consumeInstaller(), null)
  assert.equal(await other.decide('66661', true, true), 'listed')
  assert.deepEqual(attempts, ['66661'])
})
test('connection failure is visible with no automatic retry', async (t) => {
  const { profile, installer } = fixture(t)
  const attempts = []
  const reporter = createChoices(profile, async (n) => {
    attempts.push(n)
    throw Error('late failure')
  })
  installer('list:66662')
  assert.equal((await reporter.consumeInstaller()).status, 'unknown')
  assert.equal(await reporter.consumeInstaller(), null)
  assert.equal(await reporter.decide('66662', true), 'unknown')
  assert.deepEqual(attempts, ['66662'])
  assert.equal(await reporter.decide('66662', false), 'private')
  assert.equal(reporter.read().records['66662'], 'private')
})
