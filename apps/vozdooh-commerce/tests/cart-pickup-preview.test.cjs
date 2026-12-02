/* eslint-disable @typescript-eslint/no-require-imports -- Node regression tests. */
const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const ts = require('typescript')
const React = require('react')
const { renderToStaticMarkup } = require('react-dom/server')
const { createPickupPreview, sanitizePickupQuery, parsePreviewPoints } = require('../src/cart/pickupPreview.ts')
require.extensions['.tsx'] = (module, filename) => {
  module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true }, fileName: filename,
  }).outputText, filename)
}
const point = (id, extra = {}) => ({ delivery_point_id: id, name: `Synthetic ${id}`, full_address: `Test city, ${id}`, shipment_method_ids: [1], ...extra })
const response = (points) => ({ ok: true, json: async () => ({ delivery_points: points }) })

test('query is bounded and sanitized; only deliberate valid submit calls existing search', async () => {
  assert.equal(sanitizePickupQuery('<ab>\n\u0000'), 'ab')
  assert.equal(sanitizePickupQuery('a'.repeat(200)).length, 120)
  const states = [], calls = []
  const search = createPickupPreview(s => states.push(s), async (...args) => { calls.push(args); return response([point(1)]) })
  assert.equal(calls.length, 0)
  search.reset()
  await search.submit(' a ')
  assert.equal(calls.length, 0)
  await search.submit('  Test city  ')
  assert.equal(calls.length, 1)
  assert.equal(calls[0][0], '/api/ozon/pickup-points')
  assert.equal(calls[0][1].method, 'POST')
  assert.deepEqual(JSON.parse(calls[0][1].body), { query: 'Test city' })
  assert.deepEqual(states.map(s => s.status), ['initial', 'loading', 'results'])
})

test('response shape, supported methods, deduplication and first five results', () => {
  for (const data of [null, {}, { delivery_points: null }]) assert.throws(() => parsePreviewPoints(data))
  const points = parsePreviewPoints({ delivery_points: [null, point(1, { shipment_method_ids: [] }), point(2, { is_active: false }), point(3, { full_address: '' }), point(4, { shipment_method_ids: ['1'] }), ...Array.from({ length: 8 }, (_, i) => point(i + 10)), point(10)] })
  assert.deepEqual(points.map(p => p.id), [10, 11, 12, 13, 14])
  assert.deepEqual(parsePreviewPoints({ delivery_points: [point(1), point(1)] }).map(p => p.id), [1])
})

test('empty and unavailable are separate and failures allow retry', async () => {
  for (const fetcher of [async () => ({ ok: false }), async () => { throw Error('offline') }, async () => ({ ok: true, json: async () => ({}) })]) {
    const states = []
    let fail = true
    const search = createPickupPreview(s => states.push(s), (...args) => fail ? fetcher(...args) : Promise.resolve(response([])))
    await search.submit('Test')
    assert.equal(states.at(-1).status, 'unavailable')
    fail = false
    await search.submit('Test')
    assert.equal(states.at(-1).status, 'empty')
  }
})

test('duplicates, edits, stale completions and unmount cannot publish old results', async () => {
  const states = [], resolves = []
  const search = createPickupPreview(s => states.push(s), () => new Promise(resolve => resolves.push(resolve)))
  const old = search.submit('Old city')
  await search.submit('Old city')
  assert.equal(resolves.length, 1)
  search.reset()
  const fresh = search.submit('New city')
  resolves[1](response([point(2)])); await fresh
  resolves[0](response([point(1)])); await old
  assert.equal(states.at(-1).points[0].id, 2)
  const disposed = search.submit('Third city')
  search.dispose()
  const count = states.length
  resolves[2](response([point(3)])); await disposed
  assert.equal(states.length, count)
})

test('nonempty cart renders closed optional preview without initial network or checkout interception', () => {
  const storage = require('../src/cart/storage.ts')
  const originalSnapshot = storage.getServerCartSnapshot
  const originalFetch = global.fetch
  let calls = 0
  global.fetch = () => { calls++; throw Error('Unexpected network') }
  try {
    const { CartView } = require('../components/CartView.tsx')
    storage.getServerCartSnapshot = () => ({ lines: [] })
    assert.doesNotMatch(renderToStaticMarkup(React.createElement(CartView, { products: [], demo: true })), /cartPickupPreview/)
    storage.getServerCartSnapshot = () => ({ lines: [{ sku: 'synthetic', quantity: 1 }] })
    const html = renderToStaticMarkup(React.createElement(CartView, { products: [], demo: true }))
    assert.match(html, /<details class="cartPickupPreview">/)
    assert.match(html, /Проверить пункты выдачи Ozon/)
    assert.match(html, /href="\/checkout"/)
    assert.match(html, /Стоимость и сроки подтверждаются отдельно, пункт выбирается при оформлении/)
    assert.doesNotMatch(html, /type="(?:email|tel|password)"/)
    assert.equal(calls, 0)
    const source = fs.readFileSync('components/CartPickupPreview.tsx', 'utf8')
    assert.match(source, /event.preventDefault\(\); void search.current\?\.submit\(query\)/)
    assert.doesNotMatch(source, /CheckoutForm|localStorage|sessionStorage|delivery-quote|order-requests|router\.|location\./)
    const cart = fs.readFileSync('components/CartView.tsx', 'utf8')
    assert.match(cart, /<Link className="primary" href="\/checkout">/)
    assert.doesNotMatch(cart, /CheckoutForm|onSubmit|preventDefault/)
    for (const state of ['initial', 'loading', 'empty', 'unavailable', 'results']) assert.ok(source.includes(`state.status === '${state}'`))
  } finally { storage.getServerCartSnapshot = originalSnapshot; global.fetch = originalFetch }
})
