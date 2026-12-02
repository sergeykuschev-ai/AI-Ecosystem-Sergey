/* eslint-disable @typescript-eslint/no-require-imports -- Node regression tests. */
const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const ts = require('typescript')
require.extensions['.tsx'] = (module, filename) => {
  module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true }, fileName: filename,
  }).outputText, filename)
}
const { renderToStaticMarkup } = require('react-dom/server')
const source = require('../src/catalog/source.ts')
const { availableCollections } = require('../src/catalog/collections.ts')
const { withValidImages } = require('../src/catalog/validImages.ts')
const { InfoSelection } = require('../components/InfoSelection.tsx')
const research = JSON.parse(readFileSync('research/demand-evidence-2026-09.json', 'utf8'))

test('information pages render current selection links and survive empty or failed catalogs', async () => {
  const original = source.getCatalogRepository
  // Synthetic commerce values; only membership identifiers come from existing research.
  const products = research.products.filter(p => require('../src/catalog/demandPriority.ts').demandRank(p.sku) !== null).map((p, index) => ({
    id: p.sku, isActive: true,
    trade: { sku: p.sku, name: `Synthetic aroma ${index}`, brand: 'Fixture brand', category: 'Диффузоры', volume: '250 мл', price: 100, stock: 1, barcode: null, characteristics: {} },
    editorial: { slug: `fixture-${index}`, images: ['/brand/vozdooh-horizontal.webp'], description: null, scentFamily: null, mood: null, room: null, recommendations: [] },
  }))
  products[0].trade.stock = 0
  products[1].trade.price = null
  products[2].trade.price = NaN
  products[3].editorial.images = ['/missing-fixture.webp']
  products[4].editorial.images = ['https://invalid.example/photo.webp']
  const before = structuredClone(products)
  try {
    source.getCatalogRepository = async () => ({ list: async () => products })
    const expected = availableCollections(await withValidImages(products)).find(c => c.slug === 'vozdooh-selection').products.slice(0, 4)
    assert.equal(expected.length, 4)
    const block = renderToStaticMarkup(await InfoSelection())
    assert.equal((block.match(/href="\/catalog\//g) || []).length, 4)
    for (const p of expected) assert.ok(block.includes(`/catalog/${p.editorial.slug}`))
    for (const p of products.slice(0, 5)) assert.ok(!block.includes(`href="/catalog/${p.editorial.slug}"`))
    assert.match(block, /Fixture brand/)
    assert.match(block, /Диффузоры/)
    assert.deepEqual(products, before)
    for (const route of ['delivery', 'moscow', 'saint-petersburg']) {
      const page = require(`../app/${route}/page.tsx`)
      const html = renderToStaticMarkup(await page.default())
      assert.equal(page.dynamic, 'force-dynamic')
      assert.equal(page.metadata.alternates.canonical, `/${route}`)
      assert.equal((html.match(/<h1>/g) || []).length, 1)
      assert.ok(html.includes(block))
      source.getCatalogRepository = async () => { throw new Error('SYNTHETIC_CATALOG_FAILURE') }
      const failed = renderToStaticMarkup(await page.default())
      assert.equal(html.replace(block, ''), failed)
      assert.ok(!failed.includes('/collections/vozdooh-selection'))
      source.getCatalogRepository = async () => ({ list: async () => products })
    }
    for (const items of [[], products.slice(0, 5)]) {
      source.getCatalogRepository = async () => ({ list: async () => items })
      assert.equal(await InfoSelection(), null)
    }
    source.getCatalogRepository = async () => ({ list: async () => { throw new Error('LIST_FAILURE') } })
    assert.equal(await InfoSelection(), null)
  } finally {
    source.getCatalogRepository = original
  }
})
