import { createChoices, profileRoot, receipts } from '../registry/choices.mjs'
import { validNumber } from '../registry/client.mjs'

// Only for a completed, interactive guided installation. Never run from build, import or CI.
const [mode, number, ...extra] = process.argv.slice(2)
if (process.env.CI || extra.length || !validNumber(number) || !['--list', '--private'].includes(mode)) {
  console.log('Team number reporting skipped.')
} else {
  const choices = createChoices(profileRoot())
  const status = await choices.decide(number, mode === '--list')
  console.log(receipts[status])
}
