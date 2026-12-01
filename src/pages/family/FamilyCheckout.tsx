import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Minus, Plus, ShoppingCart } from 'lucide-react'
import { useData } from '../../store/DataProvider'
import { Badge, Button, Card, EmptyState, useToast } from '../../components/ui'
import { ProductIcon } from '../../components/ProductIcon'
import { formatDays, formatMoney, formatNumber } from '../../domain/money'
import { familyActiveCert, familyOf } from '../../domain/selectors'
import { blocking, validateRedemption } from '../../domain/rules'
import { basketNutrition, basketTotal, DEMO_BASKET, getProduct, PRODUCTS } from '../../data/catalog'
import { computeCoverage } from '../../domain/nutrition'

type Cart = Record<string, number>

export function FamilyCheckout() {
  const { state, dispatch } = useData()
  const { push } = useToast()
  const navigate = useNavigate()
  const [cart, setCart] = useState<Cart>({})
  const [receipt, setReceipt] = useState<{ total: number; items: { sku: string; qty: number }[] } | null>(null)

  const cert = familyActiveCert(state)
  const family = cert ? familyOf(state, cert) : undefined

  const items = useMemo(
    () => Object.entries(cart).map(([sku, qty]) => ({ sku, qty })).filter(item => item.qty > 0),
    [cart],
  )
  const total = basketTotal(items)

  const coverage = useMemo(() => {
    if (!family || items.length === 0) return null
    return computeCoverage(basketNutrition(items), family.composition)
  }, [items, family])

  if (!cert && !receipt) {
    return (
      <EmptyState
        title="Нет активного сертификата"
        text="Сначала сотрудник Фонда должен передать сертификат семье. Откройте реестр Фонда и назначьте сертификат."
      />
    )
  }

  const add = (sku: string, delta: number) => {
    setCart(prev => ({ ...prev, [sku]: Math.max(0, (prev[sku] ?? 0) + delta) }))
  }

  const pay = () => {
    if (!cert) return
    if (items.length === 0) {
      push('Корзина пуста', 'error')
      return
    }
    if (total > cert.balance) {
      push(`Не хватает ${formatMoney(total - cert.balance)}`, 'error')
      return
    }

    const results = validateRedemption({
      items,
      storeId: 's2',
      redemptions: state.redemptions,
      now: new Date(),
    })
    if (blocking(results).length > 0) {
      const first = blocking(results)[0]
      push(first && first.ok === false ? first.message : 'Правило не пройдено', 'error')
      return
    }

    if (cert.status === 'ASSIGNED') {
      dispatch({ type: 'activate', certId: cert.id })
    }
    dispatch({ type: 'redeem', certId: cert.id, items, storeId: 's2' })
    setReceipt({ total, items })
    push('Оплачено сертификатом')
  }

  if (receipt) {
    const doneCoverage = family ? computeCoverage(basketNutrition(receipt.items), family.composition) : null
    return (
      <div className="mx-auto max-w-xl">
        <div className="overflow-hidden rounded-card bg-surface shadow-soft">
          <div className="border-b border-line px-6 py-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-xl text-brand-700">
              ✓
            </div>
            <h1 className="mt-4 text-[34px] font-extrabold leading-none">Оплачено</h1>
            <p className="mt-2 text-sm text-muted">
              {formatMoney(receipt.total)} списано с сертификата {cert?.id}
            </p>
          </div>

          <div className="px-6 py-5">
            <div className="flex items-center justify-between border-b border-line pb-2">
              <span className="eyebrow">позиции</span>
              <span className="font-mono text-[11px] text-muted">{receipt.items.length}</span>
            </div>
            <ul className="divide-y divide-line/70">
              {receipt.items.map(item => {
                const product = getProduct(item.sku)
                if (!product) return null
                return (
                  <li key={item.sku} className="flex items-center gap-3 py-2.5 text-sm">
                    <ProductIcon sku={product.sku} size={16} className="shrink-0 text-brand-700" />
                    <span className="min-w-0 flex-1 truncate">{product.name} × {item.qty}</span>
                    <span className="tabular-nums">{formatMoney(product.price * item.qty)}</span>
                  </li>
                )
              })}
            </ul>
            <div className="mt-2 flex items-baseline justify-between border-t border-line pt-3">
              <span className="font-semibold">Итого</span>
              <span className="text-2xl font-extrabold tabular-nums">{formatMoney(receipt.total)}</span>
            </div>
          </div>

          {doneCoverage && (
            <div className="border-t border-line bg-brand-50 px-6 py-5">
              <div className="eyebrow !text-brand-700">покрытие набора</div>
              <div className="mt-1 text-[38px] font-extrabold leading-none text-brand-700">
                ≈ {formatDays(doneCoverage.days)}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-brand-700">
                {formatNumber(doneCoverage.kcal)} ккал · {formatNumber(doneCoverage.protein)} г белка · диапазон{' '}
                {doneCoverage.range[0]}–{doneCoverage.range[1]} дн. Это расчёт по нормам, а не опрос семьи.
              </p>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <Button onClick={() => navigate('/donor/certificates/' + cert?.id)}>Посмотреть глазами донора</Button>
          <Button variant="secondary" onClick={() => navigate('/family')}>
            К карте
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <button
            onClick={() => navigate('/family')}
            className="mb-3 inline-flex items-center gap-1.5 text-[12px] font-bold text-muted hover:text-ink"
          >
            <ArrowLeft size={14} /> К карте
          </button>
          <h1 className="text-[32px] font-extrabold leading-none tracking-tight sm:text-[42px]">Демо-касса</h1>
          <p className="mt-2 text-sm text-muted">
            Пятёрочка №208, Москва · баланс {cert ? formatMoney(cert.balance) : '—'}
          </p>
        </div>
        <Badge tone="green" dot>{cert?.code}</Badge>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setCart(Object.fromEntries(DEMO_BASKET.map(item => [item.sku, item.qty])))}
        >
          <ShoppingCart size={15} /> Собрать демо-набор
        </Button>
        {items.length > 0 && (
          <Button variant="ghost" size="sm" onClick={() => setCart({})}>
            Очистить
          </Button>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="order-2 overflow-hidden rounded-card bg-surface px-4 shadow-soft lg:order-1">
          {PRODUCTS.map(product => {
            const qty = cart[product.sku] ?? 0
            return (
              <div
                key={product.sku}
                className={`grid grid-cols-[auto_1fr_auto] items-center gap-3 border-b border-line py-3 transition-colors sm:grid-cols-[auto_1.4fr_0.8fr_auto] ${
                  qty > 0 ? 'bg-brand-50/40' : ''
                }`}
              >
                <span className={`flex h-10 w-10 items-center justify-center rounded-full ${qty > 0 ? 'bg-brand-100 text-brand-700' : 'bg-brand-50 text-brand-700'}`}>
                  <ProductIcon sku={product.sku} size={19} />
                </span>

                <div className="min-w-0">
                  <div className="text-sm font-semibold">{product.name}</div>
                  <div className="text-[11px] text-muted">{product.unit}</div>
                </div>

                <div className="hidden text-right text-base font-extrabold tabular-nums sm:block">
                  {formatMoney(product.price)}
                </div>

                <div className="flex items-center justify-end gap-2">
                  <button
                    onClick={() => add(product.sku, -1)}
                    disabled={qty === 0}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors hover:border-ink/40 hover:bg-bg disabled:opacity-30"
                    aria-label={`Убрать ${product.name}`}
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-6 text-center text-[13px] font-bold tabular-nums">{qty}</span>
                  <button
                    onClick={() => add(product.sku, 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-500 text-white transition-colors hover:bg-brand-700"
                    aria-label={`Добавить ${product.name}`}
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>

        <Card className="order-1 h-fit p-5 lg:order-2 lg:sticky lg:top-28">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <div className="flex items-center gap-2">
              <ShoppingCart size={15} className="text-brand-700" />
              <h2 className="text-lg font-extrabold">Корзина</h2>
            </div>
            <span className="font-mono text-[10.5px] text-muted">{items.length} поз.</span>
          </div>

          {items.length === 0 ? (
            <p className="py-4 text-sm text-muted">Добавьте продукты из списка.</p>
          ) : (
            <ul className="divide-y divide-line/70">
              {items.map(item => {
                const product = getProduct(item.sku)
                if (!product) return null
                return (
                  <li key={item.sku} className="flex items-baseline justify-between gap-3 py-2 text-[13px]">
                    <span className="min-w-0 truncate">
                      {product.name} × {item.qty}
                    </span>
                    <span className="shrink-0 tabular-nums">{formatMoney(product.price * item.qty)}</span>
                  </li>
                )
              })}
            </ul>
          )}

          <div className="mt-3 flex items-baseline justify-between border-t border-line pt-3">
            <span className="font-semibold">Итого</span>
            <span className="text-2xl font-extrabold tabular-nums">{formatMoney(total)}</span>
          </div>

          {coverage && (
            <div className="mt-1 text-xs text-brand-700">
              ≈ {formatDays(coverage.days)} для семьи · {formatNumber(coverage.kcal)} ккал
            </div>
          )}

          <Button onClick={pay} className="mt-4 w-full" disabled={items.length === 0}>
            Оплатить сертификатом
          </Button>
          <p className="mt-2 text-[11px] leading-relaxed text-muted">
            Демо-касса не проводит реальный платёж. Проверяются категории и скорость погашений.
          </p>
        </Card>
      </div>
    </div>
  )
}

