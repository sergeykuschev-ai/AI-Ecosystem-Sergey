import type { CatalogProduct } from './contracts'

// Manufacturer evidence and identity limits: research/n020468-evidence-2026-12-02.md.
export function reviewedCottonFlowerDiffuser(product: CatalogProduct) {
  if (product.trade.sku !== 'N020468' ||
      product.editorial.slug !== 'lothantique-cotton-flower-diffuser-200' ||
      product.trade.brand !== 'Lothantique' || product.trade.category !== 'Диффузоры' ||
      product.trade.name.trim() !== 'Аромадиффузор 200 мл/ COTTONFLOWER/ БУКЕТХЛОПКА' ||
      !/^200\s*(?:мл|ml)$/iu.test(product.trade.volume?.trim() ?? '')) return null
  return {
    description: 'Цветок хлопка: роза, альдегидные ноты и мускус. Диффузор Lothantique Cotton Flower — стеклянный флакон 200 мл и 8 чёрных ротанговых палочек длиной 23 см. Аромат создан в Грассе, диффузор изготовлен во Франции. По данным производителя, ароматизация длится примерно 3 месяца.',
    metadataDescription: 'Lothantique Cotton Flower: диффузор 200 мл в стекле, 8 чёрных ротанговых палочек 23 см. Сделан во Франции, аромат создан в Грассе. Примерно 3 месяца ароматизации.',
  }
}
