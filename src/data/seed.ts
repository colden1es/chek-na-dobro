import type { AppState, Certificate, CertificateStatus, Donor, FamilyProfile, Ngo, Redemption, Store } from '../domain/types'
import { basketTotal, DEMO_BASKET } from './catalog'

const DAY = 24 * 60 * 60 * 1000
const now = Date.now()

const ago = (days: number) => new Date(now - days * DAY).toISOString()
const ahead = (days: number) => new Date(now + days * DAY).toISOString()

const donors: Donor[] = [
  { id: 'd0', name: 'Фонд «Выручаем»', x5clubId: '—' },
  { id: 'd1', name: 'Анна К.', x5clubId: 'X5-8842-1190' },
  { id: 'd2', name: 'Игорь П.', x5clubId: 'X5-5510-7734' },
  { id: 'd3', name: 'Мария С.', x5clubId: 'X5-3301-2288' },
  { id: 'd4', name: 'Олег В.', x5clubId: 'X5-9021-4456' },
]

const ngos: Ngo[] = [
  { id: 'n1', name: 'Добро рядом', region: 'Московская область', verified: true },
  { id: 'n2', name: 'Рука помощи', region: 'Рязанская область', verified: true },
  { id: 'n3', name: 'Тёплый дом', region: 'Республика Татарстан', verified: true },
]

const families: FamilyProfile[] = [
  { id: 'f1', label: 'Семья 2+1', composition: { adults: 2, children: 1, elderly: 0 }, region: 'Московская область', ngoId: 'n1' },
  { id: 'f2', label: 'Семья 1+2', composition: { adults: 1, children: 2, elderly: 0 }, region: 'Московская область', ngoId: 'n1' },
  { id: 'f3', label: 'Семья 2+2', composition: { adults: 2, children: 2, elderly: 0 }, region: 'Рязанская область', ngoId: 'n2' },
  { id: 'f4', label: 'Пожилой человек', composition: { adults: 0, children: 0, elderly: 1 }, region: 'Рязанская область', ngoId: 'n2' },
  { id: 'f5', label: 'Семья 1+1', composition: { adults: 1, children: 1, elderly: 0 }, region: 'Республика Татарстан', ngoId: 'n3' },
  { id: 'f6', label: 'Семья 3+1', composition: { adults: 3, children: 1, elderly: 0 }, region: 'Московская область', ngoId: 'n1' },
]

const stores: Store[] = [
  { id: 's1', name: 'Пятёрочка №142', city: 'Рязань' },
  { id: 's2', name: 'Пятёрочка №208', city: 'Москва' },
  { id: 's3', name: 'Перекрёсток', city: 'Химки' },
  { id: 's4', name: 'Пятёрочка №311', city: 'Казань' },
  { id: 's5', name: 'Пятёрочка №77', city: 'Коломна' },
]

function cert(spec: {
  id: string
  donorId: string
  amount: number
  status: CertificateStatus
  daysAgo: number
  familyId?: string
  region: string
  storeId?: string
  balance?: number
  blockedReason?: string
}): Certificate {
  const issued = ago(spec.daysAgo)
  const assigned = spec.familyId ? ago(Math.max(0, spec.daysAgo - 1)) : undefined
  const activated = spec.familyId && spec.status !== 'ASSIGNED' ? ago(Math.max(0, spec.daysAgo - 2)) : undefined

  return {
    id: spec.id,
    code: (() => {
      const digits = spec.id.replace(/\D/g, '')
      const tail = ((Number(digits) * 7919) % 9000) + 1000
      return `${digits}-${tail}`
    })(),
    program: 'food',
    amount: spec.amount,
    balance: spec.balance ?? spec.amount,
    status: spec.status,
    donorId: spec.donorId,
    familyId: spec.familyId,
    region: spec.region,
    storeId: spec.storeId,
    issuedAt: issued,
    assignedAt: assigned,
    activatedAt: activated,
    redeemedAt: spec.status === 'REDEEMED' ? ago(Math.max(0, spec.daysAgo - 6)) : undefined,
    expiresAt: ahead(60 - spec.daysAgo),
    blockedReason: spec.blockedReason,
  }
}

const mainItems = DEMO_BASKET
const mainTotal = basketTotal(mainItems)

const certificates: Certificate[] = [
  cert({ id: 'OC-1042', donorId: 'd1', amount: 5000, status: 'PARTIALLY_REDEEMED', daysAgo: 21, familyId: 'f1', region: 'Московская область', storeId: 's2', balance: 5000 - mainTotal }),
  cert({ id: 'OC-0987', donorId: 'd1', amount: 500, status: 'ISSUED', daysAgo: 5, region: 'Московская область' }),
  cert({ id: 'OC-0912', donorId: 'd1', amount: 3000, status: 'ACTIVE', daysAgo: 30, familyId: 'f2', region: 'Московская область' }),
  cert({ id: 'OC-0871', donorId: 'd1', amount: 1000, status: 'REDEEMED', daysAgo: 62, familyId: 'f3', region: 'Рязанская область', storeId: 's1', balance: 0 }),
  cert({ id: 'OC-0803', donorId: 'd1', amount: 1000, status: 'ASSIGNED', daysAgo: 9, familyId: 'f4', region: 'Рязанская область' }),
  cert({ id: 'OC-0744', donorId: 'd1', amount: 500, status: 'REDEEMED', daysAgo: 95, familyId: 'f1', region: 'Московская область', storeId: 's3', balance: 0 }),
  cert({ id: 'OC-0690', donorId: 'd1', amount: 500, status: 'EXPIRED', daysAgo: 140, region: 'Московская область' }),
  cert({ id: 'OC-0611', donorId: 'd1', amount: 3000, status: 'REDEEMED', daysAgo: 180, familyId: 'f2', region: 'Московская область', storeId: 's2', balance: 0 }),
]

const extraStatuses: CertificateStatus[] = [
  'ISSUED',
  'ASSIGNED',
  'ACTIVE',
  'REDEEMED',
  'ISSUED',
  'PARTIALLY_REDEEMED',
  'ACTIVE',
  'EXPIRED',
  'BLOCKED',
  'ISSUED',
]

for (let i = 0; i < 26; i++) {
  const status = extraStatuses[i % extraStatuses.length]
  const donor = donors[(i % 3) + 2]
  const family = status === 'ISSUED' ? undefined : families[i % 4]
  const amount = [500, 1000, 3000][i % 3]

  certificates.push(
    cert({
      id: `OC-${2000 + i}`,
      donorId: donor.id,
      amount,
      status,
      daysAgo: 4 + i * 3,
      familyId: family?.id,
      region: family?.region ?? 'Московская область',
      storeId: status === 'REDEEMED' ? stores[i % stores.length].id : undefined,
      balance: status === 'REDEEMED' ? 0 : status === 'PARTIALLY_REDEEMED' ? Math.round(amount / 3) : undefined,
      blockedReason: status === 'BLOCKED' ? 'Сработало правило COOLDOWN_30' : undefined,
    }),
  )
}

const redemptions: Redemption[] = [
  {
    id: 'r-main',
    certificateId: 'OC-1042',
    storeId: 's2',
    at: ago(15),
    total: mainTotal,
    items: mainItems,
  },
  { id: 'r-2', certificateId: 'OC-0871', storeId: 's1', at: ago(3), total: 1000, items: [{ sku: 'chicken', qty: 2 }, { sku: 'buckwheat', qty: 2 }, { sku: 'milk', qty: 2 }] },
  { id: 'r-3', certificateId: 'OC-0744', storeId: 's3', at: ago(8), total: 500, items: [{ sku: 'eggs', qty: 2 }, { sku: 'bread', qty: 2 }, { sku: 'cheese', qty: 1 }] },
  { id: 'r-4', certificateId: 'OC-0611', storeId: 's2', at: ago(12), total: 3000, items: [{ sku: 'chicken', qty: 3 }, { sku: 'oil', qty: 1 }, { sku: 'buckwheat', qty: 4 }] },
  { id: 'r-5', certificateId: 'OC-2103', storeId: 's4', at: ago(19), total: 1000, items: [{ sku: 'pasta', qty: 2 }, { sku: 'sugar', qty: 1 }] },
  { id: 'r-6', certificateId: 'OC-2109', storeId: 's5', at: ago(24), total: 500, items: [{ sku: 'milk', qty: 1 }, { sku: 'bread', qty: 2 }] },
]

export function buildSeed(): AppState {
  return {
    donors,
    families,
    ngos,
    stores,
    certificates,
    redemptions,
    audit: [
      { id: 'a1', at: ago(1), actor: 'fund', action: 'certificate.blocked', entity: 'OC-2008', meta: { rule: 'COOLDOWN_30' } },
      { id: 'a2', at: ago(2), actor: 'system', action: 'certificate.redeemed', entity: 'OC-0871', meta: { store: 's1' } },
      { id: 'a3', at: ago(5), actor: 'donor', action: 'certificate.purchased', entity: 'OC-0987', meta: { amount: '500' } },
      { id: 'a4', at: ago(9), actor: 'fund', action: 'certificate.assigned', entity: 'OC-0803', meta: { family: 'f4' } },
      { id: 'a5', at: ago(15), actor: 'system', action: 'certificate.redeemed', entity: 'OC-1042', meta: { store: 's2' } },
    ],
  }
}
