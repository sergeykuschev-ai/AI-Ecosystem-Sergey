/* eslint-disable @typescript-eslint/no-require-imports -- Node regression tests. */
const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { holidaySelection, holidayEnd, holidaySlugs, holidayCandleSlugs, holidayPriceBand } = require('../src/catalog/holidayCampaign.ts')
const now = new Date('2026-12-03T00:00:00Z')
const product = (slug = holidaySlugs[0], trade = {}) => ({
  id: slug, isActive: true,
  trade: { sku: 'SYNTHETIC', name: 'Synthetic gift', brand: 'TEATRO Fragranze Uniche', category: 'test', price: 6000, stock: 1, volume: null, barcode: null, characteristics: {}, ...trade },
  editorial: { slug, images: ['/catalog/official/CAPP-XMTFU.jpg'], description: null, scentFamily: null, mood: null, room: null, recommendations: [] },
})
test('explicit flag, valid time and Vladivostok end boundary', () => {
  for (const flag of [undefined, '', 'false', '1', 'TRUE']) assert.equal(holidaySelection([product()], flag, now), null)
  assert.ok(holidaySelection([product()], 'true', new Date(holidayEnd - 1)))
  assert.equal(holidaySelection([product()], 'true', new Date(holidayEnd)), null)
  assert.equal(holidaySelection([product()], 'true', new Date(NaN)), null)
  for (const feed of [null, undefined, []]) assert.equal(holidaySelection(feed, 'true', now), null)
})
test('rejects invalid prices, unknown stock and inactive products', () => {
  for (const price of [null, 0, -1, NaN, Infinity, '6000']) assert.equal(holidaySelection([product(undefined, { price })], 'true', now), null)
  for (const stock of [null, 0, -1, 0.5, NaN, Infinity]) assert.equal(holidaySelection([product(undefined, { stock })], 'true', now), null)
  assert.equal(holidaySelection([{ ...product(), isActive: false }], 'true', now), null)
  assert.ok(holidaySelection([product(undefined, { price: 0.01 })], 'true', now))
})
test('priority, exact slug, real fallback and no eligible hero', () => {
  const fallback = product(holidaySlugs[1])
  const feed = [fallback, product(undefined, { stock: 0 }), product('not-curated')]
  assert.equal(holidaySelection(feed, 'true', now).hero, fallback)
  assert.equal(holidaySelection([product('not-curated')], 'true', now), null)
  assert.equal(holidaySelection([fallback, product()], 'true', now).hero.editorial.slug, holidaySlugs[0])
  assert.equal(holidaySelection([{ ...product(), editorial: { ...product().editorial, images: [] } }], 'true', now), null)
})
test('live price bands retain fractional RUB without gaps', () => {
  for (const [price, band] of [[5999.99,'low'],[6000,'low'],[6000.01,'middle'],[6001,'middle'],[12000,'middle'],[12000.01,'high'],[12001,'high']]) assert.equal(holidayPriceBand(price), band)
})
test('server flag and dormant H1 remain scoped; initial cards and filters need no JS', () => {
  const page = readFileSync('app/page.tsx','utf8')
  const component = readFileSync('components/holiday/HolidayCampaign.tsx','utf8')
  assert.match(page, /process.env.VOZDOOH_HOLIDAY_2026/)
  assert.match(page, /holiday \? <HolidayCampaign/)
  assert.equal((page.match(/<h1>/g) || []).length, 1)
  assert.equal((component.match(/<h1 /g) || []).length, 1)
  assert.doesNotMatch(component, /use client|onClick|process.env/)
  assert.match(component, /defaultChecked/)
  assert.match(component, /key=\{product.editorial.slug\}/)
  assert.match(component, /<ProductCard product=\{product\}/)
})

test('seasonal candles are a separate in-stock shelf with no duplicate gift cards', () => {
  const aromatic = holidayCandleSlugs.map((slug, index) => product(slug, { price: [6000,4900,3500,1820][index] }))
  const gifts = product('teatro-xmas-gift-set')
  const result = holidaySelection([aromatic[3],gifts,aromatic[0],aromatic[1],aromatic[2]], 'true', now)
  assert.equal(result.hero, gifts)
  assert.deepEqual(result.products, [gifts])
  assert.deepEqual(result.candles, aromatic)
  assert.equal(new Set([...result.products,...result.candles].map(x => x.editorial.slug)).size,5)
  const candlesOnly = holidaySelection([product(holidayCandleSlugs[0], { stock: 0 }),aromatic[1],aromatic[2]],'true',now)
  assert.deepEqual(candlesOnly.products,[])
  assert.deepEqual(candlesOnly.candles,[aromatic[1],aromatic[2]])
  assert.equal(candlesOnly.hero,aromatic[1])
  const giftsOnly = holidaySelection([gifts,product(holidayCandleSlugs[0], { stock: 0 })],'true',now)
  assert.deepEqual(giftsOnly.candles,[])
  assert.equal(holidaySelection([product(holidayCandleSlugs[1], { stock: 0 })],'true',now),null)
})
