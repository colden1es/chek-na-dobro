import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Check, ChevronDown, X } from 'lucide-react'

/* ---------- Button ---------- */

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg'

const VARIANTS: Record<Variant, string> = {
  primary:
    'border border-brand-500 bg-brand-500 text-white hover:border-brand-700 hover:bg-brand-700 active:translate-y-px active:scale-[0.99] disabled:border-[#E3E5E2] disabled:bg-[#E3E5E2] disabled:text-[#8A8F8A]',
  secondary:
    'border border-line bg-surface text-ink hover:border-ink/30 hover:bg-bg active:translate-y-px active:scale-[0.99] disabled:border-line disabled:bg-bg disabled:text-muted/60',
  ghost:
    'border border-transparent bg-transparent text-brand-700 hover:bg-brand-50 active:translate-y-px active:scale-[0.99] disabled:text-muted/50',
  danger:
    'border border-accent bg-accent text-white hover:bg-[#c22e27] hover:border-[#c22e27] active:translate-y-px active:scale-[0.99] disabled:border-[#E3E5E2] disabled:bg-[#E3E5E2] disabled:text-[#8A8F8A]',
}

const SIZES: Record<Size, string> = {
  sm: 'h-9 px-4 text-[13px]',
  md: 'h-11 px-5 text-sm',
  lg: 'h-[52px] px-7 text-base',
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-btn font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:cursor-not-allowed ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    />
  )
}

/* ---------- Card ---------- */

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-card border border-line/70 bg-surface shadow-soft ${className}`}>{children}</div>
}

/* ---------- Section heading ---------- */

export function SectionHead({
  eyebrow,
  title,
  lead,
  action,
  className = '',
}: {
  eyebrow?: string
  title: string
  lead?: string
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={`flex flex-wrap items-end justify-between gap-4 ${className}`}>
      <div className="max-w-2xl">
        {eyebrow && <div className="eyebrow mb-2">{eyebrow}</div>}
        <h2 className="text-balance text-[26px] font-extrabold leading-[1.12] sm:text-[36px]">{title}</h2>
        {lead && <p className="mt-2 max-w-xl text-pretty text-sm leading-relaxed text-muted sm:text-[15px]">{lead}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

/* ---------- Badge ---------- */

const TONES = {
  green: 'bg-brand-50 text-brand-700 border-brand-100',
  amber: 'bg-warn-50 text-warn border-[#ffd9c2]',
  blue: 'bg-info-50 text-info border-[#d3e2ff]',
  gray: 'bg-[#F2F3F1] text-muted border-line',
  red: 'bg-accent-50 text-accent border-[#f8cfcb]',
} as const

export function Badge({
  children,
  tone = 'gray',
  dot = false,
  className = '',
}: {
  children: ReactNode
  tone?: keyof typeof TONES
  dot?: boolean
  className?: string
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11.5px] font-semibold leading-none ${TONES[tone]} ${className}`}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  )
}

/* ---------- Stat ---------- */

export function Stat({
  label,
  value,
  hint,
  invert = false,
}: {
  label: string
  value: ReactNode
  hint?: string
  invert?: boolean
}) {
  return (
    <div className={invert ? 'text-white' : 'text-ink'}>
      <div className={`eyebrow ${invert ? '!text-brand-100' : ''}`}>{label}</div>
      <div className="mt-1.5 text-[30px] font-extrabold leading-none tabular-nums sm:text-[38px]">{value}</div>
      {hint && <div className={`mt-2 text-xs leading-snug ${invert ? 'text-brand-100/80' : 'text-muted'}`}>{hint}</div>}
    </div>
  )
}

/* ---------- Modal ---------- */

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  wide = false,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  footer?: ReactNode
  wide?: boolean
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`max-h-[92vh] w-full overflow-y-auto rounded-t-modal border border-line bg-surface shadow-lift sm:rounded-modal ${
          wide ? 'sm:max-w-2xl' : 'sm:max-w-lg'
        }`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-5 sm:px-7">
          <div>
            <div className="eyebrow mb-1.5">Чек на добро</div>
            <h2 className="text-[22px] font-extrabold leading-tight">{title}</h2>
          </div>
          <button onClick={onClose} aria-label="Закрыть" className="rounded-full p-2 text-muted hover:bg-bg hover:text-ink">
            <X size={20} />
          </button>
        </div>
        <div className="p-5 sm:p-7">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-4 sm:px-7">{footer}</div>}
      </div>
    </div>
  )
}

/* ---------- Toast ---------- */

type ToastItem = { id: number; text: string; tone: 'success' | 'error' | 'info' }
const ToastContext = createContext<{ push: (text: string, tone?: ToastItem['tone']) => void } | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])

  const push = useCallback((text: string, tone: ToastItem['tone'] = 'success') => {
    const id = Date.now() + Math.random()
    setItems(prev => [...prev, { id, text, tone }])
    setTimeout(() => setItems(prev => prev.filter(i => i.id !== id)), 4200)
  }, [])

  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:right-4 sm:items-end"
        aria-live="polite"
      >
        {items.map(item => (
          <div
            key={item.id}
            className={`pointer-events-auto w-full max-w-sm rounded-2xl border px-4 py-3 text-sm font-medium shadow-lift ${
              item.tone === 'error'
                ? 'border-accent bg-accent text-white'
                : item.tone === 'info'
                  ? 'border-info bg-info text-white'
                  : 'border-brand-900 bg-brand-900 text-white'
            }`}
          >
            {item.text}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast должен вызываться внутри ToastProvider')
  return ctx
}

/* ---------- Stepper ---------- */

export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="grid gap-3 sm:grid-cols-5">
      {steps.map((step, index) => {
        const done = index < current
        const active = index === current
        return (
          <li key={step} className="flex items-center gap-3 sm:flex-col sm:items-start">
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-[12px] font-bold ${
                done
                  ? 'border-brand-500 bg-brand-500 text-white'
                  : active
                    ? 'border-brand-500 bg-surface text-brand-700 ring-2 ring-brand-100'
                    : 'border-line bg-[#F2F3F1] text-muted'
              }`}
            >
              {done ? '✓' : String(index + 1)}
            </span>
            <span className={`text-[11px] font-semibold leading-tight ${active ? 'text-ink' : 'text-muted'}`}>{step}</span>
          </li>
        )
      })}
    </ol>
  )
}

/* ---------- Timeline ---------- */

export function Timeline({ events }: { events: { at: string; title: string; note?: string }[] }) {
  if (events.length === 0) return <p className="text-sm text-muted">Событий пока нет.</p>
  return (
    <ol className="relative space-y-5 border-l border-line pl-5">
      {events.map((event, index) => (
        <li key={`${event.at}-${index}`} className="relative">
          <span className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full border-2 border-surface bg-brand-500" />
          <div className="text-sm font-semibold">{event.title}</div>
          <div className="mt-0.5 font-mono text-[11px] text-muted">{event.at}</div>
          {event.note && <div className="mt-1 text-sm text-muted">{event.note}</div>}
        </li>
      ))}
    </ol>
  )
}

/* ---------- Progress ---------- */

export function Progress({ value, tone = 'green' }: { value: number; tone?: 'green' | 'amber' }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-paper">
      <div
        className={`h-full rounded-full ${tone === 'amber' ? 'bg-warn' : 'bg-brand-500'}`}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  )
}

/* ---------- Empty ---------- */

export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-card border border-dashed border-line bg-surface p-10 text-center">
      <div className="text-xl font-extrabold">{title}</div>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted">{text}</p>
    </div>
  )
}

/* ---------- Select ---------- */

export interface SelectOption {
  value: string
  label: string
  hint?: string
}

export function SelectMenu({
  value,
  onChange,
  options,
  placeholder = 'Выберите',
  ariaLabel,
  className = '',
  inline = false,
}: {
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  placeholder?: string
  ariaLabel?: string
  className?: string
  inline?: boolean
}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const selected = options.find(option => option.value === value)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen(previous => !previous)}
        className={`${inputClass} flex items-center justify-between gap-3 text-left`}
      >
        <span className={`min-w-0 truncate ${selected ? 'text-ink' : 'text-muted/70'}`}>
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown
          size={16}
          className={`shrink-0 text-muted transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={ariaLabel}
          className={`z-30 mt-2 max-h-72 overflow-y-auto rounded-2xl border border-line bg-surface p-1.5 shadow-lift ${
            inline ? 'relative' : 'absolute left-0 right-0'
          }`}
        >
          {options.map(option => {
            const active = option.value === value
            return (
              <button
                type="button"
                role="option"
                aria-selected={active}
                key={option.value}
                onClick={() => {
                  onChange(option.value)
                  setOpen(false)
                }}
                className={`flex w-full items-start gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                  active ? 'bg-brand-50 text-brand-700' : 'text-ink hover:bg-bg'
                }`}
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold leading-snug">{option.label}</span>
                  {option.hint && <span className="mt-0.5 block text-[11px] text-muted">{option.hint}</span>}
                </span>
                {active && <Check size={15} className="mt-0.5 shrink-0" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

/* ---------- Form ---------- */

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-bold text-ink">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-muted">{hint}</span>}
    </label>
  )
}

export const inputClass =
  'w-full rounded-2xl border border-line bg-surface px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-brand-500 focus:ring-4 focus:ring-brand-100'
