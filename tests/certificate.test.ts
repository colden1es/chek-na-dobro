import { describe, expect, it } from 'vitest'
import { canTransition, transition, TransitionError } from '../src/domain/certificate'
import type { Certificate } from '../src/domain/types'

const NOW = new Date('2026-12-01T10:00:00+03:00')

function makeCert(overrides: Partial<Certificate> = {}): Certificate {
  return {
    id: 'OC-1000',
    code: '1000-ABCD',
    program: 'food',
    amount: 1000,
    balance: 1000,
    status: 'DRAFT',
    donorId: 'd1',
    region: 'Московская область',
    issuedAt: NOW.toISOString(),
    expiresAt: '2027-02-01T00:00:00.000Z',
    ...overrides,
  }
}

describe('жизненный цикл сертификата', () => {
  it('выпускает черновик', () => {
    const result = transition(makeCert(), { type: 'ISSUE' }, NOW)
    expect(result.status).toBe('ISSUED')
  })

  it('передаёт сертификат семье', () => {
    const issued = transition(makeCert(), { type: 'ISSUE' }, NOW)
    const assigned = transition(issued, { type: 'ASSIGN', familyId: 'f1' }, NOW)
    expect(assigned.status).toBe('ASSIGNED')
    expect(assigned.familyId).toBe('f1')
    expect(assigned.assignedAt).toBe(NOW.toISOString())
  })

  it('активирует только назначенный сертификат', () => {
    const issued = transition(makeCert(), { type: 'ISSUE' }, NOW)
    expect(() => transition(issued, { type: 'ACTIVATE' }, NOW)).toThrow(TransitionError)
  })

  it('частичное погашение уменьшает баланс', () => {
    const active = makeCert({ status: 'ACTIVE' })
    const result = transition(active, { type: 'REDEEM', total: 400 }, NOW)
    expect(result.status).toBe('PARTIALLY_REDEEMED')
    expect(result.balance).toBe(600)
  })

  it('полное погашение закрывает сертификат', () => {
    const active = makeCert({ status: 'ACTIVE' })
    const result = transition(active, { type: 'REDEEM', total: 1000 }, NOW)
    expect(result.status).toBe('REDEEMED')
    expect(result.balance).toBe(0)
  })

  it('нельзя потратить больше баланса', () => {
    const active = makeCert({ status: 'ACTIVE' })
    expect(() => transition(active, { type: 'REDEEM', total: 1200 }, NOW)).toThrow(TransitionError)
  })

  it('блокировка фиксирует причину', () => {
    const active = makeCert({ status: 'ACTIVE' })
    const result = transition(active, { type: 'BLOCK', reason: 'Проверка' }, NOW)
    expect(result.status).toBe('BLOCKED')
    expect(result.blockedReason).toBe('Проверка')
  })

  it('нельзя отменить уже погашенный сертификат', () => {
    expect(canTransition('REDEEMED', 'CANCEL')).toBe(false)
  })

  it('просрочка доступна из активного состояния', () => {
    expect(canTransition('ACTIVE', 'EXPIRE')).toBe(true)
  })
})
