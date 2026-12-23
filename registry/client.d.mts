import type { ReportStatus } from './choices.mjs'
export const receipts: Record<ReportStatus, string>
export const endpoint: string
export const privacyVersion: string
export const disclosure: string
export function validNumber(number: string): boolean
export type Receipt = 'listed' | 'unavailable' | 'unknown' | 'invalid' | 'busy' | 'removed'
export function sendNumber(number: string, send?: typeof fetch, signal?: AbortSignal): Promise<Receipt>
