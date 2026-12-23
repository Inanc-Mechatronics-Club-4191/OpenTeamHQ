import { createReceiver } from './server.mjs'

const pending = new Map()
let seq = 0
process.on('message', (response) => {
  if (response.ready) return server.listen(8080, '0.0.0.0')
  pending.get(response.id)?.(response.result)
})
process.on('disconnect', () => process.exit(0))
const server = createReceiver(
  (number) =>
    new Promise((resolve) => {
      const id = ++seq
      const timer = setTimeout(() => done('error'), 12000)
      function done(result) {
        clearTimeout(timer)
        pending.delete(id)
        resolve(result)
      }
      pending.set(id, done)
      process.send({ id, number }, (err) => {
        if (err) done('error')
      })
    }),
)
