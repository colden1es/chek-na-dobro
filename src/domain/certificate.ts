import type { Certificate, CertificateStatus } from './types'

export type CertificateEvent =
  | { type: 'ISSUE' }
  | { type: 'ASSIGN'; familyId: string }
  | { type: 'ACTIVATE' }
  | { type: 'REDEEM'; total: number }
  | { type: 'EXPIRE' }
  | { type: 'BLOCK'; reason: string }
  | { type: 'CANCEL' }

const ALLOWED: Record<CertificateEvent['type'], CertificateStatus[]> = {
  ISSUE: ['DRAFT'],
  ASSIGN: ['ISSUED'],
  ACTIVATE: ['ASSIGNED'],
  REDEEM: ['ACTIVE', 'PARTIALLY_REDEEMED'],
  EXPIRE: ['ISSUED', 'ASSIGNED', 'ACTIVE', 'PARTIALLY_REDEEMED'],
  BLOCK: ['ISSUED', 'ASSIGNED', 'ACTIVE', 'PARTIALLY_REDEEMED'],
  CANCEL: ['DRAFT', 'ISSUED'],
}

export function canTransition(status: CertificateStatus, event: CertificateEvent['type']): boolean {
  return ALLOWED[event].includes(status)
}

export class TransitionError extends Error {}

/**
 * Чистая функция перехода состояния. Возвращает новый объект сертификата.
 * Бросает TransitionError, если переход запрещён или данных не хватает.
 */
export function transition(cert: Certificate, event: CertificateEvent, now: Date = new Date()): Certificate {
  if (!canTransition(cert.status, event.type)) {
    throw new TransitionError(`Нельзя выполнить ${event.type} из состояния ${cert.status}`)
  }

  const at = now.toISOString()

  switch (event.type) {
    case 'ISSUE':
      return { ...cert, status: 'ISSUED', issuedAt: at }

    case 'ASSIGN':
      if (!event.familyId) throw new TransitionError('Не указана семья')
      return { ...cert, status: 'ASSIGNED', familyId: event.familyId, assignedAt: at }

    case 'ACTIVATE':
      return { ...cert, status: 'ACTIVE', activatedAt: at }

    case 'REDEEM': {
      if (event.total <= 0) throw new TransitionError('Сумма погашения должна быть больше нуля')
      if (event.total > cert.balance) throw new TransitionError('Недостаточно средств на сертификате')
      const balance = cert.balance - event.total
      if (balance === 0) {
        return { ...cert, balance: 0, status: 'REDEEMED', redeemedAt: at }
      }
      return { ...cert, balance, status: 'PARTIALLY_REDEEMED' }
    }

    case 'EXPIRE':
      return { ...cert, status: 'EXPIRED' }

    case 'BLOCK':
      return { ...cert, status: 'BLOCKED', blockedReason: event.reason }

    case 'CANCEL':
      return { ...cert, status: 'CANCELLED' }

    default:
      throw new TransitionError('Неизвестное событие')
  }
}

export const STATUS_LABELS: Record<CertificateStatus, string> = {
  DRAFT: 'Черновик',
  ISSUED: 'Выпущен',
  ASSIGNED: 'Передан семье',
  ACTIVE: 'Активирован',
  PARTIALLY_REDEEMED: 'Частично потрачен',
  REDEEMED: 'Погашен',
  EXPIRED: 'Просрочен',
  BLOCKED: 'Заблокирован',
  CANCELLED: 'Отменён',
}

export const STATUS_TONE: Record<CertificateStatus, 'green' | 'amber' | 'blue' | 'gray' | 'red'> = {
  DRAFT: 'gray',
  ISSUED: 'blue',
  ASSIGNED: 'amber',
  ACTIVE: 'green',
  PARTIALLY_REDEEMED: 'green',
  REDEEMED: 'green',
  EXPIRED: 'gray',
  BLOCKED: 'red',
  CANCELLED: 'gray',
}
