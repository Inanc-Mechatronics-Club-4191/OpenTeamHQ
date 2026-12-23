import { createServer } from 'node:http'
import { fork } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { createPublisher } from './publish.mjs'
import { validNumber } from './client.mjs'

const url = '/v1/adopters'
const status = { new: 201, listed: 200, invalid: 422, removed: 409, busy: 429 }

// Only accept the one JSON shape produced by the app. Do not retain request metadata,
// allow cross-origin form posts, or interpolate user input in responses or logs.
export function numberFrom(text) {
  const match = /^\{"team_number":([1-9]\d{0,4})\}$/.exec(text)
  return match ? Number(match[1]) : null
}

export function createReceiver(publish) {
  const server = createServer({ maxHeaderSize: 4096 }, async (req, res) => {
    const finish = (code) => {
      res.writeHead(code, {
        'Cache-Control': 'no-store',
        'X-OpenTeamHQ-Registry': '1',
        'X-Content-Type-Options': 'nosniff',
        Connection: 'close',
      })
      res.end()
    }
    if (req.url === '/health' && req.method === 'GET') return finish(200)
    if (req.url !== url) return finish(404)
    if (req.method === 'HEAD') return finish(204)
    if (req.method !== 'POST') return finish(405)
    if (
      req.headers.origin ||
      req.headers.cookie ||
      req.headers.authorization ||
      req.headers['content-type'] !== 'application/json' ||
      req.headers['content-encoding']
    )
      return finish(415)
    if (Number(req.headers['content-length']) > 32) return finish(413)
    let body = ''
    try {
      for await (const chunk of req) {
        if (body.length + chunk.length > 32) return finish(413)
        body += chunk.toString('latin1')
      }
      const team = numberFrom(body)
      if (team == null) return finish(400)
      finish(status[await publish(team)] || 503)
    } catch {
      if (!res.headersSent) finish(503)
    }
  })
  server.headersTimeout = 5000
  server.requestTimeout = 8000
  server.maxConnections = 48
  server.on('clientError', (_err, socket) => socket.destroy())
  return server
}

// Bound public writes without storing IP addresses or tracking devices.
export function limited(publish, now = Date.now) {
  const attempts = []
  let lastHour = []
  return (n) => {
    if (!Number.isSafeInteger(n) || !validNumber(String(n))) return 'invalid'
    const time = now()
    while (attempts.length && attempts[0] <= time - 60000) attempts.shift()
    lastHour = lastHour.filter((t) => t > time - 3600000)
    if (attempts.length >= 20 || lastHour.length >= 120) return 'busy'
    attempts.push(time)
    lastHour.push(time)
    return publish(n)
  }
}

export async function start(origin) {
  if (process.getuid?.() !== 0) throw Error('The container needs to initialize the service accounts')
  // The Internet-facing process has a different uid and cannot read the deploy key.
  const listener = fork(fileURLToPath(new URL('./listener.mjs', import.meta.url)), [], {
    uid: 10002,
    gid: 10002,
    env: { PATH: process.env.PATH },
    execArgv: [],
  })
  // Drop root before using Git. The listener waits for the initial private fetch.
  process.setgroups([])
  process.setgid(10001)
  process.setuid(10001)
  const publisher = await createPublisher(origin)
  try {
    await publisher.ready()
  } catch (error) {
    if (listener.connected) listener.disconnect()
    await publisher.close()
    throw error
  }
  listener.send({ ready: true })
  const submit = limited((number) => publisher.publish(number))
  listener.on('message', async (message) => {
    if (!Number.isSafeInteger(message?.id)) return
    let result = 'error'
    try {
      result = await submit(message.number)
    } catch {
      /* no sensitive logs */
    }
    if (listener.connected) listener.send({ id: message.id, result })
  })
  let stopping = false
  listener.on('exit', () => {
    void publisher.close().finally(() => process.exit(stopping ? 0 : 1))
  })
  for (const event of ['SIGTERM', 'SIGINT'])
    process.once(event, () => {
      stopping = true
      if (listener.connected) listener.disconnect()
    })
  return listener
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  void start().catch(() => {
    console.error('Registry unavailable. Check the repository connection and mounted key.')
    process.exit(1)
  })
}
