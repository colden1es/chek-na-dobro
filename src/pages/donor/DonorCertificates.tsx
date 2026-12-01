import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Search } from 'lucide-react'
import { useData, useDonor } from '../../store/DataProvider'
import { Badge, Button, EmptyState, inputClass } from '../../components/ui'
import { STATUS_LABELS, STATUS_TONE } from '../../domain/certificate'
import { certificatesOfDonor, coverageFor, familyOf } from '../../domain/selectors'
import { formatDays, formatMoney } from '../../domain/money'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

type Filter = 'all' | 'active' | 'done'

export function DonorCertificates() {
  const { state } = useData()
  const donor = useDonor('d1')
  const navigate = useNavigate()
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')

  const certs = useMemo(() => {
    const all = certificatesOfDonor(state, donor.id)
    return all.filter(cert => {
      const byStatus =
        filter === 'all'
          ? true
          : filter === 'active'
            ? ['ISSUED', 'ASSIGNED', 'ACTIVE', 'PARTIALLY_REDEEMED'].includes(cert.status)
            : ['REDEEMED', 'EXPIRED', 'BLOCKED', 'CANCELLED'].includes(cert.status)
      const byQuery = query.trim() ? cert.id.toLowerCase().includes(query.trim().toLowerCase()) : true
      return byStatus && byQuery
    })
  }, [state, donor.id, filter, query])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow mb-2">Архив донора</div>
          <h1 className="text-[32px] font-extrabold leading-none tracking-tight sm:text-[42px]">Мои сертификаты</h1>
          <p className="mt-2 text-sm text-muted">Все покупки и их статус — в одном списке.</p>
        </div>
        <Button onClick={() => navigate('/donor?buy=1')}>Купить сертификат</Button>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-1 rounded-full bg-[#E9EBE7] p-1">
          {[
            { id: 'all', label: 'Все' },
            { id: 'active', label: 'В работе' },
            { id: 'done', label: 'Завершённые' },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setFilter(item.id as Filter)}
              className={`rounded-full px-4 py-2 text-[13px] font-bold transition-all ${
                filter === item.id ? 'bg-surface text-ink shadow-soft' : 'text-muted hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="relative ml-auto w-full sm:w-72">
          <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Номер сертификата"
            className={`${inputClass} !py-2.5 pl-10`}
            aria-label="Поиск по номеру"
          />
        </div>
      </div>

      {certs.length === 0 ? (
        <EmptyState
          title="Пока нет сертификатов"
          text="Первый сертификат занимает пару минут: выберите сумму и посмотрите, что входит в набор."
        />
      ) : (
        <div className="overflow-hidden rounded-card bg-surface shadow-soft">
          {certs.map(cert => {
            const coverage = coverageFor(state, cert)
            return (
              <Link
                key={cert.id}
                to={`/donor/certificates/${cert.id}`}
                className="group grid grid-cols-[1fr_auto] items-center gap-4 border-b border-line/70 px-4 py-4 transition-colors last:border-0 hover:bg-brand-50/50 sm:grid-cols-[1.1fr_1fr_auto] sm:px-6"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[17px] font-extrabold">{cert.id}</span>
                    <Badge tone={STATUS_TONE[cert.status]} dot>
                      {STATUS_LABELS[cert.status]}
                    </Badge>
                  </div>
                  <div className="mt-1 text-xs text-muted">
                    {format(new Date(cert.issuedAt), 'd MMMM yyyy', { locale: ru })} ·{' '}
                    {familyOf(state, cert)?.label ?? 'семья ещё не назначена'}
                  </div>
                </div>

                <div className="hidden text-sm text-muted sm:block">{cert.region}</div>

                <div className="flex items-center gap-4 text-right">
                  <div>
                    <div className="text-[17px] font-extrabold tabular-nums">{formatMoney(cert.amount)}</div>
                    <div className={`text-xs ${coverage ? 'font-semibold text-brand-700' : 'text-muted'}`}>
                      {coverage ? `≈ ${formatDays(coverage.days)}` : `${formatMoney(cert.balance)} остаток`}
                    </div>
                  </div>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-bg text-muted transition-colors group-hover:bg-brand-500 group-hover:text-white">
                    <ArrowRight size={16} />
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
