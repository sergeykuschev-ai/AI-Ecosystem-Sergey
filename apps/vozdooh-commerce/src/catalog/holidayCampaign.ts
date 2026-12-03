import type { CatalogProduct } from './contracts'
import { isPubliclyPurchasable } from './presentation'

export const holidayCandleSlugs = [
  'teatro-xmas-candle-180',
  'vellutier-siberian-pine-forest-515',
  'vellutier-midnight-toast-225',
  'woodwick-spiced-blackberry-mini-85',
] as const

const holidayCandleSet: ReadonlySet<string> = new Set(holidayCandleSlugs)

export const holidaySlugs = [
  'teatro-xmas-gift-set', 'teatro-xmas-candle-180', 'mami-arancia-candita-200',
  'teatro-dolce-vaniglia-250', 'lothantique-ambre-diffuser-200', 'culti-decor-aramara-250',
  'culti-stile-supreme-amber-250', 'ladenac-urban-senses-eau-de-cypres-500',
  ...holidayCandleSlugs.slice(1),
] as const

// End of January 15 in Asia/Vladivostok (UTC+10); exclusive upper bound.
export const holidayEnd = Date.parse('2027-01-16T00:00:00+10:00')

/** Pure selector. Flag is read only by the server homepage, never a public env variable. */
export function holidaySelection(products: readonly CatalogProduct[] | null | undefined, flag: string | undefined, now: Date) {
  const time = now.getTime()
  if (flag !== 'true' || !Number.isFinite(time) || time >= holidayEnd || !products?.length) return null
  const selected = holidaySlugs.flatMap(slug => {
    const product = products.find(item => item.editorial.slug === slug &&
      isPubliclyPurchasable(item) && Number.isFinite(item.trade.stock) && (item.trade.stock ?? 0) >= 1)
    return product ? [product] : []
  })
  if (!selected.length) return null
  return {
    products: selected.filter(item => !holidayCandleSet.has(item.editorial.slug)),
    candles: selected.filter(item => holidayCandleSet.has(item.editorial.slug)),
    hero: selected[0],
  }
}

export function holidayPriceBand(price: number): 'low' | 'middle' | 'high' {
  return price <= 6000 ? 'low' : price <= 12000 ? 'middle' : 'high'
}
