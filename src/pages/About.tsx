import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Badge, Stat } from '../components/ui'
import { formatNumber } from '../domain/money'

export function About() {
  return (
    <div className="mx-auto max-w-4xl space-y-14">
      <section>
        <div className="eyebrow mb-3">О проекте</div>
        <h1 className="text-balance text-[38px] font-extrabold leading-[1.05] tracking-tight sm:text-[54px]">
          Сертификат уже работает. Не хватает слоя доверия
        </h1>
        <p className="mt-5 max-w-2xl text-pretty text-[15px] leading-relaxed text-muted sm:text-base">
          «Чек на добро» — не новый фонд и не новая программа помощи. Это реестр и два интерфейса к уже
          существующим продуктовым сертификатам фонда «Выручаем»: кабинет донора и рабочее место сотрудника Фонда.
        </p>
      </section>

      <section className="grid gap-5 sm:grid-cols-3">
        {[
          {
            title: 'Проблема донора',
            text: '46% сомневающихся доноров боятся, что деньги не дойдут. Личного кабинета донора у Фонда нет.',
          },
          {
            title: 'Проблема Фонда',
            text: 'Выдача, лимиты, повторные обращения и отчётность ведутся вручную, без единого реестра и антифрода.',
          },
          {
            title: 'Проблема семьи',
            text: 'Помощь «что дали, то и бери». Сертификат возвращает выбор: семья сама покупает то, что нужно.',
          },
        ].map((item, index) => (
          <div key={item.title} className="rounded-card bg-surface p-5 shadow-soft sm:p-6">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 text-[12px] font-extrabold text-brand-700">
              {String(index + 1).padStart(2, '0')}
            </span>
            <h2 className="mt-4 text-xl font-extrabold">{item.title}</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-muted">{item.text}</p>
          </div>
        ))}
      </section>

      <section>
        <div className="eyebrow mb-2">Устройство</div>
        <h2 className="text-[28px] font-extrabold sm:text-[34px]">Три роли, один реестр</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-3">
          {[
            { num: '01', title: 'Донор', text: 'Покупает сертификат на 500, 1 000 или 3 000 ₽ и видит путь до чека.' },
            { num: '02', title: 'Фонд', text: 'Выпускает, проверяет правила, передаёт семье и закрывает отчётность.' },
            { num: '03', title: 'Семья', text: 'Платит картой или QR на кассе как обычной картой лояльности.' },
          ].map(item => (
            <div key={item.title} className="rounded-card bg-surface p-5 shadow-soft">
              <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-brand-700">{item.num}</div>
              <div className="mt-2 text-xl font-extrabold">{item.title}</div>
              <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-card bg-surface p-5 shadow-soft sm:p-7">
        <div className="eyebrow mb-5">Польза Фонду</div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
          <Stat label="Прозрачность" value="100%" hint="сертификатов в реестре" />
          <Stat label="Ручные часы" value="−" hint="правила проверяются сами" />
          <Stat label="Удержание" value="×2,7" hint="после второго доната*" />
          <Stat label="Пилот" value="200" hint="сертификатов за 180 дней" />
        </div>
        <p className="mt-5 text-xs leading-relaxed text-muted">
          * Оценка по исследованию FEP: удержание первичного донора 18,9%, после второго доната — 51,9%. Не прогноз
          для конкретной программы.
        </p>
      </section>

      <section className="grid gap-8 sm:grid-cols-2">
        <div>
          <div className="flex items-center gap-2">
            <Badge tone="green">есть в демо</Badge>
          </div>
          <ul className="mt-4 space-y-2 text-sm leading-relaxed text-muted">
            <li>— три роли с общим состоянием;</li>
            <li>— жизненный цикл сертификата и 7 правил;</li>
            <li>— чек, расчёт покрытия и годовой отчёт;</li>
            <li>— реестр, аудит, демо-касса и QR.</li>
          </ul>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <Badge tone="red">нет в демо</Badge>
          </div>
          <ul className="mt-4 space-y-2 text-sm leading-relaxed text-muted">
            <li>— реальных платежей и кассы;</li>
            <li>— SSO X5 Club и персональных данных;</li>
            <li>— интеграции с платформой сертификатов;</li>
            <li>— SMS и push-уведомлений.</li>
          </ul>
        </div>
      </section>

      <section className="flex flex-wrap items-center gap-4 border-t border-line pt-8">
        <Link
          to="/donor"
          className="inline-flex items-center gap-2 rounded-btn border border-brand-900 bg-brand-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
        >
          Открыть демо <ArrowRight size={16} />
        </Link>
        <Link to="/methodology" className="link-draw px-1 py-2 text-sm">
          Методика расчёта <ArrowUpRight size={15} />
        </Link>
      </section>

      <p className="text-xs leading-relaxed text-muted">
        Демо-проект для конкурса X5 «Вайбкодинг добрых дел». Не является официальным продуктом X5. Публичные цифры
        Фонда приведены со ссылкой на источники в README, данные внутри демо — синтетические.
      </p>
    </div>
  )
}

export function Methodology() {
  return (
    <div className="mx-auto max-w-3xl space-y-12">
      <section>
        <div className="eyebrow mb-3">Методика</div>
        <h1 className="text-balance text-[38px] font-extrabold leading-[1.05] tracking-tight sm:text-[52px]">
          Как считаются «дни»
        </h1>
        <p className="mt-4 text-pretty text-[15px] leading-relaxed text-muted">
          «Хватило на N дней» — это расчёт покрытия купленного набора по нормам питания, а не опрос семьи. Формула
          открыта, диапазон оценки ±15%.
        </p>
      </section>

      <section>
        <div className="eyebrow mb-3">Формула</div>
        <ol className="divide-y divide-line overflow-hidden rounded-card bg-surface px-5 shadow-soft">
          {[
            'По каждой позиции чека: ккал = граммы × ккал на 100 г / 100. Белок — так же.',
            'Суточная потребность семьи = сумма норм по взрослым, детям и пожилым (МР 2.3.1.0253-21).',
            'Дни = суммарные ккал / суточная потребность семьи.',
            'Человеко-дни = дни × число членов семьи.',
          ].map((step, index) => (
            <li key={step} className="flex gap-4 py-4">
              <span className="font-mono text-[11px] text-muted">{String(index + 1).padStart(2, '0')}</span>
              <span className="text-sm leading-relaxed">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <div className="eyebrow mb-3">Нормы</div>
        <h2 className="text-2xl font-extrabold">Что берём за сутки</h2>
        <div className="mt-4 overflow-hidden rounded-card bg-surface px-5 shadow-soft">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left">
                <th className="py-3 text-[11px] font-bold uppercase tracking-[0.06em] text-muted">группа</th>
                <th className="py-3 text-right text-[11px] font-bold uppercase tracking-[0.06em] text-muted">ккал в сутки</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-line/70">
                <td className="py-3">Взрослый</td>
                <td className="py-3 text-right text-base font-extrabold tabular-nums">2 500</td>
              </tr>
              <tr className="border-b border-line/70">
                <td className="py-3">Ребёнок</td>
                <td className="py-3 text-right text-base font-extrabold tabular-nums">2 100</td>
              </tr>
              <tr>
                <td className="py-3">Пожилой человек</td>
                <td className="py-3 text-right text-base font-extrabold tabular-nums">1 800</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted">
          Усреднённые значения по группе. В реальном пилоте нормы уточняются по полу, возрасту и уровню активности.
        </p>
      </section>

      <section className="rounded-card bg-brand-50 p-5 sm:p-6">
        <div className="eyebrow mb-3 !text-brand-700">Ограничения</div>
        <ul className="space-y-2.5 text-sm leading-relaxed text-brand-900/75">
          <li>— Расчёт предполагает, что набор — единственный источник еды; в жизни это не так.</li>
          <li>— Вес упаковки берётся из демо-каталога, а не из реального чека.</li>
          <li>— Если в пилоте есть только категории и суммы, вес оценивается по средней цене за кг — диапазон растёт до ±30%.</li>
          <li>— Опрос семьи может использоваться только как калибровка, но не как условие помощи.</li>
        </ul>
      </section>

      <section className="rounded-card bg-surface p-5 shadow-soft sm:p-6">
        <div className="eyebrow mb-3">Почему не опрос</div>
        <h2 className="text-2xl font-extrabold">Чек надёжнее анкеты</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Низкая доля ответов, смещение в сторону более активных семей и социальная желательность делают опрос плохой
          основой для отчётности. Поэтому контроль строится на чеке и правилах, а выборочная проверка куратора НКО
          (5–10%) нужна только для калибровки модели.
        </p>
      </section>

      <p className="border-t border-line pt-5 text-xs leading-relaxed text-muted">
        Источник норм: МР 2.3.1.0253-21 «Нормы физиологических потребностей в энергии и пищевых веществах». Полные
        ссылки — в README. Пример расчёта: {formatNumber(77372)} ккал набора для семьи 2+1 дают ≈ 10,9 дня.
      </p>
    </div>
  )
}

