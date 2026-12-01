import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useSearchParams } from 'react-router-dom'
import { ArrowUpRight, BarChart3, ClipboardList, ListChecks, PlayCircle, PlusCircle, ShieldCheck } from 'lucide-react'
import { DemoScript, DemoStrip, Logo, RoleSwitcher } from '../components/brand'
import { Button } from '../components/ui'

const FUND_NAV = [
  { to: '/fund', label: 'Дашборд', icon: BarChart3, end: true },
  { to: '/fund/registry', label: 'Реестр', icon: ClipboardList, end: false },
  { to: '/fund/issue', label: 'Выпуск', icon: PlusCircle, end: false },
  { to: '/fund/rules', label: 'Правила', icon: ShieldCheck, end: false },
  { to: '/fund/audit', label: 'Аудит', icon: ListChecks, end: false },
]

export function Layout() {
  const [scriptOpen, setScriptOpen] = useState(false)
  const [params] = useSearchParams()
  const location = useLocation()

  useEffect(() => {
    if (params.get('demo') === '1') setScriptOpen(true)
  }, [params])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  const isFund = location.pathname.startsWith('/fund')

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <header className="sticky top-0 z-30 border-b border-line/80 bg-surface">
        <div className="mx-auto flex h-[76px] max-w-[1240px] items-center gap-4 px-5 sm:px-8">
          <Logo />
          <div className="ml-auto flex items-center gap-2 sm:gap-4">
            <RoleSwitcher />
            <Button variant="secondary" size="sm" onClick={() => setScriptOpen(true)} className="hidden sm:inline-flex">
              <PlayCircle size={15} /> Сценарий
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setScriptOpen(true)}
              className="!h-10 !w-10 !px-0 sm:hidden"
              aria-label="Сценарий демо"
            >
              <PlayCircle size={18} />
            </Button>
          </div>
        </div>
      </header>

      <DemoStrip />

      <div className="mx-auto flex w-full max-w-[1240px] flex-1 gap-6 px-5 py-6 sm:px-8 sm:py-8">
        {isFund && (
          <aside className="hidden w-56 shrink-0 lg:block">
            <div className="sticky top-28 rounded-card bg-surface p-2 shadow-soft">
              <div className="px-3 pb-2 pt-2 text-[11px] font-bold uppercase tracking-[0.08em] text-muted">Кабинет Фонда</div>
              <ul className="space-y-1">
                {FUND_NAV.map(item => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 rounded-full px-3.5 py-2.5 text-[13px] font-bold transition-colors ${
                          isActive ? 'bg-brand-50 text-brand-700' : 'text-muted hover:bg-bg hover:text-ink'
                        }`
                      }
                    >
                      <item.icon size={16} className="shrink-0 opacity-80" />
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
              <div className="m-1 mt-3 rounded-2xl bg-bg p-3">
                <div className="text-[12px] font-bold text-ink">Подсказка</div>
                <p className="mt-1 text-[11px] leading-relaxed text-muted">
                  Реестр общий: изменения сразу видны донору и семье.
                </p>
              </div>
            </div>
          </aside>
        )}

        <main className="min-w-0 flex-1 pb-12">
          {isFund && (
            <nav className="mb-5 flex flex-wrap gap-2 lg:hidden" aria-label="Разделы кабинета Фонда">
              {FUND_NAV.map(item => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `shrink-0 rounded-full px-4 py-2 text-[12px] font-bold transition-colors ${
                      isActive ? 'bg-brand-500 text-white' : 'bg-surface text-muted hover:text-ink'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          )}
          <Outlet />
        </main>
      </div>

      <footer className="border-t border-line bg-[#EDEFEC]">
        <div className="mx-auto max-w-[1240px] px-5 py-12 sm:px-8 sm:py-14">
          <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
            <div>
              <div className="text-[22px] font-extrabold tracking-tight">Чек на добро</div>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
                Слой доверия к продуктовым сертификатам фонда «Выручаем»: донор видит путь денег до чека, Фонд — реестр
                и правила, семья покупает сама.
              </p>
              <div className="mt-5 flex gap-2">
                {['X5', 'MIT', '2026'].map(tag => (
                  <span key={tag} className="rounded-full bg-surface px-3 py-1 text-[11px] font-bold text-muted">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <div className="text-[12px] font-bold uppercase tracking-[0.08em] text-muted">Разделы</div>
              <ul className="mt-4 space-y-2.5 text-sm font-medium">
                <li><a className="hover:text-brand-700" href="#/donor">Кабинет донора</a></li>
                <li><a className="hover:text-brand-700" href="#/fund">Кабинет Фонда</a></li>
                <li><a className="hover:text-brand-700" href="#/family">Карта семьи</a></li>
                <li><a className="hover:text-brand-700" href="#/methodology">Методика расчёта</a></li>
              </ul>
            </div>

            <div>
              <div className="text-[12px] font-bold uppercase tracking-[0.08em] text-muted">Документы</div>
              <ul className="mt-4 space-y-2.5 text-sm font-medium">
                <li><a className="inline-flex items-center gap-1 hover:text-brand-700" href="#/about">О проекте <ArrowUpRight size={13} /></a></li>
                <li><a className="inline-flex items-center gap-1 hover:text-brand-700" href="#/fund/rules">Правила выдачи <ArrowUpRight size={13} /></a></li>
                <li><a className="inline-flex items-center gap-1 hover:text-brand-700" href="#/fund/audit">Журнал аудита <ArrowUpRight size={13} /></a></li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-ink/10 pt-5 text-[11px] leading-relaxed text-muted sm:flex-row sm:items-center">
            <p>Демо-проект для конкурса X5 «Вайбкодинг добрых дел». Не является официальным продуктом X5.</p>
            <p className="sm:ml-auto">Данные синтетические · открытая методика</p>
          </div>
        </div>
      </footer>

      <DemoScript open={scriptOpen} onClose={() => setScriptOpen(false)} />

      <nav className="sticky bottom-0 z-20 grid grid-cols-3 border-t border-line bg-surface md:hidden">
        {[
          { to: '/donor', label: 'Донор', icon: BarChart3 },
          { to: '/fund', label: 'Фонд', icon: ClipboardList },
          { to: '/family', label: 'Семья', icon: ShieldCheck },
        ].map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 py-2.5 text-[10px] font-bold uppercase tracking-[0.06em] ${
                isActive ? 'text-brand-700' : 'text-muted'
              }`
            }
          >
            <item.icon size={18} />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
