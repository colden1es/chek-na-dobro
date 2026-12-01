import type { BasketItem, Certificate, FamilyProfile, Redemption } from './types'
import { getProduct } from '../data/catalog'

export type Severity = 'block' | 'warn'

export type RuleResult =
  | { ok: true }
  | { ok: false; code: string; message: string; severity: Severity }

export const RULES = [
  {
    code: 'ONE_ACTIVE',
    title: 'Один активный сертификат на семью',
    description: 'Нельзя держать два действующих сертификата на одном профиле семьи.',
  },
  {
    code: 'COOLDOWN_30',
    title: 'Не чаще одного раза в 30 дней',
    description: 'Повторная выдача возможна только через 30 дней после предыдущей.',
  },
  {
    code: 'AMOUNT_CAP',
    title: 'Лимит суммы по составу семьи',
    description: '1 000 ₽ на взрослого, 800 ₽ на ребёнка, 900 ₽ на пожилого.',
  },
  {
    code: 'REGION_MATCH',
    title: 'Регион выдачи = регион семьи',
    description: 'Сертификат выпускается в регионе, где семья состоит на учёте в НКО.',
  },
  {
    code: 'VELOCITY',
    title: 'Не более 5 погашений в час на магазин',
    description: 'Защита от массового списания по одному коду.',
  },
  {
    code: 'CATEGORY_BAN',
    title: 'Запрет алкоголя и табака',
    description: 'Сертификат покрывает только разрешённые продовольственные категории.',
  },
  {
    code: 'ONE_TIME_CODE',
    title: 'Одноразовая активация',
    description: 'Код активируется один раз; повторная активация отклоняется.',
  },
] as const

export const PEOPLE = (f: FamilyProfile) => f.composition.adults + f.composition.children + f.composition.elderly

export function amountCap(family: FamilyProfile): number {
  const { adults, children, elderly } = family.composition
  return adults * 1000 + children * 800 + elderly * 900
}

const DAY = 24 * 60 * 60 * 1000

export function daysSince(iso: string | undefined, now: Date): number {
  if (!iso) return Number.POSITIVE_INFINITY
  return (now.getTime() - new Date(iso).getTime()) / DAY
}

export function lastHelpFor(familyId: string, certificates: Certificate[]): string | undefined {
  return certificates
    .filter(c => c.familyId === familyId && c.assignedAt)
    .map(c => c.assignedAt as string)
    .sort()
    .at(-1)
}

export interface IssueInput {
  amount: number
  region: string
  family: FamilyProfile
  certificates: Certificate[]
  now: Date
  cooldownDays?: number
}

export function validateIssue(input: IssueInput): RuleResult[] {
  const { amount, region, family, certificates, now } = input
  const cooldownDays = input.cooldownDays ?? 30
  const results: RuleResult[] = []

  const active = certificates.find(
    c =>
      c.familyId === family.id &&
      ['ISSUED', 'ASSIGNED', 'ACTIVE', 'PARTIALLY_REDEEMED'].includes(c.status),
  )
  results.push(
    active
      ? {
          ok: false,
          code: 'ONE_ACTIVE',
          message: `У семьи уже есть сертификат ${active.id} в работе`,
          severity: 'block',
        }
      : { ok: true },
  )

  const last = lastHelpFor(family.id, certificates)
  const days = daysSince(last, now)
  results.push(
    days < cooldownDays
      ? {
          ok: false,
          code: 'COOLDOWN_30',
          message: `Помощь была ${Math.floor(days)} дн. назад, нужно ${cooldownDays}`,
          severity: 'block',
        }
      : { ok: true },
  )

  const cap = amountCap(family)
  results.push(
    amount > cap
      ? {
          ok: false,
          code: 'AMOUNT_CAP',
          message: `Лимит для этой семьи — ${cap} ₽`,
          severity: 'block',
        }
      : { ok: true },
  )

  results.push(
    region !== family.region
      ? {
          ok: false,
          code: 'REGION_MATCH',
          message: `Семья состоит на учёте в регионе «${family.region}»`,
          severity: 'warn',
        }
      : { ok: true },
  )

  return results
}

export interface RedeemInput {
  items: BasketItem[]
  storeId: string
  redemptions: Redemption[]
  now: Date
  limitPerHour?: number
}

export function validateRedemption(input: RedeemInput): RuleResult[] {
  const { items, storeId, redemptions, now } = input
  const limit = input.limitPerHour ?? 5
  const results: RuleResult[] = []

  const banned = items.filter(item => {
    const product = getProduct(item.sku)
    return product?.category === 'alcohol' || product?.category === 'tobacco'
  })
  results.push(
    banned.length
      ? {
          ok: false,
          code: 'CATEGORY_BAN',
          message: 'В корзине есть алкоголь или табак',
          severity: 'block',
        }
      : { ok: true },
  )

  const hourAgo = now.getTime() - 60 * 60 * 1000
  const recent = redemptions.filter(
    r => r.storeId === storeId && new Date(r.at).getTime() >= hourAgo,
  )
  results.push(
    recent.length >= limit
      ? {
          ok: false,
          code: 'VELOCITY',
          message: `В этом магазине уже ${recent.length} погашений за час`,
          severity: 'warn',
        }
      : { ok: true },
  )

  return results
}

export function blocking(results: RuleResult[]): RuleResult[] {
  return results.filter((r): r is Exclude<RuleResult, { ok: true }> => !r.ok && r.severity === 'block')
}

export function warnings(results: RuleResult[]): RuleResult[] {
  return results.filter((r): r is Exclude<RuleResult, { ok: true }> => !r.ok && r.severity === 'warn')
}

export function isAllowed(results: RuleResult[]): boolean {
  return blocking(results).length === 0
}
