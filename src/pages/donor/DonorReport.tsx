import { useMemo } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Printer } from 'lucide-react'
import { format, subMonths } from 'date-fns'
import { ru } from 'date-fns/locale'
import { useData, useDonor } from '../../store/DataProvider'
import { Button, Card, SectionHead, Stat } from '../../components/ui'
import { certificatesOfDonor, donorStats } from '../../domain/selectors'
import { formatMoney, formatNumber } from '../../domain/money'

const COLORS = ['#0A2E1C', '#1FA35C', '#7FB98E', '#9A6B16', '#2F5E8C']

export function DonorReport() {
  const { state } = useData()
  const donor = useDonor('d1')
  const certs = certificatesOfDonor(state, donor.id)
  const stats = donorStats(state, donor.id)

  const months = useMemo(() => {
    return Array.from({ length: 6 }, (_, index) => {
      const date = subMonths(new Date(), 5 - index)
      const key = format(date, 'yyyy-MM')
      const amount = certs
        .filter(c => format(new Date(c.issuedAt), 'yyyy-MM') === key)
        .reduce((sum, c) => sum + c.amount, 0)
      return { name: format(date, 'LLL', { locale: ru }), amount }
    })
  }, [certs])

  const regions = useMemo(() => {
    const map = new Map<string, number>()
    for (const cert of certs) map.set(cert.region, (map.get(cert.region) ?? 0) + cert.amount)
    return [...map.entries()].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value)
  }, [certs])

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <div className="eyebrow mb-2">Итоги за 6 месяцев</div>
          <h1 className="text-[32px] font-extrabold leading-none tracking-tight sm:text-[42px]">Год в цифрах</h1>
          <p className="mt-2 text-sm text-muted">{donor.name} · помощь, география и покрытие</p>
        </div>
        <Button variant="secondary" onClick={() => window.print()}>
          <Printer size={15} /> Скачать PDF
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-x-6 gap-y-8 border-b border-line pb-8 sm:grid-cols-4">
        <Stat label="Помощь" value={formatMoney(stats.total)} />
        <Stat label="Сертификатов" value={formatNumber(stats.count)} />
        <Stat label="Семей" value={formatNumber(stats.families)} />
        <Stat label="Дней питания" value={formatNumber(stats.days)} />
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <section>
          <SectionHead eyebrow="Динамика" title="Помощь по месяцам" lead="Сумма выпущенных сертификатов, ₽" />
          <Card className="mt-5 p-4">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={months} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
                <CartesianGrid strokeDasharray="2 4" stroke="#DED8C9" vertical={false} />
                <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11} stroke="#5D665D" />
                <YAxis tickLine={false} axisLine={false} fontSize={11} stroke="#5D665D" width={64} />
                <Tooltip
                  cursor={{ fill: 'rgba(31,163,92,.08)' }}
                  contentStyle={{ border: '1px solid #DED8C9', borderRadius: 8, background: '#FFFDF7', fontSize: 12 }}
                  formatter={(value: number) => formatMoney(value)}
                />
                <Bar isAnimationActive={false} dataKey="amount" fill="#0E5A34" radius={[2, 2, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </section>

        <section>
          <SectionHead eyebrow="География" title="Куда ушла помощь" lead="Распределение суммы по регионам" />
          <Card className="mt-5 p-4">
            <div className="flex flex-col items-center gap-4 sm:flex-row">
              <div className="w-full sm:w-1/2">
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie isAnimationActive={false} data={regions} dataKey="value" nameKey="name" innerRadius={54} outerRadius={84} paddingAngle={2} stroke="none">
                      {regions.map((entry, index) => (
                        <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ border: '1px solid #DED8C9', borderRadius: 8, background: '#FFFDF7', fontSize: 12 }}
                      formatter={(value: number) => formatMoney(value)}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="w-full space-y-3 text-sm sm:w-1/2">
                {regions.map((region, index) => (
                  <li key={region.name} className="flex items-baseline gap-2 border-b border-line pb-2">
                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: COLORS[index % COLORS.length] }} />
                    <span className="min-w-0 flex-1 truncate">{region.name}</span>
                    <span className="font-extrabold tabular-nums">{formatMoney(region.value)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        </section>
      </div>

      <section className="grid gap-6 border-t border-line pt-8 lg:grid-cols-[1fr_0.8fr]">
        <div>
          <div className="eyebrow mb-2">Что это значит</div>
          <p className="max-w-2xl text-[15px] leading-relaxed text-muted">
            {formatNumber(stats.days)} дней питания — расчётная оценка: суммарный чек делится на суточную потребность
            каждой семьи по нормам Роспотребнадзора. Методика открыта, диапазон оценки ±15%.
          </p>
        </div>
        <div className="border-l-2 border-brand-500 pl-4">
          <div className="text-sm font-semibold">Следующий шаг</div>
          <p className="mt-1 text-sm leading-relaxed text-muted">Регулярное округление чека превращает разовую помощь в предсказуемую.</p>
        </div>
      </section>
    </div>
  )
}

