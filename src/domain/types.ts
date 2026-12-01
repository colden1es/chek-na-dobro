export type Money = number

export type Program = 'food' | 'school' | 'care'

export type CertificateStatus =
  | 'DRAFT'
  | 'ISSUED'
  | 'ASSIGNED'
  | 'ACTIVE'
  | 'PARTIALLY_REDEEMED'
  | 'REDEEMED'
  | 'EXPIRED'
  | 'BLOCKED'
  | 'CANCELLED'

export interface FamilyComposition {
  adults: number
  children: number
  elderly: number
}

export interface FamilyProfile {
  id: string
  label: string
  composition: FamilyComposition
  region: string
  ngoId: string
}

export interface Donor {
  id: string
  name: string
  x5clubId: string
}

export interface Certificate {
  id: string
  code: string
  program: Program
  amount: Money
  balance: Money
  status: CertificateStatus
  donorId: string
  familyId?: string
  region: string
  storeId?: string
  issuedAt: string
  assignedAt?: string
  activatedAt?: string
  redeemedAt?: string
  expiresAt: string
  blockedReason?: string
}

export interface BasketItem {
  sku: string
  qty: number
}

export interface Redemption {
  id: string
  certificateId: string
  storeId: string
  at: string
  total: Money
  items: BasketItem[]
}

export interface AuditEvent {
  id: string
  at: string
  actor: 'donor' | 'fund' | 'system'
  action: string
  entity: string
  meta?: Record<string, string>
}

export interface Store {
  id: string
  name: string
  city: string
}

export interface Ngo {
  id: string
  name: string
  region: string
  verified: boolean
}

export interface AppState {
  donors: Donor[]
  families: FamilyProfile[]
  ngos: Ngo[]
  stores: Store[]
  certificates: Certificate[]
  redemptions: Redemption[]
  audit: AuditEvent[]
}
