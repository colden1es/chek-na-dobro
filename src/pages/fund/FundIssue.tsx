import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react'
import { useData } from '../../store/DataProvider'
import { Badge, Button, Card, Field, inputClass, useToast } from '../../components/ui'
import { amountCap, blocking, lastHelpFor, validateIssue, warnings } from '../../domain/rules'
import { formatMoney } from '../../domain/money'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

const AMOUNTS = [500, 1000, 3000]

export function FundIssue() {
  const { state, dispatch } = useData()
  const { push } = useToast()
  const navigate = useNavigate()
  const [familyId, setFamilyId] = useState('f5')
  const [amount, setAmount] = useState(1000)

  const family = state.families.find(f => f.id === familyId) ?? state.families[0]

  const results = useMemo(
    () =>
      validateIssue({
        amount,
        region: family.region,
        family,
        certificates: state.certificates,
        now: new Date(),
      }),
    [amount, family, state.certificates],
  )

  const blocked = blocking(results)
  const warned = warnings(results)
  const last = lastHelpFor(family.id, state.certificates)

  const issue = () => {
    if (blocked.length > 0) return
    const newId = `OC-${9001 + state.certificates.length}`
    dispatch({ type: 'issue', amount, program: 'food', familyId: family.id, region: family.region })
    push(`Сертификат ${newId} выпущен для «${family.label}»`)
    navigate(`/fund/registry?q=${newId}`)
  }

  return (
    <div className="space-y-5">
      <div>
        <div className="eyebrow mb-2">Кабинет Фонда</div>
        <h1 className="text-[32px] font-extrabold leading-none tracking-tight sm:text-[42px]">Выпуск сертификата</h1>
        <p className="mt-2 text-sm text-muted">Правила проверяются до выпуска — как в реальном процессе Фонда.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="space-y-4 p-5">
          <Field label="Семья" hint={`Лимит по составу: ${formatMoney(amountCap(family))}`}>
            <select value={familyId} onChange={event => setFamilyId(event.target.value)} className={inputClass}>
              {state.families.map(item => (
                <option key={item.id} value={item.id}>
                  {item.label} · {item.region}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Сумма">
            <div className="grid grid-cols-3 gap-2">
              {AMOUNTS.map(value => (
                <button
                  key={value}
                  onClick={() => setAmount(value)}
                  className={`rounded-btn border px-3 py-3 text-sm font-bold transition-colors ${
                    amount === value ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-line hover:border-brand-200'
                  }`}
                >
                  {formatMoney(value)}
                </button>
              ))}
            </div>
          </Field>

          <Field label="Программа">
            <select className="w-full rounded-btn border border-line bg-surface px-3 py-2.5 text-sm" defaultValue="food">
              <option value="food">Продуктовая помощь</option>
              <option value="school">Школьный набор</option>
              <option value="care">Гигиена и уход</option>
            </select>
          </Field>

          <div className="rounded-btn bg-bg p-3 text-xs text-muted">
            <div className="font-semibold text-ink">Профиль семьи</div>
            <div className="mt-1">
              {family.composition.adults} взрослых · {family.composition.children} детей · {family.composition.elderly} пожилых
            </div>
            <div className="mt-1">
              Последняя помощь:{' '}
              {last ? format(new Date(last), 'd MMMM yyyy', { locale: ru }) : 'не было'}
            </div>
          </div>

          <Button onClick={issue} disabled={blocked.length > 0} size="lg" className="w-full">
            Выпустить сертификат
          </Button>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2">
            <Info size={18} className="text-brand-700" />
            <h2 className="text-lg font-bold">Проверка правил</h2>
          </div>

          <ul className="mt-3 space-y-2">
            {results.map((result, index) => (
              <li key={index} className="flex items-start gap-2 rounded-btn border border-line p-3 text-sm">
                {result.ok ? (
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-brand-500" />
                ) : result.severity === 'block' ? (
                  <XCircle size={17} className="mt-0.5 shrink-0 text-accent" />
                ) : (
                  <AlertTriangle size={17} className="mt-0.5 shrink-0 text-warn" />
                )}
                <span>
                  <span className="font-semibold">
                    {result.ok ? 'Правило пройдено' : result.code}
                  </span>
                  {!result.ok && <span className="block text-xs text-muted">{result.message}</span>}
                </span>
              </li>
            ))}
          </ul>

          {blocked.length > 0 && (
            <div className="mt-4 rounded-btn border border-[#f8cfcb] bg-accent-50 p-3 text-sm text-accent">
              Выпуск заблокирован: {blocked[0].ok === false ? blocked[0].message : ''}
            </div>
          )}
          {blocked.length === 0 && warned.length > 0 && (
            <div className="mt-4 rounded-btn border border-[#f0e0bd] bg-warn-50 p-3 text-sm text-warn">
              Есть предупреждение: {warned[0].ok === false ? warned[0].message : ''}. Выпуск возможен.
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            <Badge tone={blocked.length ? 'red' : 'green'} dot>
              {blocked.length ? 'Заблокировано' : 'Можно выпускать'}
            </Badge>
            <Badge tone="gray">правил: {results.length}</Badge>
          </div>
        </Card>
      </div>
    </div>
  )
}
