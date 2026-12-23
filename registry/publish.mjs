import { execFile } from 'node:child_process'
import { mkdtemp, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { addSetupReport, registration } from './list.mjs'
import { validNumber } from './client.mjs'

export const github = 'git@github.com:Inanc-Mechatronics-Club-4191/OpenTeamHQ.git'
const files = ['community/adopters.json', 'ADOPTERS.md']
const branch = 'refs/heads/main'
const knownHosts = '/srv/registry/github_known_hosts'
const key = '/run/openteamhq/github-key'
const ssh =
  'ssh -F /dev/null -o BatchMode=yes -o StrictHostKeyChecking=yes -o IdentitiesOnly=yes' +
  ' -o UserKnownHostsFile=' +
  knownHosts +
  ' -o ConnectTimeout=5 -i ' +
  key

// Use plumbing in a private bare repo. Never check out or execute code from the public repository.
// Tests use a throwaway local bare origin. The production server always supplies the constant above.
export async function createPublisher(origin = github) {
  const work = await mkdtemp(join(tmpdir(), 'openteamhq-registry-'))
  const env = {
    PATH: process.env.PATH,
    ...(process.platform === 'win32'
      ? { SystemRoot: process.env.SystemRoot, TEMP: tmpdir(), TMP: tmpdir() }
      : {}),
    HOME: work,
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_TERMINAL_PROMPT: '0',
    GIT_ALLOW_PROTOCOL: origin === github ? 'ssh' : 'file',
    GIT_AUTHOR_NAME: 'OpenTeamHQ Registry',
    GIT_COMMITTER_NAME: 'OpenTeamHQ Registry',
    GIT_AUTHOR_EMAIL: 'registry@openteamhq.invalid',
    GIT_COMMITTER_EMAIL: 'registry@openteamhq.invalid',
    ...(origin === github ? { GIT_SSH_COMMAND: ssh } : {}),
  }
  function git(args, input = '') {
    return new Promise((resolve, reject) => {
      const child = execFile(
        'git',
        args,
        {
          cwd: work,
          env,
          timeout: 10000,
          maxBuffer: 8 * 1024 * 1024,
          windowsHide: true,
        },
        (err, out) => (err ? reject(Error('Registry connection failed')) : resolve(out)),
      )
      child.stdin.on('error', () => {})
      child.stdin.end(input)
    })
  }
  const close = () => rm(work, { force: true, recursive: true, maxRetries: 5 })
  try {
    await git(['init', '--bare', '--quiet'])
  } catch (error) {
    await close()
    throw error
  }

  async function snapshot() {
    await git(['fetch', '--no-tags', '--no-recurse-submodules', '--quiet', origin, branch])
    const head = (await git(['rev-parse', 'FETCH_HEAD'])).trim()
    const read = (name) => git(['show', head + ':' + name])
    const [json, markdown, directory] = await Promise.all([
      read(files[0]),
      read(files[1]),
      read('community/teams-index.json'),
    ])
    return { head, data: JSON.parse(json), markdown, directory: JSON.parse(directory) }
  }

  async function submit(number) {
    if (!Number.isSafeInteger(number) || !validNumber(String(number))) return 'invalid'
    let current = await snapshot()
    for (let attempt = 0; attempt < 2; ++attempt) {
      const { head, data, markdown, directory } = current
      const change = addSetupReport(number, data, markdown, directory)
      if (change.status !== 'new') return change.status
      // A previous public listing which has disappeared must not be revived by another install.
      // Check only the history already held by GitHub. Do not publish a second opt-out list.
      const prior = await git([
        'log',
        head,
        '-1',
        '--format=%H',
        '--diff-filter=MD',
        '-G',
        '^(- FRC Team ' + number + '$|[|] [*][*]' + number + '[*][*] [|])',
        '--',
        'ADOPTERS.md',
      ])
      if (prior.trim()) return 'removed'

      await git(['read-tree', head])
      const bodies = [JSON.stringify(change.data, null, 2) + '\n', change.markdown]
      for (const [i, name] of files.entries()) {
        const blob = (await git(['hash-object', '-w', '--stdin'], bodies[i])).trim()
        await git(['update-index', '--cacheinfo', '100644', blob, name])
      }
      const tree = (await git(['write-tree'])).trim()
      const commit = (
        await git([
          'commit-tree',
          tree,
          '-p',
          head,
          '-m',
          'Register FRC Team ' + number + ' in OpenTeamHQ Adopters',
        ])
      ).trim()
      try {
        // Fast-forward only. Both files land in one commit or neither does.
        await git(['push', '--quiet', origin, commit + ':' + branch])
        return 'new'
      } catch {
        // Distinguish a lost acknowledgement from a concurrent update. Never force push.
        const fresh = await snapshot()
        const status = registration(number, fresh.data, fresh.directory)
        if (status !== 'new') return status
        if (fresh.head === head) throw Error('Update not confirmed')
        current = fresh
      }
    }
    throw Error('Registry changed during submission')
  }

  let active = null
  return {
    close,
    ready: async () => {
      await snapshot()
    },
    publish(number) {
      if (active) return active.number === number ? active.task : Promise.resolve('busy')
      const task = submit(number).finally(() => {
        active = null
      })
      active = { number, task }
      return task
    },
  }
}
