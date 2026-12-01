import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { ArrowUpRight, Check, ShoppingCart, X } from 'lucide-react'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { useData } from '../../store/DataProvider'
import { Badge, Button, Card, EmptyState, Modal } from '../../components/ui'
import { formatMoney } from '../../domain/money'
import { familyActiveCert, familyOf, ngoOf } from '../../domain/selectors'
import { getProduct } from '../../data/catalog'

export function FamilyWallet() {
  const { state } = useData()
  const navigate = useNavigate()
  const [qrOpen, setQrOpen] = useState(false)

  const cert = familyActiveCert(state)

  if (!cert) {
    return (
      <EmptyState
        title="Нет активного сертификата"
        text="Сотрудник Фонда ещё не передал сертификат этой семье. Перейдите в реестр Фонда и назначьте сертификат — он появится здесь."
      />
    )
  }

  const family = familyOf(state, cert)
  const ngo = ngoOf(state, cert.familyId)
  const history = state.redemptions.filter(r => r.certificateId === cert.id)

  return (
    <div className="space-y-10">
      <div>
        <div className="eyebrow mb-2">Роль «Семья»</div>
        <h1 className="text-[32px] font-extrabold leading-none tracking-tight sm:text-[42px]">Карта семьи</h1>
        <p className="mt-2 text-sm text-muted">Сертификат на продукты. На кассе выглядит как обычная карта лояльности.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        {/* Card */}
        <div className="overflow-hidden rounded-[32px] bg-gradient-to-br from-brand-900 to-brand-700 text-white shadow-lift">
          <div className="flex items-start justify-between gap-4 px-6 py-5">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-brand-100/70">Сертификат на продукты</div>
              <div className="mt-3 text-[46px] font-extrabold leading-none tabular-nums sm:text-[58px]">
                {formatMoney(cert.balance)}
              </div>
              <div className="mt-2 text-sm text-brand-100/85">
                {family?.label ?? 'семья'} · {cert.region}
              </div>
            </div>
            <Badge tone="green" className="!border-white/20 !bg-white/10 !text-brand-100">
              {cert.id}
            </Badge>
          </div>

          <div className="mx-6 border-t border-dashed border-white/25" />

          <div className="flex flex-wrap items-end justify-between gap-5 px-6 py-5">
            <div className="text-xs leading-relaxed text-brand-100/80">
              <div>Действует до {format(new Date(cert.expiresAt), 'd MMMM yyyy', { locale: ru })}</div>
              <div className="mt-0.5">НКО: {ngo?.name ?? '—'}</div>
              <div className="mt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-brand-100/60">код {cert.code}</div>
            </div>
            <div className="flex items-end gap-4">
              <div className="bg-surface p-2">
                <QRCodeSVG value={`chek-na-dobro:${cert.code}`} size={78} level="M" />
              </div>
              <Button
                onClick={() => setQrOpen(true)}
                variant="secondary"
                className="!border-white/50 !bg-transparent !text-white hover:!border-white hover:!bg-white hover:!text-brand-900"
              >
                Показать QR
              </Button>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl bg-surface p-4 shadow-soft">
            <div className="flex items-center gap-1.5 text-sm font-bold text-brand-700">
              <Check size={15} /> Можно купить
            </div>
            <p className="mt-1 text-[13px] leading-relaxed text-muted">Молочное, яйца, крупы, мясо, овощи, хлеб, масло, фрукты.</p>
          </div>
          <div className="rounded-2xl bg-surface p-4 shadow-soft">
            <div className="flex items-center gap-1.5 text-sm font-bold text-accent">
              <X size={15} /> Нельзя
            </div>
            <p className="mt-1 text-[13px] leading-relaxed text-muted">Алкоголь и табак. Касса отклонит такую корзину.</p>
          </div>

          <div className="rounded-2xl bg-brand-50 p-4">
            <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-brand-700">как платить</div>
            <p className="mt-1.5 text-[13px] leading-relaxed text-brand-900/75">
              Покажите QR на кассе или назовите код. После оплаты придёт чек — его увидит донор, но без ваших
              персональных данных.
            </p>
            <button onClick={() => navigate('/family/checkout')} className="link-draw mt-2.5 text-sm">
              Открыть демо-кассу <ArrowUpRight size={14} />
            </button>
          </div>
        </div>
      </div>

      <section className="rounded-card bg-surface p-5 shadow-soft sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
          <div>
            <div className="eyebrow mb-1">История</div>
            <h2 className="text-2xl font-extrabold">Покупки по карте</h2>
          </div>
          <Button onClick={() => navigate('/family/checkout')}>
            <ShoppingCart size={15} /> В демо-магазин
          </Button>
        </div>

        {history.length === 0 ? (
          <p className="py-6 text-sm text-muted">Покупок пока нет. Начните с демо-кассы — это займёт минуту.</p>
        ) : (
          <ul className="divide-y divide-line">
            {history.map(redemption => (
              <li key={redemption.id} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-4">
                <span className="text-base font-extrabold">
                  {format(new Date(redemption.at), 'd MMMM, HH:mm', { locale: ru })}
                </span>
                <span className="min-w-0 flex-1 truncate text-[13px] text-muted">
                  {redemption.items.map(item => getProduct(item.sku)?.name).filter(Boolean).join(', ')}
                </span>
                <span className="text-base font-extrabold tabular-nums">{formatMoney(redemption.total)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Modal open={qrOpen} onClose={() => setQrOpen(false)} title="Покажите на кассе">
        <div className="flex flex-col items-center gap-5 py-2">
          <div className="border border-line bg-white p-4">
            <QRCodeSVG value={`chek-na-dobro:${cert.code}`} size={208} level="M" />
          </div>
          <div className="text-center">
            <div className="font-mono text-lg font-semibold tracking-[0.18em]">{cert.code}</div>
            <p className="mt-2 max-w-xs text-xs leading-relaxed text-muted">
              Баланс {formatMoney(cert.balance)}. Код одноразовый: после оплаты он закрывается.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  )
}

