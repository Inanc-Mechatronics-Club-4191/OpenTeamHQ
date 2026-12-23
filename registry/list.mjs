import { validNumber } from './client.mjs'

const start = '<!-- SETUP_ADOPTERS_START -->'
const end = '<!-- SETUP_ADOPTERS_END -->'
export function recorded(data) {
  const entries = data.setup_reports ?? []
  if (
    !Array.isArray(entries) ||
    !entries.every((n) => Number.isSafeInteger(n) && validNumber(String(n)))
  ) {
    throw Error('Invalid setup registry')
  }
  return entries
}
export function removeSetupReport(data, number) {
  const before = recorded(data)
  data.setup_reports = before.filter((n) => n !== number)
  return before.length - data.setup_reports.length
}
export function renderSetupReports(markdown, data) {
  const left = markdown.indexOf(start)
  const right = markdown.indexOf(end)
  if (
    left < 0 ||
    right <= left ||
    left !== markdown.lastIndexOf(start) ||
    right !== markdown.lastIndexOf(end)
  ) {
    throw Error('Missing or ambiguous setup section')
  }
  const numbers = recorded(data)
  const body = numbers.length
    ? numbers.map((n) => '- FRC Team ' + n).join('\n')
    : 'No setup reports yet.'
  return markdown.slice(0, left + start.length) + '\n' + body + '\n' + markdown.slice(right)
}

// Number-only reports never invent team sizes, locations, active seasons or verified impact.
export function registration(number, data, directory) {
  if (!Number.isSafeInteger(number) || !validNumber(String(number))) return 'invalid'
  const existing = data.teams.find((row) => Number(row.team_number) === number)
  if (existing) return existing.public_listing === false ? 'removed' : 'listed'
  if (recorded(data).includes(number)) return 'listed'
  if (!Object.hasOwn(directory.teams, String(number)) || !Array.isArray(directory.teams[number]))
    return 'invalid'
  return 'new'
}
export function addSetupReport(number, data, markdown, directory) {
  const status = registration(number, data, directory)
  if (status !== 'new') return { status }
  const next = { ...data, setup_reports: [...recorded(data), number].sort((a, b) => a - b) }
  return { status: 'new', data: next, markdown: renderSetupReports(markdown, next) }
}
