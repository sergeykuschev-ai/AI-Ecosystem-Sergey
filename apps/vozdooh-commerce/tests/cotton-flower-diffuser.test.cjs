/* eslint-disable @typescript-eslint/no-require-imports -- Standalone identity regression. */
const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { stripTypeScriptTypes } = require('node:module')
// The isolated pure guard can run with native Node even without dependencies.
const source = stripTypeScriptTypes(readFileSync(require.resolve('../src/catalog/cottonFlowerDiffuser.ts'), 'utf8'))
const reviewedCottonFlowerDiffuser = new Function(`${source.replace('export function', 'function')}; return reviewedCottonFlowerDiffuser`)()
const raw = { sku: 'N020468', name: 'Аромадиффузор 200 мл/ COTTONFLOWER/ БУКЕТХЛОПКА', brand: 'Lothantique', category: 'Диффузоры', volume: '200 мл', price: 100, stock: 2, barcode: null, characteristics: {} }
const fixture = () => ({ id: raw.sku, isActive: true, trade: structuredClone(raw), editorial: { slug: 'lothantique-cotton-flower-diffuser-200' } })

test('exact Cotton Flower diffuser receives concise approximate manufacturer characteristics without mutation', () => {
  const product = fixture()
  const before = JSON.stringify(product)
  const content = reviewedCottonFlowerDiffuser(product)
  for (const fact of ['роза', 'альдегидные ноты', 'мускус', 'стеклянный', '200 мл', '8 чёрных ротанговых', '23 см', 'Грассе', 'Франции', 'примерно 3 месяца']) assert.ok(content.description.includes(fact), fact)
  assert.ok(content.metadataDescription.length <= 170)
  assert.equal(JSON.stringify(product), before)
})

test('wrong SKU, brand, category, volume, fragrance, format and slug reject all new claims', () => {
  for (const patch of [{ sku: 'N020469' }, { brand: 'Other' }, { category: 'Рефилы' }, { category: 'Свечи' }, { volume: null }, { volume: '100 мл' }, { volume: '200 г' }, { name: 'Рефилл 200 мл/ COTTONFLOWER/ БУКЕТХЛОПКА' }, { name: 'Свеча COTTONFLOWER 200 мл' }, { name: raw.name.replace('COTTONFLOWER', 'SANDALWOOD') }, { name: raw.name + ' рефилл' }]) {
    const product = fixture()
    Object.assign(product.trade, patch)
    assert.equal(reviewedCottonFlowerDiffuser(product), null)
  }
  const product = fixture()
  product.editorial.slug += '-refill'
  assert.equal(reviewedCottonFlowerDiffuser(product), null)
})

let compilerAvailable = true
try { require.resolve('typescript') } catch { compilerAvailable = false }
test('staged description, metadata and Product schema preserve trade, offers and unrelated cards', { skip: !compilerAvailable && 'Local TypeScript dependency missing' }, () => {
  require('../scripts/register-typescript.cjs')
  const { stagedEditorial } = require('../src/catalog/stagedEditorial.ts')
  const { reviewedProductSearchDescription } = require('../src/catalog/productSeo.ts')
  const { productStructuredData } = require('../src/catalog/structuredData.ts')
  const product = fixture()
  const before = JSON.stringify(product.trade)
  product.editorial = stagedEditorial([product.trade])[raw.sku]
  const content = reviewedCottonFlowerDiffuser(product)
  assert.equal(product.editorial.description, content.description)
  assert.equal(reviewedProductSearchDescription(product), content.metadataDescription)
  const schema = productStructuredData(product, product.editorial.images[0])['@graph'][0]
  assert.equal(schema.description, content.description)
  assert.equal(schema.sku, raw.sku)
  assert.equal(schema.offers.price, '100.00')
  assert.equal(schema.offers.availability, 'https://schema.org/InStock')
  assert.equal(schema.gtin13, undefined)
  assert.equal(JSON.stringify(product.trade), before)
  for (const patch of [{ category: 'Рефилы' }, { volume: '100 мл' }, { name: raw.name + ' рефилл' }]) {
    const changed = { ...raw, ...patch }
    const editorial = stagedEditorial([changed])[raw.sku]
    assert.doesNotMatch(editorial.description, /23 см|Грассе|3 месяца/)
  }
  const other = { ...raw, sku: 'N020469' }
  assert.doesNotMatch(stagedEditorial([other])[other.sku].description ?? '', /23 см|Грассе|3 месяца/)
})
