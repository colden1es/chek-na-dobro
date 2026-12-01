export type ProductCategory = 'grocery' | 'alcohol' | 'tobacco'

export interface Product {
  sku: string
  name: string
  unit: string
  price: number
  grams: number
  kcal100: number
  protein100: number
  category: ProductCategory
  emoji: string
}

/** Снимок цен демо-каталога. Не является каталогом X5. */
export const PRODUCTS: Product[] = [
  { sku: 'milk', name: 'Молоко 2,5%', unit: '1 л', price: 90, grams: 1000, kcal100: 60, protein100: 3.2, category: 'grocery', emoji: '🥛' },
  { sku: 'eggs', name: 'Яйца С1', unit: '10 шт', price: 120, grams: 550, kcal100: 143, protein100: 12.6, category: 'grocery', emoji: '🥚' },
  { sku: 'buckwheat', name: 'Гречка', unit: '1 кг', price: 80, grams: 1000, kcal100: 343, protein100: 12.6, category: 'grocery', emoji: '🌾' },
  { sku: 'pasta', name: 'Макароны', unit: '900 г', price: 110, grams: 900, kcal100: 350, protein100: 12, category: 'grocery', emoji: '🍝' },
  { sku: 'chicken', name: 'Курица, бедро', unit: '1 кг', price: 320, grams: 1000, kcal100: 165, protein100: 31, category: 'grocery', emoji: '🍗' },
  { sku: 'bread', name: 'Хлеб', unit: '400 г', price: 60, grams: 400, kcal100: 265, protein100: 8, category: 'grocery', emoji: '🍞' },
  { sku: 'potato', name: 'Картофель', unit: '1 кг', price: 45, grams: 1000, kcal100: 77, protein100: 2, category: 'grocery', emoji: '🥔' },
  { sku: 'carrot', name: 'Морковь', unit: '1 кг', price: 40, grams: 1000, kcal100: 41, protein100: 0.9, category: 'grocery', emoji: '🥕' },
  { sku: 'oil', name: 'Масло подсолнечное', unit: '1 л', price: 130, grams: 920, kcal100: 884, protein100: 0, category: 'grocery', emoji: '🫗' },
  { sku: 'sugar', name: 'Сахар', unit: '1 кг', price: 75, grams: 1000, kcal100: 398, protein100: 0, category: 'grocery', emoji: '🧂' },
  { sku: 'cheese', name: 'Сыр', unit: '200 г', price: 180, grams: 200, kcal100: 364, protein100: 25, category: 'grocery', emoji: '🧀' },
  { sku: 'apple', name: 'Яблоки', unit: '1 кг', price: 120, grams: 1000, kcal100: 52, protein100: 0.3, category: 'grocery', emoji: '🍎' },
  { sku: 'wine', name: 'Вино столовое', unit: '0,75 л', price: 450, grams: 750, kcal100: 83, protein100: 0.1, category: 'alcohol', emoji: '🍷' },
]

export function getProduct(sku: string): Product | undefined {
  return PRODUCTS.find(p => p.sku === sku)
}

export function basketTotal(items: { sku: string; qty: number }[]): number {
  return items.reduce((sum, item) => {
    const product = getProduct(item.sku)
    return sum + (product ? product.price * item.qty : 0)
  }, 0)
}

export function basketNutrition(items: { sku: string; qty: number }[]) {
  return items.flatMap(item => {
    const product = getProduct(item.sku)
    if (!product) return []
    return [{ grams: product.grams * item.qty, kcal100: product.kcal100, protein100: product.protein100 }]
  })
}

/** Готовый набор для демо-кассы: сумма 2 225 ₽ */
export const DEMO_BASKET = [
  { sku: 'milk', qty: 2 },
  { sku: 'eggs', qty: 2 },
  { sku: 'buckwheat', qty: 3 },
  { sku: 'pasta', qty: 2 },
  { sku: 'chicken', qty: 2 },
  { sku: 'bread', qty: 4 },
  { sku: 'potato', qty: 3 },
  { sku: 'carrot', qty: 2 },
  { sku: 'oil', qty: 1 },
  { sku: 'apple', qty: 1 },
]
