/* eslint-disable @typescript-eslint/no-require-imports -- Exact legacy URL policy regression. */
const { test } = require('node:test')
const assert = require('node:assert/strict')
const { NextRequest } = require('next/server')
const { proxy } = require('../proxy.ts')

test('only proven legacy paths permanently redirect GET/HEAD, discarding the whole query', () => {
  const paths = {
    '/kontakty.html': '/contacts',
    '/aromaty-dlya-doma/aromaticheskie-svechi': '/categories/candles',
    '/dostavka.html': '/delivery',
    '/decor-classic-diffuzor-aramara-250ml.html': '/catalog/culti-decor-aramara-250',
    '/vellutier-svecha-bolshaya-vecherniy-tost-515gr-midnight-toast.html': '/catalog/vellutier-midnight-toast-515',
    '/aromaty-dlya-doma/aromatizaciya-biznesa/apparat-dlya-aromatizacii-pomeshcheniy-aromagroup-dispenser-liquid-pro.html': '/catalog/aromagroup-dispenser-liquid-pro',
    '/aromaty-dlya-doma/aromaty-dlya-avtomobilya/vinove/aromatizator-dlya-avtomobilya-vinove-leather-espresso-korichnevaya-koja-indianapolis-indianapolis.html': '/catalog/vinove-indianapolis-leather-espresso',
    '/aromaty-dlya-doma/na-vyvod/keramicheskaya-vaza-dlya-aromapopurri-christian-tortu.html': '/catalog/christian-tortu-potpourri-vase',
    '/aromaty-dlya-doma/aromaticheskie-diffuzory-s-palochkami/cultimilano/refil-dlya-zapravki-diffuzora-the-1000ml.html': '/catalog/culti-the-refill-1000',
    '/aromaty-dlya-doma/aromaticheskie-diffuzory-s-palochkami/culti-milano/stile-classic-diffuzor-supreme-amber-250ml.html': '/catalog/culti-stile-supreme-amber-250',
    '/aromaty-dlya-doma': '/catalog',
    '/aromaty-dlya-doma/aromaty-dlya-avtomobilya/vinove': '/brands/vinove',
    '/aromaty-dlya-doma/aromaticheskie-svechi/vellutier': '/brands/vellutier'
  }
  assert.deepEqual(require('../proxy.ts').config.matcher, ['/catalog', ...Object.keys(paths)])
  for (const [source, destination] of Object.entries(paths)) for (const path of [source, `${source}/`]) for (const method of ['GET', 'HEAD']) {
    const response = proxy(new NextRequest(`https://untrusted.test${path}?token=private&next=https%3A%2F%2Fevil.test&brand=ignored&page=2&page=1`, { method, headers: { host: 'evil.test', 'x-forwarded-host': 'evil.test', 'x-forwarded-proto': 'http', forwarded: 'host=evil.test;proto=http' } }))
    assert.equal(response.status, 301)
    assert.equal(response.headers.get('location'), `https://vozdooh27.ru${destination}`)
    assert.equal(response.headers.get('referrer-policy'), 'no-referrer')
  }
})

test('no broad legacy mask, destination loop, commerce interception or unsafe method redirect', () => {
  for (const path of ['/kontaktyXhtml', '/kontakty.html/child', '/Kontakty.html', '/contacts', '/categories/candles',
    '/aromaty-dlya-doma/aromaticheskie-svechi-other', '/aromaty-dlya-doma/aromaticheskie-svechi/child',
    '/checkout', '/api/payments/ozon/notification', '/cart']) {
    const response = proxy(new NextRequest(`https://example.test${path}?page=2&next=//evil.test`))
    assert.equal(response.status, 200, path)
    assert.equal(response.headers.get('location'), null, path)
  }
  assert.equal(proxy(new NextRequest('https://example.test/kontakty.html', { method: 'POST' })).headers.get('location'), null)
})

test('all exact matchers reject unsafe methods, suffixes and destination loops', () => {
  const { config } = require('../proxy.ts')
  assert.equal(config.matcher.length, 14)
  for (const path of config.matcher.filter(path => path !== '/catalog')) {
    assert.ok(!/[():*?]/.test(path), path)
    for (const suffix of ['', '/']) for (const method of ['POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']) {
      const response = proxy(new NextRequest(`https://example.test${path}${suffix}`, { method }))
      assert.equal(response.headers.get('location'), null, `${method} ${path}${suffix}`)
    }
    for (const negative of [`${path}/child`, `${path}//`, `${path}-other`, path.toUpperCase(), path.replace('.html', 'Xhtml')].filter(value => value !== path)) {
      assert.equal(proxy(new NextRequest(`https://example.test${negative}`)).headers.get('location'), null, negative)
    }
    const destination = proxy(new NextRequest(`https://example.test${path}`)).headers.get('location')
    assert.equal(proxy(new NextRequest(destination)).headers.get('location'), null)
  }
})
