import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight, BadgeCheck, Store } from 'lucide-react'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { useData } from '../../store/DataProvider'
import { Button, Card, EmptyState, Stepper, Timeline } from '../../components/ui'
import { STATUS_LABELS } from '../../domain/certificate'
import { coverageFor, familyOf, ngoOf, redemptionOf, redemptionsOf, storeOf } from '../../domain/selectors'
import { formatDays, formatMoney, formatNumber } from '../../domain/money'
import { getProduct } from '../../data/catalog'

const STEPS = ['Куплен', 'Передан семье', 'Активирован', 'Продукты куплены', 'Закрыт']

function stepIndex(status: string): number {
  switch (status) {
    case 'DRAFT':
      return 0
    case 'ISSUED':
      return 1
    case 'ASSIGNED':
      return 2
    case 'ACTIVE':
      return 3
    case 'PARTIALLY_REDEEMED':
    case 'REDEEMED':
      return 4
    default:
      return 2
  }
}

export function DonorCertificate() {
  const { id } = useParams()
  const { state } = useData()
  const navigate = useNavigate()
  const cert = state.certificates.find(c => c.id === id)

  if (!cert) {
    return (
      <EmptyState
        title="Сертификат не найден"
        text="Возможно, демо-данные сброшены. Вернитесь к списку и выберите сертификат заново."
      />
    )
  }

  const family = familyOf(state, cert)
  const ngo = ngoOf(state, cert.familyId)
  const store = storeOf(state, cert)
  const redemption = redemptionOf(state, cert)
  const allRedemptions = redemptionsOf(state, cert)
  const coverage = coverageFor(state, cert)

  const events = [
    { at: cert.issuedAt, title: 'Сертификат выпущен', note: `Оплата ${formatMoney(cert.amount)}` },
    cert.assignedAt ? { at: cert.assignedAt, title: 'Передан семье', note: family ? `${family.label} · ${family.region}` : undefined } : null,
    cert.activatedAt ? { at: cert.activatedAt, title: 'Активирован на кассе' } : null,
    redemption
      ? {
          at: redemption.at,
          title: 'Продукты куплены',
          note: store ? `${store.name}, ${store.city}` : undefined,
        }
      : null,
    cert.redeemedAt ? { at: cert.redeemedAt, title: 'Сертификат закрыт' } : null,
  ]
    .filter((event): event is { at: string; title: string; note?: string } => Boolean(event))
    .map(event => ({ ...event, at: format(new Date(event.at), 'd MMMM yyyy, HH:mm', { locale: ru }) }))

  return (
    <div className="space-y-8">
      <button
        onClick={() => navigate('/donor/certificates')}
        className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft size={14} /> Все сертификаты
      </button>

      {/* Document */}
      <article className="overflow-hidden rounded-card bg-surface shadow-soft">
        <div className="flex flex-wrap items-start justify-between gap-6 bg-gradient-to-br from-brand-900 to-brand-700 px-5 py-6 text-white sm:px-7 sm:py-7">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-brand-100">Сертификат на продукты</div>
            <h1 className="mt-2 text-[34px] font-extrabold leading-none tracking-tight sm:text-[44px]">{cert.id}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11.5px] font-bold">
                <span className="h-1.5 w-1.5 rounded-full bg-acid" />
                {STATUS_LABELS[cert.status]}
              </span>
              {coverage && (
                <span className="inline-flex rounded-full bg-acid px-2.5 py-1 text-[11.5px] font-bold text-brand-900">
                  хватило ≈ {formatDays(coverage.days)}
                </span>
              )}
              {cert.blockedReason && (
                <span className="inline-flex rounded-full bg-accent px-2.5 py-1 text-[11.5px] font-bold text-white">{cert.blockedReason}</span>
              )}
            </div>
            <p className="mt-3 text-xs text-brand-100">
              {format(new Date(cert.issuedAt), 'd MMMM yyyy', { locale: ru })} · {cert.region} · код {cert.code}
            </p>
          </div>

          <div className="text-right">
            <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-brand-100">номинал</div>
            <div className="mt-1 text-[34px] font-extrabold leading-none tabular-nums sm:text-[40px]">
              {formatMoney(cert.amount)}
            </div>
            <div className="mt-2 text-xs text-brand-100">остаток {formatMoney(cert.balance)}</div>
          </div>
        </div>

        <div className="grid divide-y divide-line sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          <div className="p-5">
            <div className="eyebrow">семья</div>
            <div className="mt-1.5 flex items-center gap-1.5 font-semibold">
              {family?.label ?? 'ещё не назначена'}
              <BadgeCheck size={14} className="text-brand-500" />
            </div>
            <div className="mt-1 text-xs leading-relaxed text-muted">
              {family ? `${family.region} · ${ngo?.name ?? 'НКО'}` : 'Обезличенный профиль'}
            </div>
          </div>

          <div className="p-5">
            <div className="eyebrow">магазин</div>
            <div className="mt-1.5 flex items-center gap-1.5 font-semibold">
              <Store size={14} className="text-muted" />
              {store ? store.name : 'покупки не было'}
            </div>
            <div className="mt-1 text-xs text-muted">{store?.city ?? '—'}</div>
          </div>

          <div className="p-5">
            <div className="eyebrow">покрытие</div>
            <div className="mt-1.5 text-xl font-extrabold tabular-nums">
              {coverage ? `≈ ${formatDays(coverage.days)}` : '—'}
            </div>
            <div className="mt-1 text-xs text-muted">{coverage ? `${formatNumber(coverage.kcal)} ккал` : 'считается по чеку'}</div>
          </div>

          <div className="p-5">
            <div className="eyebrow">действует до</div>
            <div className="mt-1.5 font-semibold">{format(new Date(cert.expiresAt), 'd MMMM yyyy', { locale: ru })}</div>
            <div className="mt-1 text-xs text-muted">60 дней с выпуска</div>
          </div>
        </div>

        <div className="border-t border-line px-5 py-5 sm:px-7">
          <Stepper steps={STEPS} current={stepIndex(cert.status)} />
        </div>
      </article>

      {redemption ? (
        <section className="grid gap-6 lg:grid-cols-[1.55fr_0.75fr]">
          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line px-5 py-4">
              <div>
                <div className="eyebrow">{allRedemptions.length > 1 ? 'последняя покупка' : 'чек'}</div>
                <h2 className="mt-1 text-xl font-extrabold">Что куплено</h2>
              </div>
              <div className="text-right">
                <div className="eyebrow">итого</div>
                <div className="text-xl font-extrabold tabular-nums">{formatMoney(redemption.total)}</div>
              </div>
            </div>

            <div className="overflow-x-auto px-5">
              <table className="w-full min-w-[520px] text-sm">
                <thead>
                  <tr className="border-b border-line text-left">
                    <th className="py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted">товар</th>
                    <th className="py-2.5 text-right font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted">кол-во</th>
                    <th className="py-2.5 text-right font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted">вес</th>
                    <th className="py-2.5 text-right font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted">ккал</th>
                    <th className="py-2.5 text-right font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted">сумма</th>
                  </tr>
                </thead>
                <tbody>
                  {redemption.items.map(item => {
                    const product = getProduct(item.sku)
                    if (!product) return null
                    const grams = product.grams * item.qty
                    const kcal = Math.round((grams * product.kcal100) / 100)
                    return (
                      <tr key={item.sku} className="border-b border-line/70 last:border-0">
                        <td className="py-2.5">{product.name}</td>
                        <td className="py-2.5 text-right tabular-nums">
                          {item.qty} × {product.unit}
                        </td>
                        <td className="py-2.5 text-right tabular-nums">{formatNumber(grams / 1000)} кг</td>
                        <td className="py-2.5 text-right tabular-nums">{formatNumber(kcal)}</td>
                        <td className="py-2.5 text-right font-semibold tabular-nums">{formatMoney(product.price * item.qty)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <div className="border-t border-line px-5 py-3 text-xs text-muted">
              Чек от {format(new Date(redemption.at), 'd MMMM, HH:mm', { locale: ru })}
              {allRedemptions.length > 1 && ' · расчёт «дней» учитывает все покупки сертификата'}
            </div>
          </Card>

          {coverage && (
            <div className="flex flex-col gap-6 self-start rounded-2xl bg-brand-50 p-5 sm:p-6">
              <div>
                <div className="eyebrow !text-brand-700">покрытие набора</div>
                <div className="mt-2 text-[44px] font-extrabold leading-none text-brand-700 sm:text-[54px]">
                  ≈ {formatDays(coverage.days)}
                </div>
                <p className="mt-3 text-[13px] leading-relaxed text-brand-700">
                  для семьи из {family ? family.composition.adults + family.composition.children + family.composition.elderly : 1} чел.
                  <br />
                  {formatNumber(coverage.kcal)} ккал · {formatNumber(coverage.protein)} г белка
                </p>
                <div className="mt-4 inline-flex items-baseline gap-2 rounded-full bg-white/80 px-3 py-1.5">
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.06em] text-brand-700">человеко-дни</span>
                  <span className="text-[15px] font-extrabold text-brand-700">{formatDays(coverage.personDays)}</span>
                </div>
              </div>
              <div>
                <div className="border-t border-brand-200 pt-3 text-xs leading-relaxed text-brand-700">
                  Диапазон оценки: {coverage.range[0]}–{coverage.range[1]} дн. Это расчёт по нормам, а не опрос семьи.
                </div>
                <Link to="/methodology" className="link-draw mt-3 text-xs !text-brand-700">
                  Как считаем <ArrowUpRight size={13} />
                </Link>
              </div>
            </div>
          )}
        </section>
      ) : (
        <Card className="p-5 sm:p-6">
          <div className="eyebrow">покупок не было</div>
          <h2 className="mt-1 text-xl font-extrabold">
            {cert.status === 'ISSUED' ? 'Сертификат ждёт назначения' : 'Семья ещё не оплатила продукты'}
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            {cert.status === 'ISSUED'
              ? 'Передайте сертификат семье в кабинете Фонда. После покупки здесь появится чек и расчёт покрытия.'
              : 'Как только семья оплатит продукты, здесь появится чек, магазин и «на сколько дней хватило».'}
          </p>
        </Card>
      )}

      <section className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <Card className="p-5 sm:p-6">
          <div className="eyebrow mb-3">история</div>
          <Timeline events={events} />
        </Card>

        <div className="flex flex-col justify-between gap-5 rounded-card bg-brand-50 p-5 sm:p-6">
          <p className="text-sm leading-relaxed text-muted">
            Профиль семьи обезличен: ни имён, ни адресов. Чек показывается категориями и весом, без персональных данных.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => navigate('/donor?buy=1')}>
              Помочь ещё <ArrowRight size={15} />
            </Button>
            <Button variant="secondary" onClick={() => navigate('/donor/report')}>
              Годовой отчёт
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}

