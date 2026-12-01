import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import type { ReactNode } from 'react'
import type { AppState, BasketItem, Certificate, Program } from '../domain/types'
import { transition } from '../domain/certificate'
import { buildSeed } from '../data/seed'
import { basketTotal } from '../data/catalog'

const STORAGE_KEY = 'chek-na-dobro:v1'

type Action =
  | { type: 'purchase'; donorId: string; amount: number; program: Program }
  | { type: 'issue'; amount: number; program: Program; familyId: string; region: string }
  | { type: 'assign'; certId: string; familyId: string }
  | { type: 'activate'; certId: string }
  | { type: 'redeem'; certId: string; items: BasketItem[]; storeId: string }
  | { type: 'block'; certId: string; reason: string }
  | { type: 'reset' }

function audit(state: AppState, actor: 'donor' | 'fund' | 'system', action: string, entity: string, meta?: Record<string, string>) {
  return [
    {
      id: `a-${Date.now()}-${Math.round(Math.random() * 1e6)}`,
      at: new Date().toISOString(),
      actor,
      action,
      entity,
      meta,
    },
    ...state.audit,
  ].slice(0, 200)
}

function replaceCert(state: AppState, certId: string, fn: (c: Certificate) => Certificate): AppState {
  return { ...state, certificates: state.certificates.map(c => (c.id === certId ? fn(c) : c)) }
}

function reducer(state: AppState, action: Action): AppState {
  const now = new Date()

  switch (action.type) {
    case 'purchase': {
      const index = state.certificates.length + 1
      const id = `OC-${9000 + index}`
      const draft: Certificate = {
        id,
        code: `${id.slice(-4)}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
        program: action.program,
        amount: action.amount,
        balance: action.amount,
        status: 'DRAFT',
        donorId: action.donorId,
        region: state.families[0].region,
        issuedAt: now.toISOString(),
        expiresAt: new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000).toISOString(),
      }
      const issued = transition(draft, { type: 'ISSUE' }, now)

      return {
        ...state,
        certificates: [issued, ...state.certificates],
        audit: audit(state, 'donor', 'certificate.purchased', id, { amount: String(action.amount) }),
      }
    }

    case 'issue': {
      const index = state.certificates.length + 1
      const id = `OC-${9000 + index}`
      const draft: Certificate = {
        id,
        code: `${id.slice(-4)}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
        program: action.program,
        amount: action.amount,
        balance: action.amount,
        status: 'DRAFT',
        donorId: 'd0',
        region: action.region,
        issuedAt: now.toISOString(),
        expiresAt: new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000).toISOString(),
      }
      const issued = transition(draft, { type: 'ISSUE' }, now)
      const assigned = transition(issued, { type: 'ASSIGN', familyId: action.familyId }, now)

      return {
        ...state,
        certificates: [assigned, ...state.certificates],
        audit: audit(state, 'fund', 'certificate.issued', id, {
          family: action.familyId,
          amount: String(action.amount),
        }),
      }
    }

    case 'assign': {
      const family = state.families.find(f => f.id === action.familyId)
      const next = replaceCert(state, action.certId, c => ({
        ...transition(c, { type: 'ASSIGN', familyId: action.familyId }, now),
        region: family?.region ?? c.region,
      }))
      return { ...next, audit: audit(state, 'fund', 'certificate.assigned', action.certId, { family: action.familyId }) }
    }

    case 'activate': {
      const next = replaceCert(state, action.certId, c => transition(c, { type: 'ACTIVATE' }, now))
      return { ...next, audit: audit(state, 'system', 'certificate.activated', action.certId) }
    }

    case 'redeem': {
      const cert = state.certificates.find(c => c.id === action.certId)
      if (!cert) return state
      const total = basketTotal(action.items)
      const next = replaceCert(state, action.certId, c => transition(c, { type: 'REDEEM', total }, now))

      return {
        ...next,
        redemptions: [
          {
            id: `r-${Date.now()}`,
            certificateId: action.certId,
            storeId: action.storeId,
            at: now.toISOString(),
            total,
            items: action.items,
          },
          ...state.redemptions,
        ],
        audit: audit(state, 'system', 'certificate.redeemed', action.certId, { store: action.storeId, total: String(total) }),
      }
    }

    case 'block': {
      const next = replaceCert(state, action.certId, c => transition(c, { type: 'BLOCK', reason: action.reason }, now))
      return { ...next, audit: audit(state, 'fund', 'certificate.blocked', action.certId, { reason: action.reason }) }
    }

    case 'reset':
      return buildSeed()

    default:
      return state
  }
}

function loadInitial(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as AppState
      if (parsed && Array.isArray(parsed.certificates) && parsed.certificates.length > 0) return parsed
    }
  } catch {
    // повреждённое хранилище — начинаем с демо-данных
  }
  return buildSeed()
}

interface DataContextValue {
  state: AppState
  dispatch: React.Dispatch<Action>
}

const DataContext = createContext<DataContextValue | null>(null)

export function DataProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitial)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // приватный режим — просто не сохраняем
    }
  }, [state])

  const value = useMemo(() => ({ state, dispatch }), [state])

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData должен вызываться внутри DataProvider')
  return ctx
}

export function useDonor(donorId = 'd1') {
  const { state } = useData()
  return state.donors.find(d => d.id === donorId) ?? state.donors[0]
}
