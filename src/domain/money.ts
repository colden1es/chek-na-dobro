import type { Money } from './types'

const nf = new Intl.NumberFormat('ru-RU')

/** 1000 → «1 000 ₽» */
export function formatMoney(value: Money): string {
  return `${nf.format(Math.round(value))} ₽`
}

/** 1000 → «1 000» */
export function formatNumber(value: number): string {
  return nf.format(Math.round(value))
}

/** 14885 → «14 885» */
export function formatTokens(value: number): string {
  return nf.format(Math.round(value))
}

export function plural(n: number, forms: [string, string, string]): string {
  const abs = Math.abs(n) % 100
  const last = abs % 10
  if (abs > 10 && abs < 20) return forms[2]
  if (last > 1 && last < 5) return forms[1]
  if (last === 1) return forms[0]
  return forms[2]
}

export function formatDays(days: number): string {
  const rounded = Math.max(0, Math.round(days * 10) / 10)
  const word = Number.isInteger(rounded) ? plural(rounded, ['день', 'дня', 'дней']) : 'дня'
  return `${rounded.toFixed(1).replace('.', ',')} ${word}`
}
