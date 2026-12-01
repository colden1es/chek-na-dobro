import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { useData } from '../../store/DataProvider'
import { Badge, Card, EmptyState } from '../../components/ui'

const ACTOR_LABELS: Record<string, { label: string; tone: 'green' | 'blue' | 'gray' }> = {
  donor: { label: 'Донор', tone: 'green' },
  fund: { label: 'Фонд', tone: 'blue' },
  system: { label: 'Система', tone: 'gray' },
}

const ACTION_LABELS: Record<string, string> = {
  'certificate.purchased': 'Сертификат куплен',
  'certificate.issued': 'Сертификат выпущен',
  'certificate.assigned': 'Передан семье',
  'certificate.activated': 'Активирован',
  'certificate.redeemed': 'Продукты оплачены',
  'certificate.blocked': 'Заблокирован',
}

export function FundAudit() {
  const { state } = useData()
  const events = state.audit.slice(0, 40)

  return (
    <div className="space-y-5">
      <div>
        <div className="eyebrow mb-2">Кабинет Фонда</div>
        <h1 className="text-[32px] font-extrabold leading-none tracking-tight sm:text-[42px]">Аудит</h1>
        <p className="mt-2 text-sm text-muted">Кто, что и когда сделал с сертификатом. Журнал не редактируется.</p>
      </div>

      {events.length === 0 ? (
        <EmptyState title="Журнал пуст" text="События появятся, когда вы выпустите или оплатите сертификат." />
      ) : (
        <>
          {/* Mobile: карточки событий */}
          <div className="grid gap-3 md:hidden">
            {events.map(event => {
              const actor = ACTOR_LABELS[event.actor] ?? { label: event.actor, tone: 'gray' as const }
              return (
                <Card key={event.id} className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-muted">
                      {format(new Date(event.at), 'd MMM, HH:mm', { locale: ru })}
                    </span>
                    <Badge tone={actor.tone}>{actor.label}</Badge>
                  </div>
                  <div className="mt-2.5 text-[15px] font-bold">{ACTION_LABELS[event.action] ?? event.action}</div>
                  <div className="mt-1 text-xs text-muted">
                    {event.entity}
                    {event.meta ? ` · ${Object.values(event.meta).join(' · ')}` : ''}
                  </div>
                </Card>
              )
            })}
          </div>

          {/* Desktop: таблица */}
          <Card className="hidden overflow-hidden md:block">
            <table className="w-full text-sm">
              <thead className="border-b border-line bg-paper/60 text-left">
                <tr>
                  <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-[0.08em] text-muted">когда</th>
                  <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-[0.08em] text-muted">кто</th>
                  <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-[0.08em] text-muted">событие</th>
                  <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-[0.08em] text-muted">объект</th>
                  <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-[0.08em] text-muted">детали</th>
                </tr>
              </thead>
              <tbody>
                {events.map(event => {
                  const actor = ACTOR_LABELS[event.actor] ?? { label: event.actor, tone: 'gray' as const }
                  return (
                    <tr key={event.id} className="border-t border-line">
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-muted">
                        {format(new Date(event.at), 'd MMM, HH:mm', { locale: ru })}
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone={actor.tone}>{actor.label}</Badge>
                      </td>
                      <td className="px-4 py-3">{ACTION_LABELS[event.action] ?? event.action}</td>
                      <td className="px-4 py-3 font-semibold">{event.entity}</td>
                      <td className="px-4 py-3 text-xs text-muted">
                        {event.meta ? Object.entries(event.meta).map(([key, value]) => `${key}: ${value}`).join(' · ') : '—'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </Card>
        </>
      )}
    </div>
  )
}
