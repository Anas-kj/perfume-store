import type { Concentration } from '../types/api'

export function money(amount: number) {
  const digits = Number.isInteger(amount) ? 0 : 2
  return `RM ${amount.toLocaleString('en-MY', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}`
}

/** SQLite drops the UTC marker, so dates without a zone are read as UTC. */
export function formatDate(value: string) {
  const utc = /(Z|[+-]\d\d:\d\d)$/.test(value) ? value : `${value}Z`
  return new Date(utc).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export const CONCENTRATION_LABELS: Record<Concentration, string> = {
  EauDeToilette: 'Eau de Toilette',
  EauDeParfum: 'Eau de Parfum',
  Parfum: 'Extrait de Parfum',
  Attar: 'Attar',
  Oil: 'Perfume oil',
}

export const plural = (count: number, noun: string) => `${count} ${noun}${count === 1 ? '' : 's'}`

export const firstName = (fullName: string) => fullName.trim().split(/\s+/)[0]
