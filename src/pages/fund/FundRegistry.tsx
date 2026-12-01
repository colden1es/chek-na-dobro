import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { useData } from '../../store/DataProvider'
import { Badge, Button, Card, EmptyState, Field, Modal, SelectMenu, inputClass, useToast } from '../../components/ui'
import { STATUS_LABELS, STATUS_TONE } from '../../domain/certificate'
import { familyOf, ngoOf, storeOf } from '../../domain/selectors'
import { formatMoney } from '../../domain/money'
import { lastHelpFor, validateIssue, blocking } from '../../domain/rules'
import type { CertificateStatus } from '../../domain/types'

const STATUS_OPTIONS: { value: 'all' | CertificateStatus; label: string }[] = [
  { value: 'all', label: 'Все статусы' },
  { value: 'ISSUED', label: 'Выпущен' },
  { value: 'ASSIGNED', label: 'Передан семье' },
  { value: 'ACTIVE', label: 'Активирован' },
  { value: 'PARTIALLY_REDEEMED', label: 'Частично потрачен' },
  { value: 'REDEEMED', label: 'Погашен' },
  { value: 'EXPIRED', label: 'Просрочен' },
  { value: 'BLOCKED', label: 'Заблокирован' },
]

export function FundRegistry() {
  const { state, dispatch } = useData()
  const { push } = useToast()
  const [params] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') ?? '')
  const [status, setStatus] = useState<'all' | CertificateStatus>('all')
  const [openId, setOpenId] = useState<string | null>(null)
  const [assignTo, setAssignTo] = useState('')

  const certs = useMemo(() => {
    const q = query.trim().toLowerCase()
    return state.certificates
      .filter(c => (status === 'all' ? true : c.status === status))
      .filter(c => (q ? c.id.toLowerCase().includes(q) || c.region.toLowerCase().includes(q) : true))
      .sort((a, b) => b.issuedAt.localeCompare(a.issuedAt))
      .slice(0, 60)
  }, [state.certificates, query, status])

  const open = state.certificates.find(c => c.id === openId) ?? null
  const openFamily = open ? familyOf(state, open) : undefined

  const assign = () => {
    if (!open || !assignTo) return
    const family = state.families.find(f => f.id === assignTo)
    if (!family) return

    const results = validateIssue({
      amount: open.amount,
      region: open.region,
      family,
      certificates: state.certificates,
      now: new Date(),
    })

    if (blocking(results).length > 0) {
      const first = blocking(results)[0]
      push(first && first.ok === false ? first.message : 'Правило не пройдено', 'error')
      return
    }

    dispatch({ type: 'assign', certId: open.id, familyId: assignTo })
    push(`Сертификат ${open.id} передан семье`)
    setAssignTo('')
    setOpenId(null)
  }

  const block = () => {
    if (!open) return
    dispatch({ type: 'block', certId: open.id, reason: 'Ручное решение сотрудника Фонда' })
    push(`Сертификат ${open.id} заблокирован`, 'error')
    setOpenId(null)
  }

  return (
    <div className="space-y-5">
      <div>
        <div className="eyebrow mb-2">Кабинет Фонда</div>
        <h1 className="text-[32px] font-extrabold leading-none tracking-tight sm:text-[42px]">Реестр сертификатов</h1>
        <p className="mt-2 text-sm text-muted">Поиск, статусы, передача семье и блокировка — без выгрузок в Excel.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-[220px] flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Номер или регион"
            className={`${inputClass} pl-9`}
            aria-label="Поиск по реестру"
          />
        </div>
        <select value={status} onChange={event => setStatus(event.target.value as typeof status)} className={`${inputClass} sm:w-56`} aria-label="Статус">
          {STATUS_OPTIONS.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {certs.length === 0 ? (
        <EmptyState title="Ничего не найдено" text="Измените фильтр или сбросьте поиск." />
      ) : (
        <>
          <Card className="hidden overflow-hidden md:block">
            <table className="w-full text-sm">
              <thead className="border-b border-line bg-paper/60 text-left">
                <tr>
                  <th className="px-4 py-3 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted">сертификат</th>
                  <th className="px-4 py-3 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted">статус</th>
                  <th className="px-4 py-3 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted">семья</th>
                  <th className="px-4 py-3 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted">регион</th>
                  <th className="px-4 py-3 text-right font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted">сумма</th>
                  <th className="px-4 py-3 text-right font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted">дата</th>
                </tr>
              </thead>
              <tbody>
                {certs.map(cert => (
                  <tr
                    key={cert.id}
                    onClick={() => setOpenId(cert.id)}
                    className="cursor-pointer border-t border-line transition-colors hover:bg-brand-50/50"
                  >
                    <td className="px-4 py-3 text-base font-extrabold">{cert.id}</td>
                    <td className="px-4 py-3">
                      <Badge tone={STATUS_TONE[cert.status]} dot>
                        {STATUS_LABELS[cert.status]}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-muted">{familyOf(state, cert)?.label ?? '—'}</td>
                    <td className="px-4 py-3 text-muted">{cert.region}</td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">{formatMoney(cert.amount)}</td>
                    <td className="px-4 py-3 text-right text-muted">{format(new Date(cert.issuedAt), 'd MMM', { locale: ru })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          <div className="grid gap-3 md:hidden">
            {certs.map(cert => (
              <Card key={cert.id} className="p-4" >
                <button onClick={() => setOpenId(cert.id)} className="w-full text-left">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold">{cert.id}</span>
                    <Badge tone={STATUS_TONE[cert.status]} dot>
                      {STATUS_LABELS[cert.status]}
                    </Badge>
                  </div>
                  <div className="mt-1 text-xs text-muted">
                    {familyOf(state, cert)?.label ?? 'семья не назначена'} · {cert.region}
                  </div>
                  <div className="mt-2 flex items-center justify-between text-sm">
                    <span className="font-semibold tabular-nums">{formatMoney(cert.amount)}</span>
                    <span className="text-muted">{format(new Date(cert.issuedAt), 'd MMM', { locale: ru })}</span>
                  </div>
                </button>
              </Card>
            ))}
          </div>
        </>
      )}

      <Modal open={Boolean(open)} onClose={() => setOpenId(null)} title={open ? `Сертификат ${open.id}` : ''} wide>
        {open && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={STATUS_TONE[open.status]} dot>
                {STATUS_LABELS[open.status]}
              </Badge>
              <span className="text-sm text-muted">код {open.code}</span>
              <span className="ml-auto font-bold tabular-nums">{formatMoney(open.amount)}</span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-line p-3 text-sm">
                <div className="text-xs text-muted">Семья</div>
                <div className="font-semibold">{openFamily?.label ?? 'не назначена'}</div>
                <div className="text-xs text-muted">{openFamily ? `${openFamily.region} · ${ngoOf(state, open.familyId)?.name ?? 'НКО'}` : '—'}</div>
              </div>
              <div className="rounded-2xl border border-line p-3 text-sm">
                <div className="text-xs text-muted">Магазин / остаток</div>
                <div className="font-semibold">{storeOf(state, open)?.name ?? 'покупки не было'}</div>
                <div className="text-xs text-muted">остаток {formatMoney(open.balance)}</div>
              </div>
            </div>

            {open.status === 'ISSUED' && (
              <div className="rounded-2xl border border-brand-100 bg-brand-50 p-4">
                <Field label="Передать семье">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
                    <SelectMenu
                      value={assignTo}
                      onChange={setAssignTo}
                      placeholder="Выберите семью"
                      ariaLabel="Семья"
                      inline
                      className="min-w-0 flex-1"
                      options={state.families.map(family => ({
                        value: family.id,
                        label: family.label,
                        hint: family.region,
                      }))}
                    />
                    <Button onClick={assign} disabled={!assignTo}>
                      Передать
                    </Button>
                  </div>
                </Field>
                <p className="mt-2 text-xs text-brand-700">
                  Проверяются правила: один активный сертификат, кулдаун 30 дней, лимит суммы.
                </p>
              </div>
            )}

            {open.familyId && (
              <p className="text-xs text-muted">
                Последняя помощь семье:{' '}
                {lastHelpFor(open.familyId, state.certificates)
                  ? format(new Date(lastHelpFor(open.familyId, state.certificates) as string), 'd MMMM yyyy', { locale: ru })
                  : 'не было'}
              </p>
            )}

            <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
              <Button variant="secondary" onClick={() => setOpenId(null)}>
                Закрыть
              </Button>
              {['ISSUED', 'ASSIGNED', 'ACTIVE', 'PARTIALLY_REDEEMED'].includes(open.status) && (
                <Button variant="danger" onClick={block}>
                  Заблокировать
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

