import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { ArrowRight, ArrowUpRight, Check, Receipt, ShieldCheck, ShoppingBasket } from 'lucide-react'
import { useData, useDonor } from '../../store/DataProvider'
import { Badge, Button, Card, Field, Modal, Progress, SectionHead, Stat, useToast } from '../../components/ui'
import { STATUS_LABELS, STATUS_TONE } from '../../domain/certificate'
import { certificatesOfDonor, coverageFor, donorStats, familyOf } from '../../domain/selectors'
import { formatDays, formatMoney, formatNumber } from '../../domain/money'
import { DEMO_BASKET, basketTotal } from '../../data/catalog'

const AMOUNTS = [500, 1000, 3000]

export function DonorHome() {
  const { state, dispatch } = useData()
  const donor = useDonor('d1')
  const navigate = useNavigate()
  const { push } = useToast()
  const [params, setParams] = useSearchParams()
  const [buyOpen, setBuyOpen] = useState(false)
  const [amount, setAmount] = useState(1000)

  useEffect(() => {
    if (params.get('buy') === '1') {
      setBuyOpen(true)
      params.delete('buy')
      setParams(params, { replace: true })
    }
  }, [params, setParams])

  const certs = certificatesOfDonor(state, donor.id)
  const stats = donorStats(state, donor.id)
  const active =
    certs.find(c => ['ACTIVE', 'PARTIALLY_REDEEMED'].includes(c.status)) ??
    certs.find(c => c.status === 'ASSIGNED') ??
    certs.find(c => c.status === 'ISSUED')
  const activeCoverage = active ? coverageFor(state, active) : null
  const basketSum = basketTotal(DEMO_BASKET)

  const buy = () => {
    dispatch({ type: 'purchase', donorId: donor.id, amount, program: 'food' })
    const newId = `OC-${9001 + state.certificates.length}`
    setBuyOpen(false)
    push(`Сертификат на ${formatMoney(amount)} создан`)
    navigate(`/donor/certificates/${newId}`)
  }

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-[36px] bg-gradient-to-br from-brand-900 via-brand-700 to-[#0E8A3C] px-6 py-8 text-white shadow-lift sm:px-10 sm:py-12 lg:px-12">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-acid/20 blur-2xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-32 -left-20 h-64 w-64 rounded-full bg-brand-500/30 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div>
            <div className="enter flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-[11.5px] font-bold">
                <span className="h-1.5 w-1.5 rounded-full bg-acid" /> X5 Club · благотворительность
              </span>
              <span className="text-[11.5px] font-medium text-brand-100">демо-кабинет донора</span>
            </div>

            <h1 className="enter enter-2 mt-5 text-balance text-[38px] font-extrabold leading-[0.98] tracking-tight sm:text-[52px] lg:text-[58px]">
              Сертификат на продукты с отчётом <span className="text-acid">до чека</span>
            </h1>

            <p className="enter enter-3 mt-5 max-w-lg text-pretty text-[15px] leading-relaxed text-brand-100 sm:text-base">
              {donor.name}, вы помогли {stats.families} семьям. Видно путь каждой помощи: кто получил сертификат, что
              купил и на сколько дней хватило продуктов.
            </p>

            <div className="enter enter-3 mt-7 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-white/20 pt-5 sm:grid-cols-4">
              {[
                { label: 'помощь', value: formatMoney(stats.total) },
                { label: 'сертификатов', value: formatNumber(stats.count) },
                { label: 'дней питания', value: formatNumber(stats.days) },
                { label: 'семей', value: formatNumber(stats.families) },
              ].map(item => (
                <div key={item.label}>
                  <div className="text-[22px] font-extrabold leading-none tabular-nums sm:text-[26px]">{item.value}</div>
                  <div className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-brand-100/75">{item.label}</div>
                </div>
              ))}
            </div>

            <div className="enter enter-4 mt-7 flex flex-wrap items-center gap-3">
              <Button onClick={() => setBuyOpen(true)} className="!bg-white !text-brand-900 hover:!bg-brand-50">
                <ShoppingBasket size={17} /> Купить сертификат
              </Button>
              <button
                onClick={() => navigate('/donor/report')}
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-3 text-sm font-bold text-white/90 transition-colors hover:bg-white/10"
              >
                Годовой отчёт <ArrowUpRight size={15} />
              </button>
            </div>
          </div>

          {/* Certificate card */}
          <div className="enter-media relative mx-auto w-full max-w-[400px] lg:mx-0">
            <div className="absolute -inset-2 rounded-[32px] bg-acid/25" aria-hidden="true" />
            <div className="relative rounded-[26px] bg-surface p-5 text-ink shadow-lift sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">Сертификат</div>
                  <div className="mt-1 text-[24px] font-extrabold leading-none">{active?.id ?? 'OC-1042'}</div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">номинал</div>
                  <div className="mt-1 text-[24px] font-extrabold leading-none tabular-nums">{formatMoney(active?.amount ?? 5000)}</div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl bg-bg p-3">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-muted">получатель</div>
                  <div className="mt-0.5 text-sm font-bold">{active ? familyOf(state, active)?.label ?? 'ожидает назначения' : 'Семья 2+1'}</div>
                  <div className="text-[11px] text-muted">{active?.region ?? 'Московская область'}</div>
                </div>
                {active && (
                  <Badge tone={STATUS_TONE[active.status]} dot>
                    {STATUS_LABELS[active.status]}
                  </Badge>
                )}
              </div>

              <div className="mt-5 grid grid-cols-[1fr_auto] items-end gap-4">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-muted">остаток</div>
                  <div className="mt-1 text-[34px] font-extrabold leading-none tabular-nums">
                    {formatMoney(active?.balance ?? 2775)}
                  </div>
                  <div className="mt-2 text-[11.5px] text-muted">
                    {activeCoverage ? `покрытие набора ≈ ${formatDays(activeCoverage.days)}` : 'покупок пока не было'}
                  </div>
                </div>
                <div className="rounded-2xl border border-line bg-white p-2">
                  <QRCodeSVG value={`chek-na-dobro:${active?.code ?? '1042-8598'}`} size={62} level="M" />
                </div>
              </div>

              <div className="mt-4">
                <Progress value={active ? ((active.amount - active.balance) / active.amount) * 100 : 44} />
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-dashed border-ink/15 pt-3">
                <span className="text-[10.5px] font-semibold text-muted">60 дней · без персональных данных</span>
                <span className="text-[10.5px] font-bold text-brand-700">проверено правилами</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Active certificate */}
      {active && (
        <section className="rounded-card bg-surface p-5 shadow-soft sm:p-7">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="eyebrow mb-1.5">Сейчас в работе</div>
              <h2 className="text-[24px] font-extrabold leading-tight sm:text-[30px]">Один сертификат — один путь</h2>
            </div>
            <Button variant="secondary" size="sm" onClick={() => navigate(`/donor/certificates/${active.id}`)}>
              Открыть карточку <ArrowRight size={14} />
            </Button>
          </div>

          <div className="mt-5 grid gap-5 rounded-2xl bg-bg p-4 sm:grid-cols-[1.3fr_0.7fr] sm:p-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xl font-extrabold">{active.id}</span>
                <Badge tone={STATUS_TONE[active.status]} dot>
                  {STATUS_LABELS[active.status]}
                </Badge>
              </div>
              <div className="mt-1 text-xs text-muted">
                {familyOf(state, active)?.label ?? 'семья ещё не назначена'} · {active.region}
              </div>

              <div className="mt-5 grid grid-cols-3 gap-4">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-muted">сумма</div>
                  <div className="mt-1 text-lg font-extrabold tabular-nums">{formatMoney(active.amount)}</div>
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-muted">остаток</div>
                  <div className="mt-1 text-lg font-extrabold tabular-nums">{formatMoney(active.balance)}</div>
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-muted">покрытие</div>
                  <div className="mt-1 text-lg font-extrabold tabular-nums">
                    {activeCoverage ? `≈ ${formatDays(activeCoverage.days)}` : '—'}
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <Progress value={((active.amount - active.balance) / active.amount) * 100} />
              </div>
            </div>

            <div className="flex flex-col justify-between gap-3 border-t border-line pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
              <p className="text-[13px] leading-relaxed text-muted">
                Семья показывает QR на кассе. После оплаты здесь появится чек и «сколько дней хватило» — без анкет и
                звонков.
              </p>
              <button onClick={() => navigate(`/donor/certificates/${active.id}`)} className="link-draw self-start text-sm">
                Чек и история <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* How it works */}
      <section className="space-y-5">
        <SectionHead eyebrow="Как это работает" title="Три шага, без склада и очереди" />
        <div className="grid gap-5 sm:grid-cols-3">
          {[
            {
              icon: ShoppingBasket,
              title: 'Вы выбираете номинал',
              text: '500, 1 000 или 3 000 ₽. До оплаты видно пример набора и расчёт покрытия.',
            },
            {
              icon: Receipt,
              title: 'Семья покупает сама',
              text: 'Платит на кассе как обычной картой лояльности. Алкоголь и табак отсекаются правилами.',
            },
            {
              icon: ShieldCheck,
              title: 'Вы получаете отчёт',
              text: 'Чек, категории, магазин и «на сколько дней хватило» — в карточке и годовом отчёте.',
            },
          ].map((item, index) => (
            <div key={item.title} className="rounded-card bg-surface p-5 shadow-soft sm:p-6">
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                  <item.icon size={20} />
                </span>
                <span className="text-[12px] font-bold text-muted">0{index + 1}</span>
              </div>
              <h3 className="mt-5 text-[17px] font-extrabold">{item.title}</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Quote */}
      <section className="rounded-[36px] bg-brand-50 px-6 py-8 sm:px-10 sm:py-12">
        <div className="max-w-3xl">
          <div className="text-[11px] font-bold uppercase tracking-[0.1em] text-brand-700">Почему это важно</div>
          <blockquote className="mt-3 text-balance text-[28px] font-extrabold leading-[1.1] text-brand-900 sm:text-[40px]">
            «46% сомневающихся доноров боятся, что деньги не дойдут».
          </blockquote>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-brand-900/70">
            Поэтому мы показываем не отчёт «в целом», а путь конкретного сертификата — от покупки до чека.
          </p>
          <a href="#/methodology" className="link-draw mt-5 text-sm !text-brand-700">
            Как считаются дни <ArrowUpRight size={15} />
          </a>
        </div>
      </section>

      {/* Stats + note */}
      <section className="grid gap-5 lg:grid-cols-[1fr_1fr]">
        <div className="rounded-card bg-surface p-5 shadow-soft sm:p-7">
          <div className="eyebrow mb-4">Годовой итог</div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-7">
            <Stat label="Помощь" value={formatMoney(stats.total)} hint="сумма выпущенных сертификатов" />
            <Stat label="Семей" value={formatNumber(stats.families)} hint="получили продукты" />
            <Stat label="Дней питания" value={formatNumber(stats.days)} hint="расчёт по нормам, ±15%" />
            <Stat label="Регионов" value={formatNumber(stats.regions)} hint="Московская и Рязанская области" />
          </div>
        </div>

        <div className="flex flex-col justify-between gap-6 rounded-card bg-surface p-5 shadow-soft sm:p-7">
          <div>
            <div className="flex items-center gap-2">
              <Check size={17} className="text-brand-500" />
              <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">Честно о данных</span>
            </div>
            <p className="mt-3 text-[15px] leading-relaxed">
              Семьи, чеки и сертификаты внутри демо — синтетические. Публичные цифры Фонда взяты из открытых источников
              и подписаны ссылками в README.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge tone="gray">без персональных данных</Badge>
            <Badge tone="gray">открытая методика</Badge>
            <Badge tone="gray">MIT</Badge>
          </div>
          <button onClick={() => navigate('/about')} className="link-draw self-start text-sm">
            О проекте <ArrowRight size={14} />
          </button>
        </div>
      </section>

      <Modal
        open={buyOpen}
        onClose={() => setBuyOpen(false)}
        title="Купить сертификат"
        footer={
          <>
            <Button variant="secondary" onClick={() => setBuyOpen(false)}>
              Отмена
            </Button>
            <Button onClick={buy}>Оплатить {formatMoney(amount)}</Button>
          </>
        }
      >
        <Field label="Сумма сертификата">
          <div className="grid grid-cols-3 gap-2">
            {AMOUNTS.map(value => (
              <button
                key={value}
                onClick={() => setAmount(value)}
                className={`rounded-2xl border px-3 py-3 text-base font-extrabold tabular-nums transition-colors ${
                  amount === value ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-line hover:border-ink/30'
                }`}
              >
                {formatMoney(value)}
              </button>
            ))}
          </div>
        </Field>

        <div className="mt-4 rounded-2xl bg-bg p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="font-bold">Пример набора</span>
            <span className="text-[11px] font-semibold text-muted">демо-корзина</span>
          </div>
          <ul className="mt-2 space-y-1 text-[13px] leading-relaxed text-muted">
            <li>Молоко, яйца, гречка, макароны, курица</li>
            <li>Хлеб, картофель, морковь, масло, яблоки</li>
          </ul>
          <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-sm">
            <span className="font-semibold">Стоимость набора</span>
            <span className="text-base font-extrabold tabular-nums">{formatMoney(basketSum)}</span>
          </div>
        </div>

        <p className="mt-4 rounded-2xl bg-brand-50 p-3 text-xs leading-relaxed text-brand-900/80">
          В демо оплата не проходит: сертификат создаётся локально, чтобы показать весь путь до чека.
        </p>
      </Modal>
    </div>
  )
}
