import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { sendNumber, validNumber, receipts } from './client.mjs'

export { receipts }
export function profileRoot() {
  const base =
    process.platform === 'win32'
      ? process.env.APPDATA
      : process.platform === 'darwin'
        ? path.join(os.homedir(), 'Library', 'Application Support')
        : process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config')
  if (!base || !path.isAbsolute(base)) throw Error('No local profile')
  return path.join(base, 'OpenTeamHQ')
}

const file = 'team-number-v1.json'
const handoff = 'setup-choice-v1.txt'
const empty = () => ({ privateDefault: false, last: '', records: {} })
const failed = () => ({ privateDefault: true, last: '', records: {}, error: true })
const stateFile = (folder, name) => {
  const full = path.join(folder, name)
  const info = fs.lstatSync(full, { throwIfNoEntry: false })
  if (info && (!info.isFile() || info.size > 100000 || info.isSymbolicLink()))
    throw Error('Invalid file')
  return info ? fs.readFileSync(full, 'utf8') : null
}
export function setupChoice(text) {
  if (text == null) return null
  const m = /^(private|list):([1-9]\d{0,4})?(?:\r?\n)?$/.exec(text)
  if (!m || (m[1] === 'list' && !m[2])) return null
  return { number: m[2] || '', share: m[1] === 'list' }
}

export function createChoices(folder, send = sendNumber) {
  const inFlight = new Map()
  function read() {
    try {
      if (!path.isAbsolute(folder)) return failed()
      if (!fs.existsSync(folder)) return empty()
      const dir = fs.lstatSync(folder)
      if (!dir.isDirectory() || dir.isSymbolicLink()) return failed()
      const value = stateFile(folder, file)
      if (value === null) return empty()
      const data = JSON.parse(value)
      if (
        typeof data?.privateDefault !== 'boolean' ||
        !(data.last === '' || validNumber(data.last)) ||
        !data.records ||
        typeof data.records !== 'object' ||
        Array.isArray(data.records) ||
        !Object.entries(data.records).every(
          ([n, status]) =>
            validNumber(n) && typeof status === 'string' && Object.hasOwn(receipts, status),
        )
      )
        return failed()
      return { privateDefault: data.privateDefault, last: data.last, records: data.records }
    } catch {
      return failed()
    }
  }
  function save(data) {
    fs.mkdirSync(folder, { recursive: true, mode: 0o700 })
    const temp = path.join(folder, file + '.' + randomUUID() + '.tmp')
    fs.writeFileSync(temp, JSON.stringify(data), { mode: 0o600, flag: 'wx' })
    fs.renameSync(temp, path.join(folder, file))
  }
  async function decide(number, share, explicit = false) {
    if (!validNumber(number) && !(number === '' && share === false)) return 'invalid'
    if (typeof share !== 'boolean') return 'private'
    const data = read()
    if (data.error) return 'localError'
    if (inFlight.has(number)) return inFlight.get(number)
    const before = data.records[number]
    if (share && (before === 'listed' || before === 'removed')) return before
    if (share && !explicit && (before || data.privateDefault)) return before || 'private'
    try {
      data.last = number
      if (!share) {
        data.privateDefault = true
        if (number && before !== 'listed' && before !== 'removed') data.records[number] = 'private'
        save(data)
        return 'private'
      }
      // Persist uncertainty first, so a crash or lost receipt cannot trigger a second submission.
      data.records[number] = 'unknown'
      save(data)
    } catch {
      return 'localError'
    }
    const task = Promise.resolve()
      .then(() => send(number))
      .catch(() => 'unknown')
      .then((status) => {
        try {
          const latest = read()
          if (latest.error) return 'unknown'
          if (!Object.hasOwn(receipts, status)) status = 'unknown'
          latest.records[number] = status
          save(latest)
          return status
        } catch {
          return 'unknown'
        }
      })
      .finally(() => inFlight.delete(number))
    inFlight.set(number, task)
    return task
  }
  async function consumeInstaller() {
    try {
      if (read().error) return null
      const value = stateFile(folder, handoff)
      if (value === null) return null
      fs.unlinkSync(path.join(folder, handoff))
      const choice = setupChoice(value)
      if (!choice) return null
      const status = await decide(choice.number, choice.share)
      return { number: choice.number, status }
    } catch {
      return null
    }
  }
  return { read, decide, consumeInstaller }
}
