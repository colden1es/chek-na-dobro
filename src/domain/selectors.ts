import type { AppState, Certificate, CertificateStatus, Redemption } from './types'
import { basketNutrition } from '../data/catalog'
import { computeCoverage } from './nutrition'
import type { Coverage } from './nutrition'

export function certificatesOfDonor(state: AppState, donorId: string): Certificate[] {
  return state.certificates
    .filter(c => c.donorId === donorId)
    .sort((a, b) => b.issuedAt.localeCompare(a.issuedAt))
}

export function redemptionsOf(state: AppState, cert: Certificate): Redemption[] {
  return state.redemptions.filter(r => r.certificateId === cert.id)
}

/** Покрытие считается по всем покупкам сертификата, а не по одной. */
export function coverageFor(state: AppState, cert: Certificate): Coverage | null {
  const redemptions = redemptionsOf(state, cert)
  if (redemptions.length === 0) return null
  const family = state.families.find(f => f.id === cert.familyId)
  if (!family) return null
  const items = redemptions.flatMap(r => r.items)
  return computeCoverage(basketNutrition(items), family.composition)
}

export interface DonorStats {
  total: number
  count: number
  families: number
  regions: number
  days: number
}

export function donorStats(state: AppState, donorId: string): DonorStats {
  const certs = certificatesOfDonor(state, donorId)
  const days = certs.reduce((sum, cert) => sum + (coverageFor(state, cert)?.days ?? 0), 0)

  return {
    total: certs.reduce((sum, c) => sum + c.amount, 0),
    count: certs.length,
    families: new Set(certs.map(c => c.familyId).filter(Boolean)).size,
    regions: new Set(certs.map(c => c.region)).size,
    days: Math.round(days),
  }
}

export function statusCounts(state: AppState): Record<CertificateStatus, number> {
  const base: Record<CertificateStatus, number> = {
    DRAFT: 0,
    ISSUED: 0,
    ASSIGNED: 0,
    ACTIVE: 0,
    PARTIALLY_REDEEMED: 0,
    REDEEMED: 0,
    EXPIRED: 0,
    BLOCKED: 0,
    CANCELLED: 0,
  }
  for (const cert of state.certificates) base[cert.status] += 1
  return base
}

export function familyOf(state: AppState, cert: Certificate) {
  return state.families.find(f => f.id === cert.familyId)
}

export function storeOf(state: AppState, cert: Certificate) {
  return state.stores.find(s => s.id === cert.storeId)
}

export function ngoOf(state: AppState, familyId?: string) {
  const family = state.families.find(f => f.id === familyId)
  return state.ngos.find(n => n.id === family?.ngoId)
}

export function redemptionOf(state: AppState, cert: Certificate) {
  return state.redemptions.find(r => r.certificateId === cert.id)
}

/** Семья демо-контура: к ней привязан сертификат OC-1042. */
export const DEMO_FAMILY_ID = 'f1'

/**
 * Сертификат, который показывает роль «Семья»: сначала активный сертификат
 * демо-семьи, затем самый свежий из доступных.
 */
export function familyActiveCert(state: AppState): Certificate | null {
  const available = state.certificates
    .filter(c => ['ASSIGNED', 'ACTIVE', 'PARTIALLY_REDEEMED'].includes(c.status) && c.balance > 0)
    .sort((a, b) => (b.assignedAt ?? '').localeCompare(a.assignedAt ?? ''))

  return available.find(c => c.familyId === DEMO_FAMILY_ID) ?? available[0] ?? null
}

export function registryStats(state: AppState) {
  const total = state.certificates.length
  const activated = state.certificates.filter(c =>
    ['ACTIVE', 'PARTIALLY_REDEEMED', 'REDEEMED'].includes(c.status),
  ).length
  const redeemed = state.certificates.filter(c => c.status === 'REDEEMED').length
  const anomalies = state.certificates.filter(c => c.status === 'BLOCKED').length

  return {
    total,
    activated,
    activationRate: total ? Math.round((activated / total) * 100) : 0,
    redeemed,
    anomalies,
  }
}
