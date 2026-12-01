import { ShieldCheck } from 'lucide-react'
import { Card } from '../../components/ui'
import { RULES } from '../../domain/rules'

const EXAMPLES: Record<string, string> = {
  ONE_ACTIVE: 'Семья не может получить второй сертификат, пока не потрачен первый.',
  COOLDOWN_30: 'После помощи должно пройти 30 дней — это защита от повторных обращений в один месяц.',
  AMOUNT_CAP: 'Семья 2+2: 2 × 1 000 ₽ + 2 × 800 ₽ = 3 600 ₽ — максимум для этой семьи.',
  REGION_MATCH: 'Сертификат Московской области не гасится в Татарстане без явного исключения.',
  VELOCITY: 'Больше 5 погашений в час на один магазин — сигнал проверить кассу.',
  CATEGORY_BAN: 'Алкоголь и табак в корзине блокируют оплату сертификатом.',
  ONE_TIME_CODE: 'Код хранится хешем и активируется один раз.',
}

export function FundRules() {
  return (
    <div className="space-y-5">
      <div>
        <div className="eyebrow mb-2">Кабинет Фонда</div>
        <h1 className="text-[32px] font-extrabold leading-none tracking-tight sm:text-[42px]">Правила</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Семь правил, которые сегодня проверяются вручную, а здесь — автоматически до выпуска и оплаты.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {RULES.map((rule, index) => (
          <Card key={rule.code} className="p-5">
            <div className="flex items-start gap-4">
              <span className="font-mono text-[11px] text-muted">{String(index + 1).padStart(2, '0')}</span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={15} className="shrink-0 text-brand-700" />
                  <h2 className="text-lg font-extrabold leading-snug">{rule.title}</h2>
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{rule.description}</p>
                <p className="mt-3 border-l-2 border-line pl-3 text-xs leading-relaxed text-muted">{EXAMPLES[rule.code]}</p>
                <div className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.1em] text-brand-700">{rule.code}</div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-5 sm:p-6">
        <div className="eyebrow mb-3">В жизни</div>
        <h2 className="text-xl font-extrabold">Как это работает</h2>
        <ol className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
          <li><span className="font-mono text-[11px] text-ink">01</span> Сотрудник Фонда выбирает семью и сумму — правила проверяются до нажатия кнопки.</li>
          <li><span className="font-mono text-[11px] text-ink">02</span> Если правило блокирует, выпуск недоступен; если предупреждает — можно выпустить с фиксацией в аудите.</li>
          <li><span className="font-mono text-[11px] text-ink">03</span> На кассе проверяются категории и скорость погашений.</li>
          <li><span className="font-mono text-[11px] text-ink">04</span> Все решения попадают в журнал: кто, когда и почему.</li>
        </ol>
      </Card>
    </div>
  )
}

