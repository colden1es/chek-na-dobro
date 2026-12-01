import { describe, expect, it } from 'vitest'
import { computeCoverage, dailyNeed } from '../src/domain/nutrition'

describe('расчёт покрытия', () => {
  it('считает суточную потребность семьи', () => {
    expect(dailyNeed({ adults: 2, children: 1, elderly: 0 })).toBe(7100)
  })

  it('учитывает пожилых', () => {
    expect(dailyNeed({ adults: 0, children: 0, elderly: 1 })).toBe(1800)
  })

  it('переводит граммы в калории', () => {
    const coverage = computeCoverage([{ grams: 1000, kcal100: 100, protein100: 10 }], {
      adults: 1,
      children: 0,
      elderly: 0,
    })
    expect(coverage.kcal).toBe(1000)
    expect(coverage.protein).toBe(100)
  })

  it('считает дни по суточной потребности', () => {
    const coverage = computeCoverage([{ grams: 5000, kcal100: 100, protein100: 5 }], {
      adults: 2,
      children: 0,
      elderly: 0,
    })
    expect(coverage.days).toBe(1)
  })

  it('даёт диапазон ±15%', () => {
    const coverage = computeCoverage([{ grams: 5000, kcal100: 100, protein100: 5 }], {
      adults: 2,
      children: 0,
      elderly: 0,
    })
    expect(coverage.range[0]).toBeCloseTo(0.9, 5)
    expect(coverage.range[1]).toBeCloseTo(1.2, 5)
  })

  it('возвращает ноль для пустого набора', () => {
    const coverage = computeCoverage([], { adults: 1, children: 0, elderly: 0 })
    expect(coverage.kcal).toBe(0)
    expect(coverage.days).toBe(0)
  })
})
