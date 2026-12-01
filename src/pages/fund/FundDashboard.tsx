import { Link } from 'react-router-dom'
import { AlertTriangle, ArrowRight, ArrowUpRight, PlusCircle, ShieldCheck, TrendingUp } from 'lucide-react'
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts'
import { format, subDays } from 'date-fns'
import { ru } from 'date-fns/locale'
import { useData } from '../../store/DataProvider'
import { Badge, Button, Card, Progress, SectionHead, Stat } from '../../components/ui'
import { STATUS_LABELS } from '../../domain/certificate'
import { registryStats, statusCounts } from '../../domain/selectors'
import { formatMoney, formatNumber } from '../../domain/money'

const STATUS_COLORS: Record<string, string> = {
  ISSUED: '#2F5E8C',
  ASSIGNED: '#B98A2E',
  ACTIVE: '#1FA35C',
  PARTIALLY_REDEEMED: '#7FB98E',
  REDEEMED: '#0A2E1C',
  EXPIRED: '#A8A79C',
  BLOCKED: '#D33A30',
  DRAFT: '#D8D3C4',
  CANCELLED: '#D8D3C4',
}

export function FundDashboard() {
  const { state } = useData()
  const stats = registryStats(state)
  const counts = statusCounts(state)
  const blocked = state.certificates.filter(c => c.status === 'BLOCKED').slice(0, 4)

  const pieData = (Object.keys(counts) as (keyof typeof counts)[])
    .filter(key => counts[key] > 0)
    .map(key => ({ name: STATUS_LABELS[key], value: counts[key], key }))

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = subDays(new Date(), 6 - index)
    const key = format(date, 'yyyy-MM-dd')
    const total = state.redemptions
      .filter(r => format(new Date(r.at), 'yyyy-MM-dd') === key)
      .reduce((sum, r) => sum + r.total, 0)
    return { name: format(date, 'd MMM', { locale: ru }), total }
  })

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow mb-2">Кабинет Фонда</div>
          <h1 className="text-[32px] font-extrabold leading-none tracking-tight sm:text-[42px]">Дашборд</h1>
          <p className="mt-2 text-sm text-muted">Сертификаты, активации и аномалии в одном экране.</p>
        </div>
        <Link to="/fund/issue">
          <Button>
            <PlusCircle size={16} /> Выпустить сертификат
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-x-6 gap-y-8 rounded-card bg-surface p-5 shadow-soft sm:grid-cols-4 sm:p-6">
        <Stat label="Всего" value={formatNumber(stats.total)} hint="сертификатов в реестре" />
        <div>
          <Stat label="Активация" value={`${stats.activationRate}%`} hint={`${stats.activated} активировано`} />
          <div className="mt-3 max-w-[140px]">
            <Progress value={stats.activationRate} />
          </div>
        </div>
        <Stat label="Погашено" value={formatNumber(stats.redeemed)} hint="закрытых сертификатов" />
        <Stat label="Аномалии" value={formatNumber(stats.anomalies)} hint="заблокировано правилами" />
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <section>
          <SectionHead eyebrow="Реестр" title="Статусы сертификатов" lead="Сколько сейчас в каждом состоянии" />
          <Card className="mt-5 p-4">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie isAnimationActive={false} data={pieData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={94} paddingAngle={2} stroke="none">
                  {pieData.map(entry => (
                    <Cell key={entry.key} fill={STATUS_COLORS[entry.key] ?? '#D8D3C4'} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ border: '1px solid #DED8C9', borderRadius: 8, background: '#FFFDF7', fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-line pt-3 text-[11px]">
              {pieData.map(entry => (
                <li key={entry.key} className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full" style={{ background: STATUS_COLORS[entry.key] }} />
                  <span className="min-w-0 flex-1 truncate text-muted">{entry.name}</span>
                  <span className="font-semibold tabular-nums">{entry.value}</span>
                </li>
              ))}
            </ul>
          </Card>
        </section>

        <section>
          <SectionHead eyebrow="За неделю" title="Погашения" lead="Сумма покупок по сертификатам, ₽" />
          <Card className="mt-5 p-4">
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={days} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
                <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11} stroke="#5D665D" />
                <Tooltip
                  cursor={{ fill: 'rgba(31,163,92,.08)' }}
                  contentStyle={{ border: '1px solid #DED8C9', borderRadius: 8, background: '#FFFDF7', fontSize: 12 }}
                  formatter={(value: number) => formatMoney(value)}
                />
                <Bar isAnimationActive={false} dataKey="total" fill="#0E5A34" radius={[2, 2, 0, 0]} maxBarSize={38} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </section>
      </div>

      <section>
        <SectionHead
          eyebrow="Контроль"
          title="Требуют внимания"
          action={
            <Link to="/fund/registry" className="link-draw text-sm">
              Весь реестр <ArrowUpRight size={14} />
            </Link>
          }
        />
        <Card className="mt-5 overflow-hidden">
          {blocked.length === 0 ? (
            <p className="p-6 text-sm text-muted">Аномалий нет — все правила проходят.</p>
          ) : (
            <ul className="divide-y divide-line">
              {blocked.map(cert => (
                <li key={cert.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5">
                  <AlertTriangle size={15} className="shrink-0 text-accent" />
                  <span className="text-base font-extrabold">{cert.id}</span>
                  <Badge tone="red">{cert.blockedReason ?? 'заблокирован'}</Badge>
                  <span className="text-xs text-muted">{cert.region}</span>
                  <span className="ml-auto text-base font-extrabold tabular-nums">{formatMoney(cert.amount)}</span>
                  <Link to={`/fund/registry?q=${cert.id}`} className="link-draw text-sm">
                    Открыть <ArrowRight size={13} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </section>

      <div className="flex flex-wrap items-center gap-6 border-t border-line pt-5 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck size={14} className="text-brand-700" /> 7 правил проверяются автоматически
        </span>
        <span className="inline-flex items-center gap-1.5">
          <TrendingUp size={14} className="text-brand-700" /> доля активации — ключевая метрика пилота
        </span>
      </div>
    </div>
  )
}

