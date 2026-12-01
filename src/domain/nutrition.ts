import type { FamilyComposition } from './types'

export interface NutritionItem {
  grams: number
  kcal100: number
  protein100: number
}

export interface Coverage {
  kcal: number
  protein: number
  /** Суточная потребность всей семьи, ккал */
  dailyNeed: number
  /** Сколько дней набора хватает всей семье */
  days: number
  /** Человеко-дни */
  personDays: number
  /** Диапазон оценки ±15% */
  range: [number, number]
}

/** Нормы МР 2.3.1.0253-21, усреднённые по группе */
export const NORMS = {
  adult: 2500,
  child: 2100,
  elderly: 1800,
} as const

export function dailyNeed(c: FamilyComposition): number {
  return c.adults * NORMS.adult + c.children * NORMS.child + c.elderly * NORMS.elderly
}

export function peopleCount(c: FamilyComposition): number {
  return Math.max(1, c.adults + c.children + c.elderly)
}

/**
 * Считает покрытие купленного набора по нормам питания.
 * Это расчёт, а не опрос семьи: результат зависит только от чека и норм.
 */
export function computeCoverage(items: NutritionItem[], composition: FamilyComposition): Coverage {
  const kcal = items.reduce((sum, i) => sum + (i.grams * i.kcal100) / 100, 0)
  const protein = items.reduce((sum, i) => sum + (i.grams * i.protein100) / 100, 0)
  const need = dailyNeed(composition)
  const days = need > 0 ? kcal / need : 0
  const people = peopleCount(composition)

  return {
    kcal: Math.round(kcal),
    protein: Math.round(protein),
    dailyNeed: need,
    days: Math.round(days * 10) / 10,
    personDays: Math.round(days * people * 10) / 10,
    range: [Math.round(days * 0.85 * 10) / 10, Math.round(days * 1.15 * 10) / 10],
  }
}
