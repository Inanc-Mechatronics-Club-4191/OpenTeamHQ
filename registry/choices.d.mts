import type { Receipt } from './client.mjs'
export type ReportStatus = Receipt | 'private' | 'localError'
export type ReportState = {
  privateDefault: boolean
  last: string
  records: Record<string, ReportStatus>
  error?: boolean
}
export type ReportResult = { number: string; status: ReportStatus }
export const receipts: Record<ReportStatus, string>
export function setupChoice(text: string | null): { number: string; share: boolean } | null
export function createChoices(
  folder: string,
  send?: (number: string) => Promise<Receipt>,
): {
  read(): ReportState
  decide(number: string, share: boolean, explicit?: boolean): Promise<ReportStatus>
  consumeInstaller(): Promise<ReportResult | null>
}
