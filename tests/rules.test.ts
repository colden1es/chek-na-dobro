import { describe, expect, it } from 'vitest'
import {
  amountCap,
  blocking,
  isAllowed,
  validateIssue,
  validateRedemption,
  warnings,
} from '../src/domain/rules'
import type { Certificate, FamilyProfile, Redemption } from '../src/domain/types'

const NOW = new Date('2026-12-01T10:00:00+03:00')
const DAY = 24 * 60 * 60 * 1000

const family: FamilyProfile = {
  id: 'f1',
  label: 'Семья 2+1',
  composition: { adults: 2, children: 1, elderly: 0 },
  region: 'Московская область',
  ngoId: 'n1',
}

function cert(overrides: Partial<Certificate> = {}): Certificate {
  return {
    id: 'OC-1',
    code: '1-AAAA',
    program: 'food',
    amount: 1000,
    balance: 1000,
    status: 'ISSUED',
    donorId: 'd1',
    region: 'Московская область',
    issuedAt: NOW.toISOString(),
    expiresAt: '2027-02-01T00:00:00.000Z',
    ...overrides,
  }
}

describe('правила выпуска', () => {
  it('блокирует второй активный сертификат', () => {
    const results = validateIssue({
      amount: 1000,
      region: family.region,
      family,
      certificates: [cert({ status: 'ACTIVE', familyId: 'f1' })],
      now: NOW,
    })
    expect(blocking(results).some(r => r.ok === false && r.code === 'ONE_ACTIVE')).toBe(true)
  })

  it('блокирует повторную помощь раньше 30 дней', () => {
    const recent = new Date(NOW.getTime() - 12 * DAY).toISOString()
    const results = validateIssue({
      amount: 1000,
      region: family.region,
      family,
      certificates: [cert({ status: 'REDEEMED', familyId: 'f1', assignedAt: recent })],
      now: NOW,
    })
    expect(blocking(results).some(r => r.ok === false && r.code === 'COOLDOWN_30')).toBe(true)
  })

  it('пропускает помощь после 30 дней', () => {
    const old = new Date(NOW.getTime() - 45 * DAY).toISOString()
    const results = validateIssue({
      amount: 1000,
      region: family.region,
      family,
      certificates: [cert({ status: 'REDEEMED', familyId: 'f1', assignedAt: old })],
      now: NOW,
    })
    expect(isAllowed(results)).toBe(true)
  })

  it('считает лимит по составу семьи', () => {
    expect(amountCap(family)).toBe(2800)
  })

  it('блокирует сумму выше лимита', () => {
    const results = validateIssue({
      amount: 3000,
      region: family.region,
      family,
      certificates: [],
      now: NOW,
    })
    expect(blocking(results).some(r => r.ok === false && r.code === 'AMOUNT_CAP')).toBe(true)
  })

  it('предупреждает о несовпадении региона, но не блокирует', () => {
    const results = validateIssue({
      amount: 1000,
      region: 'Республика Татарстан',
      family,
      certificates: [],
      now: NOW,
    })
    expect(warnings(results).some(r => r.ok === false && r.code === 'REGION_MATCH')).toBe(true)
    expect(isAllowed(results)).toBe(true)
  })
})

describe('правила погашения', () => {
  it('блокирует алкоголь в корзине', () => {
    const results = validateRedemption({
      items: [{ sku: 'wine', qty: 1 }],
      storeId: 's1',
      redemptions: [],
      now: NOW,
    })
    expect(blocking(results).some(r => r.ok === false && r.code === 'CATEGORY_BAN')).toBe(true)
  })

  it('пропускает обычную продуктовую корзину', () => {
    const results = validateRedemption({
      items: [{ sku: 'milk', qty: 2 }, { sku: 'buckwheat', qty: 1 }],
      storeId: 's1',
      redemptions: [],
      now: NOW,
    })
    expect(isAllowed(results)).toBe(true)
  })

  it('предупреждает при превышении скорости погашений', () => {
    const redemptions: Redemption[] = Array.from({ length: 5 }, (_, index) => ({
      id: `r-${index}`,
      certificateId: `OC-${index}`,
      storeId: 's1',
      at: new Date(NOW.getTime() - 10 * 60 * 1000).toISOString(),
      total: 500,
      items: [],
    }))

    const results = validateRedemption({
      items: [{ sku: 'milk', qty: 1 }],
      storeId: 's1',
      redemptions,
      now: NOW,
    })

    expect(warnings(results).some(r => r.ok === false && r.code === 'VELOCITY')).toBe(true)
  })
})
