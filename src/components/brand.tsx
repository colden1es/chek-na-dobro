import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowUpRight, RotateCcw, X } from 'lucide-react'
import { useData } from '../store/DataProvider'
import { useToast } from './ui'

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/donor" className="group flex items-center gap-2.5" aria-label="Чек на добро — на главную">
      <span className="flex h-9 w-9 items-center justify-center rounded-[13px] bg-brand-500 text-white transition-colors group-hover:bg-brand-700 sm:h-10 sm:w-10 sm:rounded-[14px]">
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] sm:h-5 sm:w-5" fill="none" aria-hidden="true">
          <path
            d="M4 8.5A2.5 2.5 0 0 1 6.5 6h11A2.5 2.5 0 0 1 20 8.5v1a2.5 2.5 0 0 0 0 5v1a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 15.5v-1a2.5 2.5 0 0 0 0-5v-1Z"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path d="M9 9.5h6M9 13.5h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </span>
      {!compact && (
        <span className="leading-tight">
          <span className="block whitespace-nowrap text-[15px] font-extrabold tracking-tight sm:text-[17px]">Чек на добро</span>
          <span className="mt-0.5 hidden text-[11px] font-medium text-muted sm:block">видно, куда пришла помощь</span>
        </span>
      )}
    </Link>
  )
}

const ROLES = [
  { id: 'donor', label: 'Донор', to: '/donor' },
  { id: 'fund', label: 'Фонд', to: '/fund' },
  { id: 'family', label: 'Семья', to: '/family' },
]

export function RoleSwitcher() {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <nav className="hidden items-center gap-1 rounded-full bg-[#EDEFEC] p-1 sm:flex" aria-label="Роль">
      {ROLES.map(role => {
        const active = location.pathname.startsWith(role.to)
        return (
          <button
            key={role.id}
            onClick={() => navigate(role.to)}
            aria-current={active ? 'page' : undefined}
            className={`rounded-full px-4 py-2 text-[13px] font-bold transition-all ${
              active ? 'bg-surface text-ink shadow-soft' : 'text-muted hover:text-ink'
            }`}
          >
            {role.label}
          </button>
        )
      })}
    </nav>
  )
}

export function DemoStrip() {
  const { dispatch } = useData()
  const { push } = useToast()
  const [hidden, setHidden] = useState(false)

  if (hidden) return null

  return (
    <div className="demo-strip border-b border-brand-100 bg-brand-50">
      <div className="mx-auto flex max-w-[1240px] items-center gap-3 px-5 py-2 sm:px-8">
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
        <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-brand-900">Демо-режим</span>
        <span className="hidden text-xs text-brand-900/70 sm:inline">Данные синтетические, методика расчёта открыта.</span>
        <button
          onClick={() => {
            dispatch({ type: 'reset' })
            push('Демо-данные восстановлены', 'info')
          }}
          className="ml-auto inline-flex items-center gap-1.5 text-[12px] font-semibold text-brand-900/80 transition-colors hover:text-brand-900"
        >
          <RotateCcw size={12} /> Сбросить
        </button>
        <button
          onClick={() => setHidden(true)}
          aria-label="Скрыть баннер"
          className="rounded p-1 text-muted transition-colors hover:bg-bg hover:text-ink"
        >
          <X size={13} />
        </button>
      </div>
    </div>
  )
}

const DEMO_STEPS = [
  {
    title: 'Донор покупает сертификат',
    text: 'Выберите 1 000 ₽ — и посмотрите, что входит в набор.',
    to: '/donor',
  },
  {
    title: 'Фонд передаёт его семье',
    text: 'В реестре откройте новый сертификат и передайте «Семье 1+1».',
    to: '/fund/registry',
  },
  {
    title: 'Семья платит картой в магазине',
    text: 'Карта OC-1042: покажите QR и оплатите корзину на демо-кассе.',
    to: '/family',
  },
  {
    title: 'Донор видит чек и покрытие',
    text: 'Откройте OC-1042: что куплено и на сколько дней хватило.',
    to: '/donor/certificates/OC-1042',
  },
  {
    title: 'Фонд ловит повторную выдачу',
    text: 'Выберите «Семью 2+1»: сработают два правила — активный сертификат и кулдаун.',
    to: '/fund/issue',
  },
]

export function DemoScript({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-ink/40" onClick={onClose}>
      <aside
        className="h-full w-full max-w-md overflow-y-auto bg-surface p-5 shadow-lift sm:rounded-l-modal sm:p-7"
        onClick={event => event.stopPropagation()}
        aria-label="Сценарий демо"
      >
        <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
          <div>
            <div className="eyebrow mb-1">Пять шагов · две минуты</div>
            <h2 className="text-[26px] font-extrabold leading-tight">Сценарий демо</h2>
          </div>
          <button onClick={onClose} aria-label="Закрыть" className="rounded-full p-2 text-muted hover:bg-bg hover:text-ink">
            <X size={20} />
          </button>
        </div>

        <ol className="mt-3 space-y-2">
          {DEMO_STEPS.map((step, index) => (
            <li key={step.title}>
              <Link
                to={step.to}
                onClick={onClose}
                className="group flex items-start gap-3 rounded-2xl bg-bg/70 p-3 transition-colors hover:bg-brand-50"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-500 text-[12px] font-bold text-white">
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 text-[15px] font-bold leading-snug group-hover:text-brand-700">
                    {step.title}
                    <ArrowUpRight size={14} className="opacity-0 transition-opacity group-hover:opacity-100" />
                  </span>
                  <span className="mt-1 block text-[13px] leading-relaxed text-muted">{step.text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>

        <p className="mt-5 rounded-2xl border border-brand-100 bg-brand-50 p-4 text-xs leading-relaxed text-brand-900">
          Состояние общее для всех ролей: покупка в кабинете донора сразу появляется в реестре Фонда, а оплата на
          демо-кассе обновляет карточку донора.
        </p>
      </aside>
    </div>
  )
}
